const SCREENS = (() => {
  // Made-up prices where there's no real one, each marked as not real. false takes them all away.
  const TESTS = true
  // With ?part the app is a part of the page around it, like its tab on the site: that page says its name and the language, its card shows through, and the app is as tall as what's in it.
  // It tells that page { height } when it grows, { to } to bring a line of the app to the top of the view, and { top: true } to go back up to the app's start if that's out of view.
  const PART = new URLSearchParams(location.search).has('part')
  const page = document.getElementById('page'), tabs = document.getElementById('tabs'), KEY = 'shawarma', FAR = [1000, 3000, 10000], MANY = 40
  if (PART) { document.documentElement.classList.add('part'); new ResizeObserver(() => parent.postMessage({ height: document.body.offsetHeight }, '*')).observe(document.body) }
  const upTo = (e, above = 12) => PART ? parent.postMessage({ to: Math.max(0, e.getBoundingClientRect().top - above) }, '*') : page.scrollTop += e.getBoundingClientRect().top - 12
  const read = (key, or) => { try { return JSON.parse(localStorage.getItem(key)) ?? or } catch { return or } }, write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); return true } catch { return false } }
  let mine = read(KEY + '.mine', null) || CORE.fresh(), last = read(KEY + '.last', null), pause = read(KEY + '.rest', null), view = { r: 3000, sort: 'far', form: 'pita', like: true, ...read(KEY + '.view', {}) }
  let state = last ? 'ready' : 'start', open = 'near', shown = null, more = false, note = '', gift = null, scroll = 0, from = null, board = null, told = '', aim = null, typed = '', retry = () => find(), seeking = false, adding = null, fixing = null
  const save = () => { write(KEY + '.mine', mine) || (note = LANG('This browser doesn’t let the page keep anything, so it’s gone when you close it.')) }

  // ---- small parts every page is made of ----
  const make = (tag, more = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(more)) if (v != null) k in e && k !== 'list' ? e[k] = v : e.setAttribute(k, v); e.append(...kids.flat(2).filter(k => k != null && k !== false)); return e }
  const say = (tag, text, className = '') => make(tag, { className, textContent: text })
  const button = (text, onclick, className = '') => make('button', { type: 'button', textContent: text, onclick, className })
  const link = (text, href, className = 'button quiet') => make('a', { textContent: text, href, className, target: '_blank', rel: 'noopener noreferrer' })
  const panel = (...kids) => make('section', { className: 'panel' }, ...kids), fill = (...kids) => make('section', { className: 'panel fill' }, ...kids)
  const top = (title, text) => make('header', { className: 'top' }, title && say('h1', title), text && say('p', text))
  const pick = (list, now, name, onpick, label, className = '') => make('div', { className: 'pick ' + className, role: 'group', 'aria-label': label }, list.map(k => { const b = button(name(k), () => onpick(k)); b.setAttribute('aria-pressed', k === now); return b }))
  const drawing = html => { const box = document.createElement('div'); box.innerHTML = html; return box.firstElementChild }

  const far = m => m < 950 ? LANG('{n} m', { n: LANG.number(Math.max(10, Math.round(m / 10) * 10)) }) : LANG('{n} km', { n: LANG.number(Math.round(m / 100) / 10) })
  const cash = (n, cur) => { try { return new Intl.NumberFormat(LANG.now === 'en' ? undefined : LANG.local, { style: 'currency', currency: cur, minimumFractionDigits: n % 1 ? CORE.digits(cur) : 0, maximumFractionDigits: CORE.digits(cur) }).format(n) } catch { return `${n} ${cur}` } }
  const ago = d => { const n = CORE.age(d), f = new Intl.RelativeTimeFormat(LANG.local, { numeric: 'auto' }); return n < 14 ? f.format(-n, 'day') : n < 60 ? f.format(-Math.round(n / 7), 'week') : f.format(-Math.round(n / 30), 'month') }
  const score = n => LANG.number(Math.round(n * 10) / 10)
  const name = p => p.names?.[LANG.now] || p.name || LANG('No name on the map')
  const FORM = { pita: () => LANG('In a pita'), roll: () => LANG('Rolled up'), plate: () => LANG('On a plate'), other: () => LANG('Something else') }, SORT = { far: () => LANG('Distance'), price: () => LANG('Price'), quality: () => LANG('Quality'), reviews: () => LANG('Reviews') }
  // A currency that was picked holds for that language in that country. One that was only filled in is never kept.
  const home = CORE.clock(), land = () => last?.here?.country || home, spot = () => `${LANG.now} ${land() || ''}`
  const cur = () => CORE.currency({ picked: view.money?.[spot()], lang: LANG.now, country: land(), languages: navigator.languages })
  const safe = url => { try { const u = new URL(/^https?:/i.test(url) ? url : 'https://' + url); return /^https?:$/.test(u.protocol) ? u.href : null } catch { return null } }

  // ---- drawings: the plate is the map, the spit is you ----
  const SPIT = '<g stroke-linecap="round"><path class="rod" d="M150 119v62" stroke-width="4"/><path class="meat" d="M134 130q16-9 32 0l-7 38q-9 6-18 0z"/><path class="cut" d="M135 137q15 7 30 0M137 147q13 7 26 0M139 157q11 6 22 0" stroke-width="3.500"/><path class="rod" d="M141 182h18" stroke-width="5"/></g>'
  function plate(rows, waiting) {
    const R = 124, dots = CORE.spread(rows.map((x, i) => { const a = Math.atan2((x.place.lon - last.here.lon) * Math.cos(last.here.lat * Math.PI / 180), x.place.lat - last.here.lat), d = Math.min(1, Math.max(.27, x.far / view.r)) * R; return { x: Math.sin(a) * d, y: -Math.cos(a) * d, i, big: i < 9, row: x } }), .27 * R, R), half = far(view.r / 2), at = rows.length && CORE.room(dots, R / 2, half.length * 3.6 + 4)
    const mark = d => `<g role="button" tabindex="0" data-i="${d.i}" transform="translate(${(150 + d.x).toFixed(1)} ${(150 + d.y).toFixed(1)})"><circle class="pin${d.row.place.kind === 'like' ? ' like' : ''}" r="${d.big ? 13 : 5}" stroke-width="2"/>${d.big ? `<text y="4.700">${d.i + 1}</text>` : ''}</g>`
    const svg = drawing(`<svg class="plate" viewBox="0 0 300 300" ${rows.length ? '' : 'aria-hidden="true"'}>
      <circle cx="150" cy="150" class="rim" r="148"/><circle cx="150" cy="150" class="dish" r="139"/>
      <circle cx="150" cy="150" r="${R / 2}" class="rod" stroke-width="1.500" stroke-dasharray="2 6" stroke-linecap="round"/>
      ${waiting ? '<g class="turn"><circle cx="150" cy="26" r="9" class="pin"/><circle cx="257" cy="212" r="9" class="pin"/><circle cx="43" cy="212" r="9" class="pin"/></g>' : ''}${SPIT}
      ${rows.length ? `<text x="${(150 + at.x).toFixed(1)}" y="${(155 + at.y).toFixed(1)}" class="label" stroke-width="8" paint-order="stroke" direction="${LANG.rtl ? 'rtl' : 'ltr'}">${half}</text>` : ''}${[...dots].reverse().map(mark).join('')}</svg>`)
    svg.querySelectorAll('[data-i]').forEach(g => { const x = rows[g.dataset.i], go = () => show(x.place.id); g.setAttribute('aria-label', name(x.place)); g.onclick = go; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go() } } })
    return svg
  }
  const STAR = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.100 6.700.900-4.900 4.600 1.200 6.600L12 17.500l-5.900 3.200 1.200-6.600L2.400 9.500l6.700-.900z" class="star${on ? ' on' : ''}" stroke-width="2" stroke-linejoin="round"/></svg>`

  // ---- finding ----
  async function find(where) {
    note = ''; seeking = false; state = 'waiting'; aim = null; retry = () => find(); draw()
    let here
    try { here = where || await SOURCES.position() } catch (e) { state = e.message === 'refused' ? 'refused' : 'lost'; return draw() }
    await look(here)
  }
  // What was found is kept for a week and used again while the wanted circle lies inside the one that was asked about.
  async function look(here) {
    const turn = aim = here; retry = () => look(here); if (here.name) typed = here.name
    const fits = last && Date.now() - last.t < 7 * CORE.DAY && CORE.metres(last.asked, here) + view.r <= last.r
    if (!fits) {
      const r = Math.max(view.r, 3000) + 1200; state = 'waiting'; draw()
      try {
        // The site's server first. The map itself when that has no answer, or takes longer than eight seconds: then whoever is first.
        let known = false; const ours = SOURCES.places(here, r), slow = Promise.race([ours.then(() => { known = true }, () => {}), new Promise(ok => setTimeout(ok, 8e3))]), map = slow.then(() => { if (known) return ours; if (pause && Date.now() < pause.until) throw Object.assign(new Error('rest'), { rest: true }); return SOURCES.map(here, r) })
        const found = await Promise.any([ours, map]); if (aim !== turn) return; last = { t: Date.now(), asked: here, r, found, reviews: {} }; pause = null; write(KEY + '.rest', pause) } catch ({ errors: [, e] = [] }) { if (aim !== turn) return; if (navigator.onLine !== false && !e?.rest) { pause = CORE.rest(pause, e?.text); write(KEY + '.rest', pause) } return quiet(here) }
      SOURCES.reviews(here, r).then(list => { last.reviews = CORE.reviewed(list, last.found); write(KEY + '.last', last); if (open === 'near' && state === 'ready') draw(true) }).catch(() => { last.silent = true })
    }
    last.here = { lat: here.lat, lon: here.lon, name: here.name, country: here.country }; state = 'ready'; more = false; write(KEY + '.last', last); draw()
    SOURCES.shared(here, last.r).then(({ prices, added, reads }) => { Object.assign(last, { shared: prices || {}, added: added || [], reads }); write(KEY + '.last', last); if (state === 'ready' && /near|place/.test(open) && !/INPUT|SELECT/.test(document.activeElement?.tagName)) draw(true) }).catch(() => {}); stands()
  }
  // No answer: what was found before is shown if it's about here, and nothing is asked again before the wait is over.
  function quiet(here) {
    if (last && CORE.metres(last.asked, here) <= last.r) { last.here = { lat: here.lat, lon: here.lon, name: here.name, country: here.country }; state = 'ready'; note = LANG('The map didn’t answer') } else state = 'failed'
    draw()
  }
  const known = () => [...last?.found || [], ...last?.added || []]
  const shared = () => CORE.sites(last?.shared, SITES)
  const rows = () => CORE.board({ found: known(), mine, shared: shared(), reviews: last?.reviews, here: last.here, r: view.r, sort: view.sort, form: view.form, cur: cur(), like: view.like, tests: TESTS })
  const place = id => known().find(p => p.id === id) || [mine, ...Object.values(mine.from)].map(l => l.places[id] && { id, ...l.places[id] }).find(Boolean)
  const show = id => { if (open === 'near') scroll = page.scrollTop; shown = from = id; go('place') }
  const set = (k, v) => { view[k] = v; write(KEY + '.view', view); k === 'r' && last?.here ? look(last.here) : draw(true) }
  const go = to => { open = to; note = told = ''; fixing = null; draw() }
  const add = (text = '') => { adding = { name: text, how: last?.here || aim?.lat ? 'map' : 'address', address: '', at: null, near: aim?.lat ? aim : last?.here, photo: null, all: true }; go('add') }
  const coins = now => { const all = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('currency') : [now]; return make('select', { id: 'coin' }, [...new Set([now, ...all])].map(c => new Option(c, c, false, c === now))) }

  // ---- the pages ----
  const nation = c => { try { return new Intl.DisplayNames([LANG.now], { type: 'region' }).of(c) } catch { return c } }
  const suggested = async text => { try { return CORE.suggest(await SOURCES.towns(text), text, home) } catch { return [] } }
  // What was typed: a town on the list is looked at straight away, anything else is searched for on the map.
  async function seek(text) {
    typed = text; seeking = false; retry = () => seek(text); const turn = aim = { name: text }; state = 'waiting'; draw(); let to = null
    const [first] = await suggested(text); if (first?.exact) to = { lat: first.lat, lon: first.lon, name: first.name, country: first.country }
    else try { to = await SOURCES.town(text); if (!to && aim === turn) { state = 'nowhere'; return draw() } } catch { if (aim === turn) { state = 'failed'; draw() } }
    if (to && aim === turn) await look(to)
  }
  const search = () => { const box = make('input', { id: 'town', type: 'search', autocomplete: 'off', enterKeyHint: 'search', maxLength: 100, 'aria-label': LANG('A town or a street'), placeholder: LANG('A town or a street'), value: typed }), found = make('div', { className: 'found', role: 'group', 'aria-label': LANG('Towns') })
    const go = ({ lat, lon, name, country }) => { seeking = false; look({ lat, lon, name, country }) }
    box.oninput = async () => {
      typed = box.value
      const text = box.value.trim(), list = await suggested(text); if (text !== box.value.trim()) return
      found.replaceChildren(...list.map(t => make('button', { type: 'button', onclick: () => go(t) }, make('b', { textContent: t.name, dir: 'auto', translate: false }), say('span', nation(t.country), 'small')))); if (list.length) upTo(box) // so that a phone's keyboard doesn't cover the list
    }
    return make('form', { className: 'field', onsubmit(e) { e.preventDefault(); const text = box.value.trim(); text ? seek(text) : box.focus() } }, box, found, make('button', { textContent: LANG('Look there'), className: 'quiet' })) }

  const missing = text => button(LANG('A place that isn’t here? Add it'), () => add(text), 'quiet')
  const testing = () => say('p', LANG('Prices marked “not real” are made up, to try the app. A real one takes its place as soon as someone adds it.'), 'test small')
  const line = (x, i) => {
    const paid = x.price && [cash(x.price.amount, x.price.cur), ago(x.price.day)] || x.test && [cash(x.test.amount, x.test.cur), LANG('not real')], right = { price: paid, far: [far(x.far), paid && (x.test ? `${paid[0]} ${paid[1]}` : paid[0])], quality: x.quality && [LANG('{n} of 5', { n: score(x.quality) }), LANG.many(x.marks, '{n} mark', '{n} marks')], reviews: x.reviews && [LANG('{n} of 5', { n: score(x.reviews) }), LANG.many(x.count, '{n} review', '{n} reviews')] }[view.sort]
    const under = [waits(x.place.id) && LANG('Waiting to be confirmed'), view.sort !== 'far' && far(x.far), x.place.kind === 'like' && LANG('Döner or kebab'), view.sort !== 'quality' && x.quality && LANG('Quality {n}', { n: score(x.quality) }), view.sort !== 'reviews' && x.reviews && LANG('Reviews {n}', { n: score(x.reviews) })].filter(Boolean)
    return make('button', { type: 'button', className: 'row', 'data-id': x.place.id, onclick: () => show(x.place.id) }, say('span', i < 9 ? String(i + 1) : '·', 'n' + (x.place.kind === 'like' ? ' like' : '')),
      make('span', {}, make('b', { textContent: name(x.place) }), under.length ? make('span', { className: 'small facts' }, under.map(t => say('span', t))) : null),
      right ? make('span', { className: view.sort === 'price' && x.test ? 'big made' : 'big' }, right[0], right[1] && make('small', { textContent: right[1] })) : say('span', { price: LANG('Add its price'), quality: LANG('Mark it') }[view.sort] || '', 'none'))
  }
  const tried = (p, priced) => { const l = CORE.FORMS.map(f => ({ form: f, ...(TESTS && CORE.sample(p.id, f, cur())), test: true })); return [make('div', {}, l.map(priced).flat()), l[0].amount ? testing() : null] }
  const pages = {
    near() {
      if (gift) return [top(LANG('Someone sent you prices')), panel(say('p', LANG.many(gift.prices.length, 'It holds {n} price, and the places it belongs to.', 'It holds {n} prices, and the places they belong to.')), button(LANG('Add them'), () => { CORE.take(mine, gift); mine.cur ||= gift.prices[0]?.cur || null; gift = null; save(); draw() }), button(LANG('No thanks'), () => { gift = null; draw() }, 'quiet')), plate([])]
      if (state === 'start') return [PART ? null : top(LANG('Get Shawarma'), LANG('Prices updated by the people who eat it.')), plate([]), fill(button(LANG('Show what’s around me'), () => find()), say('p', LANG('Your phone asks if the page may see where you are. The map is asked about a spot rounded to about 100 m.'), 'small'), search())]
      if (state === 'waiting') return [top(aim?.name ? LANG('Looking around {town}', { town: aim.name }) : LANG('Looking around you')), plate([], true), fill(say('p', LANG('The first search for a town can take half a minute. After that it’s quick, for everyone.')))]
      const wait = state === 'failed' && pause ? pause.until - Date.now() : 0; clearTimeout(waking); if (wait > 0 && wait < 7200e3) waking = setTimeout(() => { if (state === 'failed' && open === 'near') document.hidden || document.activeElement?.tagName === 'INPUT' ? draw(true) : retry() }, wait + 500 + Math.random() * 15e3)
      const again = (title, text) => [top(title), plate([]), fill(say('p', text), button(LANG('Try again'), () => retry()), search(), missing(state === 'nowhere' ? typed : ''))]
      if (state === 'refused') return again(LANG('The page can’t see where you are'), LANG('Allow location for it in your phone’s settings, or type where you are.'))
      if (state === 'lost') return again(LANG('Your phone couldn’t find the spot'), LANG('Try again near a window, or type where you are.'))
      if (state === 'nowhere') return again(LANG('That isn’t on the map'), LANG('Try the name of the town alone.'))
      if (state === 'failed') return again(aim?.name ? LANG('The map didn’t answer for {town}', { town: aim.name }) : LANG('The map didn’t answer'), wait > 0 ? LANG('It’s a free service that many people share. This page asks it again by itself at {time}.', { time: new Date(pause.until + 59e3).toLocaleTimeString(LANG.now === 'en' ? undefined : LANG.local, { hour: 'numeric', minute: '2-digit' }) }) : LANG('It’s a free service that many people share.'))
      const { rows: all, known } = rows(), list = more ? all : all.slice(0, MANY), rest = { price: ['{n} place without a price yet', '{n} places without a price yet'], quality: ['{n} place without a mark yet', '{n} places without a mark yet'], reviews: ['{n} place without an open review', '{n} places without an open review'] }[view.sort]
      const lines = list.map(line); if (rest && known < all.length && known <= list.length) lines.splice(known, 0, say('p', LANG.many(all.length - known, ...rest), 'rest small'))
      const size = make('select', { 'aria-label': LANG('How far'), onchange() { set('r', +this.value) } }, FAR.map(r => new Option(LANG('Within {far}', { far: far(r) }), r, false, r === view.r)))
      return [make('header', { className: 'top bar' }, say('h1', last.here.name || LANG('Around you')), make('span', {}, size), make('div', { className: 'pair' }, button(LANG('Another town'), () => { seeking = !seeking; draw(true); if (seeking) document.getElementById('town').focus({ preventScroll: true }) }, 'quiet'), button(LANG('Add a place'), () => add(), 'quiet')), seeking ? search() : null), plate(all.slice(0, MANY)),
        make('div', { className: 'tools' }, pick(CORE.SORTS, view.sort, k => SORT[k](), k => set('sort', k), LANG('Sort by')), view.sort === 'price' ? pick(CORE.FORMS, view.form, k => FORM[k](), k => set('form', k), LANG('What you eat'), 'forms') : null,
          view.sort === 'quality' ? say('p', LANG('Your own marks, and those of friends who sent you theirs.'), 'small') : null, view.sort === 'reviews' ? say('p', LANG('From Open Reviews, which anyone may read and write. There are few so far.'), 'small') : null),
        fill(note ? say('h2', note) : null, all.some(x => x.test) && /far|price/.test(view.sort) ? testing() : null, all.length ? make('div', { className: 'rows' }, lines) : [say('p', LANG('No shawarma on the map within {far}.', { far: far(view.r) })), missing()],
          !more && all.length > MANY ? button(LANG('Show all {n}', { n: LANG.number(all.length) }), () => { more = true; draw(true) }, 'quiet') : null,
          !all.length && view.r < 10000 ? button(LANG('Look within {far}', { far: far(10000) }), () => set('r', 10000)) : null,
          make('label', { className: 'check' }, make('input', { type: 'checkbox', checked: view.like, onchange() { set('like', this.checked) } }), LANG('Döner and kebab places too')),
          button(LANG('Look again'), () => find(), 'quiet'), all.length ? missing() : null, seeking ? null : search(), credit())]
    },
    place() {
      const p = place(shown); if (!p) return go('near'), []
      const at = last?.here, reviews = last?.reviews?.[p.id] || [], my = mine.marks[p.id], them = CORE.marks(mine, p.id)
      const menuList = CORE.shelf(shared(), p.id), own = CORE.FORMS.map(f => CORE.prices(mine, p.id, f)[0]).filter(x => x && !menuList.some(s => s.form === x.form && s.amount === x.amount && s.cur === x.cur && s.day >= x.day))
      const all = [...own, ...menuList], list = more ? all : all.slice(0, 8), onMap = everyone(p.id)
      const alone = waits(p.id) ? LANG('Its prices stay on this phone until the place is confirmed.') : LANG('Prices are shared for places that the map has. This one is only on your phone.'), share = onMap ? LANG('Everyone sees it, with the day and no name.') : alone
      // when it was last said, and how often. The server can't tell whether the same person came back another day, so it counts times and not people
      const when = x => x.test ? LANG('not real') : x.friend ? LANG('{when}, from a friend', { when: ago(x.day) }) : !x.all ? LANG('{when}, from you', { when: ago(x.day) }) : x.n > 1 ? LANG('Confirmed {n} times, last {when}', { n: LANG.number(x.n), when: ago(x.day) }) : LANG('Said once, {when}. Not confirmed yet', { when: ago(x.day) })
      const priced = x => {
        const key = [x.dish || '', x.form].join('|'), on = fixing?.key === key, title = say('span', x.dish || FORM[x.form]()); if (x.dish) Object.assign(title, { dir: 'auto', translate: false })
        const press = button(x.amount ? LANG('Update price') : LANG('Add price'), () => { fixing = on ? null : { key, text: '' }; note = told = ''; draw(true); if (!on) document.getElementById('fix').focus({ preventScroll: true }) }, 'quiet slim'); press.setAttribute('aria-expanded', on)
        return [make('div', { className: x.test ? 'price made' : 'price' }, title, x.amount ? make('b', { textContent: cash(x.amount, x.cur) }) : say('span', LANG('No price yet'), 'small'), x.page ? make('span', { className: 'small' }, link(LANG('On its website, {when}', { when: ago(x.day) }), x.page, '')) : x.amount ? say('span', when(x), 'small') : say('span', ''), press), on ? fix(x) : null]
      }
      // Putting a price right: the new one is typed or photographed, or the one that stands there is confirmed.
      const fix = x => {
        const money = x.cur || cur(), much = make('input', { id: 'fix', inputMode: 'decimal', autocomplete: 'off', maxLength: 12, dir: 'ltr', value: fixing.text, 'aria-label': LANG('What does it cost now?'), oninput() { fixing.text = this.value } })
        const tell = (what, to) => async () => { fixing = null; draw(true); try { const r = await SOURCES.tell('say', { place: p.id, dish: x.dish, form: x.form, amount: x.amount, cur: x.cur, what, to }); if (!r.ok) throw 0; if (what === 'still' || to && r.shown) last.shared = CORE.join(last.shared, p.id, x.cur, [{ ...x, amount: to || x.amount }], what === 'still' ? x.n : 0); to ? thank(r) : told = LANG('Thank you.') } catch { told = to ? LANG('It couldn’t be shared now. It’s kept on this phone.') : LANG('It didn’t work. Try once more in a few minutes.') } if (shown === p.id) draw(true) }
        return make('div', { className: 'fix' },
          make('form', { className: 'field', onsubmit(e) { e.preventDefault(); const n = CORE.amount(much.value, money); if (!n) { note = LANG('Write the price as a number, like 32 or 32.50.'); return draw(true) }
            note = ''; if (x.form !== 'other') { CORE.price(mine, p, x.form, n, money); save() } if (x.all) return tell('now', n)(); fixing = null; draw(true); if (onMap) give(p, x.form, n, money) } },
            make('label', { className: 'small', htmlFor: 'fix' }, LANG('What does it cost now?')), make('div', { className: 'much' }, much, make('b', { textContent: money, dir: 'ltr' })), note ? say('p', note) : null, make('button', { textContent: LANG('Save the new price') })),
          last?.reads === false ? null : shoot(LANG('Photograph the menu'), p, 'quiet'),
          x.all ? make('div', { className: 'pair' }, button(LANG('Still right'), tell('still'), 'quiet'), button(LANG('It’s wrong'), tell('wrong'), 'quiet')) : null, say('p', share, 'small'))
      }
      const form = make('select', { id: 'form' }, CORE.FORMS.map(f => new Option(FORM[f](), f, false, f === view.form))), much = make('input', { id: 'much', inputMode: 'decimal', autocomplete: 'off', maxLength: 12, dir: 'ltr' }), coin = coins(cur()), open = make('input', { id: 'open', type: 'checkbox', checked: view.open !== false }); coin.onchange = () => { view.money = { ...view.money, [spot()]: coin.value }; write(KEY + '.view', view) }
      const to = `${p.lat},${p.lon}`, ways = /iPhone|iPad|Macintosh/.test(navigator.userAgent) ? `https://maps.apple.com/?daddr=${to}&dirflg=w` : /Android/.test(navigator.userAgent) ? `geo:${to}?q=${to}(${encodeURIComponent(p.name)})` : `https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=18/${p.lat}/${p.lon}`
      const menu = p.menu && safe(p.menu), web = p.web && safe(p.web)
      return [make('header', { className: 'top' }, button(LANG('Back'), () => { go('near'); page.scrollTop = scroll; const row = PART && page.querySelector(`[data-id="${CSS.escape(from)}"]`); if (row) upTo(row, 160) }, 'back'), say('h1', name(p)), say('p', [at && far(CORE.metres(at, p)), p.kind === 'like' && LANG('Döner or kebab')].filter(Boolean).join(' · '))), mine.places[p.id] && !onMap ? offered(p) : null,
        panel(say('h2', LANG('Prices')), told ? say('p', told, 'told') : null, list.length ? make('div', {}, list.map(priced).flat()) : [say('p', LANG('Nobody has told you a price here yet.')), ...tried(p, priced)], !more && all.length > 8 ? button(LANG('Show all {n}', { n: LANG.number(all.length) }), () => { more = true; draw(true) }, 'quiet') : null,
          last?.reads === false ? say('p', LANG('That’s enough menus for today. Tomorrow it reads again.'), 'small') : [shoot(LANG('Photograph the menu'), p), say('p', onMap ? LANG('The prices are read from the photo. You check them, and then everyone sees them.') : LANG('The prices are read from the photo. You check them, and then they’re kept on this phone.'), 'small')]),
        make('form', { className: 'panel warm', onsubmit(e) { e.preventDefault(); const n = CORE.amount(much.value, coin.value); if (!n) { note = LANG('Write the price as a number, like 32 or 32.50.'); return draw(true) } CORE.price(mine, p, form.value, n, coin.value); view.form = form.value; view.open = open.checked; write(KEY + '.view', view); note = ''; save(); draw(true)
          if (onMap && open.checked) give(p, form.value, n, coin.value) } },
          say('h2', LANG('What did it cost today?')), form, make('div', { className: 'pair' }, make('label', { className: 'field small' }, LANG('Price'), much), make('label', { className: 'field small' }, LANG('Currency'), coin)), onMap ? make('label', { className: 'check' }, open, LANG('Everyone sees it, without your name')) : say('p', alone, 'small'), note && !fixing ? say('p', note) : null, make('button', { textContent: LANG('Keep this price') })),
        make('section', { className: 'panel trust' }, make('h2', {}, LANG('Who can change a price'), ' ', say('span', LANG('Coming'), 'soon')), say('p', LANG('If your earlier prices were confirmed, a new one from you counts at once. Someone new waits until a second person says the same.')),
          make('div', { className: 'sample' }, say('b', LANG('Example, not real')), say('p', LANG('{old} became {new}. It waits for a second person.', { old: cash(48, cur()), new: cash(52, cur()) })), say('p', LANG('{old} became {new}. It counts at once, from someone whose prices were confirmed 12 times.', { old: cash(48, cur()), new: cash(52, cur()) }))),
          say('p', LANG('Until then, the price that most people said lately is the one that shows.'), 'small')),
        panel(say('h2', LANG('How good is it?')), make('div', { className: 'stars', role: 'group', 'aria-label': LANG('How good is it?') }, [1, 2, 3, 4, 5].map(n => { const b = drawing(`<button type="button">${STAR(n <= my)}</button>`); b.setAttribute('aria-label', LANG('{n} of 5', { n })); b.setAttribute('aria-pressed', n <= my); b.onclick = () => { CORE.mark(mine, p, n === my ? 0 : n); save(); draw(true) }; return b })), them.length > (my ? 1 : 0) ? say('p', LANG('With your friends’ marks: {n} of 5', { n: score(CORE.mean(them)) }), 'small') : null),
        fill(say('h2', LANG('Open reviews')), ...(reviews.length ? reviews.slice(0, 20).map(r => make('div', { className: 'review' }, make('b', { textContent: [r.stars && LANG('{n} of 5', { n: score(r.stars) }), r.at && LANG.date(r.at, { dateStyle: 'medium' })].filter(Boolean).join(' · ') }), r.text ? make('p', { textContent: r.text, dir: 'auto', translate: false }) : null)) : [say('p', LANG('None yet.'))]),
          p.hours ? make('p', {}, LANG.nodes('Open: {hours}', { hours: make('bdi', { textContent: p.hours, dir: 'ltr' }) })) : null,
          make('div', { className: 'pair' }, link(LANG('Take me there'), ways, 'button'), menu || web ? link(menu ? LANG('Its menu') : LANG('Its website'), menu || web) : null), p.phone ? make('a', { className: 'button quiet', href: 'tel:' + p.phone.split(';')[0].replace(/[^\d+]/g, '') }, make('bdi', { textContent: p.phone.split(';')[0], dir: 'ltr' })) : null,
          p.id[0] === 'x' ? onMap ? say('p', LANG('Someone added this place here, and it was confirmed.'), 'small') : mine.places[p.id] ? button(LANG('Take this place off'), () => remove(p.id), 'quiet') : null : link(LANG('Something’s wrong on the map'), `https://www.openstreetmap.org/note/new#map=19/${p.lat}/${p.lon}`), credit())]
    },
    // a menu that was photographed: read, checked by whoever took it, and only then shared
    menu() {
      const p = place(shown); if (!p || !board) return go('near'), []
      const back = make('header', { className: 'top' }, button(LANG('Back'), () => { board = null; go('place') }, 'back'), say('h1', board.state === 'reading' ? LANG('Reading the menu') : board.state === 'read' ? LANG('Check the prices') : board.state === 'full' ? LANG('That’s enough menus for today') : LANG('The menu couldn’t be read')), say('p', name(p)))
      const picture = board.photo ? make('img', { src: board.photo, alt: '', className: 'photo' }) : null, by = button(LANG('Write a price yourself'), () => { board = null; go('place') }, 'quiet')
      if (board.state === 'reading') return [back, plate([], true), fill(say('p', LANG('This can take half a minute.')), picture)]
      if (board.state === 'full') return [back, fill(say('p', LANG('It’s a free service with a limit for each day. Tomorrow it reads again.')), by)]
      if (board.state !== 'read') return [back, fill(say('p', board.state === 'unread' ? LANG('Go closer, so that the prices are big and sharp, or photograph one part at a time.') : LANG('It didn’t work. Try once more in a few minutes.')), shoot(LANG('Take another photo'), p), by, picture)]
      const coin = coins(board.cur || cur()); coin.onchange = () => { board.cur = coin.value }
      const rows = board.items.map((x, i) => {
        const much = make('input', { inputMode: 'decimal', autocomplete: 'off', maxLength: 12, dir: 'ltr', value: x.text, 'aria-label': LANG('Price'), oninput() { x.text = this.value } }), form = make('select', { 'aria-label': LANG('What you eat'), onchange() { x.form = this.value } }, CORE.ORDER.map(f => new Option(FORM[f](), f, false, f === x.form)))
        return make('div', { className: 'item' }, make('b', { textContent: x.dish, dir: 'auto', translate: false }), button(LANG('Take it off'), () => { board.items.splice(i, 1); board.items.length ? draw(true) : (board = null, go('place')) }, 'quiet off'), form, much)
      })
      return [back, panel(say('p', LANG('Change what was read wrong, and take off what doesn’t belong.')), picture, make('label', { className: 'field small' }, LANG('Currency'), coin), make('div', {}, rows), note ? say('p', note) : null, !everyone(p.id) ? [button(LANG('Keep these prices'), keep), say('p', LANG('This place is on this phone only, and so are its prices. The cheapest pita, roll and plate are kept. The photo isn’t.'), 'small')] : [button(LANG('Share these prices'), share), say('p', LANG('Everyone sees the dish, the price and the day, with no name. The photo isn’t kept.'), 'small')]), fill()]
    },
    add() {
      const a = adding ||= { name: '', how: 'address', address: '', at: null, near: last?.here, photo: null, all: true }, box = make('input', { id: 'name', maxLength: 60, autocomplete: 'off', value: a.name, oninput() { a.name = this.value } })
      const where = make('input', { id: 'address', type: 'search', enterKeyHint: 'search', autocomplete: 'off', maxLength: 120, value: a.address, 'aria-label': LANG('Street, number and town'), placeholder: LANG('Street, number and town'), oninput() { a.address = this.value } })
      const pointed = async f => { note = ''; const asked = a.asked = {}, late = () => adding !== a || open !== 'add' || a.asked !== asked; try { const at = await f(); if (late()) return; if (!at) note = LANG('The map doesn’t know that address. Try it without the number, or pick the spot on the map.'); else { a.near = at; a.at = CORE.round5(at); a.how = 'map' } } catch { if (late()) return; note = a.how === 'here' ? LANG('Your phone couldn’t find the spot') : LANG('It didn’t work. Try once more in a few minutes.') } draw(true) }
      const how = { here: () => LANG('Where I am'), address: () => LANG('An address'), map: () => LANG('On the map') }, start = a.at || a.near
      const file = shoot(a.photo ? LANG('The photo is ready. Take another') : LANG('Add a photo of its menu'), null, 'quiet', f => { a.photo = f; draw(true) })
      return [make('header', { className: 'top' }, button(LANG('Back'), () => { adding = null; go('near') }, 'back'), say('h1', LANG('Add a place'))),
        make('form', { className: 'panel fill', onsubmit(e) { e.preventDefault(); const called = CORE.title(a.name); if (!called) { note = a.name.trim() ? LANG('Write only the name of the place.') : LANG('Write its name first.'); draw(true); return document.getElementById('name').focus({ preventScroll: true }) } if (!a.at) { note = LANG('Pick its spot first.'); return draw(true) }
          a.known = a.all && known().find(p => CORE.metres(p, a.at) < 30); if (a.known) { note = LANG('There’s a place at this spot already: {name}', { name: name(a.known) }); return draw(true) }
          const k = 'x' + CORE.id(), p = mine.places[k] = { name: called, lat: a.at.lat, lon: a.at.lon, kind: 'shawarma' }; save(); adding = null; seeking = false; show(k); if (a.all) offer(k); else told = LANG('It’s added, on this phone.'); a.photo ? take(a.photo, { id: k, ...p }) : draw() } },
          make('label', { className: 'field' }, LANG('Its name'), box),
          make('div', { className: 'field' }, say('span', LANG('Where is it?')), pick(Object.keys(how), a.how, k => how[k](), k => { a.how = k; a.asked = null; note = ''; draw(true); if (k === 'here') pointed(SOURCES.position) }, LANG('Where is it?'))),
          a.how === 'address' ? make('div', { className: 'field' }, where, button(LANG('Find it on the map'), () => a.address.trim() && pointed(() => SOURCES.town(a.address.trim())), 'quiet')) : null,
          a.how === 'here' && !note ? say('p', LANG('Your phone looks for the spot.')) : null,
          a.how === 'map' ? [MAP(start || { lat: 30, lon: 20, z: 3 }, at => { a.at = CORE.round5(at); a.near = at }), say('p', LANG('Move the map until the pin stands on the door.'), 'small')] : null,
          file, make('label', { className: 'check' }, make('input', { type: 'checkbox', checked: a.all, onchange() { a.all = this.checked; note = ''; draw(true) } }), LANG('Everyone sees it, once it’s confirmed')),
          say('p', a.all ? SENDS() : LANG('It’s on this phone only, and goes along when you send your prices.'), 'test small'), note ? say('p', note, 'told') : null, note && a.known ? button(LANG('Open it'), () => show(a.known.id), 'quiet') : null, make('button', { textContent: LANG('Add it') }),
          link(LANG('Put it on OpenStreetMap, for everyone'), `https://www.openstreetmap.org/#map=19/${start?.lat || 0}/${start?.lon || 0}`))]
    },
    mine() {
      const list = [...mine.prices].sort((a, b) => a.day < b.day ? 1 : -1), friends = Object.keys(mine.from).length, own = Object.entries(mine.places).filter(([k]) => k[0] === 'x')
      const paste = make('input', { id: 'paste', autocomplete: 'off', 'aria-label': LANG('Got a link from a friend?'), placeholder: LANG('Paste it here'), dir: 'ltr' }), home = navigator.standalone || matchMedia('(display-mode: standalone)').matches
      return [top(LANG('My prices'), LANG('What you wrote yourself. It stays on this phone unless you share it.')),
        home || PART ? null : make('section', { className: 'panel warm' }, say('h2', LANG('Put it on your home screen first')), say('p', LANG('In the browser’s menu, pick Add to Home Screen, and add your prices there. In the browser alone, an iPhone can clear them after a week without a visit.'))),
        panel(list.length ? make('div', { className: 'rows' }, list.slice(0, 100).map(x => { const p = place(x.place) || { name: '' }; return make('button', { type: 'button', className: 'row two', onclick: () => show(x.place) }, make('span', {}, make('b', { textContent: name(p) }), say('span', `${FORM[x.form]()} · ${ago(x.day)}`, 'small')), say('span', cash(x.amount, x.cur), 'big')) })) : say('p', LANG('Open a place and write what you paid. The list by price grows from there.')),
          list.length || Object.keys(mine.marks).length ? button(LANG('Send my prices to a friend'), send) : null, note ? say('p', note) : null,
          list.length ? say('p', LANG('The link holds your prices, your marks and those places, so whoever has it can see where you ate.'), 'small') : null, friends ? make('div', { className: 'field' }, say('p', LANG.many(friends, 'You also have the prices of {n} friend.', 'You also have the prices of {n} friends.')), button(LANG('Take friends’ prices off'), () => { mine.from = {}; save(); draw() }, 'quiet')) : null),
        own.length ? panel(say('h2', LANG('Places you added')), make('div', { className: 'rows' }, own.map(([k, p]) => make('button', { type: 'button', className: 'row two', onclick: () => show(k) }, make('b', { textContent: p.name, dir: 'auto', translate: false }), say('span', waits(k) ? LANG('Waiting to be confirmed') : everyone(k) ? LANG('Everyone sees it') : LANG('On this phone only'), 'small'))))) : null,
        panel(say('h2', LANG('Got a link from a friend?')), make('form', { className: 'field', onsubmit: e => { e.preventDefault(); receive(paste.value.trim()) || (note = LANG('That isn’t a link with prices.'), draw(true)) } }, paste, make('button', { textContent: LANG('Add their prices'), className: 'quiet' }))),
        fill(...(PART ? [] : [say('h2', LANG('Language')), make('div', { 'data-lang-menu': '' })]),
          say('h2', LANG('What leaves this phone')), say('p', [LANG('To find places, our own server hears which squares of about 25 km you look at. A spot rounded to about 100 m goes to Open Reviews, and to private.coffee, a free copy of OpenStreetMap, if our server has no answer. A street you type goes to OpenStreetMap, and so does a town that isn’t in our list. The map that you pick a spot on comes from there too. Shared prices come from our own server too. A price you share goes there with its place and day. The photo of a menu goes to Cloudflare to be read, and is dropped right after. The names of the dishes that were read stay on our server for two hours at most, or until you share them, so that nobody can put words of their own on everyone’s list. There’s no account and no name.'), LANG('A place that you add for everyone goes there too, with its name and spot, and a person looks at it first.')].join(' '), 'small'), credit(),
          button(sure ? LANG('Yes, forget everything') : LANG('Forget everything'), () => { if (!sure) { sure = true; return draw(true) } sure = false; mine = CORE.fresh(); last = pause = aim = null; typed = ''; state = 'start'; try { for (const k of ['mine', 'last', 'view', 'rest']) localStorage.removeItem(`${KEY}.${k}`) } catch {} go('near') }, 'quiet'), make('p', { className: 'small' }, LANG('Version {n}', { n: VERSION }), ' · ', link('Automatic for the People', 'https://aftpeople.net/#shawarma', '')))]
    }
  }
  let sure = false, waking
  const VERSION = '0.1.15'
  const credit = () => make('p', { className: 'credit' }, ...LANG.nodes('Places: © {osm} contributors, under the {odbl}. Reviews: {open}. Towns: {geo}.', { osm: link('OpenStreetMap', 'https://www.openstreetmap.org/copyright', ''), odbl: link('ODbL', 'https://opendatacommons.org/licenses/odbl/', ''), open: link('Open Reviews', 'https://open-reviews.net/', ''), geo: link('GeoNames', 'https://www.geonames.org/', '') }))

  // ---- the photo of a menu ----
  const shoot = (text, p, className = '', then = f => take(f, p)) => make('label', { className: `button shoot ${className}` }, text, make('input', { type: 'file', accept: 'image/*', onchange() { if (this.files[0]) then(this.files[0]) } }))
  async function take(file, p) {
    const now = board = { state: 'reading' }; go('menu')
    try {
      const { photo, got } = await SOURCES.read(file); if (board !== now) return
      board = got.items ? { state: 'read', photo, menu: got.menu, cur: got.cur || cur(), items: got.items.map((x, i) => ({ ...x, i, text: Number.isInteger(x.amount) ? String(x.amount) : x.amount.toFixed(CORE.digits(got.cur || cur())) })) } : { state: got.error === 'full' || got.error === 'many' ? 'full' : got.error === 'unread' ? 'unread' : 'failed', photo }
    } catch { if (board !== now) return; board = { state: 'failed' } }
    if (open === 'menu') draw()
  }
  const thank = r => { told = r.shown ? LANG('Thank you. Everyone sees it now.') : r.waits ? LANG('Thank you. It shows for everyone once more people say the same.') : LANG('Thank you. Everyone sees it once the map has confirmed the place.') }
  // A price that was typed goes to everyone, and stays on this phone if that doesn't work.
  async function give(p, form, amount, money) {
    try { const r = await SOURCES.tell('add', { place: p.id, cur: money, items: [{ form, amount }] }); if (!r.ok) throw 0; if (r.shown) last.shared = CORE.join(last.shared, p.id, money, [{ dish: '', form, amount }]); thank(r) } catch { told = LANG('It couldn’t be shared now. It’s kept on this phone.') }
    if (shown === p.id && open === 'place') draw(true)
  }
  // A place that only this phone has: its prices stay here too.
  function keep() {
    const items = board.items.map(x => ({ ...x, amount: CORE.amount(x.text, board.cur) })); if (items.some(x => !x.amount)) { note = LANG('Write the price as a number, like 32 or 32.50.'); return draw(true) }
    for (const f of CORE.FORMS) { const all = items.filter(x => x.form === f).map(x => x.amount); if (all.length) CORE.price(mine, place(shown), f, Math.min(...all), board.cur) }
    save(); go('place')
  }
  async function share() {
    const id = shown, items = board.items.map(x => ({ ...x, amount: CORE.amount(x.text, board.cur) })); if (items.some(x => !x.amount)) { note = LANG('Write the price as a number, like 32 or 32.50.'); return draw(true) }
    let said; try { const r = await SOURCES.tell('add', { place: id, cur: board.cur, menu: board.menu, items: items.map(({ i, form, amount }) => ({ i, form, amount })) }); if (!r.ok) throw r.error; last.shared = CORE.join(last.shared, id, board.cur, items); write(KEY + '.last', last); board = null; open = 'place'; note = ''; thank(r); fixing = null; said = true } catch (e) { note = e === 'late' ? LANG('This photo was read too long ago. Take it once more.') : e === 'many' || e === 'full' ? LANG('That’s enough prices for today. Tomorrow you can share more.') : LANG('It didn’t work. Try once more in a few minutes.') }
    draw(!said)
  }

  // ---- places that people add ----
  // mine.sent: id → going, waits (for the administrator), on (everyone sees it), no, near (another one stands there), many (for today) or failed
  const everyone = id => id[0] !== 'x' || mine.sent?.[id] === 'on' || !!last?.added?.some(p => p.id === id), waits = id => mine.sent?.[id] === 'waits' && !everyone(id)
  const SENDS = () => LANG('Its name and spot go to our server, and a person looks at them. Nothing says who added it. Until it’s confirmed, only you see it.')
  const HOW = { going: () => LANG('On its way to our server.'), waits: () => LANG('Waiting to be confirmed. Until then only you see it.'), no: () => LANG('It wasn’t confirmed, so it stays on this phone only.'), near: () => LANG('There’s a place at its spot already, so this one stays on this phone only.'), many: () => LANG('That’s enough new places for today. Tomorrow you can send more.'), failed: () => LANG('It didn’t reach our server. It’s kept on this phone.') }
  const offered = p => { const at = mine.sent?.[p.id]; return panel(at ? say('p', HOW[at](), 'told') : null, !at || /many|failed/.test(at) ? [button(LANG('Show it to everyone'), () => { told = ''; offer(p.id); draw(true) }, 'quiet'), say('p', SENDS(), 'small')] : null) }
  const stand = (id, how) => { (mine.sent ||= {})[id] = how; save() }
  async function offer(id) {
    const { name, lat, lon } = mine.places[id]; stand(id, 'going'); let how = 'failed'
    try { const r = await SOURCES.tell('spot', { id, name, lat, lon }); how = r.ok ? 'waits' : /^(near|many)$/.test(r.error) ? r.error : how } catch {}
    if (mine.places[id]) stand(id, how); if (shown === id && open === 'place') draw(true)
  }
  async function remove(id) {
    if (/going|waits/.test(mine.sent?.[id])) try { if (!(await SOURCES.tell('unspot', { id })).ok) throw 0 } catch { told = LANG('It didn’t work. Try once more in a few minutes.'); return draw(true) }
    delete mine.places[id]; delete mine.marks[id]; delete mine.sent?.[id]; mine.prices = mine.prices.filter(x => x.place !== id); save(); go('near')
  }
  // Asked when the app opens and when someone looks around: was a place that this phone sent in confirmed, or taken off again?
  let stood = 0
  async function stands() {
    const ids = Object.keys(mine.sent || {}).filter(id => mine.places[id] && /going|waits|on/.test(mine.sent[id])).slice(0, 30); if (!ids.length || Date.now() - stood < 3e4) return; stood = Date.now()
    try {
      const { spots } = await SOURCES.spots(ids); let news = false
      for (const id of ids) {
        const was = mine.sent[id], now = spots[id] ?? (was === 'going' ? 'failed' : 'no'), p = mine.places[id]; if (!p || now === was) continue; news = true
        if (last && now === 'on') (last.added ||= []).some(o => o.id === id) || last.added.push({ id, ...p }); if (last && now === 'no') last.added = (last.added || []).filter(o => o.id !== id)
        if (now === 'on' || now[0] === 'x') note = LANG('{name} is confirmed. Everyone sees it now.', { name: p.name })
        if (now[0] === 'x') { CORE.merge(mine, id, now); if (shown === id) shown = now; save() } else stand(id, now)
      }
      if (news && /near|place|mine/.test(open) && !/INPUT|SELECT/.test(document.activeElement?.tagName)) draw(true)
    } catch {}
  }

  async function send() {
    const url = `${location.origin}/${LANG.now}/shawarma-app#from=${CORE.pack(mine)}`      // the short link, which shows a preview in this language (tools/links.mjs)
    try { if (navigator.share) return await navigator.share({ title: LANG('Get Shawarma'), url }) } catch (e) { if (e.name === 'AbortError') return }
    try { await navigator.clipboard.writeText(url); note = LANG('The link is copied. Paste it into a message.') } catch { note = url }
    draw(true)
  }
  function receive(text) { const m = /#from=([\w-]+)$/.exec(text), got = m && CORE.unpack(m[1]); if (!got) return false; note = ''; gift = got.who === mine.me ? null : got; open = 'near'; draw(); return true }
  const arrive = () => { if (!location.hash.startsWith('#from=')) return; const text = location.hash; history.replaceState(null, '', location.pathname + location.search); receive(text) }

  function draw(stay) {
    const y = page.scrollTop
    if (open !== 'mine') sure = false; if (open !== 'menu') board = null; if (open !== 'add') adding = null
    page.replaceChildren(...pages[open]().flat().filter(Boolean)); page.querySelectorAll('[data-lang-menu]').forEach(LANG.menu)
    tabs.setAttribute('aria-label', LANG('Pages')); tabs.replaceChildren(...[['near', LANG('Near me')], ['mine', LANG('My prices')]].map(([k, text]) => { const b = button(text, () => { scroll = 0; go(k) }); if (k === (open === 'mine' ? 'mine' : 'near')) b.setAttribute('aria-current', 'page'); return b }))
    page.dataset.state = open === 'near' ? state : ''; page.scrollTop = stay ? y : 0; if (PART && !stay) parent.postMessage({ top: true }, '*')
  }
  addEventListener('hashchange', arrive)
  document.title = LANG('Get Shawarma')
  draw(); arrive(); stands()
  return { draw, go, show, find, set, get mine() { return mine }, state(to) { ({ mine = mine, last = last, state = state, gift = gift, board = null } = to); view = { ...view, ...to.view }; open = to.open || 'near'; shown = to.shown || shown; draw() } }
})()
