// The tabs and the deck of cards: the platform and every project. All the cards are the same size, and one of them is in front.
// Changing the front card never moves the page: only the edges of the tabs glide, while the chosen card comes up through the one in front.
// There can be thousands of projects: only the front card and the few tabs that fit are drawn.
const TABS = (() => {
  const $ = id => document.getElementById(id);
  const box = $('sheets'), bar = document.querySelector('.tabs'), right = $('tab-platform'), platform = $('platform');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const projects = [...document.querySelectorAll('.sheet.project')].map((el, i) => ({ el, i, id: el.id, name: el.dataset.name, was: el.dataset.was || '', mark: el.dataset.mark, line: el.dataset.line || '', color: [...el.classList].find(c => c !== 'sheet' && c !== 'project') || 'violet' }));
  const byId = new Map(projects.map(p => [p.id, p]));
  // The first one is the plus: it always stands at the left end of the bar, so every real project has a tab with an S on both sides.
  const [plus, ...real] = projects;
  let front = null;                          // the project whose card is in front, or null when it's the platform's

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
  // The project in front shows its name. Every other one shows only a small tab with its mark: the ones before it on the left,
  // the ones after it on the right, as many as there is room for. The plus keeps the left end, and the platform the right corner:
  // with its name when it's in front, and where there's room for it (--corner-name). Otherwise it's small, like the others.
  // When the platform is in front, no project is open, so all of them are small.
  const MOST = 6, NARROWEST = 20, NEVER_CUT = 132;
  const WIDER = 1.4;                         // a small tab in the card's round corner, the plus or the platform, is this much wider than the others
  const px = name => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  let W = 0, H = 0, E = 0, T = 0, R = 0, S = 0, G = 0, SIDE = 0, STRIP = 0, BIG = 0, SMALL = 0, SPACE = 0, NAMED = 1;
  function measure() {
    W = box.clientWidth; H = box.clientHeight; E = px('--edge'); T = px('--tab-h'); R = px('--round'); G = px('--gap'); S = px('--curve'); STRIP = px('--strip');
    BIG = px('--mark'); SMALL = px('--mark-small'); SPACE = px('--space'); NAMED = px('--corner-name');
    SIDE = E + parseFloat(getComputedStyle(platform.querySelector('.inside')).paddingLeft);
  }
  // Each tab gets: at, the middle of the S on its left side (every S runs the same way, to the left on its way down); x and wide, where to tap it; mark and size, its drawing; name, how wide its name may be (0: no name); seen, 0 or 1; l, t, r and b, the box of its shading.
  const small = (x, wide) => ({ l: x - S / 2, t: E, r: x + wide + S / 2, b: T });      // a tab on its own, with half of the S on each side
  const fold = (x, wide, at = x) => ({ at, x, wide, mark: x + (wide - SMALL) / 2, size: SMALL, name: 0, seen: 1, ...small(x, wide) });
  const nameOf = el => { el.lastElementChild.style.maxWidth = 'none'; return Math.ceil(el.lastElementChild.getBoundingClientRect().width); };
  function layout(p) {                       // p: the project in front, or null for the platform
    const off = -S, items = new Map(), whole = { l: E, t: E, r: W - E, b: H - E };
    const name = nameOf(right), mark = W - SIDE - name - SPACE - BIG, corner = !p || NAMED ? mark - G : W - E - WIDER * STRIP;      // where the platform's tab begins
    const end = !p || NAMED ? { ...fold(corner, W - E - corner), mark, size: BIG, name } : fold(corner, W - E - corner);
    const edge = (k, step) => E + (k ? k - 1 + WIDER : 0) * step, fromLeft = (list, step) => list.forEach((q, k) => items.set(q, k ? fold(edge(k, step), step) : fold(E, WIDER * step, off)));
    if (!p) {
      const n = Math.min(MOST + 1, projects.length, Math.floor((corner - E) / NARROWEST - WIDER + 1)), step = Math.min(STRIP, (corner - E) / (n - 1 + WIDER));
      fromLeft(projects.slice(0, n), step);
      return { p, items, ends: [Math.min(1, n - 1), n - 1], corner: { ...end, at: edge(n, step), ...whole }, cutLeft: R, cutRight: 0 };
    }
    const full = BIG + SPACE + nameOf(tabOf(p)), others = Math.min(MOST, projects.length - 1), pin = p === plus ? 0 : 1;
    const start = before => before ? E + G : SIDE, most = Math.min(full, Math.max(NEVER_CUT, corner - G - SIDE - Math.min(2, others) * NARROWEST));
    let before = [], after = [], step = 0;
    for (let n = others; n > 0; n--) {
      before = []; after = [];
      for (let d = 1; before.length + after.length < n - pin; d++) {
        if (projects[p.i + d]) after.push(projects[p.i + d]);
        if (p.i - d > 0 && before.length + after.length < n - pin) before.unshift(projects[p.i - d]);
      }
      if (pin) before.unshift(plus);
      step = Math.min(STRIP, (corner - G - most - start(before.length)) / (n + (WIDER - 1) * pin));
      if (step >= NARROWEST) break;
      before = []; after = [];
    }
    const m = before.length, n = after.length, x = m ? edge(m, step) + G : SIDE, wide = Math.min(most, corner - G - n * step - x), first = corner - n * step;
    fromLeft(before, step);
    items.set(p, { at: m ? edge(m, step) : off, x, wide, mark: x, size: BIG, name: wide - BIG - SPACE, seen: 1, ...whole });
    after.forEach((q, k) => items.set(q, fold(first + k * step, step)));
    return { p, items, ends: [(before[1] || p).i, (after[n - 1] || p).i], corner: end,
      cutLeft: m ? Math.max(0, Math.min(R, edge(m, step) - E - S / 2)) : 0, cutRight: R };
  }
  // a tab that isn't on the bar in this layout waits, closed, where it will come in: right after the plus, or at the platform's corner
  function placeOf(l, p) {
    const i = l.items.get(p); if (i) return i;
    if (p === plus) return { at: -S, x: E - SMALL, wide: 0, mark: E - SMALL, size: SMALL, name: 0, seen: 0, ...small(E - SMALL, SMALL) };
    const { at } = p.i < l.ends[0] ? l.items.get(projects[l.ends[0]]) : l.corner, x = at - SMALL / 2;
    return { at, x, wide: 0, mark: x, size: SMALL, name: 0, seen: 0, ...small(x, SMALL) };
  }

  // ---- drawing the deck ----
  // Everything is painted past the edges of the cards, and #sheets cuts it to one outline with round corners, so no card can stick out.
  const deck = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  deck.setAttribute('class', 'deck'); deck.setAttribute('aria-hidden', 'true'); box.prepend(deck);
  const mix = (a, b, g) => a + (b - a) * g, part = (g, from, to) => Math.max(0, Math.min(1, (g - from) / (to - from)));
  const between = (a, b, g) => { const o = {}; for (const k in a) o[k] = mix(a[k], b[k], g); return o; };
  const arc = (r, x, y) => r > .01 ? `A${r} ${r} 0 0 1 ${x} ${y}` : `L${x} ${y}`;
  // a card's or a tab's color, as red, green and blue. known: the ones that were read before
  const brush = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), known = new Map();
  function colorOf(el, name) {
    const key = el.id + name;
    if (!known.has(key)) { brush.fillStyle = getComputedStyle(el).getPropertyValue(name).trim(); brush.fillRect(0, 0, 1, 1); known.set(key, [...brush.getImageData(0, 0, 1, 1).data].slice(0, 3)); }
    return known.get(key);
  }
  // One shape in the color of a card (p, or null for the platform), and its shading from corner to corner of the box l, t, r, b.
  // A card and its own tab share one box, so the shading runs through both of them. Every other tab has its own.
  let shades = 0;
  function paint(p, d, place, seen = 1) {
    const much = SHADE.on('card', colorOf(p ? p.el : platform, '--sheet')), id = 'shade-' + shades++, path = fill => `<path style="fill:${fill}" d="${d}Z"/>`;
    return `<g opacity="${seen}">${path(`var(--${p ? p.color : 'paper'})`)}${much.some(Boolean) ? SHADE.svg(id, much, place) + path(`url(#${id})`) : ''}</g>`;
  }
  const curve = ({ at }) => { const a = at + S / 2, b = at - S / 2; return `${a} ${E}C${a - S * .55} ${E} ${a - S * .45} ${T} ${b} ${T}`; };      // an S, down to where it meets the front card
  function strips(list, corner) {            // from left to right, each one a little under the next, so no color shows at a corner that isn't its own
    let out = '';
    const end = k => (list[k + 1]?.[1] || corner).at + S / 2 + 1;
    const from = (p, i, low, to) => out += paint(p, `M${i.at + S / 2} 0L${curve(i)}V${low}H${to}V0`, i);
    list.forEach(([p, i], k) => k ? from(p, i, i.at + S / 2 <= E ? T + R : T + .5, end(k)) : out += paint(p, `M0 0H${end(0)}V${T + R}H0`, i));
    from(null, corner, T + R, W);
    return out;
  }
  const body = (l, left, right, seen) => paint(l.p, `M0 ${H}V${T + left}H${E}${arc(left, E + left, T)}H${W - E - right}${arc(right, W - E, T + right)}H${W}V${H}`, l.p ? l.items.get(l.p) : l.corner, seen);
  const idOf = l => l.p ? l.p.id : 'platform';
  const elOf = l => l.p ? l.p.el : platform;

  // the desk: every card names the color that goes with its own. It fills the window and the phone's browser bar.
  const browserBar = document.querySelector('meta[name=theme-color]');
  const rgb = c => `rgb(${c.map(Math.round)})`;
  function desk(a, b, g) {
    const from = colorOf(elOf(a), '--desk'), to = colorOf(elOf(b), '--desk'), near = rgb(g < .5 ? from : to), before = SHADE.on('desk', from), after = SHADE.on('desk', to);
    document.body.style.backgroundImage = SHADE.css(before.map((v, i) => mix(v, after[i], g)));
    document.documentElement.style.backgroundColor = rgb(from.map((v, i) => mix(v, to[i], g)));
    if (browserBar.content !== near) browserBar.content = near;
  }

  // one moment of a change from layout a to layout b. g: how far along it is, from 0 to 1.
  function show({ a, b, all }, g) {
    const still = calm.matches && a !== b, at = still ? Math.round(g) : g;
    const list = k => all.map(p => [p, between(placeOf(a, p), placeOf(b, p), k)]), tops = k => strips(list(k), between(a.corner, b.corner, k));
    shades = 0;
    const cutLeft = mix(a.cutLeft, b.cutLeft, at), cutRight = mix(a.cutRight, b.cutRight, at);
    deck.innerHTML = (still ? tops(0) + `<g opacity="${g}">${tops(1)}</g>` : tops(g)) + body(a, cutLeft, cutRight, 1) + (a === b ? '' : body(b, cutLeft, cutRight, g));
    desk(a, b, g);
    const places = [...list(at).map(([p, i]) => [tabOf(p), i, placeOf(a, p).name, placeOf(b, p).name]), [right, between(a.corner, b.corner, at), a.corner.name, b.corner.name]];
    places.forEach(([el, i, was, is], k) => {      // was, is: how wide its name was before the change, and how wide it is after it
      const [mark, words] = el.children, s = el.style, name = is || was;
      s.width = i.wide + 'px'; s.transform = `translateX(${i.x}px)`; s.opacity = still ? i.seen * Math.abs(2 * g - 1) : i.seen;
      mark.style.transform = `translateX(${i.mark - i.x}px) scale(${i.size / BIG})`;
      words.style.transform = `translateX(${i.mark - i.x}px)`; words.style.maxWidth = name + 'px';
      words.style.opacity = was && is ? 1 : was ? 1 - part(g, 0, .3) : is ? part(g, .6, 1) : 0;
      const over = i.mark + BIG + SPACE + name - (places[k + 1] ? places[k + 1][1].at - 4 : W - E);      // the next tab covers a name that is in its way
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
    const l = layout(front), top = elOf(l);
    for (const el of box.querySelectorAll('.sheet.on')) { el.style.opacity = ''; if (el !== top) { el.classList.remove('on'); el.inert = true; } }
    top.classList.add('on'); top.inert = false; dispatchEvent(new CustomEvent('front', { detail: top.id }));
    for (const [p, a] of tabs) if (!l.items.has(p)) { if (a === document.activeElement) (front ? tabOf(front) : right).focus({ preventScroll: true }); a.remove(); tabs.delete(p); }
    show({ a: l, b: l, all: [...l.items.keys()] }, 1);
    for (const a of [right, ...tabs.values()]) a.setAttribute('aria-current', a === (front ? tabOf(front) : right) ? 'page' : 'false');
    if (bar.contains(document.activeElement)) (front ? tabOf(front) : right).focus({ preventScroll: true });      // the keyboard stays with the front card
  }

  // ---- changing the front card ----
  function begin(p) {                        // p: the project to bring up, or null for the platform
    measure();
    const a = layout(front), b = layout(p), to = elOf(b);
    if (p) foot(p);
    to.style.opacity = 0; to.inert = true; to.classList.add('on'); to.querySelector('.inside').scrollTop = 0;
    return { a, b, g: 0, all: [...new Set([...a.items.keys(), ...b.items.keys()])].sort((x, y) => x.i - y.i) };
  }
  // every change goes through here: tabs, edges, arrows, keys, swipes, the list and the browser's back button
  let going = null;                          // the page that a running change ends on
  function finish(c, go, ms, curveOf) {
    const from = c.g, to = go ? 1 : 0;
    going = idOf(go ? c.b : c.a);
    if (location.hash !== '#' + going) history.pushState(null, '', '#' + going);
    move(ms, t => show(c, mix(from, to, t)), () => { if (go) front = c.b.p; rest(); }, curveOf);
  }
  function open(id) {
    const p = byId.get(id) || null;
    if (run && going === (p ? id : 'platform')) return;
    settle();
    if (p !== front) finish(begin(p), true, 440, ease);
  }
  const beside = dir => projects[front.i + dir]?.id || (dir < 0 ? 'platform' : null);      // before the first project comes the platform
  function step(dir) {
    settle();
    const id = front && beside(dir);
    if (id) open(id);
  }

  // ---- finger, trackpad, keys, links ----
  let hold = null;
  box.addEventListener('pointerdown', e => { if (!front || e.pointerType === 'mouse' || !e.isPrimary) return; hold = { x: e.clientX, y: e.clientY, at: performance.now(), id: e.pointerId }; });
  addEventListener('pointermove', e => {
    if (!hold || e.pointerId !== hold.id) return;
    const dx = e.clientX - hold.x, dy = e.clientY - hold.y;
    if (!hold.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { hold = null; return; }
      if (Math.abs(dx) < 10) return;
      settle(); if (!front) { hold = null; return; }
      hold.on = true; hold.x = e.clientX; return;
    }
    const dir = dx < 0 ? 1 : -1, id = beside(dir);
    if (hold.dir !== dir) { settle(); hold.dir = dir; if (id) drag = begin(byId.get(id) || null); }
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
    if (!front || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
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
  const fromAddress = () => { const id = location.hash.slice(1); const p = byId.get(id) || projects.find(p => id && p.was === id);
    if (p && p.id !== id) history.replaceState(null, '', '#' + p.id);      // a link from before the project was renamed
    return p ? p.id : 'platform'; };
  addEventListener('popstate', () => open(fromAddress())); addEventListener('hashchange', () => open(fromAddress()));

  // ---- start, and fit again whenever the window changes ----
  const fit = () => { settle(); measure(); deck.setAttribute('viewBox', `0 0 ${W} ${H}`); if (front) foot(front); rest(); };
  front = byId.get(fromAddress()) || null;
  platform.inert = true; projects.forEach(p => { p.el.inert = true; });
  history.replaceState(null, '', '#' + (front ? front.id : 'platform'));
  fit(); addEventListener('resize', fit); addEventListener('shade', fit); document.fonts?.ready.then(fit);
  return { projects: [...real, plus], open, step, get now() { return front ? front.id : 'platform'; } };
})();
