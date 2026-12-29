// node --test tests/
const test = require('node:test'), is = require('node:assert'), C = require('../core.js');
const tune = name => C.tunes.find(t => t.name === name);
// a made-up hummer: another key, another speed, notes a little off, slides, a shaking voice and some noise. The numbers come from a fixed row, so every run is the same.
function hum(part, { seconds = 9, off = .2, up = -9, speed = .42, seed = 7 } = {}) {
  let s = seed, phase = 0, t = 0, was = null; const next = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648 - .5, out = new Float32Array(Math.floor(seconds * C.RATE)), each = part.long / part.list.length;
  for (const [n, long] of part.list) {
    const to = n + up + next() * off * 2, end = Math.min(seconds, t + long / each * speed * (1 + next() * .2));
    for (let i = Math.floor(t * C.RATE); i < Math.floor(end * C.RATE); i++) { const u = i / C.RATE - t, m = (was === null ? to : was + (to - was) * Math.min(1, u / .07)) + .2 * Math.sin(35 * u); phase += 2 * Math.PI * 440 * 2 ** ((m - 69) / 12) / C.RATE; out[i] = .2 * Math.sin(phase) + .08 * Math.sin(2 * phase) + next() * .02; }
    was = to; t = end; if (t >= seconds) break;
  }
  return out.subarray(0, Math.floor(t * C.RATE));
}
test('a clear tone is heard at its height', () => { const x = new Float32Array(C.RATE).map((_, i) => .3 * Math.sin(2 * Math.PI * 220 * i / C.RATE)); is.ok(Math.abs(C.pitch(x) - 57) < .1); });
test('silence and noise have no height', () => { is.equal(C.pitch(new Float32Array(512)), null); let s = 3; is.equal(C.pitch(new Float32Array(512).map(() => ((s = (s * 16807) % 2147483647) / 2147483647 - .5) * .4)), null); });
test('notes: keys, octaves, lengths', () => { is.deepEqual(C.notes('F3/2c,B/2', -1), [[65, 1.5], [60, 1], [70, .5]]); is.deepEqual(C.notes('F=F^G', 1).map(n => n[0]), [66, 65, 68]); });
test('every tune can be hummed from its beginning', () => { for (const t of C.tunes) { is.ok(t.parts.every(p => p.list.length > 5 && p.list.every(([n, l]) => n > 40 && n < 100 && l > 0)), t.name); is.ok(t.by && t.kind, t.name); } });
for (const [name, more] of [['Greensleeves', {}], ['Ode to Joy', { up: -20, speed: .3 }], ['Korobeiniki', { up: 2.4, speed: .5 }], ['Silent Night', { seconds: 12, off: .4 }], ['Für Elise', { speed: .25 }]]) test('names a hummed one: ' + name, () => {
  const x = hum(tune(name).parts[0], more), high = new Float32Array(x.length * 4).map((_, i) => x[i >> 2]);
  is.equal(C.name(C.line(high, C.RATE * 4)).found[0]?.name, name);
});
test('says so when it doesn’t know a tune', () => { const t = tune('Swan Lake'), r = C.name(C.line(hum(t.parts[0]), C.RATE), t.id); is.equal(r.found.length, 0); is.equal(r.why, 'unknown'); });
test('too short, or all on one note', () => { is.equal(C.name(Array(100).fill(60)).why, 'short'); is.equal(C.name(Array(400).fill(60)).why, 'flat'); is.equal(C.name([]).why, 'short'); });
test('typed answers', () => { const m = (a, n) => C.means(a, tune(n)); is.ok(m('fur elise', 'Für Elise') && m('tetris', 'Korobeiniki') && m('the swan lake by Tchaikovsky', 'Swan Lake') && m('brother john', 'Frère Jacques')); is.ok(!m('the', 'The Entertainer') && !m('silent river', 'Swan Lake') && !m('', 'Swan Lake')); });
