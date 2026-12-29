// What the app knows and decides, with no screen, no microphone and no network: how high a voice is, and which tune that line fits.
const CORE = (() => {
  const T = typeof TUNES === 'undefined' ? require('./tunes.js') : TUNES;
  const RATE = 11025, STEP = 220, FRAME = 512;      // pitch is measured 50 times a second
  const POINTS = 72;                                // a line is compared at this many places
  const median = list => { const s = Float64Array.from(list).sort(); return s.length ? s[s.length >> 1] : 0; };

  // ---- sound to pitch ----
  // Any sample rate to RATE. Each new sample is the middle of the old ones around it, which also takes the highest sounds away.
  function slower(samples, rate) {
    if (rate === RATE) return samples; const by = rate / RATE, out = new Float32Array(Math.floor(samples.length / by));
    for (let i = 0; i < out.length; i++) { const from = Math.floor(i * by), to = Math.max(from + 1, Math.floor((i + 1) * by)); let sum = 0; for (let k = from; k < to; k++) sum += samples[k]; out[i] = sum / (to - from); }
    return out;
  }
  // How high one short piece of sound is, in half tones as MIDI counts them, or null when it isn't one clear voice. This is YIN (de Cheveigné and Kawahara, 2002).
  function pitch(x, at = 0) {
    const long = Math.floor(RATE / 75), short = Math.floor(RATE / 1100), n = FRAME - long, d = new Float32Array(long + 1); let loud = 0;
    for (let i = 0; i < FRAME; i++) loud += (x[at + i] || 0) ** 2; loud = Math.sqrt(loud / FRAME); if (loud < .004) return null;
    for (let lag = 1; lag <= long; lag++) { let sum = 0; for (let i = 0; i < n; i++) { const v = x[at + i] - x[at + i + lag]; sum += v * v; } d[lag] = sum; }
    let sum = 0; d[0] = 1; for (let lag = 1; lag <= long; lag++) { sum += d[lag]; d[lag] = sum ? d[lag] * lag / sum : 1; }
    let best = 0; for (let lag = short; lag < long; lag++) if (d[lag] < .2) { while (lag + 1 < long && d[lag + 1] < d[lag]) lag++; best = lag; break; }
    if (!best) return null;
    const a = d[best - 1], b = d[best], c = d[best + 1], bend = a - 2 * b + c, exact = best + (bend ? (a - c) / (2 * bend) : 0);
    return 69 + 12 * Math.log2(RATE / exact / 440);
  }
  // The line of a whole recording: one number for each step, null where nobody sings. Single steps that jump away are left out.
  function line(samples, rate) {
    const x = slower(samples, rate), raw = []; for (let at = 0; at + FRAME < x.length; at += STEP) raw.push(pitch(x, at));
    return raw.map((v, i) => { if (v === null) return null; const near = raw.slice(Math.max(0, i - 3), i + 4).filter(w => w !== null); if (near.length < 4) return null; const m = median(near); return Math.abs(v - m) > 5 ? m : (v + m) / 2; });
  }

  // ---- the tunes ----
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, SHARPS = 'FCGDAEB';
  function notes(abc, up = 0) {
    const list = [];
    for (const [, sign, name, high, whole, part] of abc.matchAll(/([_^=]?)([A-Ga-g])([,']*)(\d*)(?:\/(\d*))?/g).map(m => [...m.slice(0, 5), m[0].includes('/') ? m[5] || '2' : ''])) {
      const N = name.toUpperCase(), key = up > 0 && SHARPS.slice(0, up).includes(N) ? 1 : up < 0 && SHARPS.slice(up).includes(N) ? -1 : 0;
      list.push([60 + NOTE[N] + (name === N ? 0 : 12) + (sign ? { _: -1, '^': 1, '=': 0 }[sign] : key) + [...high].reduce((s, c) => s + (c === ',' ? -12 : 12), 0), (Number(whole) || 1) / (Number(part) || 1)]);
    }
    return list;
  }
  const tunes = T.map(([name, also, by, kind, up, abc], id) => ({ id, name, also: also ? also.split(', ') : [], by, kind, parts: abc.split(';').map(p => { const list = notes(p, up); let t = 0; const starts = list.map(([, long]) => { const s = t; t += long; return s; }); return { list, starts, long: t }; }) }));

  // ---- which tune is it? ----
  // The voice may be in any key and at any speed, and may begin at any note. So the line is laid along each tune from every note, at many lengths, both are moved to the same height, and the ones that fit best are compared again with room for a voice that hurries or waits.
  const evenly = (list, n) => { const out = new Float32Array(n); for (let i = 0; i < n; i++) out[i] = list[Math.min(list.length - 1, Math.floor((i + .5) * list.length / n))]; return out; };
  function piece(part, from, long) {
    const out = new Float32Array(POINTS); let k = from; const t0 = part.starts[from];
    for (let i = 0; i < POINTS; i++) { const t = t0 + (i + .5) * long / POINTS; while (k + 1 < part.list.length && part.starts[k + 1] <= t) k++; out[i] = part.list[k][0]; }
    return out;
  }
  const MOST = 4, apart = (a, b) => Math.min(MOST, Math.abs(a - b));
  function fit(q, p, room) {      // dynamic time warping along a narrow band
    const n = q.length; let row = new Float32Array(n + 1).fill(1e9), next = new Float32Array(n + 1); row[0] = 0;
    for (let i = 1; i <= n; i++) { next.fill(1e9); for (let j = Math.max(1, i - room); j <= Math.min(n, i + room); j++) next[j] = apart(q[i - 1], p[j - 1]) + Math.min(row[j - 1], row[j] + .15, next[j - 1] + .15); [row, next] = [next, row]; }
    return row[n] / n;
  }
  function match(pitches, skip = -1) {
    const sung = pitches.filter(v => v !== null), seconds = sung.length * STEP / RATE; if (seconds < 3) return { why: 'short', seconds, list: [] };
    const q = evenly(sung, POINTS), mid = median(q), wide = q.reduce((s, v) => s + Math.abs(v - mid), 0) / POINTS; let turns = 0; { let last = q[0]; for (const v of q) if (Math.abs(v - last) > 1.2) { turns++; last = v; } }
    if (wide < .5 || turns < 3) return { why: 'flat', seconds, list: [] };
    for (let i = 0; i < POINTS; i++) q[i] -= mid;
    const rough = [];
    for (const tune of tunes) if (tune.id !== skip) for (const part of tune.parts) for (let from = 0; from < part.list.length - 5; from++) for (let long = seconds * .9; long <= Math.min(seconds * 6, part.long - part.starts[from] + .01); long *= 1.09) {
      const p = piece(part, from, long), m = median(p); let cost = 0; for (let i = 0; i < POINTS; i++) { p[i] -= m; cost += apart(q[i], p[i]); } rough.push({ id: tune.id, p, cost: cost / POINTS });
    }
    rough.sort((a, b) => a.cost - b.cost); const best = new Map(), tried = new Map();
    for (const r of rough) {
      const n = tried.get(r.id) || 0; if (n >= 14) continue; tried.set(r.id, n + 1);
      let cost = 1e9; for (const move of [0, -.5, .5, -1, 1]) { for (let i = 0; i < POINTS; i++) r.p[i] += move; cost = Math.min(cost, fit(q, r.p, 9)); for (let i = 0; i < POINTS; i++) r.p[i] -= move; }
      if (cost < (best.get(r.id) ?? 1e9)) best.set(r.id, cost);
    }
    const list = [...best].map(([id, cost]) => ({ id, off: cost / wide })).sort((a, b) => a.off - b.off).slice(0, 5);
    return { seconds, wide, list };
  }
  // Sure enough to say a name, or not. off: how far the voice is from the tune, against how much the voice itself moves. ahead: how much further away the second tune is.
  // Two or three tunes can share a line, such as a scale. When they're all very close, they're all named.
  const SURE = { off: .28, ahead: 1.25, close: .18, most: 3 };
  function name(pitches, skip) {
    const m = match(pitches, skip), [a, b] = m.list; if (!a) return { found: [], why: m.why, list: [] };
    const ahead = b ? b.off / Math.max(a.off, .01) : 9, near = m.list.filter(x => x.off < a.off * SURE.ahead);
    const found = a.off < SURE.off && ahead > SURE.ahead ? [a] : a.off < SURE.close && near.length <= SURE.most ? near : [];
    return { found: found.map(x => tunes[x.id]), why: found.length ? '' : 'unknown', off: a.off, ahead, list: m.list };
  }

  // ---- does a typed answer mean this tune? ----
  const plain = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), SMALL = new Set('the a an of to in on my is it by and der die das la le el o no from'.split(' '));
  const words = s => plain(s).split(' ').filter(w => w && !SMALL.has(w));
  const means = (answer, tune) => { const a = words(answer); return a.length > 0 && [tune.name, ...tune.also].some(n => { const w = words(n), hit = w.filter(x => a.includes(x)).length; return hit > 0 && hit / w.length >= .6 && hit / a.length >= .4; }); };

  return { RATE, STEP, FRAME, tunes, notes, slower, pitch, line, match, name, means, plain };
})();
if (typeof module !== 'undefined') module.exports = CORE;
