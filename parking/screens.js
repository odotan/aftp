const SCREENS = (() => {
  const page = document.getElementById('page'), tabs = document.getElementById('tabs'), MIN = 60e3
  let open = 'car'
  const make = (tag, more = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(more)) k in e && k !== 'list' ? e[k] = v : e.setAttribute(k, v); e.append(...kids.flat(2).filter(k => k != null && k !== false)); return e }
  const say = (tag, text, className = '') => make(tag, { className, textContent: text })
  const button = (text, onclick, main) => make('button', { type: 'button', textContent: text, onclick, className: main ? 'main' : '' })
  const local = () => `${LANG.local}-u-nu-latn`
  const clock = t => new Date(t).toLocaleTimeString(LANG.now === 'en' ? undefined : local(), { hour: 'numeric', minute: '2-digit' })
  const far = m => m < 950 ? LANG('{n} m', { n: Math.max(10, Math.round(m / 10) * 10) }) : LANG('{n} km', { n: (Math.round(m / 100) / 10).toLocaleString(local()) })
  const panel = (...kids) => make('section', { className: 'panel' }, ...kids)
  const fill = (...kids) => make('section', { className: 'panel fill' }, ...kids)
  /* The thanx in the corner: how many there are, and a press shows what they do. */
  const purse = () => { if (THANX.count == null) return null; const b = make('button', { type: 'button', className: 'purse', onclick: () => go('thanx') }); b.setAttribute('aria-label', LANG('Your thanx: {n}', { n: THANX.count })); b.innerHTML = THANX.MARK; b.append(String(THANX.count)); return b }
  const top = (title, text, more) => make('header', { className: 'top' }, make('div', { className: 'line' }, say('h1', title), more), text && say('p', text))

  /* One drawing for every state: the road, the sign, the car if it's there, and you as far from it as you are. */
  const auto = (x, y, color) => `<g transform="translate(${x} ${y})"><path d="M4 40V25q0-7 8-8l10-2L33 3q3-3 8-3h22q6 0 9 4l9 12 6 2q7 2 7 9v13z" fill="${color}"/><path d="M29 15l8-9q1-1 4-1h7v10zM53 5h9q3 0 5 2l6 8H53z" fill="var(--paper)"/><circle cx="24" cy="41" r="9" fill="var(--night)"/><circle cx="74" cy="41" r="9" fill="var(--night)"/><circle cx="24" cy="41" r="3.500" fill="var(--sky)"/><circle cx="74" cy="41" r="3.500" fill="var(--sky)"/></g>`
  const scene = ({ car, you, driving, guest }) => {
    const x = you == null ? null : Math.round(292 - Math.min(1, Math.sqrt(you / 1500)) * 262)
    const box = document.createElement('div'); box.className = 'scene'; box.setAttribute('aria-hidden', 'true')
    box.innerHTML = `<svg viewBox="0 0 390 210">
      <path d="M0 98C60 70 110 92 160 78S270 50 320 72s60 6 70 2v80H0z" fill="var(--water)" opacity=".45"/>
      <rect y="150" width="390" height="60" fill="var(--night)"/><path d="M-6 184H400" stroke="var(--sky)" stroke-width="4" stroke-dasharray="26 20"/>
      <rect y="142" width="390" height="9" fill="var(--paper)"/>
      ${driving ? '' : '<path d="M272 142V52" stroke="var(--night)" stroke-width="5"/><rect x="250" y="22" width="44" height="44" rx="10" fill="var(--night)"/><path d="M265 56V32h9a8 8 0 0 1 0 16h-9" fill="none" stroke="var(--sun)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'}
      ${x != null && x < 262 ? `<path d="M${x + 18} 132H284" stroke="var(--night)" stroke-width="4" stroke-linecap="round" stroke-dasharray=".1 12"/>` : ''}
      ${car ? auto(driving ? 130 : 292, 112, 'var(--orange)') : ''}${guest ? auto(40, 146, 'var(--sun)') : ''}
      ${x != null ? `<g transform="translate(${x} 94)" fill="none" stroke="var(--night)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><circle cx="2" cy="3" r="6" fill="var(--night)" stroke="none"/><path d="M0 14l-1 15-8 17M-1 29l9 6 1 11M-9 25l2-8 8-3 5 8 7 2"/></g>` : ''}
    </svg>`
    return box
  }

  const inMinutes = t => Math.max(1, Math.round((t - PHONE.time()) / MIN))
  const when = s => s.free || s.from <= PHONE.time() ? LANG('Free now') : LANG('Free in {n} min', { n: inMinutes(s.from) })
  const about = s => LANG('{far} from you', { far: far(FINDER.far(s)) }) + (s.coming ? ' · ' : '') + (s.coming ? LANG(s.coming === 1 ? '1 person is on the way' : '{n} people are on the way', { n: s.coming }) : '')

  /* The map: you in the middle, north up, each spot where it is, and on it the minutes until it's free. The streets are in the phone's own map, one press away. */
  const map = (list, picked) => {
    const W = 375, H = 300, X = W / 2, Y = H / 2, me = FINDER.now.here, away = me ? list.map(FINDER.far) : []
    const size = [300, 500, 800, 1000, 1500].find(n => away.every(d => d <= n)) || 1500, k = 128 / size
    const pins = me ? list.map((s, i) => { const a = Math.atan2((s.lon - me.lon) * Math.cos(me.lat * Math.PI / 180), s.lat - me.lat), d = Math.max(44, Math.min(size, away[i]) * k); return { s, x: X + Math.sin(a) * d * 1.18, y: Y - Math.cos(a) * d - 20 } }) : []
    for (let n = 0; n < 30; n++) for (const p of pins) for (const q of pins) { const dx = p.x - q.x, dy = p.y - q.y; if (p !== q && Math.abs(dx) < 46 && Math.abs(dy) < 40) { p.x += (dx || 1) > 0 ? 1.5 : -1.5; p.y += (dy || 1) > 0 ? 1.5 : -1.5 } }
    for (const p of pins) { p.x = Math.max(28, Math.min(W - 28, p.x)); p.y = Math.max(26, Math.min(H - 26, p.y)) }
    // a ring's distance stands where it covers the fewest pins
    const room = r => [[0, 1], [0, -1], [-1, 0], [1, 0]].map(([a, b]) => ({ x: X + a * r, y: Y + b * r + 5 })).map(q => ({ ...q, d: Math.min(60, ...pins.map(p => Math.hypot(p.x - q.x, p.y - q.y))) })).sort((a, b) => b.d - a.d)[0]
    const ring = (r, text) => { const at = room(r); return `<circle cx="${X}" cy="${Y}" r="${r}" fill="none" stroke="var(--night)" stroke-opacity=".35" stroke-width="2" stroke-dasharray=".1 7" stroke-linecap="round"/><text x="${at.x}" y="${at.y}" class="way" direction="${LANG.rtl ? 'rtl' : 'ltr'}">${text}</text>` }
    const pin = ({ s, x, y }) => {
      const free = s.free || s.from <= PHONE.time(), text = free ? 'P' : inMinutes(s.from), on = s.id === picked
      return `<g role="button" tabindex="0" data-id="${s.id}" aria-label="${`${when(s)}, ${about(s)}`.replace(/["<&]/g, '')}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})${on ? ' scale(1.25)' : ''}">
        <rect x="-20" y="-19" width="40" height="36" rx="11" fill="${free ? 'var(--sun)' : 'var(--night)'}" stroke="var(--paper)" stroke-width="${on ? 3 : 0}"/><path d="M-7 15L0 25L7 15z" fill="${free ? 'var(--sun)' : 'var(--night)'}"/>
        <text y="6" class="pin" style="fill: ${free ? 'var(--night)' : 'var(--sun)'}">${text}</text>${s.coming ? '<circle cx="18" cy="-17" r="8" fill="var(--orange)" stroke="var(--paper)" stroke-width="2.500"/>' : ''}</g>`
    }
    const box = document.createElement('div'); box.className = 'map'
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}">
      <rect width="${W}" height="${H}" fill="var(--sky)"/><circle cx="${X}" cy="${Y}" r="128" fill="var(--water)" opacity=".35"/><circle cx="${X}" cy="${Y}" r="64" fill="var(--water)" opacity=".35"/>
      ${me ? ring(64, far(size / 2)) + ring(128, far(size)) : ''}
      <path d="M${W - 26} 38V18M${W - 32} 25l6-8 6 8" fill="none" stroke="var(--night)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><text x="${W - 26}" y="55" class="way">${LANG('N')}</text>
      <g transform="translate(${X} ${Y})"><rect x="-10" y="-18" width="20" height="36" rx="8" fill="var(--orange)"/><path d="M-7-7q7-5 14 0l-1.500 5h-11zM-6 9h12l1 4q-7 3-14 0z" fill="var(--paper)"/></g>
      ${pins.sort((a, b) => (a.s.id === picked) - (b.s.id === picked) || b.s.from - a.s.from).map(pin).join('')}</svg>`
    for (const g of box.querySelectorAll('[data-id]')) { const go = () => FINDER.now.coming || FINDER.pick(g.dataset.id); g.onclick = go; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go() } } }
    return box
  }

  const allowed = () => PHONE.seen.allowed
  const steps = () => [
    ['notify', LANG('Notifications'), LANG('So it can ask when you’re walking back.'), allowed().notify === 'yes'],
    ['motion', LANG('Movement'), LANG('To tell driving from walking.'), allowed().motion === 'yes'],
    ['location', LANG('Location while you use the app'), LANG('To keep the place where the car stands.'), ['using', 'always'].includes(allowed().location)],
    ['always', LANG('Location, always'), LANG('Without this it only notices while it’s open.'), allowed().location === 'always']
  ]
  const refused = key => allowed()[key === 'always' ? 'location' : key] === 'no' || (key === 'always' && allowed().askedAlways && allowed().location === 'using')

  /* One came in: said once, until the next page. */
  let got = 0
  const came = () => got ? say('p', LANG('Someone got your spot. One thanx came to you.'), 'note') : null

  const pages = {
    start() {
      const next = steps().find(s => !s[3])
      return [top(LANG('Four things to allow'), LANG('Where you go stays on this phone.')),
        fill(make('div', { className: 'rows' }, ...steps().map(s => make('div', {}, make('h2', { textContent: (s[3] ? '✓ ' : '') + s[1] }), say('p', s[2], 'small')))),
          next && button(refused(next[0]) ? LANG('Open the phone’s settings') : LANG('Allow: {name}', { name: next[1] }), () => PHONE.allow(refused(next[0]) ? 'settings' : next[0]), true),
          button(LANG('Go on without'), () => { skipped = true; draw() }))]
    },
    car() {
      const s = PHONE.seen.state, w = BRAIN.want(s), you = s.car && s.here ? BRAIN.metres(s.car, s.here) : null
      if (s.shared) return [top(s.shared.free ? LANG('Your spot is free now') : LANG('Your spot is free at about {time}', { time: clock(s.shared.from) }), !PHONE.seen.sharing ? LANG('This version keeps it on this phone. Showing it to others comes next.')
        : !s.given?.ok ? LANG('It’s on its way to the others.') : s.coming ? s.soon ? LANG('Someone is coming, about {n} min away.', { n: s.soon }) : LANG('Someone is coming.') : LANG('Others see the place and the time. They don’t see who you are.'), purse()),
        scene({ car: !s.shared.free, you: s.shared.free ? null : you, guest: s.coming > 0 }), panel(came(), button(LANG('Take it back'), () => PHONE.event({ type: 'withdraw' })))]
      if (!s.car) return [top(s.phase === 'driving' ? LANG('You’re driving') : LANG('Drive as you always do'), LANG('When you park, your phone notices and keeps the place.'), purse()),
        scene({ car: true, driving: true }), panel(came(), button(LANG('I’m parked here'), () => PHONE.event({ type: 'here' }), true))]
      const back = s.phase === 'back' && s.eta, n = back ? Math.max(1, Math.round((s.eta - PHONE.time()) / MIN)) : 0
      const ask = w.asks.find(a => a.yes && a.id !== 'heading' && a.at <= PHONE.time())
      const time = make('input', { type: 'time', id: 'leaving', dir: 'ltr', onchange() { const [h, m] = this.value.split(':').map(Number), d = new Date(PHONE.time()); if (!this.value) return PHONE.event({ type: 'leaving', at: null }); d.setHours(h, m, 0, 0); if (d < PHONE.time()) d.setDate(d.getDate() + 1); PHONE.event({ type: 'leaving', at: +d }) } })
      if (s.plan) time.value = new Date(s.plan.at).toTimeString().slice(0, 5)
      return [top(back ? LANG('You’re about {n} min from your car', { n }) : you == null || you < 60 ? LANG('Your car stands here') : LANG('Your car is {far} away', { far: far(you) }),
        s.plan?.by === 'usual' ? LANG('Parked at {time}. You usually leave at about {later}.', { time: clock(s.car.t), later: clock(s.plan.at) }) : LANG('Parked at {time}.', { time: clock(s.car.t) }), purse()),
        scene({ car: true, you }),
        ask ? panel(say('h2', ask.title), say('p', ask.body), make('div', { className: 'pair' }, button(ask.yes, () => PHONE.event({ type: 'answer', to: ask.id, say: 'yes' }), true), button(ask.no, () => PHONE.event({ type: 'answer', to: ask.id, say: 'no' }))))
          : panel(button(LANG('I’m leaving now'), () => PHONE.event({ type: 'answer', to: 'heading', say: 'yes' }), true),
            make('label', { className: 'field', htmlFor: 'leaving' }, LANG('Leaving at about'), time),
            button(LANG('Show the way to the car'), () => PHONE.directions(s.car)))]
    },
    find() {
      const f = FINDER.now, now = PHONE.time(), c = f.coming
      if (!PHONE.seen.sharing) return [top(LANG('About to be free')), fill(say('p', LANG('This version doesn’t show spots of others yet. That comes next.')))]
      if (c) {
        const over = c.gone && !c.free, due = c.free || c.from <= now
        return [top(over ? LANG('That spot isn’t there any more') : due ? LANG('Your spot should be free now') : LANG('Your spot is free in about {n} min', { n: inMinutes(c.from) }), over ? LANG('The person stayed after all, or someone was faster.') : LANG('The one who leaves knows that you’re coming.')),
          map([{ ...c, coming: 1 }], c.id),
          over ? fill(button(LANG('Look for another one'), () => FINDER.stop(), true))
            : fill(button(LANG('Show me the way'), () => PHONE.directions({ ...c, car: true }), !due), due ? [say('h2', LANG('Did you get it?')), make('div', { className: 'pair' }, button(LANG('Yes'), () => FINDER.was(true), true), button(LANG('It was taken'), () => FINDER.was(false)))] : null, button(LANG('I’m not coming any more'), () => FINDER.stop()))]
      }
      const list = f.spots.filter(s => s.until > now), one = list.find(s => s.id === f.picked)
      const none = f.state === 'where' ? LANG('Looking for where you are') : f.state === 'offline' ? LANG('There’s no connection right now.') : f.state === 'idle' ? '' : LANG('Nobody within {far} is about to leave.', { far: far(1500) })
      const note = { over: LANG('That spot was just taken back.'), full: LANG('Five people are already on their way there.'), many: LANG('That was a lot at once. Try again later.'), offline: LANG('There’s no connection right now.'), early: LANG('It isn’t free yet.'), thanks: LANG('Thank you. That helps everyone.'), gave: LANG('One thanx went to whoever left.') }[f.note]
      const late = f.late && !one ? LANG('You have no thanx left, so spots show five minutes later. Tell others when you leave: whoever gets your spot sends you one.') : null
      return [top(LANG('About to be free'), null, purse()), map(list, f.picked),
        fill(note ? say('p', note, 'note') : null, late ? say('p', late, 'small') : null,
          one ? make('div', { className: 'one' }, say('h2', when(one)), say('p', about(one), 'small'), button(LANG('I’m coming'), () => FINDER.come(one), true), button(LANG('All spots'), () => FINDER.pick(one.id)))
            : list.length ? make('div', { className: 'rows' }, list.map(s => make('button', { className: 'spot', onclick: () => FINDER.pick(s.id) }, make('b', { textContent: when(s) }), say('span', about(s), 'small'))))
              : f.late && f.next > now ? null : say('p', none), f.late && !one && f.next > now ? say('p', LANG('The next spot shows in {n} min.', { n: inMinutes(f.next) })) : null)]
    },
    thanx() {
      const big = document.createElement('div'); big.className = 'big'; big.innerHTML = THANX.MARK
      const row = (title, text) => make('div', {}, say('h2', title), say('p', text, 'small'))
      return [top(LANG('Your thanx: {n}', { n: THANX.count ?? 0 })), big, fill(make('div', { className: 'rows' },
        row(LANG('You get someone’s spot'), LANG('One thanx goes from you to them.')),
        row(LANG('Someone gets yours'), LANG('One thanx comes to you.')),
        row(LANG('You have none left'), LANG('You still see every spot, only five minutes later.')),
        row(LANG('Not money'), LANG('Nobody can buy or sell them here. The server marks them without seeing them, so it can’t follow one from hand to hand.'))))]
    },
    settings() {
      const s = PHONE.seen.state, open = steps().filter(x => !x[3])
      const box = make('input', { type: 'checkbox', id: 'ask-parked', checked: s.askParked, onchange() { PHONE.event({ type: 'settings', askParked: this.checked }) } })
      const menu = make('div', { 'data-lang-menu': '' }); LANG.menu(menu)
      return [top(LANG('Settings')), fill(
        make('label', { className: 'field switch', htmlFor: 'ask-parked' }, LANG('Ask when I park'), box),
        SCREENS.languages ? menu : null,
        make('div', { className: 'rows' },
          make('div', {}, say('h2', LANG('Stays on this phone')), say('p', LANG('Where you go, where you parked, when you usually leave.'), 'small')),
          make('div', {}, say('h2', LANG('When you look for a spot')), say('p', LANG('The server hears which squares of about 2 km you look at, not where you are.'), 'small')),
          make('div', {}, say('h2', LANG('Others see, after your yes')), say('p', LANG('The spot and the time it’s free. No name, and nothing about where you came from. The server forgets it when the time is over.'), 'small'))),
        open.length ? button(LANG('Not allowed yet: {name}', { name: open[0][1] }), () => PHONE.allow(refused(open[0][0]) ? 'settings' : open[0][0])) : null,
        button(LANG('Forget everything'), function () { if (this.dataset.sure) return PHONE.event({ type: 'forget' }); this.dataset.sure = 1; this.textContent = LANG('Press again to forget everything') }))]
    }
  }
  let skipped = false
  const go = id => { if (open !== id) { FINDER.close(); open = id; page.scrollTop = 0; if (id !== 'car') got = 0; if (id === 'find' && PHONE.seen.sharing) FINDER.open() } draw() }
  const NAMES = () => [['car', LANG('My car')], ['find', LANG('Find')], ['settings', LANG('Settings')]]
  /* A finger that is down keeps its button, and the keyboard keeps its place. */
  let held = 0, owed = false
  addEventListener('pointerdown', () => { held = Date.now() }, true)
  for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => { held = 0; if (owed) setTimeout(draw) }, true)
  const places = () => [...tabs.querySelectorAll('button'), ...page.querySelectorAll('button, input, select, [tabindex]')]
  const draw = () => {
    owed = Date.now() - held < 2000; if (owed) return
    const was = document.body.dataset.page, place = places().indexOf(document.activeElement)
    if (document.activeElement?.id === 'leaving' && open === 'car') return
    if (page.contains(document.activeElement) && document.activeElement.tagName === 'SELECT') return
    const first = !skipped && PHONE.seen.allowed.location && steps().some(s => !s[3])
    const top = page.scrollTop; page.replaceChildren(...pages[first ? 'start' : open]().filter(Boolean)); page.scrollTop = top
    tabs.hidden = !!first; document.body.dataset.page = first ? 'start' : open
    tabs.replaceChildren(...NAMES().map(([id, name]) => { const b = button(name, () => go(id)); if (id === open) b.setAttribute('aria-current', 'page'); return b }))
    if (place >= 0 && (place < 3 || was === document.body.dataset.page)) places()[place]?.focus({ preventScroll: true })
  }
  const words = () => Object.fromEntries(Object.entries(BRAIN.WORDS).map(([k, v]) => [k, LANG(v)]))
  THANX.open({ net: PHONE.net, key: BRAIN.thanxKey, save: wallet => PHONE.event({ type: 'thanx', wallet }) })
  /* Three to start with, and whatever waits from spots that were told. */
  let looked = 0
  const purses = async () => {
    const s = PHONE.seen.state, t = PHONE.time()
    if (!PHONE.seen.sharing || document.hidden || t - looked < MIN) return
    looked = t
    if (await THANX.start()) draw()
    for (const b of s.boxes || []) {
      if (s.given?.id === b.id) continue
      const came = await THANX.take(b.id + b.key)
      if (came) { got++; draw() }
      if (came || t - b.t > 1440 * MIN) { THANX.drop(b.id + b.key); PHONE.event({ type: 'thanx', drop: [b.id] }) }
    }
  }
  addEventListener('message', e => { if (!PHONE.tryout && e.source === parent && e.data?.page) { skipped = e.data.page !== 'start'; go(e.data.page === 'start' ? open : e.data.page) } })
  PHONE.onchange(() => { THANX.now(PHONE.seen.state.thanx); purses(); FINDER.moved(PHONE.seen.state.here); draw() }); FINDER.onchange(() => { if (open === 'find') draw() }); LANG.page(); draw(); PHONE.ready(); PHONE.event({ type: 'words', words: words(), lang: LANG.now })
  setInterval(() => { draw(); purses() }, 20e3)
  return { draw, go, languages: !new URLSearchParams(location.search).has('part') }
})()
