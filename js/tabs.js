// The tabs and the deck of cards: the platform and every project. All the cards are the same size, and one of them is in front.
// Changing the front card never moves the page: only the edges of the tabs glide, while the chosen card comes up through the one in front.
// There can be thousands of projects: only the front card and the few tabs that fit are drawn.
const TABS = (() => {
  const $ = id => document.getElementById(id);
  const box = $('sheets'), bar = document.querySelector('.tabs'), right = $('tab-platform'), platform = $('platform');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const projects = [...document.querySelectorAll('.sheet.project')].map((el, i) => ({ el, i, id: el.id, name: el.dataset.name, mark: el.dataset.mark, line: el.dataset.line || '', color: [...el.classList].find(c => c !== 'sheet' && c !== 'project') || 'night' }));
  const byId = new Map(projects.map(p => [p.id, p]));
  let now = projects[0], home = true;       // the project whose name is on the bar, and whether the platform is the front card

  // ---- the tabs themselves ----
  const tabs = new Map();                    // the ones on the bar now, by project
  function tabOf(p) {
    let a = tabs.get(p);
    if (a) return a;
    a = document.createElement('a'); a.className = 'tab project ' + p.color; a.href = '#' + p.id; a.title = p.name;
    a.innerHTML = `<span class="mark">${DRAW.mark[p.mark] || ''}</span><span class="words"></span>`; a.lastChild.textContent = p.name;
    const next = [...tabs.keys()].filter(q => q.i > p.i).sort((x, y) => x.i - y.i)[0];
    bar.insertBefore(a, next ? tabs.get(next) : right); tabs.set(p, a);
    return a;
  }

  // ---- where everything on the bar goes ----
  // The open project shows its name. Every other project shows only an edge of its tab: the ones before it on the left,
  // the ones after it on the right, as many as there is room for. The platform's name stands in the right corner.
  const MOST = 6, NARROWEST = 28, NEVER_CUT = 132;
  const px = name => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  let W = 0, H = 0, E = 0, T = 0, R = 0, S = 0, G = 0, SIDE = 0, STRIP = 0, BIG = 0, SMALL = 0, SPACE = 0;
  function measure() {
    W = box.clientWidth; H = box.clientHeight; E = px('--edge'); T = px('--tab-h'); R = px('--round'); G = px('--gap'); S = px('--curve'); STRIP = px('--strip');
    BIG = px('--mark'); SMALL = px('--mark-small'); SPACE = px('--space');
    SIDE = E + parseFloat(getComputedStyle(platform.querySelector('.inside')).paddingLeft);
  }
  // Each tab gets: at, the middle of the S on its left side; lean, which way that S runs (1: to the right on its way down, -1: to the left);
  // x and wide, where to tap it; mark and size, its drawing; name, how wide its name may be (0: no name); seen, 0 or 1.
  function layout(p, front) {                // front: p, or null when the platform is in front
    const words = tabOf(p).lastChild; words.style.maxWidth = 'none';
    const full = BIG + SPACE + Math.ceil(words.getBoundingClientRect().width), corner = W - right.offsetWidth - G, others = Math.min(MOST, projects.length - 1);
    const start = before => before ? E + G : SIDE, most = Math.min(full, Math.max(NEVER_CUT, corner - G - SIDE - Math.min(2, others) * NARROWEST));
    let before = [], after = [], step = 0;
    for (let n = others; n > 0; n--) {
      before = []; after = [];
      for (let d = 1; before.length + after.length < n; d++) {
        if (projects[p.i + d]) after.push(projects[p.i + d]);
        if (projects[p.i - d] && before.length + after.length < n) before.unshift(projects[p.i - d]);
      }
      step = Math.min(STRIP, (corner - G - most - start(before.length)) / n);
      if (step >= NARROWEST) break;
      before = []; after = [];
    }
    const m = before.length, n = after.length, x = m ? E + m * step + G : SIDE, wide = Math.min(most, corner - G - n * step - x);
    const first = front ? corner - n * step : x + wide + G, lean = front ? 1 : -1, small = (step - SMALL) / 2, off = -S, items = new Map();
    const strip = (q, x, at, lean) => items.set(q, { at, lean, x, wide: step, mark: x + small, size: SMALL, name: 0, seen: 1 });
    before.forEach((q, k) => strip(q, E + k * step, k ? E + k * step : off, -lean));
    items.set(p, { at: m ? E + m * step : off, lean: -lean, x, wide, mark: x, size: BIG, name: wide - BIG - SPACE, seen: 1 });
    after.forEach((q, k) => strip(q, first + k * step, first + k * step, lean));
    return { p, front, items, ends: [(before[0] || p).i, (after[n - 1] || p).i], corner: { at: first + n * step, lean },
      cutLeft: front ? (m ? Math.max(0, Math.min(R, m * step - S / 2)) : 0) : R, cutRight: front ? R : 0 };
  }
  // a tab that isn't on the bar in this layout waits, closed, at the end where it will come in
  function placeOf(l, p) {
    const i = l.items.get(p); if (i) return i;
    const early = p.i < l.ends[0], c = l.corner, x = early ? E - SMALL : c.at - SMALL / 2;
    return { at: early ? -S : c.at, lean: early ? (l.front ? -1 : 1) : c.lean, x, wide: 0, mark: x, size: SMALL, name: 0, seen: 0 };
  }

  // ---- drawing the deck ----
  // Everything is painted past the edges of the cards, and #sheets cuts it to one outline with round corners, so no card can stick out.
  const deck = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  deck.setAttribute('class', 'deck'); deck.setAttribute('aria-hidden', 'true'); box.prepend(deck);
  const mix = (a, b, g) => a + (b - a) * g, part = (g, from, to) => Math.max(0, Math.min(1, (g - from) / (to - from)));
  const between = (a, b, g) => { const o = {}; for (const k in a) o[k] = mix(a[k], b[k], g); return o; };
  const arc = (r, x, y) => r > .01 ? `A${r} ${r} 0 0 1 ${x} ${y}` : `L${x} ${y}`;
  const paint = (color, d, seen = 1) => `<path style="fill:var(--${color})" opacity="${seen}" d="${d}Z"/>`;
  const foothold = i => i.at + i.lean * S / 2;  // where an S meets the front card
  const curve = i => { const a = i.at - i.lean * S / 2, b = foothold(i), w = b - a; return `${a} ${E}C${a + w * .55} ${E} ${a + w * .45} ${T} ${b} ${T}`; };
  function strips(list, corner) {            // from left to right, each one a little under the next, so no color shows at a corner that isn't its own
    let out = '';
    const end = k => (list[k + 1]?.[1] || corner).at + S / 2 + 1;
    const from = (color, i, low, to) => out += paint(color, `M${i.at - i.lean * S / 2} 0L${curve(i)}V${low}H${Math.max(foothold(i), to)}V0`);
    list.forEach(([p, i], k) => k ? from(p.color, i, i.at + S / 2 <= E ? T + R : T + .5, end(k)) : out += paint(p.color, `M0 0H${end(0)}V${T + R}H0`));
    from('paper', corner, T + R, W);
    return out;
  }
  const body = (l, left, right, seen) => paint(l.front ? l.front.color : 'paper', `M0 ${H}V${T + left}H${E}${arc(left, E + left, T)}H${W - E - right}${arc(right, W - E, T + right)}H${W}V${H}`, seen);
  const idOf = l => l.front ? l.front.id : 'platform';
  // the thin edges of the cards: every S between two tabs, and the front card's own top edge on both sides of its tab
  const line = (d, seen) => `<path class="line" opacity="${seen}" d="${d}"/>`;
  const curves = (list, corner, seen) => line([...list.slice(1).map(([, i]) => i), corner].map(i => 'M' + curve(i)).join(''), seen);
  function shoulders(l, list, corner, left, right, seen) {
    const k = l.front ? list.findIndex(([p]) => p === l.front) : list.length, from = foothold(list[k]?.[1] || corner);
    return line((from > E + 1 && left > 1 ? `M${E} ${T + left}${arc(left, E + left, T)}H${Math.max(from, E + left)}` : '') + (l.front ? `M${foothold(list[k + 1]?.[1] || corner)} ${T}H${W - E - right}${arc(right, W - E, T + right)}` : ''), seen);
  }
  const outline = () => `<rect class="line" x="${E + .75}" y="${E + .75}" width="${W - 2 * E - 1.5}" height="${H - 2 * E - 1.5}" rx="${R - .75}"/>`;

  // the desk: its color fills the window and the phone's browser bar. The style sheet works the color out from the front card's own.
  const desks = [...document.querySelectorAll('.desk')], browserBar = document.querySelector('meta[name=theme-color]'), known = {};
  const brush = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  function deskOf(l, layer) {
    const name = l.front ? 'project ' + l.front.color : 'platform';
    layer.className = 'desk ' + name;
    if (!known[name]) { brush.fillStyle = getComputedStyle(layer).color; brush.fillRect(0, 0, 1, 1); known[name] = [...brush.getImageData(0, 0, 1, 1).data].slice(0, 3); }
    return known[name];
  }
  const rgb = c => `rgb(${c.map(Math.round)})`;
  function light(a, b, g) {
    const from = deskOf(a, desks[0]), to = deskOf(b, desks[1]), near = rgb(g < .5 ? from : to);
    desks[0].style.opacity = a === b ? 0 : 1 - g; desks[1].style.opacity = g;
    document.documentElement.style.backgroundColor = rgb(from.map((v, i) => mix(v, to[i], g)));
    if (browserBar.content !== near) browserBar.content = near;
  }

  const elOf = l => l.front ? l.front.el : platform;

  // one moment of a change from layout a to layout b. g: how far along it is, from 0 to 1.
  function show({ a, b, all }, g) {
    const still = calm.matches && a !== b, at = still ? Math.round(g) : g;
    const list = k => all.map(p => [p, between(placeOf(a, p), placeOf(b, p), k)]), tops = k => strips(list(k), between(a.corner, b.corner, k));
    const left = mix(a.cutLeft, b.cutLeft, at), right = mix(a.cutRight, b.cutRight, at);
    deck.innerHTML = (still ? tops(0) + `<g opacity="${g}">${tops(1)}</g>` : tops(g)) + body(a, left, right, 1) + (a === b ? '' : body(b, left, right, g))
      + '<linearGradient id="lit" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + E + '" y2="' + (H - E) + '"><stop/><stop offset="1"/></linearGradient>'
      + (still ? curves(list(0), a.corner, 1 - g) + curves(list(1), b.corner, g) : curves(list(g), between(a.corner, b.corner, g), 1))
      + (a === b ? '' : shoulders(a, list(at), between(a.corner, b.corner, at), left, right, 1 - g)) + shoulders(b, list(at), between(a.corner, b.corner, at), left, right, g) + outline();
    light(a, b, g);
    const places = list(at), end = between(a.corner, b.corner, at);
    places.forEach(([p, i], k) => {
      const el = tabOf(p), [mark, words] = el.children, s = el.style, was = p === a.p, is = p === b.p;
      s.width = i.wide + 'px'; s.transform = `translateX(${i.x}px)`; s.opacity = still ? i.seen * Math.abs(2 * g - 1) : i.seen;
      mark.style.transform = `translateX(${i.mark - i.x}px) scale(${i.size / BIG})`;
      words.style.transform = `translateX(${i.mark - i.x}px)`; words.style.maxWidth = placeOf(is ? b : a, p).name + 'px';
      words.style.opacity = was && is ? 1 : was ? 1 - part(g, 0, .3) : is ? part(g, .6, 1) : 0;
      const over = i.mark + BIG + SPACE + placeOf(is ? b : a, p).name - ((places[k + 1]?.[1] || end).at - 4);      // the next tab covers a name that is in its way
      words.style.clipPath = over > 0 ? `inset(0 ${over}px 0 0)` : '';
    });
    if (a !== b) { elOf(a).style.opacity = 1 - part(g, 0, .45); elOf(b).style.opacity = part(g, .5, 1); }      // never two texts at once
  }

  // ---- previous and next, at the foot of a project ----
  const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M20 12H4M11 5L4 12L11 19' : 'M4 12H20M13 5L20 12L13 19'}"/></svg>`;
  function foot(p) {
    if (p.el.querySelector('.near')) return;
    const nav = document.createElement('nav'), a = projects[p.i - 1], b = projects[p.i + 1];
    nav.className = 'near'; nav.setAttribute('aria-label', 'Other projects');
    nav.innerHTML = `<button type="button">${arrow(-1)}<span></span></button>` + (b ? `<button type="button"><span></span>${arrow(1)}</button>` : '');
    const [x, y] = nav.children;
    x.querySelector('span').textContent = a ? a.name : 'All projects';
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
    const l = layout(now, home ? null : now), top = elOf(l);
    for (const el of box.querySelectorAll('.sheet.on')) { el.style.opacity = ''; if (el !== top) { el.classList.remove('on'); el.inert = true; } }
    top.classList.add('on'); top.inert = false;
    for (const [p, a] of tabs) if (!l.items.has(p)) { if (a === document.activeElement) tabOf(now).focus({ preventScroll: true }); a.remove(); tabs.delete(p); }
    show({ a: l, b: l, all: [...l.items.keys()] }, 1);
    right.setAttribute('aria-current', home ? 'page' : 'false');
    for (const [p, a] of tabs) { a.setAttribute('aria-current', !home && p === now ? 'page' : 'false'); a.classList.toggle('open', p === now); }
    if (bar.contains(document.activeElement)) (home ? right : tabOf(now)).focus({ preventScroll: true });      // the keyboard stays with the front card
  }

  // ---- changing the front card ----
  function begin(p, toHome) {
    measure();
    const a = layout(now, home ? null : now), b = layout(p, toHome ? null : p), to = elOf(b);
    if (!toHome) foot(p);
    to.style.opacity = 0; to.inert = true; to.classList.add('on'); to.querySelector('.inside').scrollTop = 0;
    return { a, b, g: 0, all: [...new Set([...a.items.keys(), ...b.items.keys()])].sort((x, y) => x.i - y.i) };
  }
  // every change goes through here: tabs, edges, arrows, keys, swipes, the list, the globe and the browser's back button
  let going = null;                          // the page that a running change ends on
  function finish(c, go, ms, curveOf) {
    const from = c.g, to = go ? 1 : 0;
    going = idOf(go ? c.b : c.a);
    if (location.hash !== '#' + going) history.pushState(null, '', '#' + going);
    move(ms, t => show(c, mix(from, to, t)), () => { if (go) { now = c.b.p; home = !c.b.front; } rest(); }, curveOf);
  }
  function open(id) {
    const p = byId.get(id);
    if (run && going === (p ? id : 'platform')) return;
    settle();
    if (p ? !home && p === now : home) return;
    finish(begin(p || now, !p), true, 440, ease);
  }
  const beside = dir => projects[now.i + dir]?.id || (dir < 0 ? 'platform' : null);      // before the first project comes the platform
  function step(dir) {
    settle();
    const id = !home && beside(dir);
    if (id) open(id);
  }

  // ---- finger, trackpad, keys, links ----
  let hold = null;
  box.addEventListener('pointerdown', e => { if (home || e.pointerType === 'mouse' || !e.isPrimary) return; hold = { x: e.clientX, y: e.clientY, at: performance.now(), id: e.pointerId }; });
  addEventListener('pointermove', e => {
    if (!hold || e.pointerId !== hold.id) return;
    const dx = e.clientX - hold.x, dy = e.clientY - hold.y;
    if (!hold.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { hold = null; return; }
      if (Math.abs(dx) < 10) return;
      settle(); if (home) { hold = null; return; }
      hold.on = true; hold.x = e.clientX; return;
    }
    const dir = dx < 0 ? 1 : -1, id = beside(dir);
    if (hold.dir !== dir) { settle(); hold.dir = dir; if (id) drag = begin(byId.get(id) || now, !byId.has(id)); }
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
    if (home || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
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
  const fromAddress = () => { const id = location.hash.slice(1); return byId.has(id) ? id : 'platform'; };
  addEventListener('popstate', () => open(fromAddress())); addEventListener('hashchange', () => open(fromAddress()));

  // ---- start, and fit again whenever the window changes ----
  const fit = () => { settle(); measure(); deck.setAttribute('viewBox', `0 0 ${W} ${H}`); if (!home) foot(now); rest(); };
  const first = byId.get(fromAddress());
  if (first) { now = first; home = false; }
  platform.inert = true; projects.forEach(p => { p.el.inert = true; });
  history.replaceState(null, '', '#' + (home ? 'platform' : now.id));
  fit(); addEventListener('resize', fit); document.fonts?.ready.then(fit);
  return { projects, open, step, get home() { return home; }, get now() { return now.id; } };
})();
