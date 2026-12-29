/* The try-out in a browser: it plays the phone and the server, with a made-up day and made-up people. The app's pages, its brain and the server's rules are the real ones.
   With ?part the page is a part of the one around it, and tells that one { height }, { top: true } to go back up to its start, and { holds: false }: a refresh loses nothing here. */
import { Spots, thank } from './server/spots.js'
import { Thanx, memory, box } from './server/thanx.js'
const MIN = 60e3, PART = document.documentElement.classList.contains('part'), bar = document.getElementById('try')
const at = (x, y) => ({ lat: 52.1 + y / 111195, lon: 5.1 + x / (111195 * Math.cos(52.1 * Math.PI / 180)), acc: 10 })
const hex = (n = 32) => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('')
const server = new Spots(), counter = new Thanx(memory())
let state = BRAIN.fresh(), t = Math.floor(Date.now() / MIN) * MIN, step = 'drive', real = Date.now(), note = '', folk = []

const event = e => {
  state = BRAIN.step(state, { tz: -new Date().getTimezoneOffset(), t, rnd: hex(), ...e })
  const call = BRAIN.want(state).call
  if (call && e.type !== 'reply') { const r = server[call.url.slice(5)](JSON.parse(call.body), '6me', t); event({ type: 'reply', n: call.n, status: r.error ? 400 : 200, body: r }) }
}
const up = () => { PHONE.now({ state, clock: t, allowed: { notify: 'yes', motion: 'yes', location: 'always' } }); paint() }

/* The others: whoever left is followed by someone new somewhere else. */
const PLACES = [[260, 180], [-380, 90], [120, -300], [-90, 420], [420, -150], [-520, -330], [610, 240], [-240, -560], [330, 520], [-650, 260]]
let next = 0
const one = (wait, coming) => { const id = hex(16), [x, y] = PLACES[next++ % PLACES.length], s = { id, key: hex(16), ...at(x, y), from: t + wait * MIN, until: t + (wait + 12) * MIN, free: wait === 0 }; delete s.acc; folk.push(s); server.give(s, '6' + id, t); if (coming) server.come({ id, mine: hex(16), in: 3 }, '6p', t) }
const others = () => { server.clean(t); folk = folk.filter(s => server.all.has(s.id)); const wait = [0, 3, 7, 11, 14, 22]; for (let i = folk.length; i < 6; i++) one(next < 6 ? wait[next] : 4 + next * 7 % 20, next % 3 === 1) }

const go = ms => { t += ms }
const walk = (from, to, until) => { const n = Math.ceil(Math.abs(from - to) / 6.75); for (let i = 1; i <= n; i++) { go(5000); event({ type: 'fix', ...at(from + (to - from) * i / n, 0) }); if (until?.()) return } }
const away = () => state.car && state.here ? BRAIN.metres(state.car, state.here) : 0
const STEPS = {
  drive: () => { event({ type: 'motion', kind: 'car' }); for (let i = 40; i >= 0; i--) { go(5000); event({ type: 'fix', ...at(0, i * 45) }) } },
  park: () => { go(5000); event({ type: 'motion', kind: 'walk' }); walk(0, 70, () => state.car) },
  stay: () => { if (state.ask) event({ type: 'answer', to: state.ask.id, say: 'yes' }); walk(away(), 450); event({ type: 'motion', kind: 'still' }); for (let i = 0; i < 24; i++) { go(5 * MIN); event({ type: 'fix', ...at(450, 0) }) } },
  back: () => { event({ type: 'motion', kind: 'walk' }); walk(away(), 5, () => state.ask) },
  coming: () => { server.come({ id: state.given.id, mine: hex(16), in: 3 }, '6p', t); walk(away(), 10, () => state.coming) },
  gone: () => { walk(away(), 3); event({ type: 'motion', kind: 'car' }); for (let i = 1; state.car && i < 20; i++) { go(5000); event({ type: 'fix', ...at(0, -i * 45) }) } },
  thanked: () => { go(4 * MIN); event({ type: 'tick' }); const b = state.boxes.at(-1); if (b) counter.store.put('box', box(b.id + b.key), '', 0) },
  later: () => { go(5 * MIN); event({ type: 'tick' }) }
}
const NAMES = () => ({ drive: LANG('Start the day again'), park: LANG('Park the car'), stay: LANG('Stay away for two hours'), back: LANG('Walk back to the car'), coming: LANG('Someone says they’re coming'), gone: LANG('Drive off'), thanked: LANG('Someone gets your spot'), later: LANG('Five minutes later') })
/* What can happen next follows from where the car is, so pressing anything in the app itself never leads to a dead end. */
const after = () => {
  if (document.body.dataset.page === 'find') return 'later'
  if (!state.car) return state.shared?.free || step === 'gone' && state.boxes.length ? 'thanked' : step === 'thanked' || step === 'gone' ? 'drive' : 'park'
  if (state.shared) return state.coming ? 'gone' : 'coming'
  if (state.phase === 'back') return 'gone'
  return state.phase === 'away' ? 'back' : 'stay'
}
const play = id => {
  note = ''; if (id === 'drive') state = { ...BRAIN.fresh(), words: state.words, thanx: state.thanx, askParked: state.askParked }
  STEPS[id](); if (id !== 'later') step = id; others(); if (id !== 'later') SCREENS.go('car'); up(); if (id === 'later') FINDER.look()
}

