// What the app knows and decides, with no screen and no network: the tests run it as it is.
const CORE = (() => {
  const FORMS = ['pita', 'roll', 'plate'], SORTS = ['far', 'price', 'quality', 'reviews'], DAY = 864e5
  const EXACT = /\b(s|c|sc)h[ao]{0,2}[wuvo]+[ae]?r+m|شاورم|شورما|ש[או]{1,4}רמ|шаурм|шаверм|шаворм|沙威|沙瓦|シャワルマ/i
  const LIKE = /d[oö]e?ner|kebab|kebap|кебаб|דונר|دونر|ケバブ/i
  const metres = (a, b) => { const k = Math.PI / 180, x = (b.lon - a.lon) * k * Math.cos((a.lat + b.lat) / 2 * k), y = (b.lat - a.lat) * k; return Math.hypot(x, y) * 6371008.8 }
  const kind = t => { const all = [t.name, t['name:en'], t.brand, t.cuisine, t.description].filter(Boolean).join(' '); return EXACT.test(all) ? 'shawarma' : LIKE.test(all) ? 'like' : null }

  // The place that is asked about is a round one, about 100 m; the distances are counted on the phone.
  const round = here => ({ lat: Math.round(here.lat * 1e3) / 1e3, lon: Math.round(here.lon * 1e3) / 1e3 })
  const WORDS = '(s|c|sc)h[ao]?[ao]?[wuvo]+[ae]?r+m|شاورم|شورما|ש(א|ו)+רמ|(Ш|ш)а(ур|вер|вор)м|沙威|沙瓦|シャワルマ|d(o|ö|oe)ner|keba[bp]|(К|к)ебаб|דונר|دونر|ケバブ'
  // Shared prices are asked for by squares of a quarter degree, 28 km or less a side, so the question says no more than which part of the country.
  const cell = p => `${Math.floor(p.lat * 4)},${Math.floor(p.lon * 4)}`
  function cells(here, r) { const up = r / 111195, side = up / Math.max(.2, Math.cos(here.lat * Math.PI / 180)), out = []; for (let a = Math.floor((here.lat - up) * 4); a <= Math.floor((here.lat + up) * 4); a++) for (let o = Math.floor((here.lon - side) * 4); o <= Math.floor((here.lon + side) * 4); o++) out.push(`${a},${o}`); return out.slice(0, 9) }
  const ask = (where, wait, most) => { const at = `(${where})["amenity"~"^(restaurant|fast_food|cafe|food_court)$"]`; return `[out:json][timeout:${wait}];(nwr${at}["cuisine"~"${WORDS}",i];nwr${at}["name"~"${WORDS}",i];);out center tags ${most};` }
  const query = (here, r) => { const { lat, lon } = round(here); return ask(`around:${Math.round(r)},${lat},${lon}`, 25, 1500) }
  // The server reads the map by blocks of a whole degree: one answer serves everyone who looks in there.
  const block = cell => cell.split(',').map(n => Math.floor(n / 4)).join(',')
  const sweep = blocks => { const at = blocks.map(b => b.split(',').map(Number)), lat = at.map(b => b[0]), lon = at.map(b => b[1]); return ask([Math.min(...lat), Math.min(...lon), Math.max(...lat) + 1, Math.max(...lon) + 1].join(), 60, 8000) }
  function places(json) {
    if (!Array.isArray(json?.elements) || json.remark && /error|timed out|out of memory/i.test(json.remark)) throw Object.assign(new Error('no answer'), { text: String(json?.remark || '') })
    const out = []
    for (const e of json.elements) {
      const t = e.tags || {}, at = e.center || e, k = kind(t); if (!k || !Number.isFinite(at.lat) || !Number.isFinite(at.lon)) continue
      const p = { id: e.type[0] + e.id, lat: at.lat, lon: at.lon, kind: k, name: String(t.name || t.brand || '').slice(0, 80) }
      for (const [to, from] of [['menu', ['website:menu', 'menu:url']], ['web', ['website', 'contact:website']], ['phone', ['phone', 'contact:phone']], ['hours', ['opening_hours']]]) { const v = from.map(f => t[f]).find(Boolean); if (v) p[to] = String(v).slice(0, 300) }
      const names = Object.entries(t).filter(([key]) => /^name:[a-z]{2}$/.test(key)); if (names.length) p.names = Object.fromEntries(names.map(([key, v]) => [key.slice(5), String(v).slice(0, 80)]))
      if (!out.some(o => o.name && o.name === p.name && metres(o, p) < 30)) out.push(p)
    }
    return out
  }

  // The map is a free service, and asking again right after a busy answer gets a phone shut out for hours. So each failure waits longer: 1, 5, 20 minutes, then an hour, or as long as the answer itself says.
  const WAITS = [1, 5, 20, 60]
  function rest(before, text = '', t = Date.now(), waits = WAITS) {
    const n = before && t - before.until < 6 * 3600e3 ? before.n + 1 : 0, m = /blocked for ([\d.]+) (minute|hour|day)/i.exec(text), told = m ? m[1] * { minute: 1, hour: 60, day: 1440 }[m[2].toLowerCase()] : 0
    return { n, until: t + Math.min(Math.max(waits[Math.min(n, waits.length - 1)], told), 2880) * 60e3 }
  }

  // The round map, around a middle of 0,0. Its numbers (big) move aside until none covers another, between least and most from the middle.
  function spread(dots, least, most, gap = 28) {
    const out = dots.map(d => ({ ...d })), big = out.filter(d => d.big), hold = d => { const r = Math.hypot(d.x, d.y) || 1, to = Math.min(most, Math.max(least, r)) / r; d.x *= to; d.y *= to }
    for (let n = 0; n < 60; n++) {
      let moved = false
      big.forEach((a, i) => big.slice(0, i).forEach(b => {
        let x = a.x - b.x, y = a.y - b.y, d = Math.hypot(x, y); if (d >= gap) return
        if (d < .01) { x = Math.cos(i); y = Math.sin(i); d = 1 }
        const by = (gap + .5 - Math.min(d, gap)) / 2 / d; a.x += x * by; a.y += y * by; b.x -= x * by; b.y -= y * by; moved = true
      }))
      big.forEach(hold); if (!moved) break
    }
    return out
  }
  // Where on a circle a label of that half width has the most room: below if it's free there, else the nearest spot to it that is.
  function room(dots, r, half) {
    let best = null
    for (const turn of [0, ...Array.from({ length: 12 }, (_, i) => [15 * (i + 1), -15 * (i + 1)]).flat()]) {
      const a = turn * Math.PI / 180, at = { x: r * Math.sin(a), y: r * Math.cos(a) }, free = Math.min(...dots.map(d => Math.hypot(Math.max(0, Math.abs(d.x - at.x) - half), Math.max(0, Math.abs(d.y - at.y) - 7)) - (d.big ? 14 : 6)))
      if (free >= 2) return at
      if (!best || free > best.free) best = { ...at, free }
    }
    return best
  }

  // The flat map that everyone draws: the world is 256 points wide, and twice as wide with each step closer.
  const flat = ({ lat, lon }, z) => { const s = 256 * 2 ** z, a = Math.sin(Math.max(-85, Math.min(85, lat)) * Math.PI / 180); return { x: (lon + 180) / 360 * s, y: (.5 - Math.log((1 + a) / (1 - a)) / (4 * Math.PI)) * s } }
  const globe = ({ x, y }, z) => { const s = 256 * 2 ** z, lon = x / s * 360 - 180; return { lat: Math.atan(Math.sinh(Math.PI * (1 - 2 * y / s))) * 180 / Math.PI, lon: ((lon + 180) % 360 + 360) % 360 - 180 } }
  const round5 = p => ({ lat: Math.round(p.lat * 1e5) / 1e5, lon: Math.round(p.lon * 1e5) / 1e5 })

  // Open reviews are about a point and a name: geo:LAT,LON?q=NAME. One belongs to a place that stands there and has that name or that number on the map.
  const plain = s => String(s || '').normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
  function reviewed(list, all) {
    const out = {}
    for (const r of list) {
      const m = /^geo:(-?[\d.]+),(-?[\d.]+)(?:\?(.*))?$/.exec(r?.sub || ''); if (!m) continue
      const at = { lat: +m[1], lon: +m[2] }, q = plain(new URLSearchParams(m[3] || '').get('q')), osm = String(r.metadata?.osm_id || '').split('/')
      const near = all.filter(p => metres(p, at) < 60), p = near.find(p => osm[1] && p.id === osm[0][0] + osm[1]) || near.find(p => q && [p.name, ...Object.values(p.names || {})].some(n => plain(n) === q))
      if (!p) continue
      const stars = Number.isFinite(r.rating) && r.rating >= 0 && r.rating <= 100 ? r.rating / 25 + 1 : null, text = typeof r.opinion === 'string' ? r.opinion.slice(0, 500) : ''
      if (stars == null && !text) continue
      (out[p.id] ||= []).push({ stars, text, at: (r.iat || 0) * 1000 })
    }
    return out
  }

  // ---- what people add themselves ----
  const id = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(36).padStart(2, '0')).join('')
  const fresh = () => ({ v: 1, me: id(), places: {}, prices: [], marks: {}, from: {} })
  // The name of a place that someone adds: words, and no address on the web.
  const title = text => { const t = String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, 60); return /\p{L}/u.test(t) && !/https?:|www\.|@|\d{6}|\p{L}{2}\.\p{L}{2}/iu.test(t) ? t : null }
  const today = (t = Date.now()) => new Date(t).toISOString().slice(0, 10)
  const age = (d, t = Date.now()) => Math.max(0, Math.round((Date.parse(today(t)) - Date.parse(d)) / DAY))
  const lists = mine => [mine, ...Object.values(mine.from)]
  const prices = (mine, place, form) => lists(mine).flatMap(l => l.prices.map(p => ({ ...p, friend: l !== mine }))).filter(p => p.place === place && (!form || p.form === form)).sort((a, b) => b.day < a.day ? -1 : b.day > a.day ? 1 : a.friend - b.friend)
  const marks = (mine, place) => lists(mine).map(l => l.marks[place]).filter(Boolean)
  const mean = list => list.length ? list.reduce((a, b) => a + b, 0) / list.length : null
  const keep = p => ({ name: p.name, lat: p.lat, lon: p.lon, kind: p.kind })
  function price(mine, place, form, amount, cur, day = today()) { mine.places[place.id] = keep(place); mine.prices = mine.prices.filter(p => !(p.place === place.id && p.form === form && p.day === day)); mine.prices.push({ place: place.id, form, amount, cur, day }); return mine }
  // Someone else's place stands for this one now: prices and marks move there.
  function merge(mine, from, to) { mine.places[to] ||= mine.places[from]; mine.prices.forEach(p => { if (p.place === from) p.place = to }); if (mine.marks[from]) mine.marks[to] ||= mine.marks[from]; delete mine.places[from]; delete mine.marks[from]; delete mine.sent?.[from]; return mine }
  function mark(mine, place, n) { if (n) { mine.places[place.id] = keep(place); mine.marks[place.id] = n } else delete mine.marks[place.id]; return mine }

  // ---- what everyone shares: place → [dish, form, amount, currency, day, how many said so] ----
  const shelf = (shared, place) => (shared?.[place] || []).filter(x => Array.isArray(x) && typeof x[0] === 'string' && x[2] > 0 && /^[A-Z]{3}$/.test(x[3]) && /^\d{4}-\d\d-\d\d$/.test(x[4])).map(([dish, form, amount, cur, day, n, page]) => ({ dish: dish.slice(0, 60), form, amount, cur, day, n: n || 1, all: !page, page })).filter((x, i, all) => x.dish || !all.some(o => o.dish && o.form === x.form && o.amount === x.amount && o.cur === x.cur)).sort((a, b) => ORDER.indexOf(a.form) - ORDER.indexOf(b.form) || a.amount - b.amount)
  const ORDER = [...FORMS, 'other']
  // Prices from the places' own websites stand among everyone's, until someone gives a price for that form on the same day or later.
  function sites(shared, list, t = Date.now()) {
    const out = { ...shared }
    for (const [place, { page, seen, cur, items }] of Object.entries(list)) if (age(seen, t) <= 183) out[place] = [...shared?.[place] || [], ...items.filter(x => !(shared?.[place] || []).some(o => o[1] === x[1] && o[4] >= seen)).map(([dish, form, amount]) => [dish, form, amount, cur, seen, 1, page])]
    return out
  }
  // The price of a pita, a roll or a plate: the cheapest one on the newest menu, or what someone here paid after that.
  function best(mine, shared, place, form) {
    const all = shelf(shared, place).filter(x => x.form === form), newest = Math.max(...all.map(x => Date.parse(x.day))), menu = all.find(x => newest - Date.parse(x.day) <= 14 * DAY), own = prices(mine, place, form)[0]
    return !menu || own && own.day >= menu.day ? own || null : menu
  }
  // A made-up price, the same one each time for a place, only to try the app where nobody has added a real one. It's never kept, sent or shared.
  const TRY = { ILS: [44, 54, 68, 1], USD: [10, 12, 17, 1], EUR: [7, 8.5, 14, .5], GBP: [8, 9, 14, .5] }
  function sample(place, form, cur) { const t = TRY[cur]; if (!t) return null; let h = 7; for (const c of place) h = (h * 31 + c.charCodeAt(0)) % 9973; return { form, amount: t[FORMS.indexOf(form)] + (h % 9 - 4) * t[3], cur } }
  // What was read from a photo stands on the phone at once, before everyone's copy is new again.
  const join = (shared, place, cur, items, before = 0) => ({ ...shared, [place]: [...(shared?.[place] || []).filter(o => o && !items.some(x => x.dish === o[0] && x.form === o[1])), ...items.map(x => [x.dish, x.form, x.amount, cur, today(), 1 + before])] })

  // 32, 32.5, 32,50, and the same in Arabic and Persian digits. Some currencies have three digits after the point.
  const digits = cur => { try { return new Intl.NumberFormat('en', { style: 'currency', currency: cur }).resolvedOptions().maximumFractionDigits } catch { return 2 } }
  function amount(text, cur) {
    const s = String(text).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6F0).replace(/٫/g, '.').replace(/[^\d.,]/g, '')
    if (digits(cur) === 3 && /^\d+[.,]\d{3}$/.test(s)) return Number(s.replace(',', '.')) || null
    const m = /^(\d{1,3}(?:([.,])\d{3})+|\d+)(?:[.,](\d{1,2}))?$/.exec(s); if (!m) return null
    const n = Number(m[1].replace(/[.,]/g, '') + '.' + (m[3] || 0)); return n > 0 && n < 1e8 ? n : null
  }

  // ---- the list, sorted ----
  // found: from the map, and what people added that everyone sees
  function board({ found, mine, shared, reviews = {}, here, r, sort, form, cur, like, tests }) {
    const own = Object.entries(mine.places).filter(([k]) => k[0] === 'x').map(([k, p]) => ({ id: k, ...p })), sent = Object.values(mine.from).flatMap(l => Object.entries(l.places).filter(([k]) => k[0] === 'x').map(([k, p]) => ({ id: k, ...p })))
    const rows = [...found, ...own, ...sent].filter((p, i, all) => all.findIndex(o => o.id === p.id) === i).map(place => {
      const last = best(mine, shared, place.id, form), m = marks(mine, place.id), rs = (reviews[place.id] || []).map(x => x.stars).filter(s => s != null)
      return { place, far: metres(here, place), price: last, test: tests && !last ? sample(place.id, form, cur) : null, quality: mean(m), marks: m.length, reviews: mean(rs), count: (reviews[place.id] || []).length }
    }).filter(x => x.far <= r && (like || x.place.kind !== 'like'))
    // prices are compared in the money that most of them are in
    const used = c => rows.filter(x => x.price?.cur === c).length, money = [cur, ...rows.map(x => x.price?.cur).filter(Boolean)].reduce((a, b) => used(b) > used(a) ? b : a)
    const has = { far: () => true, price: x => x.price?.cur === money, quality: x => x.quality != null, reviews: x => x.reviews != null }[sort]
    const by = { far: () => 0, price: (a, b) => a.price.amount - b.price.amount, quality: (a, b) => b.quality - a.quality, reviews: (a, b) => b.reviews - a.reviews || b.count - a.count }[sort]
    const near = (a, b) => a.far - b.far
    return { rows: [...rows.filter(has).sort((a, b) => by(a, b) || near(a, b)), ...rows.filter(x => !has(x)).sort((a, b) => sort === 'price' && a.test && b.test && a.test.amount - b.test.amount || near(a, b))], known: rows.filter(has).length }
  }

  // ---- towns, while someone types ----
  const letters = s => s.normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05bd\u05bf-\u05c7\u064b-\u0652]/g, '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/['’‘`ʼʻ"׳״]/g, '').replace(/[\s.()\u05be–-]+/g, ' ').trim()
  const script = s => /[\u0590-\u05ff]/.test(s) ? 'he' : /[\u0600-\u06ff]/.test(s) ? 'ar' : /[\u0400-\u04ff]/.test(s) ? 'ru' : /[\u0900-\u097f]/.test(s) ? 'hi' : /[\u3040-\u30ff]/.test(s) ? 'ja' : /[\u4e00-\u9fff]/.test(s) ? 'zh' : /[a-z]/i.test(s) ? 'latin' : null
  const towns = text => text.split('\n').map(l => { const [n, lat, lon, country] = l.split('|'), names = n.split(';'); return { names, keys: names.map(letters), lat: +lat, lon: +lon, country } })
  // Names that begin with what was typed, then those with a word that does. Towns in the same country go first, and big ones before small ones.
  function suggest(list, text, country, most = 6) {
    const q = letters(text); if (!q) return []; const found = []
    list.forEach((t, i) => { let k = t.keys.findIndex(x => x.startsWith(q)), late = 0; if (k < 0) { k = t.keys.findIndex(x => x.includes(' ' + q)); late = 1 } if (k >= 0) found.push({ name: t.names[k], lat: t.lat, lon: t.lon, country: t.country, exact: t.keys[k] === q, rank: (t.country === country ? 0 : 2) + late, i }) })
    return found.sort((a, b) => a.rank - b.rank || a.i - b.i).slice(0, most)
  }

  // ---- a list that travels inside a link ----
  const code = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  const decode = s => new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))
  function pack(mine) {
    const used = Object.keys(mine.places).filter(k => k[0] === 'x' || mine.marks[k] || mine.prices.some(p => p.place === k))
    return code(JSON.stringify([1, mine.me, used.map(k => { const p = mine.places[k]; return [k, p.name, +p.lat.toFixed(5), +p.lon.toFixed(5), p.kind === 'like' ? 1 : 0, mine.marks[k] || 0, ...mine.prices.filter(x => x.place === k).map(x => [FORMS.indexOf(x.form), x.amount, x.cur, x.day])] })]))
  }
  // Someone else wrote it, so every piece is looked at before it's kept.
  function unpack(text) {
    try {
      if (text.length > 2e5) return null
      const [v, who, list] = JSON.parse(decode(text)); if (v !== 1 || !/^[a-z0-9]{8,16}$/.test(who) || !Array.isArray(list) || list.length > 500) return null
      const out = { who, places: {}, prices: [], marks: {} }
      for (const [k, name, lat, lon, like, n, ...ps] of list) {
        if (!/^([nwr]\d{1,15}|x[a-z0-9]{8,16})$/.test(k) || typeof name !== 'string' || !(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180)) return null
        out.places[k] = { name: name.slice(0, 80), lat: +lat, lon: +lon, kind: like ? 'like' : 'shawarma' }
        if (Number.isInteger(n) && n >= 1 && n <= 5) out.marks[k] = n
        for (const [f, a, c, d] of ps.slice(0, 60)) if (FORMS[f] && a > 0 && a < 1e8 && /^[A-Z]{3}$/.test(c) && /^\d{4}-\d\d-\d\d$/.test(d) && Date.parse(d) <= Date.now() + DAY) out.prices.push({ place: k, form: FORMS[f], amount: +a, cur: c, day: d })
      }
      return out
    } catch { return null }
  }
  const take = (mine, { who, ...rest }) => { mine.from[who] = rest; return mine }

  const MONEY = { USD: 'US EC SV PR PA', EUR: 'AT BE BG HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES ME XK MC SM VA AD', GBP: 'GB', ILS: 'IL PS', TRY: 'TR', JOD: 'JO', EGP: 'EG', AED: 'AE', SAR: 'SA', LBP: 'LB', IQD: 'IQ', KWD: 'KW', QAR: 'QA', BHD: 'BH', OMR: 'OM', MAD: 'MA', TND: 'TN', DZD: 'DZ', RUB: 'RU', UAH: 'UA', GEL: 'GE', AMD: 'AM', AZN: 'AZ', KZT: 'KZ', PLN: 'PL', CZK: 'CZ', HUF: 'HU', RON: 'RO', SEK: 'SE', NOK: 'NO', DKK: 'DK', CHF: 'CH LI', CAD: 'CA', AUD: 'AU', NZD: 'NZ', INR: 'IN', CNY: 'CN', JPY: 'JP', KRW: 'KR', BRL: 'BR', MXN: 'MX', ARS: 'AR', CLP: 'CL', COP: 'CO', ZAR: 'ZA', NGN: 'NG', KES: 'KE', THB: 'TH', PHP: 'PH', IDR: 'ID', MYR: 'MY', SGP: 'SG', VND: 'VN', TWD: 'TW', HKD: 'HK', PKR: 'PK', BDT: 'BD', LKR: 'LK', NPR: 'NP', UZS: 'UZ', KGS: 'KG', BYN: 'BY', MDL: 'MD', RSD: 'RS', BAM: 'BA', MKD: 'MK', ALL: 'AL', ISK: 'IS', PEN: 'PE', UYU: 'UY', PYG: 'PY', BOB: 'BO', CRC: 'CR', GTQ: 'GT', HNL: 'HN', NIO: 'NI', DOP: 'DO', CUP: 'CU', VES: 'VE', SYP: 'SY', YER: 'YE', LYD: 'LY', SDG: 'SD', MRU: 'MR', IRR: 'IR', GHS: 'GH', ETB: 'ET', TZS: 'TZ', UGX: 'UG', XOF: 'SN CI ML BF BJ TG NE', XAF: 'CM GA CG TD' }
  const TONGUE = { he: 'ILS', ja: 'JPY', hi: 'INR' }, MOSTLY = { de: 'EUR', fr: 'EUR', es: 'EUR', pt: 'BRL', ru: 'RUB', zh: 'CNY' }
  const coin = country => Object.keys(MONEY).find(k => country && MONEY[k].split(' ').includes(country)) || null
  // The currency to start with: what was picked before, then the language's own when it belongs to one country, then that of the place, then the phone's region.
  const currency = ({ picked, lang, country, languages = [] }) => picked || TONGUE[lang] || coin(country) || money(languages) || MOSTLY[lang] || 'USD'
  // The country that the phone's clock is set to. It's asked nowhere else.
  const clock = (zone = Intl.DateTimeFormat().resolvedOptions().timeZone) => Object.values(MONEY).join(' ').split(' ').find(c => { try { const l = new Intl.Locale('und-' + c); return (l.getTimeZones?.() || l.timeZones || []).includes(zone) } catch { return false } }) || null
  const money = languages => { for (const l of languages) { const c = /-([A-Z]{2})\b/.exec(l)?.[1]; const m = c && Object.keys(MONEY).find(k => MONEY[k].split(' ').includes(c)); if (m) return m } return null }

  return { spread, room, flat, globe, round5, FORMS, SORTS, DAY, metres, kind, round, cell, cells, query, block, sweep, places, rest, reviewed, fresh, id, title, plain, today, age, prices, marks, mean, price, mark, merge, shelf, sites, best, sample, join, script, towns, suggest, ORDER, digits, amount, board, pack, unpack, take, money, currency, clock }
})()
if (typeof module !== 'undefined') module.exports = CORE
