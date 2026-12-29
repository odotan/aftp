/* Decides everything: where the car stands, when someone is walking back to it, what to ask.
   It runs on the phone, asks nobody anything and keeps no clock: each event brings its time (UTC, in ms).
   step(state, event) gives the next state. want(state) says what the phone should be doing now. */
var BRAIN = (() => {
  const MIN = 60e3
  const SET = {
    askAhead: 7 * MIN,      // ask once the walk to the car is this short
    carRing: 1200,          // metres around the car
    stayRing: 120,          // metres around the place where someone stays
    near: 1500,             // closer to the car than this, keep watching
    settle: 5 * MIN,        // this long in one place counts as staying
    approach: 60,           // metres closer to the car before it asks
    detour: 1.3,            // streets are longer than a straight line
    walk: 1.3,              // metres a second, until the real speed is known
    hold: 10 * MIN,         // how long a spot stays announced after the time given
    sharedFor: 3 * MIN,     // how long it stays once the car has gone
    sameCar: 150,           // driving off from within this distance is this car
    samePlace: 150,         // two parkings within this distance are one place
    keep: 60,               // stays remembered, on the phone only
    beat: 30e3,             // a spot that stands is told again this often
    wait: 20e3              // how long an answer from the server may take
  }
  const WORDS = {
    parkedTitle: 'Did you park here?', parkedBody: 'I’ll keep the place on this phone.', parkedYes: 'Yes', parkedNo: 'Not my car',
    movedTitle: 'Did you move your car?', movedBody: 'If it’s here now, I’ll keep the new place.', movedYes: 'Yes, it’s here', movedNo: 'No',
    headingTitle: 'Heading out?', headingBody: 'You’re about {n} min from your car. Say yes, and the spot shows as about to be free.',
    planBody: 'You usually leave about now. Say yes, and the spot shows as about to be free.',
    saidBody: 'This is about the time you gave. Say yes, and the spot shows as about to be free.',
    headingYes: 'Yes, I’m leaving', headingNo: 'Not now',
    comingTitle: 'Someone is coming', comingBody: 'They’re about {n} min from your spot.'
  }

  const metres = (a, b) => {
    const k = Math.PI / 180, x = (b.lon - a.lon) * k * Math.cos((a.lat + b.lat) / 2 * k), y = (b.lat - a.lat) * k
    return Math.hypot(x, y) * 6371000
  }
  const spot = f => ({ lat: f.lat, lon: f.lon, acc: Math.round(f.acc || 0) })
  const fresh = () => ({ v: 1, phase: 'idle', t: 0, car: null, stay: null, track: [], drive: null, ride: false, ask: null, plan: null, shared: null, quiet: false, moved: null, given: null, out: null, calls: 0, pause: 0, coming: 0, soon: null, note: null, boxes: [], thanx: null, past: [], askParked: true, words: {} })
  const median = a => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1] }
  const onFoot = k => k === 'walk' || k === 'run'

  const pace = (a, b) => metres(a, b) / Math.max(1, (b.t - a.t) / 1000)
  /* Where the driving ended: the last stretch of about 15 seconds that was faster than anyone walks. */
  const stopped = trail => {
    for (let j = trail.length - 1; j > 0; j--) {
      let i = j; while (i > 0 && trail[j].t - trail[i].t < 14e3) i--
      if (trail[j].t - trail[i].t >= 9e3 && metres(trail[i], trail[j]) > 3 * (trail[j].t - trail[i].t) / 1000 + (trail[i].acc + trail[j].acc) / 2) {
        const rest = trail.slice(j, j + 3)
        return { t: trail[j].t, lat: median(rest.map(f => f.lat)), lon: median(rest.map(f => f.lon)), acc: trail[j].acc }
      }
    }
    return null
  }

  /* The usual time of leaving this place, from at least three earlier stays that agree within 40 minutes. */
  const usual = (past, car) => {
    const DAY = 1440, off = car.tz || 0, local = t => (Math.floor(t / MIN) + off)
    const day = t => Math.floor(local(t) / DAY + 4) % 7, weekend = t => (day(t) === 6 || day(t) === 0)
    const like = past.filter(p => metres(p, car) < SET.samePlace && weekend(p.from) === weekend(car.t))
    if (like.length < 3) return null
    const start = local(car.t) - local(car.t) % DAY
    const ends = like.map(p => local(p.to) - (local(p.from) - local(p.from) % DAY)), m = median(ends)
    if (median(ends.map(e => Math.abs(e - m))) > 20) return null
    const at = (start + m - off) * MIN
    return at > car.t + 10 * MIN ? at : null
  }

  const park = (s, t, place, by) => {
    s.phase = 'parked'
    s.car = { ...place, t, tz: s.tz || 0, sure: by === 'you' }
    s.drive = null; s.stay = null; s.track = []; s.shared = null; s.quiet = false
    const at = usual(s.past, s.car)
    s.plan = at ? { at, by: 'usual' } : null
    s.ask = s.askParked && by !== 'you' ? { id: 'parked', t, until: t + 30 * MIN } : null
  }
  const left = (s, t) => {
    if (s.car && t - s.car.t > 10 * MIN) s.past = [...s.past, { lat: s.car.lat, lon: s.car.lon, from: s.car.t, to: t }].slice(-SET.keep)
    if (s.shared) s.shared = { ...s.shared, from: Math.min(s.shared.from, t), until: t + SET.sharedFor, free: true }
    s.phase = 'driving'; s.car = null; s.stay = null; s.track = []; s.ask = null; s.plan = null; s.quiet = false
  }
  const heading = (s, t, d, speed) => {
    const eta = d * SET.detour / speed
    s.eta = t + eta * 1000
    if (!s.quiet && !s.shared && eta * 1000 <= SET.askAhead && s.ask?.id !== 'heading') s.ask = { id: 'heading', t, until: t + 20 * MIN, n: Math.max(1, Math.round(eta / 60)) }
    if (s.shared && !s.shared.free) s.shared = { ...s.shared, from: s.eta, until: s.eta + SET.hold }
  }

  const on = {
    motion(s, e) {
      if (e.sure === 0) return
      const was = s.kind
      s.kind = e.kind; if (was !== e.kind) s.since = e.t
      if (e.kind === 'car') {
        if (s.phase === 'driving') { if (s.drive) s.drive.stop = null; return }
        if (!s.car) { s.phase = 'driving'; s.drive = { t: e.t, stop: null }; return }
        s.maybe = e.t
      } else {
        s.maybe = null
        if (s.phase === 'driving' && s.drive && !s.drive.stop) s.drive.stop = e.t
        if (s.ride) {
          const end = stopped(s.drive.trail)
          if (end && s.drive.unsure && s.askParked && metres(end, s.car) > 300) { s.moved = { ...spot(end), t: end.t }; s.ask = { id: 'moved', t: e.t, until: e.t + 30 * MIN } }
          s.ride = false; s.drive = null; s.phase = 'out'; s.outT = e.t; s.track = []
        }
      }
    },
    fix(s, e) {
      if (!(e.acc <= 200)) return
      const here = spot(e); s.here = { ...here, t: e.t }
      if (s.phase === 'driving') {
        const d = s.drive ||= { t: e.t, stop: null }
        if (e.acc > 65) return
        d.trail = [...(d.trail || []), { ...here, t: e.t }].filter(f => e.t - f.t <= 15 * MIN).slice(-200)
        const end = stopped(d.trail)
        if (!end) return
        const stop = Math.min(d.stop || end.t, end.t), waited = e.t - end.t, gone = metres(end, here)
        if (s.kind === 'car' && waited < 12 * MIN) return
        if ((onFoot(s.kind) && waited >= 40e3 && gone > 30) || (onFoot(s.kind) && waited >= 2 * MIN) || waited >= 12 * MIN) park(s, stop, spot(end))
        return
      }
      if (!s.car) return
      const far = metres(s.car, here)
      const away = s.nearT && e.t - s.nearT < 4 * MIN && far > SET.sameCar && stopped(s.track.filter(f => f.t >= s.nearT))
      if (away && !s.ride) { left(s, s.nearT); s.drive = { t: s.nearT, stop: null, trail: [{ ...here, t: e.t }] }; return }
      if (s.maybe && !s.ride) {
        if (far < SET.sameCar) s.nearT = e.t
        else if (s.nearT && e.t - s.nearT < 4 * MIN) { const t = s.nearT; left(s, t); s.drive = { t, stop: null, trail: [{ ...here, t: e.t }] }; return }
        else if (far > 300) { s.ride = true; s.drive = { t: e.t, trail: [], unsure: !s.stay || metres(s.car, s.stay) < SET.near } }
      }
      if (far < SET.sameCar) s.nearT = e.t
      if (s.ride) { s.drive.trail = [...s.drive.trail, { ...here, t: e.t }].slice(-200); return }
      const start = s.track[0]
      s.track = [...s.track, { ...here, t: e.t, d: far }].filter(f => e.t - f.t <= 20 * MIN).slice(-60)
      const calm = s.track.filter(f => e.t - f.t <= SET.settle)
      const still = s.track[0] && e.t - s.track[0].t >= SET.settle && calm.length && calm.every(f => metres(f, here) < 45 + f.acc / 2)
      if (still || (s.kind === 'still' && e.t - s.since >= SET.settle)) return settle(s, here, e.t)
      if (s.phase === 'parked') return
      if (!start) return
      const last = s.track.filter(f => e.t - f.t <= 100e3), high = Math.max(...s.track.map(f => f.d)), a = last[0], b = last[last.length - 1]
      const p = b.t - a.t >= MIN ? pace(a, b) : 0, speed = p > 0.8 && p < 1.8 ? p : SET.walk
      const closer = high - far, coming = closer >= Math.min(SET.approach, high * 0.35) && b.d <= a.d
      if (coming && s.kind !== 'car') { s.phase = 'back'; heading(s, e.t, far, speed) }
      else if (s.phase === 'back' && far > Math.min(...s.track.map(f => f.d)) + (s.nearT && e.t - s.nearT < 4 * MIN ? 300 : 120)) { s.phase = 'out'; s.eta = null; if (s.ask?.id === 'heading') s.ask = null; if (s.shared && !s.shared.free) s.shared = null }
    },
    still(s, e) { if (s.car && s.here && s.phase !== 'driving') settle(s, s.here, e.t); s.kind = 'still' },
    ring(s, e) {
      if (!s.car) return
      if (e.way === 'out' && e.id === 'stay' && s.phase === 'away') { s.phase = 'out'; s.track = s.stay ? [{ ...s.stay, t: e.t, d: metres(s.car, s.stay) }] : []; s.outT = e.t }
      if (e.way === 'in' && e.id === 'car' && (s.phase === 'away' || s.phase === 'out')) { s.phase = 'out'; s.outT = e.t; s.track = [{ ...s.car, acc: 0, t: e.t, d: SET.carRing }] }
    },
    answer(s, e) {
      const id = e.to || s.ask?.id
      if (s.ask?.id === id) s.ask = null
      if (id === 'moved') { const m = s.moved; s.moved = null; if (e.say === 'yes' && m) { left(s, m.t - 5 * MIN); s.shared = null; park(s, m.t, spot(m), 'you') } return }
      if (id === 'parked') { if (e.say === 'yes') { if (s.car) s.car.sure = true } else { const { past, words, askParked, given, calls, boxes, thanx } = s; Object.assign(s, fresh(), { past, words, askParked, given, calls, boxes, thanx }) } return }
      if (!s.car) return
      if (e.say === 'yes') { const from = Math.max(e.t, s.eta || (s.plan && s.plan.at) || e.t); s.shared = { lat: s.car.lat, lon: s.car.lon, from, until: from + SET.hold, free: false }; s.car.sure = true; s.plan = null }
      else { s.quiet = true; if (s.plan && s.plan.at < e.t + 20 * MIN) s.plan = null }
    },
    here(s, e) { const f = e.lat != null ? e : s.here; if (f) park(s, e.t, spot(f), 'you') },
    leaving(s, e) { if (s.car) { s.plan = e.at ? { at: e.at, by: 'you' } : null; s.quiet = false } },
    withdraw(s) { s.shared = null; s.quiet = true },
    forget(s) { const { words, askParked, given, calls, thanx } = s; Object.assign(s, fresh(), { words, askParked, given, calls, thanx }) },
    /* The server answered, or nobody did (status 0). */
    reply(s, e) {
      const out = s.out
      if (!out || e.n !== out.n) return
      s.out = null
      if (e.status !== 200) { s.pause = e.t + (e.status === 0 || e.status >= 500 ? 10e3 : MIN); return }
      if (out.path === 'back') { s.given = null; return }
      if (!s.given || out.body.id !== s.given.id) return
      Object.assign(s.given, { t: e.t, from: out.body.from, until: out.body.until, free: out.body.free, ok: true })
      const n = e.body && Number.isInteger(e.body.coming) ? e.body.coming : 0
      s.soon = n ? Math.max(1, e.body.soon || 1) : null
      if (!s.shared || !n) s.note = null
      else if (n > s.coming && !s.shared.free) s.note = { t: e.t, n: s.soon }
      s.coming = n
    },
    settings(s, e) { if ('askParked' in e) s.askParked = !!e.askParked },
    /* The wallet of thanx.js, kept as it is, and the boxes that need no more looking. */
    thanx(s, e) { if (e.wallet) s.thanx = e.wallet; if (e.drop) s.boxes = s.boxes.filter(b => !e.drop.includes(b.id)) },
    words(s, e) { s.words = { ...e.words } },
    tick() {}
  }
  const settle = (s, here, t) => {
    if (s.phase === 'back' && metres(s.car, here) < 80) { s.track = s.track.slice(-1); return }
    if (s.phase !== 'away') s.quiet = false
    s.phase = 'away'; s.stay = here; s.eta = null
    s.track = [{ ...here, t, d: metres(s.car, here) }]
    if (s.ask?.id === 'heading' && !s.ask.plan) s.ask = null
    if (s.shared && !s.shared.free && s.shared.from < t) s.shared = null
  }

  /* Keeps the server at what was said here. The same call tells a spot, changes its time and says that it still stands. */
  const tell = (s, e) => {
    const now = announce(s), g = s.given
    if (!now) { s.coming = 0; s.soon = null; s.note = null }
    if (g && g.until && g.until <= e.t && !now) s.given = null
    if (!api.server || (s.out && e.t - s.out.t < SET.wait) || e.t < s.pause) return
    const call = (path, body) => { s.out = { n: ++s.calls, t: e.t, path, body } }
    if (s.given && (!now || metres(s.given, now) > 20)) { if (s.given.sent) call('back', { id: g.id, key: g.key, lat: g.lat, lon: g.lon }); else s.given = null; return }
    if (!now) return
    if (!s.given) { if (!/^[0-9a-f]{64}$/.test(e.rnd || '')) return; s.given = { id: e.rnd.slice(0, 32), key: e.rnd.slice(32), lat: now.lat, lon: now.lon, t: 0 } }
    const h = s.given, due = !h.t || h.free !== now.free || e.t - h.t >= SET.beat || (Math.abs(h.from - now.from) >= MIN && e.t - h.t >= 10e3)
    if (due) { if (!h.sent) s.boxes = [...s.boxes, { id: h.id, key: h.key, t: e.t }].slice(-10); h.sent = true; h.until = now.until; call('give', { id: h.id, key: h.key, ...now }) }
  }

  const step = (state, e) => {
    const s = { ...fresh(), ...JSON.parse(JSON.stringify(state || {})) }
    if (typeof e.t !== 'number' || !on[e.type]) return s
    s.t = Math.max(s.t, e.t); if (typeof e.tz === 'number') s.tz = e.tz
    if (s.ask && s.ask.until < e.t) s.ask = null
    if (s.shared && s.shared.until < e.t) s.shared = null
    on[e.type](s, e)
    if (s.plan && s.car && !s.shared && !s.quiet && !s.ask && s.plan.at - 5 * MIN <= e.t && e.t < s.plan.at + 15 * MIN) s.ask = { id: 'heading', t: s.plan.at - 5 * MIN, until: s.plan.at + 20 * MIN, plan: s.plan.by }
    if (s.plan && e.t >= s.plan.at + 15 * MIN) s.plan = null
    if (s.phase === 'out' && s.outT && e.t - s.outT > 30 * MIN && s.here) { s.outT = null; settle(s, s.here, e.t) }
    tell(s, e)
    return s
  }

  /* What the phone should be doing. It compares this with what it's doing and changes only the difference. */
  const want = s => {
    const w = { ...WORDS, ...s.words }, fill = (t, n) => t.replace('{n}', n), rings = []
    let watch = null
    if (s.phase === 'driving') watch = 'drive'
    else if (s.car) {
      const far = s.stay ? metres(s.car, s.stay) : 0
      rings.push({ id: 'car', lat: s.car.lat, lon: s.car.lon, r: SET.carRing })
      if (s.phase === 'away' && s.stay) rings.push({ id: 'stay', lat: s.stay.lat, lon: s.stay.lon, r: SET.stayRing })
      watch = s.ride || s.maybe ? 'walk' : s.phase === 'away' ? (far <= SET.near ? 'rest' : null) : 'walk'
    }
    const asks = [], card = (id, at, title, body, yes, no) => asks.push({ id, at, title, body, yes, no })
    if (s.ask?.id === 'parked') card('parked', s.ask.t, w.parkedTitle, w.parkedBody, w.parkedYes, w.parkedNo)
    if (s.ask?.id === 'moved') card('moved', s.ask.t, w.movedTitle, w.movedBody, w.movedYes, w.movedNo)
    const body = by => by === 'you' ? w.saidBody : w.planBody
    if (s.ask?.id === 'heading') card('heading', s.ask.t, w.headingTitle, s.ask.plan ? body(s.ask.plan) : fill(w.headingBody, s.ask.n), w.headingYes, w.headingNo)
    else if (s.plan && s.car && !s.shared && !s.quiet) card('heading', s.plan.at - 5 * MIN, w.headingTitle, body(s.plan.by), w.headingYes, w.headingNo)
    if (s.note) card('coming', s.note.t, w.comingTitle, fill(w.comingBody, s.note.n))
    return { rings, watch, asks, shared: s.shared, call: s.out && api.server ? { n: s.out.n, url: api.server + s.out.path, body: JSON.stringify(s.out.body) } : null }
  }
  /* What leaves the phone after a yes, and nothing else. */
  const announce = s => s.shared ? { lat: +s.shared.lat.toFixed(5), lon: +s.shared.lon.toFixed(5), from: Math.round(s.shared.from / MIN) * MIN, until: Math.round(s.shared.until / MIN) * MIN, free: s.shared.free } : null

  /* For the shells: text in, text out. */
  const run = (state, event) => { const s = step(JSON.parse(state || '{}'), JSON.parse(event)); return JSON.stringify({ state: s, want: want(s) }) }

  /* The address of the server that passes spots on, ending in a slash. While it's empty, nothing leaves the phone.
     thanxKey is the public half of the key that marks thanx: once it's written here, a server that uses another one is noticed. */
  const api = { server: '', thanxKey: '', run, fresh, step, want, announce, metres, SET, WORDS }
  return api
})()
if (typeof module !== 'undefined') module.exports = BRAIN