/* In braces, never as the last word of an arrow function: Safari then forgets which page a message came from. */
const tell = what => { if (PART) parent.postMessage(what, '*') }
const make = (tag, more, ...kids) => { const e = Object.assign(document.createElement(tag), more); e.append(...kids); return e }
let shown = ''
const paint = () => {
  const page = document.body.dataset.page, asks = page === 'car' && state.ask?.id === 'heading', id = page === 'car' || page === 'find' ? after() : null, says = `${page} ${id} ${asks} ${note}`
  if (says === shown) return
  shown = says
  bar.replaceChildren(make('p', {}, make('b', { textContent: LANG('Try-out') }), ' ', note || LANG('The trip, the spots and the people are made up.')))
  if (asks) {
    const ask = BRAIN.want(state).asks[0], say = (text, what, main) => make('button', { type: 'button', textContent: text, className: main ? 'main' : '', onclick: () => { event({ type: 'answer', to: ask.id, say: what }); up() } })
    bar.append(make('div', { className: 'ask' }, make('b', { textContent: ask.title }), make('p', { textContent: ask.body }), make('div', { className: 'pair' }, say(ask.yes, 'yes', true), say(ask.no, 'no')), make('p', { className: 'small', textContent: LANG('On your phone, this question comes as a notification.') })))
  }
  if (id && !asks) bar.append(make('button', { type: 'button', textContent: NAMES()[id], onclick: () => play(id) }))
}
const take = m => {
  if (m.net) {
    const { n, path, body: b } = m.net, say = body => PHONE.answer(n, body)
    if (path === 'was') return thank(server.was(b, '6me', t), b, one => counter.pass(one, t)).then(say)
    return Promise.resolve(path === 'look' ? server.look(b.cells, '6me', t) : path === 'start' ? counter.start(b, '6' + hex(4), t) : path === 'about' || path === 'take' ? counter[path](b) : server[path](b, '6me', t)).then(say)
  }
  if (m.directions) { note = LANG('On your phone, this opens the map.'); return paint() }
  if (m.event?.type === 'forget') return play('drive')
  if (m.event) { event({ ...m.event, t }); up() }
}
const waited = window.TRYOUT || []
window.TRYOUT = { push: take }
STEPS.drive(); others()
waited.forEach(take); up(); SCREENS.go('find'); document.documentElement.classList.add('ready')

/* The clock goes on as on a wall. */
setInterval(() => { if (document.hidden) { real = Date.now(); return } go(Date.now() - real); real = Date.now(); event({ type: 'tick' }); others(); up() }, 5000)
let was = document.body.dataset.page
new MutationObserver(() => { const now = document.body.dataset.page; if (now === was) return; was = now; note = ''; paint(); tell({ top: true }) }).observe(document.body, { attributes: true, attributeFilter: ['data-page'] })
new ResizeObserver(() => { tell({ height: document.body.offsetHeight }) }).observe(document.body); tell({ holds: false })
