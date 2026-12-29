const test = require('node:test'), is = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path')
const CORE = require('../core.js'), HERE = { lat: 52.09, lon: 5.12 }, at = (x, y) => ({ lat: HERE.lat + y / 111195, lon: HERE.lon + x / (111195 * Math.cos(HERE.lat * Math.PI / 180)) })
const node = (id, x, y, tags) => ({ type: 'node', id, ...at(x, y), tags: { amenity: 'fast_food', ...tags } })

test('every way of writing it is found, and other food is not', () => {
  for (const n of ['Shawarma King', 'SHAWERMA', 'shwarma', 'Shoarma Huis', 'Schawarma', 'Chawarma', 'Shaurma №1', 'שווארמה', 'שוארמה', 'שאוורמה', 'שאורמה', 'شاورما', 'Шаурма', 'Шаверма', 'Шаворма']) is.equal(CORE.kind({ name: n }), 'shawarma', n)
  for (const n of ['Döner', 'Doener', 'Doner', 'Kebab', 'Kebap Haus', 'Кебаб']) is.equal(CORE.kind({ name: n }), 'like', n)
  for (const n of ['Pizza', 'Sharma', 'Showroom', 'Falafel', 'שמרית', 'Gyros']) is.equal(CORE.kind({ name: n }), null, n)
  is.equal(CORE.kind({ name: 'Ali', cuisine: 'falafel;shawarma' }), 'shawarma')
})
test('what is asked and what is kept fit each other', () => {
  const q = CORE.query({ lat: 52.123456, lon: 5.98765 }, 3000), words = new RegExp(/\["name"~"([^"]+)"/.exec(q)[1], 'i')
  is.ok(q.includes('around:3000,52.123,5.988')); is.ok(!q.includes('52.1234'))
  for (const n of ['Shawarma', 'shawerma', 'Shwarma', 'Shoarma', 'Schawarma', 'Chawarma', 'Shaurma', 'שווארמה', 'שוארמה', 'שאורמה', 'شاورما', 'Шаурма', 'Шаверма', 'Döner', 'Kebap']) is.ok(words.test(n), n)
})
test('an answer from the map', () => {
  const list = CORE.places({ elements: [node(1, 0, 100, { name: 'A Shawarma', 'website:menu': 'https://a.example/menu' }), { type: 'way', id: 2, center: at(0, 105), tags: { name: 'A Shawarma', cuisine: 'shawarma' } }, node(3, 0, 5, { name: 'Pizza' }), node(4, 50, 0, { cuisine: 'kebab' })] })
  is.deepEqual(list.map(p => [p.id, p.kind]), [['n1', 'shawarma'], ['n4', 'like']]); is.equal(list[0].menu, 'https://a.example/menu')
  is.throws(() => CORE.places({ elements: [], remark: 'runtime error: Query timed out' })); is.throws(() => CORE.places({}))
})
test('prices as people write them', () => {
  for (const [t, n] of [['32', 32], ['32.5', 32.5], ['32,50', 32.5], ['1.200', 1200], ['1,200.50', 1200.5], ['25000', 25000], ['٣٢٫٥', 32.5], ['€ 7,50', 7.5]]) is.equal(CORE.amount(t), n, t)
  is.equal(CORE.amount('1.250', 'KWD'), 1.25); is.equal(CORE.amount('1.250', 'EUR'), 1250)
  for (const t of ['', 'abc', '0', '1.2.3', '-']) is.equal(CORE.amount(t), null, t)
})
test('the four ways to sort', () => {
  const found = CORE.places({ elements: [node(1, 100, 0, { name: 'Shawarma 1' }), node(2, 200, 0, { name: 'Shawarma 2' }), node(3, 300, 0, { name: 'Shawarma 3' }), node(4, 400, 0, { name: 'Döner 4' }), node(5, 5000, 0, { name: 'Shawarma 5' })] })
  const mine = CORE.fresh(); CORE.price(mine, found[2], 'pita', 7, 'EUR'); CORE.price(mine, found[1], 'pita', 9, 'EUR'); CORE.price(mine, found[0], 'pita', 1, 'USD'); CORE.mark(mine, found[1], 5); CORE.mark(mine, found[3], 3)
  const run = (sort, more) => CORE.board({ found, mine, reviews: { n4: [{ stars: 4 }], n1: [{ stars: null, text: 'x' }] }, here: HERE, r: 3000, sort, form: 'pita', cur: 'EUR', like: true, ...more })
  const order = b => b.rows.map(x => x.place.id).join()
  is.equal(order(run('far')), 'n1,n2,n3,n4'); is.equal(order(run('price')), 'n3,n2,n1,n4'); is.equal(run('price').known, 2); is.equal(order(run('quality')), 'n2,n4,n1,n3'); is.equal(order(run('reviews')), 'n4,n1,n2,n3'); is.equal(run('reviews').known, 1)
  is.equal(order(run('price', { cur: 'ILS' })), 'n3,n2,n1,n4')
  is.equal(order(run('far', { like: false })), 'n1,n2,n3'); is.equal(order(run('price', { form: 'plate' })), 'n1,n2,n3,n4')
})
test('a made-up price stands below every real one, and only where there is none', () => {
  const found = CORE.places({ elements: [1, 2, 3].map(i => node(i, i * 100, 0, { name: 'Shawarma ' + i })) }), mine = CORE.fresh(); CORE.price(mine, found[2], 'pita', 999, 'ILS')
  const run = more => CORE.board({ found, mine, here: HERE, r: 3000, sort: 'price', form: 'pita', cur: 'ILS', like: true, tests: true, ...more }), b = run()
  is.equal(b.known, 1); is.equal(b.rows[0].place.id, 'n3'); is.equal(b.rows[0].test, null); is.ok(b.rows[1].test.amount <= b.rows[2].test.amount); is.ok(b.rows.slice(1).every(x => x.price === null || x.price === undefined))
  is.deepEqual(CORE.sample('n1', 'pita', 'ILS'), CORE.sample('n1', 'pita', 'ILS')); is.equal(CORE.sample('n1', 'pita', 'JPY'), null); is.ok(run({ tests: false }).rows.every(x => !x.test)); is.equal(mine.prices.length, 1)
})
test('towns to pick from, in every script', () => {
  const lists = {}, dir = path.join(__dirname, '../towns'); for (const f of fs.readdirSync(dir)) new Function('SOURCES', fs.readFileSync(path.join(dir, f), 'utf8'))({ list: (s, t) => { lists[s] = CORE.towns(t) } })
  const first = (text, land) => CORE.suggest(lists[CORE.script(text)], text, land)[0], near = (t, lat, lon) => t && Math.abs(t.lat - lat) < .2 && Math.abs(t.lon - lon) < .2
  for (const [text, land, lat, lon] of [['תל א', 'IL', 32.08, 34.78], ['תל-אביב', 'IL', 32.08, 34.78], ['באר ש', 'IL', 31.25, 34.79], ['tel a', 'IL', 32.08, 34.78], ['munch', 'DE', 48.14, 11.58], ['são p', 'BR', -23.55, -46.63], ['القاه', 'EG', 30.04, 31.24], ['моск', 'RU', 55.75, 37.62], ['दिल्', 'IN', 28.65, 77.2], ['東京', 'JP', 35.69, 139.69], ['北京', 'CN', 39.9, 116.4]]) is.ok(near(first(text, land), lat, lon), text + ' ' + JSON.stringify(first(text, land)))
  is.equal(CORE.script('12'), null); is.deepEqual(CORE.suggest(lists.he, ' ', 'IL'), []); is.ok(CORE.suggest(lists.latin, 'a', 'IL').length === 6); is.ok(first('Eilat', 'IL').exact); is.ok(!first('Eila', 'IL').exact)
})
test('the newest price counts, whoever wrote it', () => {
  const p = { id: 'n1', name: 'S', ...HERE, kind: 'shawarma' }, mine = CORE.fresh(), other = CORE.fresh()
  CORE.price(mine, p, 'pita', 8, 'EUR', '2026-01-01'); CORE.price(other, p, 'pita', 9, 'EUR', '2026-02-01'); CORE.mark(other, p, 4)
  CORE.take(mine, CORE.unpack(CORE.pack(other))); is.equal(CORE.prices(mine, 'n1', 'pita')[0].amount, 9); is.equal(CORE.prices(mine, 'n1', 'pita')[0].friend, true); is.deepEqual(CORE.marks(mine, 'n1'), [4])
  CORE.take(mine, CORE.unpack(CORE.pack(other))); is.equal(CORE.prices(mine, 'n1').length, 2)
  CORE.price(mine, p, 'pita', 8.5, 'EUR', '2026-01-01'); is.equal(CORE.prices(mine, 'n1').length, 2)
})
test('the currency to start with, in every language', () => {
  const of = (lang, country, languages = ['en-US'], picked) => CORE.currency({ lang, country, languages, picked })
  for (const c of [null, 'IL', 'US', 'NL']) is.equal(of('he', c), 'ILS'); is.equal(of('ja', 'US'), 'JPY'); is.equal(of('hi', 'US'), 'INR')
  for (const l of ['en', 'es', 'pt', 'fr', 'de', 'ru', 'ar', 'zh']) { is.equal(of(l, 'IL'), 'ILS', l); is.equal(of(l, 'NL'), 'EUR', l); is.equal(of(l, null, ['nl-NL']), 'EUR', l); is.equal(of(l, 'IL', [], 'EUR'), 'EUR', l) }
  is.deepEqual(['en', 'es', 'pt', 'fr', 'de', 'ru', 'ar', 'zh'].map(l => of(l, null, ['x'])), ['USD', 'EUR', 'BRL', 'EUR', 'EUR', 'RUB', 'USD', 'CNY']); is.equal(of('he', 'IL', [], 'USD'), 'USD')
  for (const [z, c] of [['Asia/Jerusalem', 'IL'], ['Europe/Berlin', 'DE'], ['Asia/Dubai', 'AE'], ['America/New_York', 'US'], ['Nowhere/Here', null]]) is.equal(CORE.clock(z), c, z)
  const m = CORE.fresh(); CORE.price(m, { id: 'n1', name: 'S', ...HERE, kind: 'shawarma' }, 'pita', 7, 'USD'); is.equal(m.cur, undefined)
})
test('prices that everyone shares: the cheapest on the newest menu, unless you paid something later', () => {
  const day = n => new Date(Date.now() - n * CORE.DAY).toISOString().slice(0, 10), p = { id: 'n1', name: 'S', ...HERE, kind: 'shawarma' }, mine = CORE.fresh()
  const shared = { n1: [['Big', 'pita', 9, 'EUR', day(20), 2], ['Small', 'pita', 7, 'EUR', day(22), 1], ['Old', 'pita', 3, 'EUR', day(60), 1], ['Cola', 'other', 2, 'EUR', day(1), 1], ['', 'pita', 9, 'EUR', day(20), 1], ['bad', 'pita', -1, 'EUR', day(1)], null] }
  is.equal(CORE.best(mine, shared, 'n1', 'pita').dish, 'Small'); is.equal(CORE.best(mine, shared, 'n1', 'roll'), null); is.equal(CORE.best(mine, undefined, 'n1', 'pita'), null); is.deepEqual(CORE.shelf(shared, 'n1').map(x => x.dish), ['Old', 'Small', 'Big', 'Cola'])
  CORE.price(mine, p, 'pita', 8, 'EUR', day(40)); is.equal(CORE.best(mine, shared, 'n1', 'pita').amount, 7); CORE.price(mine, p, 'pita', 8, 'EUR', day(2)); is.equal(CORE.best(mine, shared, 'n1', 'pita').amount, 8)
  const b = CORE.board({ found: [p, { ...p, id: 'n2' }], mine: CORE.fresh(), shared, here: HERE, r: 3000, sort: 'price', form: 'pita', cur: 'EUR', like: true }); is.equal(b.known, 1); is.equal(b.rows[0].price.amount, 7)
  const more = CORE.join(shared, 'n1', 'EUR', [{ dish: 'Small', form: 'pita', amount: 7.5 }]); is.equal(CORE.shelf(more, 'n1').find(x => x.dish === 'Small').amount, 7.5); is.equal(shared.n1.length, 7)
})
test('the squares around a spot', () => {
  is.equal(CORE.cell({ lat: 52.09, lon: 5.12 }), '208,20'); is.equal(CORE.cell({ lat: -33.9, lon: -70.6 }), '-136,-283'); const c = CORE.cells(HERE, 10000); is.ok(c.includes('208,20') && c.length <= 9); is.ok(CORE.cells({ lat: 89.9, lon: 179.99 }, 10000).length <= 9)
})
test('the map is left alone after a busy answer, longer each time', () => {
  const min = r => (r.until - 0) / 60e3; let r = CORE.rest(null, '', 0); is.equal(min(r), 1); r = CORE.rest(r, '', 60e3); is.equal(min(r), 6); r = CORE.rest(r, '', 360e3); is.equal(min(r), 26); r = CORE.rest(r, '', 26 * 60e3); is.equal(min(r), 86); is.equal(min(CORE.rest(r, '', 86 * 60e3)), 146)
  is.equal(min(CORE.rest(null, 'runtime error: Your address is blocked for 6.5 hours because', 0)), 390); is.equal(CORE.rest(r, '', 86 * 60e3 + 7 * 3600e3).n, 0)
  is.throws(() => CORE.places({ elements: [], remark: 'runtime error: blocked for 2 hours' }), e => e.text.includes('2 hours'))
})
test('a list in a link keeps every script and refuses what is broken', () => {
  const m = CORE.fresh(); CORE.price(m, { id: 'n1', name: 'שווארמה <b>&"\' 沙威玛', ...HERE, kind: 'shawarma' }, 'roll', 32.5, 'EUR')
  is.equal(CORE.unpack(CORE.pack(m)).places.n1.name, 'שווארמה <b>&"\' 沙威玛')
  const code = x => Buffer.from(JSON.stringify(x)).toString('base64url')
  for (const bad of ['', '%%%', code([2, 'abcdefgh', []]), code([1, 'abcdefgh', [['__proto__', 'x', 1, 1, 0, 0]]]), code([1, 'abcdefgh', [['n1', {}, 1, 1, 0, 0]]]), code([1, 'abcdefgh', [['n1', 'x', 900, 1, 0, 0]]]), code([1, '__proto__', []])]) is.equal(CORE.unpack(bad), null)
  is.deepEqual(CORE.unpack(code([1, 'abcdefgh', [['n1', 'x', 1, 1, 0, 9, [0, -5, 'EUR', '2026-01-01'], [0, 5, 'eur', '2026-01-01'], [9, 5, 'EUR', '2026-01-01'], [0, 5, 'EUR', '2999-01-01']]]])).prices, [])
})
test('open reviews: signed ones only, at the right place', async () => {
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']), b64 = b => Buffer.from(b).toString('base64'), url = s => Buffer.from(s).toString('base64url')
  const kid = `-----BEGIN PUBLIC KEY-----${b64(await crypto.subtle.exportKey('spki', pair.publicKey))}-----END PUBLIC KEY-----`
  const sign = async p => { const t = url(JSON.stringify({ alg: 'ES256', kid })) + '.' + url(JSON.stringify(p)); return t + '.' + url(new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, pair.privateKey, Buffer.from(t)))) }
  const good = await sign({ sub: `geo:${HERE.lat},${HERE.lon}?q=Shawarma%20One&u=30`, rating: 75, opinion: 'Crisp', iat: 1700000000 }), bad = good.split('.'); bad[1] = url(JSON.stringify({ sub: 'geo:52.09,5.12?q=Shawarma One', rating: 100 }))
  const asked = [], context = vm.createContext({ CORE, crypto, atob, TextDecoder, TextEncoder, URLSearchParams, Uint8Array, AbortSignal, Error, Object, JSON, LANG: { now: 'en' }, fetch: async (u, o) => { asked.push([u, o]); return { ok: true, text: async () => JSON.stringify({ reviews: [{ jwt: good }, { jwt: bad.join('.') }, { jwt: 'x' }] }) } } })
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../sources.js'), 'utf8') + ';this.S = SOURCES', context)
  const list = await context.S.reviews(HERE, 3000); is.equal(list.length, 1); is.equal(list[0].rating, 75); is.match(decodeURIComponent(asked[0][0]), /sub=geo:52\.09,5\.12\?u=3000/)
  const all = [{ id: 'n1', ...HERE, name: 'Shawarma One' }, { id: 'n2', ...at(20, 0), name: 'Other' }, { id: 'n3', ...at(900, 0), name: 'Shawarma One' }], out = CORE.reviewed(list, all)
  is.deepEqual(Object.keys(out), ['n1']); is.equal(out.n1[0].stars, 4)
})
test('on the round map no number covers another, and the distance stands where it’s free', () => {
  for (const list of [[[4, 40], [22, 58], [24, 62], [-30, 60], [-24, 82], [-8, 90]], Array(9).fill([0, 0]), Array(9).fill([80, 90])]) {
    const out = CORE.spread(list.map(([x, y]) => ({ x, y, big: true })), 33, 124), at = CORE.room(out, 62, 26)
    out.forEach((a, i) => { const r = Math.hypot(a.x, a.y); is.ok(r > 32.9 && r < 124.1, r); out.slice(0, i).forEach(b => is.ok(Math.hypot(a.x - b.x, a.y - b.y) > 26, JSON.stringify([a, b]))) })
    is.ok(!('free' in at), JSON.stringify(at)); is.ok(Math.abs(Math.hypot(at.x, at.y) - 62) < .01)
  }
  is.deepEqual(CORE.spread([{ x: 40, y: 0, big: true }, { x: 41, y: 0 }], 33, 124).map(d => d.x), [40, 41]); is.deepEqual(CORE.room([], 62, 26), { x: 0, y: 62 })
})
test('the name of a place is words, and no address on the web', () => {
  for (const [from, to] of [['  Shawarma   Eli ', 'Shawarma Eli'], ['שווארמה 24', 'שווארמה 24'], ['Dr. Shawarma', 'Dr. Shawarma'], ['St. J.B. Grill', 'St. J.B. Grill'], ['bad.example', null], ['see www.x', null], ['a@b', null], ['12', null], ['', null], [undefined, null], ['call 0501234567', null]]) is.equal(CORE.title(from), to, from)
})
test('a place that another one stands for hands over its prices and its mark', () => {
  const m = CORE.fresh(), p = { id: 'xaaaaaaaa1', name: 'A', lat: 1, lon: 2, kind: 'shawarma' }; CORE.price(m, p, 'pita', 40, 'ILS'); CORE.mark(m, p, 4); m.sent = { [p.id]: 'waits' }; CORE.merge(m, p.id, 'xbbbbbbbb1')
  is.deepEqual([Object.keys(m.places), m.prices.map(x => x.place), m.marks, m.sent], [['xbbbbbbbb1'], ['xbbbbbbbb1'], { xbbbbbbbb1: 4 }, {}])
})
test('prices from a website stand until someone gives a newer one', () => {
  const list = { n1: { page: 'https://a.example/', seen: '2026-12-29', cur: 'ILS', items: [['A', 'pita', 60], ['B', 'pita', 65], ['C', 'plate', 85]] } }, t = Date.parse('2027-01-02'), best = (shared, form) => CORE.best(CORE.fresh(), CORE.sites(shared, list, t), 'n1', form)
  is.equal(best({}, 'pita').amount, 60); is.equal(best(undefined, 'plate').page, 'https://a.example/'); is.equal(best({}, 'roll'), null); is.equal(CORE.shelf(CORE.sites({}, list, t), 'n1')[0].all, false)
  const newer = { n1: [['', 'pita', 58, 'ILS', '2026-12-30', 1]] }; is.equal(best(newer, 'pita').amount, 58); is.equal(CORE.shelf(CORE.sites(newer, list, t), 'n1').length, 2); is.equal(best({ n1: [['', 'pita', 40, 'ILS', '2026-11-01', 1]] }, 'pita').amount, 60)
  is.equal(CORE.sites({}, list, Date.parse('2027-08-01')).n1, undefined)
})
test('every price from a website has its page, its day and a form', () => {
  const list = require('../sites.js'); is.ok(Object.keys(list).length)
  for (const [id, x] of Object.entries(list)) { is.match(id, /^[nwr]\d+$/); is.match(x.page, /^https:\/\//); is.match(x.seen, /^\d{4}-\d\d-\d\d$/); is.match(x.cur, /^[A-Z]{3}$/); for (const [dish, form, amount] of x.items) is.ok(dish && CORE.FORMS.includes(form) && amount > 0, dish) }
})
test('the flat map and back', () => {
  is.deepEqual(CORE.flat({ lat: 0, lon: 0 }, 0), { x: 128, y: 128 })
  for (const at of [{ lat: 52.09123, lon: 5.12345 }, { lat: -33.9, lon: -179.9 }, { lat: 70, lon: 179 }]) is.deepEqual(CORE.round5(CORE.globe(CORE.flat(at, 17), 17)), at)
})
test('every address the app asks is allowed by the page, and no other', () => {
  const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), allowed = /connect-src ([^;]+)/.exec(read('index.html'))[1].split(' ').sort(), pictures = /img-src ([^;]+)/.exec(read('index.html'))[1].split(' ').filter(x => /^https/.test(x)), asked = [...read('sources.js').matchAll(/https:\/\/[a-z.]+/g)].map(m => m[0]).filter(x => !pictures.includes(x)).sort()
  is.deepEqual(pictures, ['https://tile.openstreetmap.org'])
  is.deepEqual(allowed, asked); for (const f of ['core.js', 'screens.js', 'map.js']) is.ok(!/fetch\(|XMLHttpRequest|WebSocket|sendBeacon/.test(read(f)), f)
})
test('one version everywhere, and the shared language part is the site’s own', () => {
  const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), v = /VERSION = '([\d.]+)'/.exec(read('screens.js'))[1]
  is.deepEqual([...new Set([...read('index.html').matchAll(/\?v=([\d.]+)/g)].map(m => m[1]))], [v]); is.equal(/^## ([\d.]+)/m.exec(read('CHANGELOG.md'))[1], v)
  for (const f of ['lang.js', 'lang.css']) if (fs.existsSync(path.join(__dirname, '../../lang', f))) is.equal(read('lang/' + f), read('../lang/' + f), f)
})
