// The tabs and the deck of cards, like a set of paper dividers: the platform and every project are equal. All the cards are the same size, and one of them is in front.
// Changing the front card never moves the page: only the edges of the tabs glide, while the chosen card comes up through the one in front.
// There can be thousands of projects: only the front card and the few tabs that fit are drawn.
const TABS = (() => {
  const $ = id => document.getElementById(id);
  const box = $('sheets'), bar = document.querySelector('.tabs');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  // The first card is the platform's and the last one is the plus. Their tabs are always on the bar, and the projects are between them.
  const cards = [...document.querySelectorAll('.sheet')].map((el, i) => ({ el, i, id: el.id, name: el.dataset.name, was: el.dataset.was || '', mark: el.dataset.mark, line: el.dataset.line || '', color: [...el.classList].find(c => c !== 'sheet' && c !== 'project') }));
  const byId = new Map(cards.map(p => [p.id, p])), first = cards[0], last = cards[cards.length - 1];
  let front = first;                         // the one whose card is in front

  // ---- the tabs themselves ----
  const tabs = new Map();                    // the ones on the bar now, by card
  const TWO_LINES = name => { const [one, ...rest] = name.split(' '); return [one, document.createElement('br'), rest.join(' ')]; };      // the platform's name is a long one
  function tabOf(p) {
    let a = tabs.get(p);
    if (a) return a;
    a = document.createElement('a'); a.className = 'tab ' + (p === first ? '' : 'project ') + p.color; a.href = '#' + p.id; a.title = p.name;
    a.innerHTML = `<span class="mark">${DRAW.mark[p.mark] || ''}</span><span class="words"></span>`; a.lastChild.append(...(p === first ? TWO_LINES(p.name) : [p.name]));
    const next = [...tabs.keys()].filter(q => q.i > p.i).sort((x, y) => x.i - y.i)[0];
    bar.insertBefore(a, next ? tabs.get(next) : null); tabs.set(p, a);
    return a;
  }

  // ---- where everything on the bar goes ----
  // Every card lies a little further back than the one before it, and its tab reaches one step further to the right.
  // So every tab ends in the same S, on its right side, and what shows of a tab is the step past the one in front of it.
  // The card in front shows its name. Every other one shows only its mark, as many as there is room for.
  const MOST = 6, NARROWEST = 20, NEVER_CUT = 132;
  const WIDER = 1.4;                         // the first tab, in the card's round corner, is this much wider than the others
  const px = name => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  let W = 0, H = 0, E = 0, T = 0, R = 0, S = 0, G = 0, SIDE = 0, STRIP = 0, BIG = 0, SMALL = 0, SPACE = 0;
  function measure() {
    W = box.clientWidth; H = box.clientHeight; E = px('--edge'); T = px('--tab-h'); R = px('--round'); G = px('--gap'); S = px('--curve'); STRIP = px('--strip');
    BIG = px('--mark'); SMALL = px('--mark-small'); SPACE = px('--space');
    SIDE = E + parseFloat(getComputedStyle(first.el.querySelector('.inside')).paddingLeft);
  }
  // Each tab gets: at, the middle of the S on its right side; x and wide, the step that shows, which is where to tap it; mark and size, its drawing; name, how wide its name may be (0: no name); seen, 0 or 1; l, t, r and b, the box of its shading.
  const small = (x, wide) => ({ l: x - S / 2, t: E, r: x + wide + S / 2, b: T });      // a tab on its own, with half of the S on each side
  const fold = (x, wide) => ({ at: x + wide, x, wide, mark: x + (wide - SMALL) / 2, size: SMALL, name: 0, seen: 1, ...small(x, wide) });
  const nameOf = el => { el.lastElementChild.style.maxWidth = 'none'; return Math.ceil(el.lastElementChild.getBoundingClientRect().width); };
  function layout(p) {                       // p: the card in front
    const lead = p === first ? SIDE - E : G, name = nameOf(tabOf(p)), full = lead + BIG + SPACE + name + G, room = W - E - R - S / 2 - E;      // room: up to where the last S meets the card's round corner
    const list = [...new Set([first, p, last])], most = Math.min(MOST + 1, cards.length), wider = p === first ? 0 : WIDER - 1;
    const least = Math.min(full, lead + NEVER_CUT + G), step = n => Math.min(STRIP, (room - least) / (n - 1 + wider));
    for (let d = 1; list.length < most && step(list.length + 1) >= NARROWEST; d++) for (const q of [cards[p.i + d], cards[p.i - d]])
      if (q && !list.includes(q) && list.length < most && step(list.length + 1) >= NARROWEST) list.push(q);
    list.sort((a, b) => a.i - b.i);
    const items = new Map(), each = step(list.length), wide = Math.min(full, room - each * (list.length - 1 + wider));
    let x = E;
    for (const q of list) {
      const w = q === p ? wide : each * (q === first ? WIDER : 1);
      items.set(q, q === p ? { at: x + w, x, wide: w, mark: x + lead, size: BIG, name: w - lead - BIG - SPACE - G, seen: 1, l: E, t: E, r: W - E, b: H - E } : fold(x, w));
      x += w;
    }
    return { p, items, cut: p === first ? 0 : R };      // cut: the front card's top left corner is round where another tab lies behind it
  }
  // a tab that isn't on the bar in this layout waits, closed, behind the one before it
  function placeOf(l, p) {
    const i = l.items.get(p); if (i) return i;
    const { at } = l.items.get([...l.items.keys()].filter(q => q.i < p.i).pop()), x = at - SMALL;
    return { at, x, wide: 0, mark: x, size: SMALL, name: 0, seen: 0, ...small(x, SMALL) };
  }

  // ---- drawing the deck ----
  // Everything is painted past the edges of the cards, and #sheets cuts it to one outline with round corners, so no card can stick out.
  const deck = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  deck.setAttribute('class', 'deck'); deck.setAttribute('aria-hidden', 'true'); box.prepend(deck);
  const mix = (a, b, g) => a + (b - a) * g, part = (g, from, to) => Math.max(0, Math.min(1, (g - from) / (to - from)));
  const between = (a, b, g) => { const o = {}; for (const k in a) o[k] = mix(a[k], b[k], g); return o; };
  const arc = (r, x, y) => r > .01 ? `A${r} ${r} 0 0 1 ${x} ${y}` : `L${x} ${y}`;
  const rgb = c => `rgb(${c.map(Math.round)})`;
  // a card's or a tab's color, as red, green and blue. known: the ones that were read before
  const brush = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), known = new Map();
  function colorOf(el, name) {
    const key = el.id + name;
    if (!known.has(key)) { brush.fillStyle = getComputedStyle(el).getPropertyValue(name).trim(); brush.fillRect(0, 0, 1, 1); known.set(key, [...brush.getImageData(0, 0, 1, 1).data].slice(0, 3)); }
    return known.get(key);
  }
  // One shape in the color of a card, and its shading from corner to corner of the box l, t, r, b.
  // A card and its own tab share one box, so the shading runs through both of them. Every other tab has its own.
  let shades = 0;
  function paint(p, d, place, seen = 1) {
    const much = SHADE.on('card', colorOf(p.el, '--sheet')), id = 'shade-' + shades++, path = fill => `<path style="fill:${fill}" d="${d}Z"/>`;
    return `<g opacity="${seen}">${path(rgb(colorOf(p.el, '--sheet')))}${much.some(Boolean) ? SHADE.svg(id, much, place) + path(`url(#${id})`) : ''}</g>`;
  }
  const curve = ({ at }) => { const a = at - S / 2, b = at + S / 2; return `H${a}C${a + S * .55} ${E} ${a + S * .45} ${T} ${b} ${T}`; };      // along the top, and an S down to the front card
  // from the last to the first, so each one lies on top of the one behind it. The first reaches down behind the front card's round corner.
  const strips = list => list.map(([p, i]) => paint(p, `M0 ${E}${curve(i)}V${T + (p === first ? R : .5)}H0`, i)).reverse().join('');
  const body = (l, cut, seen) => paint(l.p, `M0 ${H}V${T + cut}H${E}${arc(cut, E + cut, T)}H${W - E - R}${arc(R, W - E, T + R)}H${W}V${H}`, l.items.get(l.p), seen);

  // the desk: every card names the color that goes with its own. It fills the window and the phone's browser bar.
  const browserBar = document.querySelector('meta[name=theme-color]');
  function desk(a, b, g) {
    const from = colorOf(a.p.el, '--desk'), to = colorOf(b.p.el, '--desk'), near = rgb(g < .5 ? from : to), before = SHADE.on('desk', from), after = SHADE.on('desk', to);
    document.body.style.backgroundImage = SHADE.css(before.map((v, i) => mix(v, after[i], g)));
    document.documentElement.style.backgroundColor = rgb(from.map((v, i) => mix(v, to[i], g)));
    if (browserBar.content !== near) browserBar.content = near;
  }

  // one moment of a change from layout a to layout b. g: how far along it is, from 0 to 1.
  function show({ a, b, all }, g) {
    const still = calm.matches && a !== b, at = still ? Math.round(g) : g;
    const list = k => all.map(p => [p, between(placeOf(a, p), placeOf(b, p), k)]), tops = k => strips(list(k)), cut = mix(a.cut, b.cut, at);
    shades = 0;
    deck.innerHTML = (still ? tops(0) + `<g opacity="${g}">${tops(1)}</g>` : tops(g)) + body(a, cut, 1) + (a === b ? '' : body(b, cut, g));
    desk(a, b, g);
    for (const [p, i] of list(at)) {
      const was = placeOf(a, p).name, is = placeOf(b, p).name;      // how wide its name was before the change, and how wide it is after it
      const el = tabOf(p), [mark, words] = el.children, s = el.style, name = is || was;
      s.width = i.wide + 'px'; s.transform = `translateX(${i.x}px)`; s.opacity = still ? i.seen * Math.abs(2 * g - 1) : i.seen;
      mark.style.transform = `translateX(${i.mark - i.x}px) scale(${i.size / BIG})`;
      words.style.transform = `translateX(${i.mark - i.x}px)`; words.style.maxWidth = name + 'px';
      words.style.opacity = was && is ? 1 : was ? 1 - part(g, 0, .3) : is ? part(g, .6, 1) : 0;
      const over = i.mark + BIG + SPACE + name - i.at + 4;      // a name never leaves its own tab
      words.style.clipPath = over > 0 ? `inset(0 ${over}px 0 0)` : '';
    }
    if (a !== b) { a.p.el.style.opacity = 1 - part(g, 0, .45); b.p.el.style.opacity = part(g, .5, 1); }      // never two texts at once
  }

  // ---- previous and next, at the foot of every card but the first, which has the whole list ----
  const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M20 12H4M11 5L4 12L11 19' : 'M4 12H20M13 5L20 12L13 19'}"/></svg>`;
  function foot(p) {
    if (p === first || p.el.querySelector('.near')) return;
    const nav = document.createElement('nav'), a = cards[p.i - 1], b = cards[p.i + 1];
    nav.className = 'near'; nav.setAttribute('aria-label', 'Other projects');
    nav.innerHTML = `<button type="button">${arrow(-1)}<span></span></button>` + (b ? `<button type="button"><span></span>${arrow(1)}</button>` : '');
    const [x, y] = nav.children;
    x.querySelector('span').textContent = a === first ? 'All projects' : a.name;
    x.onclick = () => step(-1);
    if (b) { y.querySelector('span').textContent = b.name; y.onclick = () => step(1); }
    p.el.append(nav);
  }

  // ---- one clock for everything that moves. A new change first finishes the one before. ----
  let run = null, drag = null;               // drag: the change that a finger is making
  const ease = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2, out = t => 1 - (1 - t) ** 3;
  function move(ms, frame, end, curveOf) {
    const t0 = performance.now(), me = run = { finish() { if (run !== me) return; run = null; cancelAnimationFrame(me.id); frame(1); end(); } };
    if (document.hidden) return me.finish();
    const tick = () => { const t = Math.min(1, (performance.now() - t0) / ms); if (t >= 1) return me.finish(); frame(curveOf(t)); me.id = requestAnimationFrame(tick); };
    frame(0); me.id = requestAnimationFrame(tick);
  }
  const settle = () => { run?.finish(); if (drag) { drag = null; rest(); } };

  // ---- the front card, once nothing moves ----
  function rest() {
    const l = layout(front), top = front.el;
    for (const el of box.querySelectorAll('.sheet.on')) { el.style.opacity = ''; if (el !== top) { el.classList.remove('on'); el.inert = true; } }
    top.classList.add('on'); top.inert = false; dispatchEvent(new CustomEvent('front', { detail: top.id }));
    for (const [p, a] of tabs) if (!l.items.has(p)) { if (a === document.activeElement) tabOf(front).focus({ preventScroll: true }); a.remove(); tabs.delete(p); }
    show({ a: l, b: l, all: [...l.items.keys()] }, 1);
    for (const [p, a] of tabs) a.setAttribute('aria-current', p === front ? 'page' : 'false');
    if (bar.contains(document.activeElement)) tabOf(front).focus({ preventScroll: true });      // the keyboard stays with the front card
  }

  // ---- changing the front card ----
  function begin(p) {                        // p: the card to bring up
    measure();
    const a = layout(front), b = layout(p), to = p.el;
    foot(p);
    to.style.opacity = 0; to.inert = true; to.classList.add('on'); to.querySelector('.inside').scrollTop = 0;
    return { a, b, g: 0, all: [...new Set([...a.items.keys(), ...b.items.keys()])].sort((x, y) => x.i - y.i) };
  }
  // every change goes through here: tabs, edges, arrows, keys, swipes, the list and the browser's back button
  let going = null;                          // the page that a running change ends on
  function finish(c, go, ms, curveOf) {
    const from = c.g, to = go ? 1 : 0;
    going = (go ? c.b : c.a).p.id;
    if (location.hash !== '#' + going) history.pushState(null, '', '#' + going);
    move(ms, t => show(c, mix(from, to, t)), () => { if (go) front = c.b.p; rest(); }, curveOf);
  }
  function open(id) {
    const p = byId.get(id) || first;
    if (run && going === p.id) return;
    settle();
    if (p !== front) finish(begin(p), true, 440, ease);
  }
  function step(dir) {
    settle();
    const p = cards[front.i + dir];
    if (p) open(p.id);
  }

  // ---- finger, trackpad, keys, links ----
  let hold = null;
  box.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || !e.isPrimary) return; hold = { x: e.clientX, y: e.clientY, at: performance.now(), id: e.pointerId }; });
  addEventListener('pointermove', e => {
    if (!hold || e.pointerId !== hold.id) return;
    const dx = e.clientX - hold.x, dy = e.clientY - hold.y;
    if (!hold.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { hold = null; return; }
      if (Math.abs(dx) < 10) return;
      settle(); hold.on = true; hold.x = e.clientX; return;
    }
    const dir = dx < 0 ? 1 : -1, p = cards[front.i + dir];
    if (hold.dir !== dir) { settle(); hold.dir = dir; if (p) drag = begin(p); }
    if (drag) { drag.g = Math.min(1, Math.abs(dx) / (W * .6)); show(drag, drag.g); }
    hold.v = (e.clientX - (hold.lx ?? hold.x)) / Math.max(1, performance.now() - (hold.lt ?? hold.at)); hold.lx = e.clientX; hold.lt = performance.now();
  });
  const drop = e => {
    if (!hold || e.pointerId !== hold.id) return;
    const h = hold, c = drag; hold = drag = null;
    if (!c) return;
    const speed = performance.now() - h.lt < 90 ? h.v : 0, go = e.type !== 'pointercancel' && (c.g > .5 || -h.dir * speed > .35 && c.g > .1);
    finish(c, go, 120 + 280 * (go ? 1 - c.g : c.g), out);
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  let pushed = 0, quiet = 0, spent = false;
  box.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    clearTimeout(quiet); quiet = setTimeout(() => { pushed = 0; spent = false; }, 140);
    pushed += e.deltaX;
    if (!spent && Math.abs(pushed) > 60) { spent = true; step(Math.sign(pushed)); }
  }, { passive: true });
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
  });
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href^="#"]'); if (!a) return;
    e.preventDefault(); if (e.detail) a.blur();      // a tap leaves no ring behind
    open(a.getAttribute('href').slice(1));
  });
  const fromAddress = () => { const id = location.hash.slice(1); const p = byId.get(id) || cards.find(p => id && p.was === id);
    if (p && p.id !== id) history.replaceState(null, '', '#' + p.id);      // a link from before the project was renamed
    return (p || first).id; };
  addEventListener('popstate', () => open(fromAddress())); addEventListener('hashchange', () => open(fromAddress()));

  // ---- start, and fit again whenever the window changes ----
  const fit = () => { settle(); measure(); deck.setAttribute('viewBox', `0 0 ${W} ${H}`); foot(front); rest(); };
  front = byId.get(fromAddress());
  cards.forEach(p => { p.el.inert = true; });
  history.replaceState(null, '', '#' + front.id);
  fit(); addEventListener('resize', fit); addEventListener('shade', fit); document.fonts?.ready.then(fit);
  return { projects: cards.slice(1), open, step, get now() { return front.id; } };
})();
