// The tabs and the deck of cards, like a set of paper dividers: the platform and every project are equal. All the cards are the same size, and one of them is in front.
// Changing the front card never moves the page: only the edges of the tabs glide, while the chosen card comes up through the one in front.
// Every tab but the first and the last can be moved: drag it with a mouse, or hold it with a finger and then drag.
// There can be thousands of projects. Only the pinned ones have a tab, and the one that is open. A tab never gets narrower than a finger can press: a row that is too long scrolls sideways.
const TABS = (() => {
  const $ = id => document.getElementById(id);
  const box = $('sheets'), bar = document.querySelector('.tabs');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const WAY = LANG.rtl ? -1 : 1;             // from right to left, the whole deck is a mirror image: everything here is still worked out from left to right, and turned around where it's drawn or touched
  // The first card is the platform's and the last one is the plus. Their tabs are always on the bar, and the open projects are between them.
  // A loose card has no tab of its own. It belongs to another card's: the list of all projects to the platform's, and the Generator to the plus's, which its data-loose says.
  const cardOf = el => ({ el, i: 0, id: el.id, name: el.dataset.name, was: el.dataset.was || '', mark: el.dataset.mark, line: el.dataset.line || '', state: el.dataset.state || '',
    loose: 'loose' in el.dataset && (el.dataset.loose || 'platform'), away: 'away' in el.dataset, off: 'off' in el.dataset || 'away' in el.dataset, starts: 'start' in el.dataset, since: Number(el.dataset.since) || 0, own: el.own || null, color: [...el.classList].find(c => !/^(sheet|project|written)$/.test(c)) });
  const cards = [...document.querySelectorAll('.sheet')].map(cardOf);
  const byId = new Map(cards.map(p => [p.id, p])), first = cards[0], last = cards[cards.length - 1], projects = cards.filter(p => p !== first && p !== last && !p.loose);
  let front = first;                         // the one whose card is in front
  const tabFor = p => p.loose ? byId.get(p.loose) : p;   // the card whose tab is lit while p is in front
  // The first card's address is the site's own, with nothing after it. Every other card has its id after a #.
  const addressOf = id => id === first.id ? location.pathname + location.search : '#' + id, addressed = () => location.hash.slice(1) || first.id;

  // ---- which projects have a tab ----
  // Pinned means that it has a tab, on every visit, on this device. A project that isn't pinned can be opened too: it's a guest on the bar, and its tab goes when someone leaves it.
  // Before anyone changes a pin, the projects with data-start are the pinned ones.
  const PINS = 'aftp-pins', KNOWN = 'aftp-known', ORDER = 'aftp-order';      // ORDER: there when someone moved a tab. Then the pins stand in their own order.
  // KNOWN: the projects with data-start when a pin was last changed. A newer one still gets its tab.
  const read = key => { try { const l = JSON.parse(localStorage.getItem(key)); return Array.isArray(l) ? l.map(id => byId.get(id)).filter(p => projects.includes(p) && !p.off) : null; } catch { return null; } };
  const write = (key, list) => { try { localStorage.setItem(key, JSON.stringify(list.map(p => p.id))); } catch {} };
  const starts = projects.filter(p => p.starts && !p.away), knew = read(KNOWN) || starts;
  // Until then the site's own ones stand in its own order, and the others after them in the order they were pinned in
  const usual = () => [...starts.filter(p => pins.includes(p)), ...pins.filter(p => !starts.includes(p))];
  let moved = false; try { moved = !!localStorage.getItem(ORDER); } catch {}
  let pins = read(PINS) || starts; pins = [...pins, ...starts.filter(p => !pins.includes(p) && !knew.includes(p))]; if (!moved) pins = usual();
  const keepPins = () => { write(PINS, pins); write(KNOWN, starts); try { moved ? localStorage.setItem(ORDER, '1') : localStorage.removeItem(ORDER); } catch {} };
  let row = [];                              // the tabs, from left to right. i says where one stands, and one that goes keeps its number until it's gone
  first.i = 0; last.i = Infinity;
  const add = p => { if (row.includes(p)) return; p.i = Math.max(...row.slice(0, -1).map(q => q.i)) + 1; row.splice(-1, 0, p); };
  const drop = p => { row = row.filter(q => q !== p); };
  const count = () => row.forEach((p, i) => { p.i = p === last ? Infinity : i; });      // after the row was put in another order
  row = [first, last]; pins.forEach(add);

  // ---- the tabs themselves ----
  // The row can be longer than the bar. The bar is what a finger scrolls, and the tabs lie on a sheet that stays in place on it: this file moves them, together with their drawings.
  bar.innerHTML = '<div class="run"><div class="lane"></div></div>';
  const lane = bar.querySelector('.lane'), length = bar.querySelector('.run');
  const tabs = new Map();                    // the ones on the bar now, by card
  const TWO_LINES = name => { const [one, ...rest] = name.split(' '); return [one, document.createElement('br'), rest.join(' ')]; };      // the platform's name is a long one
  function tabOf(p) {
    let a = tabs.get(p);
    if (a) return a;
    a = document.createElement('a'); a.className = 'tab ' + (p === first ? '' : 'project ') + p.color; a.href = p === first ? './' : '#' + p.id; a.title = p.name; a.draggable = false; if (p !== first && p !== last) a.setAttribute('aria-keyshortcuts', 'Shift+ArrowLeft Shift+ArrowRight');
    a.innerHTML = `<span class="mark">${DRAW.mark[p.mark] || ''}</span><span class="words"></span>`; a.lastChild.append(...(p === first ? TWO_LINES(p.name) : [p.name]));
    const next = [...tabs.keys()].filter(q => q.i > p.i).sort((x, y) => x.i - y.i)[0];
    lane.insertBefore(a, next ? tabs.get(next) : null); tabs.set(p, a);
    return a;
  }

  // ---- where everything on the bar goes ----
  // The card in front has a wide tab: it goes up on its left side and down on its right, and its mark and name are on the left.
  // The tabs before it are small ones on its left, and those after it are small ones on its right. Each shows only its mark.
  // The row always runs from the card's top left corner to its top right one. The first tab also keeps its name while another one is open, where there's room.
  // When they don't all fit, no tab gets narrower: the open one is as wide as its name, and the row scrolls. offset says how far.
  let offset = 0, most = 0;                  // most: how far it can go
  const px = name => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  let W = 0, H = 0, E = 0, T = 0, R = 0, S = 0, G = 0, SIDE = 0, STRIP = 0, END = 0, BIG = 0, SMALL = 0, SPACE = 0;
  function measure() {
    W = box.clientWidth; H = box.clientHeight; E = px('--edge'); T = px('--tab-h'); R = px('--round'); G = px('--gap'); S = px('--curve'); STRIP = px('--strip');
    BIG = px('--mark'); SMALL = px('--mark-small'); SPACE = px('--space');
    SIDE = E + parseFloat(getComputedStyle(first.el.querySelector('.inside')).paddingLeft);
    END = Math.max(STRIP, R + S / 2);        // a small tab at either end also holds the card's round corner
  }
  // Each tab gets: x and wide, where to tap it; at, the middle of the S on its right side, and lean, which way that S goes: 1 down, -1 up;
  // mark and size, its drawing; name, how wide its name may be (0: no name); seen, 0 or 1; l, t, r and b, the box of its shading.
  const small = (x, wide) => ({ l: x - S / 2, t: E, r: x + wide + S / 2, b: T });      // a tab on its own, with half of the S on each side
  const nameOf = p => { const el = tabOf(p).lastElementChild; el.style.maxWidth = 'none'; return Math.ceil(el.getBoundingClientRect().width); };
  function layout(card, from = null) {       // card: the one in front. from: how far the row is scrolled, or nothing to bring the open tab into view
    const p = tabFor(card), leadOf = q => q === first ? SIDE - E : G, whole = q => leadOf(q) + BIG + SPACE + nameOf(q) + G, room = W - 2 * E;
    const slim = q => q === first || q === last ? END : STRIP, others = row.reduce((sum, q) => q === p ? sum : sum + slim(q), 0);
    const full = whole(p), least = Math.min(full, room - 2 * STRIP), long = others + least > room, rest = long ? least : room - others;
    const named = whole(first), says = !long && p !== first && rest - (named - END) >= Math.max(full, named);      // says: the first tab keeps its name, as long as the open one has its own and stays the widest
    const far = long ? others + rest - room : 0, before = row.slice(0, row.indexOf(p)).reduce((sum, q) => sum + slim(q), 0);
    let to = from ?? Math.min(before - STRIP, Math.max(before + rest + STRIP - room, offset));      // a small tab beside the open one stays in view
    to = Math.max(0, Math.min(far, to));
    const items = new Map(); let x = E - to;
    for (const q of row) {
      const lead = leadOf(q), open = q === p, wide = open ? rest - (says ? named - END : 0) : q === first && says ? named : slim(q), big = open || q === first && says;
      items.set(q, { x, wide, at: x + wide, lean: q.i < p.i ? -1 : 1, mark: x + (big ? lead : (wide - SMALL) / 2), size: big ? BIG : SMALL,
        name: big ? Math.min(nameOf(q), wide - lead - BIG - SPACE - G) : 0, seen: 1, ...(open ? { l: E, t: E, r: W - E, b: H - E } : small(x, wide)) });
      x += wide;
    }
    // left and right: how round the front card's own top corners are, where another tab lies behind them
    return { p: card, items, to, far, ...corners(items.get(p)) };
  }
  const corners = mine => { const round = far => Math.max(0, Math.min(R, far - S / 2)); return { left: round(Math.max(mine.x - E, E - mine.at)), right: round(Math.max(W - E - mine.at, mine.x - W + E)) }; };
  // a tab that isn't on the bar in this layout waits, closed, behind the one before it
  function placeOf(l, p) {
    const i = l.items.get(p); if (i) return i;
    const { at, lean } = l.items.get([...l.items.keys()].filter(q => q.i < p.i).pop()), x = at - SMALL;
    return { x, wide: 0, at, lean, mark: x, size: SMALL, name: 0, seen: 0, ...small(x, SMALL) };
  }

  // ---- drawing the deck ----
  // Everything is painted past the edges of the cards, and #sheets cuts it to one outline with round corners, so no card can stick out.
  // Where the row goes on (see ends), its dark end also reaches down behind the front card's round corner.
  let dim = '';
  const dark = left => { const x = left ? E : W - E - 58; return `<linearGradient id="${left ? 'dim-l' : 'dim-r'}" x1="${left ? 0 : 1}" x2="${left ? 1 : 0}"><stop offset=".34" stop-color="#070707" stop-opacity=".88"/><stop offset="1" stop-color="#070707" stop-opacity="0"/></linearGradient><rect x="${x}" y="${T}" width="58" height="${R}" fill="url(#${left ? 'dim-l' : 'dim-r'})"/>`; };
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
    const color = place.color || colorOf(p.el, '--sheet'), much = SHADE.on('card', color), id = 'shade-' + shades++, path = fill => `<path style="fill:${fill}" d="${d}Z"/>`;
    return `<g opacity="${seen}">${path(rgb(color))}${much.some(Boolean) ? SHADE.svg(id, much, place) + path(`url(#${id})`) : ''}</g>`;
  }
  // Along the top, and an S to the front card. During a change some of them turn from one way to the other, and are upright halfway.
  const curve = ({ at, lean }) => { const w = S * lean, a = at - w / 2; return `H${a}C${a + w * .55} ${E} ${a + w * .45} ${T} ${a + w} ${T}`; };
  // They are painted from the last to the first. Each one starts a little under the tab before it, so what shows of it is what lies between its two sides.
  // They all reach down behind the front card's round corners.
  function strips(list) {
    let from = 0;
    return list.map(([p, i]) => {
      const start = from; if (i.seen === 1) from = i.at - S / 2;
      if (i.at < -S || i.x > W + S) return '';      // scrolled out of view
      return paint(p, `M${start} ${E}${p === last ? `H${W}` : curve(i)}V${T + R}H${start}`, i, i.seen);
    }).reverse().join('');
  }
  const body = (l, left, right, seen) => paint(l.p, `M0 ${H}V${T + left}H${E}${arc(left, E + left, T)}H${W - E - right}${arc(right, W - E, T + right)}H${W}V${H}`, l.items.get(tabFor(l.p)), seen);

  // the desk: every card names the color that goes with its own. It fills the window and the phone's browser bar.
  const browserBar = document.querySelector('meta[name=theme-color]');
  function desk(a, b, g) {
    const from = colorOf(a.p.el, '--desk'), to = colorOf(b.p.el, '--desk'), near = rgb(g < .5 ? from : to), before = SHADE.on('desk', from), after = SHADE.on('desk', to);
    document.body.style.backgroundImage = SHADE.css(before.map((v, i) => mix(v, after[i], g)));
    document.documentElement.style.backgroundColor = rgb(from.map((v, i) => mix(v, to[i], g)));
    if (browserBar.content !== near) browserBar.content = near;
  }

  // a tab's own mark and name, where i says. name: how wide its name may be. clear: how much of the name shows
  function place(p, i, name, clear) {
    const el = tabOf(p), [mark, words] = el.children, s = words.style, at = `translateX(${(i.mark - i.x) * WAY}px)`, over = i.mark + BIG + SPACE + name - i.at + 4;      // a name never leaves its own tab
    el.style.width = i.wide + 'px'; el.style.transform = `translateX(${i.x * WAY}px)`; mark.style.transform = `${at} scale(${i.size / BIG})`;
    s.transform = at; s.maxWidth = name + 'px'; s.opacity = clear; s.clipPath = over > 0 ? LANG.rtl ? `inset(0 0 0 ${over}px)` : `inset(0 ${over}px 0 0)` : '';
  }

  // one moment of a change from layout a to layout b. g: how far along it is, from 0 to 1.
  function show({ a, b, all }, g) {
    const still = calm.matches && a !== b, same = a.p === b.p, at = still ? Math.round(g) : g;
    const list = k => all.map(p => [p, { ...between(placeOf(a, p), placeOf(b, p), k), color: worn(p, a.p).map((v, i) => mix(v, worn(p, b.p)[i], k)) }]), tops = k => strips(list(k)), left = mix(a.left, b.left, at), right = mix(a.right, b.right, at);
    shades = 0;
    deck.innerHTML = (still ? tops(0) + `<g opacity="${g}">${tops(1)}</g>` : tops(g)) + dim + body(a, left, right, 1) + (same ? '' : body(b, left, right, g));
    desk(a, b, g);
    for (const [p, i] of list(at)) {
      const was = placeOf(a, p).name, is = placeOf(b, p).name;      // how wide its name was before the change, and how wide it is after it
      const s = tabOf(p).style, name = is || was;
      const top = at < .5 ? a.p : b.p, own = tabFor(top) === p ? top.own : p.own; for (const k of OWN) own ? s.setProperty(k, own[k]) : s.removeProperty(k);
      place(p, i, name, was && is ? 1 : was ? 1 - part(g, 0, .3) : is ? part(g, .6, 1) : 0); s.opacity = still ? i.seen * Math.abs(2 * g - 1) : i.seen;
    }
    if (!same) { a.p.el.style.opacity = 1 - part(g, 0, .45); b.p.el.style.opacity = part(g, .5, 1); }      // never two texts at once
  }

  // ---- the language menu, in the top corner of every card that was opened ----
  function globe(p) {
    const inside = p.el.querySelector('.inside'); if (inside.querySelector('.tongue')) return;
    const place = Object.assign(document.createElement('div'), { className: 'tongue' }); place.dataset.langMenu = 'small'; LANG.menu(place); inside.prepend(place);
  }

  // ---- the foot of every project: the tab before it, its like, its pin, its app by itself, and the tab after it ----
  const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M20 12H4M11 5L4 12L11 19' : 'M4 12H20M13 5L20 12L13 19'}"/></svg>`, icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${DRAW.icon[k]}</svg>`;
  function foot(p) {
    if (tabFor(p) === first) return;
    const at = row.indexOf(p), a = p.loose ? tabFor(p) : row[at - 1], b = p.loose ? null : row[at + 1], nav = document.createElement('nav'), pinned = pins.includes(p);
    nav.className = 'near'; nav.setAttribute('aria-label', LANG('Tabs'));
    nav.innerHTML = `<button type="button" class="to">${arrow(-1)}<span></span></button>` + (p === last || p.loose ? '' : `<div class="own"><button type="button" class="pin" aria-pressed="${pinned}" title="${LANG(pinned ? 'Take its tab away' : 'Keep its tab')}">${icon('pin')}<span>${LANG(pinned ? 'Pinned' : 'Pin')}</span></button></div>`)
      + (b ? `<button type="button" class="to"><span></span>${arrow(1)}</button>` : '');
    const [x, y] = nav.querySelectorAll('.to');
    x.querySelector('span').textContent = a === first ? LANG('All projects') : a.name; x.onclick = () => a === first ? open('projects') : step(-1);
    if (b) { y.querySelector('span').textContent = b.name; y.onclick = () => step(1); }
    const own = nav.querySelector('.own'); if (own && LIKES.can(p.id)) own.prepend(LIKES.button(p.id)); if (own && ALONE.has(p.el)) own.append(ALONE.button(p.el));
    if (own) nav.querySelector('.pin').onclick = () => { pin(p.id, true); if (front === p && !run) p.el.querySelector('.pin').focus({ preventScroll: true }); };
    const old = p.el.querySelector('.near'); old ? old.replaceWith(nav) : p.el.append(nav);
  }
  // Pins a project, or takes the pin out, and its tab comes or goes at once. Taken out on its own card, that leads to the list of all projects.
  // pressed: someone did it by hand, so it counts under Most added (js/account.js).
  function pin(id, pressed = false) {
    const p = byId.get(id); if (!projects.includes(p)) return;
    settle(); const on = !pins.includes(p);
    pins = on ? [...pins, p] : pins.filter(q => q !== p);
    if (on && row.includes(p) && row.at(-2) !== p) { pins = row.filter(q => pins.includes(q)); moved = true; }      // it was moved before it got its pin
    keepPins();
    if (p !== front) turn(p, on); else if (on) foot(p); else open('projects');
    dispatchEvent(new Event('pins')); if (pressed) dispatchEvent(new CustomEvent('pinned', { detail: { id, on } }));
  }
  // A tab comes or goes while another card is in front: the row first scrolls to where that is, so it can be seen.
  function turn(p, on) {
    if (on === row.includes(p)) return;
    measure(); if (on) p.i = Math.max(...row.slice(0, -1).map(q => q.i)) + 1;
    const spot = l => { const x = placeOf(l, p).x + l.to; return x - l.to > E + STRIP && x - l.to < W - E - 2 * STRIP ? l.to : Math.max(0, Math.min(l.far, x - (W - STRIP) / 2)); };
    const from = layout(front, offset), a = layout(front, spot(from)), all = [...new Set([...row, p])].sort((x, y) => x.i - y.i), half = Math.abs(a.to - from.to) > 1 ? .45 : 0;
    if (on) add(p); else drop(p);
    const b = layout(front, spot(layout(front, a.to)));
    foot(front);
    move(half ? 800 : 440, t => {
      const [x, y, g] = t < half ? [from, a, ease(t / half)] : [a, b, ease((t - half) / (1 - half))];
      offset = mix(x.to, y.to, g); most = mix(x.far, y.far, g); ends(); show({ a: x, b: y, all }, g);
    }, () => rest(b.to), t => t);
  }
  // js/draft.js and js/posted.js fill a card while the page is open: it gets its name, line and color, or is switched off. tab: it also gets a pinned tab.
  function change(id, { name, line = '', color, off = false, tab = true }) {
    const p = byId.get(id); settle();
    if (off) { if (p.off) return; p.off = true; if (pins.includes(p)) pin(id); else if (p === front) open('projects'); dispatchEvent(new Event('pins')); return; }
    p.el.classList.replace(p.color, color); Object.assign(p, { name, line, color, off });
    for (const k of known.keys()) if (k.startsWith(id + '-')) known.delete(k);
    tabs.get(p)?.remove(); tabs.delete(p);
    if (tab && !pins.includes(p)) pin(id); else { if (tab) add(p); fit(); dispatchEvent(new Event('pins')); }
  }
  // The open tab has its card's color. A card can bring its own ones: own holds them, as in css/tabs.css. One without a tab of its own lends them to the tab that it belongs to while it's open, and rest is what that has otherwise.
  const OWN = ['--sheet', '--desk', '--ink', '--soft', '--rule', '--bright'], worn = (p, open) => tabFor(open) === p ? colorOf(open.el, '--sheet') : p.rest ?? colorOf(p.el, '--sheet');
  function wear(id, own) {
    const p = byId.get(id); if (!p) return false; if (JSON.stringify(own) === JSON.stringify(p.own)) return true;
    const names = ['--sheet', '--desk'], from = names.map(k => colorOf(p.el, k)); settle(); if (p.loose) p.rest ??= from[0]; p.own = own; for (const k of OWN) own ? p.el.style.setProperty(k, own[k]) : p.el.style.removeProperty(k);
    names.forEach(k => known.delete(id + k)); const to = names.map(k => colorOf(p.el, k)); if (front !== p) return true;
    const l = layout(front, offset), all = [...l.items.keys()], at = g => { names.forEach((k, i) => known.set(id + k, from[i].map((v, j) => mix(v, to[i][j], g)))); show({ a: l, b: l, all }, 1); };
    if (calm.matches) at(1); else move(280, at, () => {}, ease);
    return true;
  }
  // a project has another mark now
  function redraw(id) { const p = byId.get(id), m = tabs.get(p)?.querySelector('.mark'); if (m) m.innerHTML = DRAW.mark[p.mark]; dispatchEvent(new Event('pins')); }
  // a project that was posted since the page was loaded. A link straight to it opens it as soon as it's here.
  function join(el) {
    const p = cardOf(el); last.el.before(el); el.inert = true; cards.splice(-1, 0, p); projects.push(p); byId.set(p.id, p); dispatchEvent(new Event('pins'));
    if (p.id === asked && front === first) open(p.id);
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
  const settle = () => { if (lift) put(); run?.finish(); if (drag) { drag = null; rest(); } };

  // ---- the front card, once nothing moves ----
  function rest(from = null) {               // from: how far the row is scrolled, or nothing to bring the open tab into view
    const l = layout(front, from), top = front.el, mine = tabFor(front);
    offset = l.to; most = l.far; ends(); length.style.width = W + most + 'px'; lane.style.width = W + 'px'; if (Math.abs(bar.scrollLeft * WAY - offset) > 1) bar.scrollLeft = offset * WAY;
    for (const el of box.querySelectorAll('.sheet.on')) { el.style.opacity = ''; if (el !== top) { el.classList.remove('on'); el.inert = true; } }
    top.classList.add('on'); top.inert = false; dispatchEvent(new CustomEvent('front', { detail: top.id }));
    for (const [p, a] of tabs) if (!l.items.has(p)) { if (a === document.activeElement) tabOf(mine).focus({ preventScroll: true }); a.remove(); tabs.delete(p); }
    show({ a: l, b: l, all: [...l.items.keys()] }, 1);
    for (const [p, a] of tabs) a.setAttribute('aria-current', p === mine ? 'page' : 'false');
    if (lane.contains(document.activeElement)) tabOf(mine).focus({ preventScroll: true });      // the keyboard stays with the front card
  }

  // ---- a row that is longer than the bar ----
  // A finger, a trackpad or a mouse wheel scrolls it. At each end that has more to show, the row goes dark under an arrow, which can be pressed too.
  const more = [-1, 1].map(d => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'more ' + (d < 0 ? 'left' : 'right'); b.setAttribute('aria-label', LANG('More tabs'));
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M15 5L8 12L15 19' : 'M9 5L16 12L9 19'}"/></svg>`;
    b.onclick = () => { settle(); bar.scrollTo({ left: (offset + d * W * .6) * WAY, behavior: calm.matches ? 'auto' : 'smooth' }); };
    bar.after(b); return b;
  });
  function ends() { more[0].hidden = offset < 2; more[1].hidden = offset > most - 2; dim = (more[0].hidden ? '' : dark(true)) + (more[1].hidden ? '' : dark(false)); }
  function slide(to) { offset = Math.max(0, Math.min(most, to)); ends(); const l = layout(front, offset); show({ a: l, b: l, all: [...l.items.keys()] }, 1); }
  bar.addEventListener('scroll', () => { if (!run && !drag && !lift && Math.abs(bar.scrollLeft * WAY - offset) > .5) slide(bar.scrollLeft * WAY); }, { passive: true });
  bar.addEventListener('wheel', e => { if (lift) e.preventDefault(); else if (most && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); bar.scrollLeft += e.deltaY * WAY; } }, { passive: false });
  // the first time that someone sees a row that scrolls, it moves a little by itself
  function hint() {
    const KEY = 'aftp-row-seen';
    try { if (!most || calm.matches || run || drag || lift || offset || localStorage.getItem(KEY)) return; localStorage.setItem(KEY, '1'); } catch { return; }
    move(1300, t => slide(Math.sin(Math.PI * t) ** 2 * Math.min(most, STRIP * 1.6)), () => slide(0), t => t);
  }

  // ---- moving a tab to another place in the row ----
  // While it's lifted it's a tab with two slanted sides, over the others. The others ease aside when its edge passes their middle, and the row scrolls when it's held near an end.
  // It keeps the order that someone made in their browser. The first tab and the last one stay where they are.
  let lift = null;                           // p: the tab. x: where it is. finger and grab: where it's held, on the bar and from its own left side. at: where every tab is drawn now. to: where they belong
  const NEAR = 40, canMove = p => !!p && p !== first && p !== last && row.includes(p);
  // where they belong. before: which way the S on its left side goes, which is the one of the tab before it
  function goal() { const l = layout(front, offset); row.forEach((p, i) => { l.items.get(p).before = i ? l.items.get(row[i - 1]).lean : 1; }); return l; }
  function raise(p, finger, id = null) {
    settle(); if (!canMove(p)) return; measure();
    const to = goal(), x = to.items.get(p).x, sheet = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sheet.setAttribute('class', 'lifted'); sheet.setAttribute('aria-hidden', 'true'); sheet.setAttribute('viewBox', `0 0 ${W} ${T}`); lane.append(sheet); tabOf(p).style.zIndex = 2;
    lift = { p, id, x, sheet, to, at: new Map(to.items), was: row, from: offset, up: 0, grab: finger - x, finger, begin: finger, most: finger, least: finger, far: 0, next: null, time: performance.now() }; row = [...row]; bar.classList.add('moving');
    if (id !== null) lift.frame = requestAnimationFrame(held);
  }
  // the row's order follows from where the lifted tab is
  function arrange() {
    const { p, at } = lift, wide = lift.to.items.get(p).wide, of = q => lift.to.items.get(q), left = Math.max(E, of(first).x + of(first).wide), right = Math.min(W - E, of(last).x) - wide;
    lift.x = Math.max(left, Math.min(right, lift.finger - lift.grab));
    for (;;) {
      const i = row.indexOf(p), a = row[i - 1], b = row[i + 1], half = q => of(q).x + of(q).wide / 2, to = a !== first && lift.x < half(a) ? i - 1 : b !== last && lift.x + wide > half(b) ? i + 1 : i;
      if (to === i) return; row.splice(i, 1); row.splice(to, 0, p); count(); lift.to = goal();
    }
  }
  // one moment while it's held
  function held() {
    const l = lift, now = performance.now(), ms = Math.min(50, now - l.time), k = calm.matches ? 1 : 1 - Math.exp(-ms / 60); l.time = now; l.up = calm.matches ? 1 : Math.min(1, l.up + ms / 140);
    const want = l.finger - l.grab, wide = l.to.items.get(l.p).wide, before = offset, past = l.finger < l.most - 6 && want < E + NEAR ? want - E - NEAR : l.finger > l.least + 6 && want + wide > W - E - NEAR ? want + wide - W + E + NEAR : 0;
    if (past) offset = Math.max(0, Math.min(most, offset + Math.sign(past) * Math.min(.8, .08 + Math.abs(past) * .009) * ms));
    const by = offset - before; if (by) { bar.scrollLeft = offset * WAY; ends(); l.to = goal(); for (const [q, i] of l.at) l.at.set(q, { ...i, x: i.x - by, at: i.at - by, mark: i.mark - by }); }
    const x = l.x; arrange(); const { items } = l.to, next = row[row.indexOf(l.p) - 1], middle = l.x + wide / 2;
    for (const q of row) {
      const i = items.get(q), was = l.at.get(q);
      if (q === l.p) { const by = l.x - i.x; l.at.set(q, { ...i, x: l.x, at: i.at + by, mark: i.mark + by, ...(q === tabFor(front) ? {} : small(l.x, wide)) }); continue; }
      // the two tabs on either side of it meet right behind it, so its place is never empty
      l.at.set(q, between(q === next && l.next === q ? { ...was, at: was.at + l.x - x } : was, q === next ? { ...i, at: middle, lean: 0 } : i, k));
    }
    l.next = next; carry(l, l.at, l.up); l.frame = requestAnimationFrame(held);
  }
  // draws the row with the lifted tab over it. up: 0, a tab like the others, to 1, all the way off the row
  function carry(l, at, up) {
    const top = tabFor(front), i = at.get(l.p), w = mix(S, Math.min(S, i.wide / 2), up), a = w * mix(i.before, -1, up), b = w * mix(i.lean, 1, up), end = i.x + i.wide, { left, right } = corners(at.get(top));
    const d = `M${i.x + a / 2} ${T + R}V${T}C${i.x - a * .05} ${T} ${i.x + a * .05} ${E} ${i.x - a / 2} ${E}H${end - b / 2}C${end + b * .05} ${E} ${end - b * .05} ${T} ${end + b / 2} ${T}V${T + R}`;
    shades = 0; const others = strips(row.filter(q => q !== l.p).map(q => [q, { ...at.get(q), color: worn(q, front) }])), own = paint(l.p, d, { ...i, color: worn(l.p, front) });
    deck.innerHTML = others + own + dim + body(l.to, left, right, 1);
    l.sheet.innerHTML = own; l.sheet.style.filter = `drop-shadow(0 1px 7px rgb(0 0 0 / ${.55 * up}))`;
    for (const q of row) { const i = at.get(q), big = q === l.p ? 1 + .1 * up : 1; place(q, { ...i, size: i.size * big, mark: i.mark - i.size * (big - 1) / 2 }, i.name, i.name ? 1 : 0); }
  }
  // It lands where it is, or goes back to where it was. hop: it was never held, but moved by a key
  function put(keep = true, hop = false) {
    const l = lift, up = l.up; lift = null; cancelAnimationFrame(l.frame); bar.classList.remove('moving');
    if (!keep) { row = l.was; offset = l.from; }
    count(); const now = row.filter(p => pins.includes(p)), other = keep && now.some((p, i) => p !== pins[i]) && row.some((p, i) => p !== l.was[i]);
    if (other) { pins = now; moved = usual().some((p, i) => p !== pins[i]); keepPins(); dispatchEvent(new Event('pins')); }
    foot(front); l.to = goal(); ends();
    move(calm.matches ? 1 : hop ? 260 : 200, g => carry(l, new Map(row.map(p => [p, between(l.at.get(p), l.to.items.get(p), g)])), hop ? Math.sin(Math.PI * g) : up * (1 - g)), () => {
      l.sheet.remove(); tabOf(l.p).style.zIndex = ''; const on = document.activeElement; row.forEach(p => { const a = tabs.get(p); if (a) lane.append(a); }); if (lane.contains(on)) on.focus({ preventScroll: true });      // the keyboard goes through them in their new order
      rest(offset);
    }, hop ? ease : out);
  }
  // one place to the left or right, with the keyboard
  function nudge(p, dir) {
    settle(); const i = row.indexOf(p); if (!canMove(p) || !canMove(row[i + dir])) return;
    raise(p, 0); row.splice(i, 1); row.splice(i + dir, 0, p); count();
    const mine = goal().items.get(p), by = Math.max(0, Math.min(most, offset + Math.max(0, mine.x + mine.wide - W + E + STRIP) - Math.max(0, E + STRIP - mine.x))) - offset;      // it stays in view
    offset += by; for (const [q, i] of lift.at) lift.at.set(q, { ...i, x: i.x - by, at: i.at - by, mark: i.mark - by });
    const l = lift; put(true, true); const then = () => { if (tabs.has(l.p)) tabs.get(l.p).focus({ preventScroll: true }); }; if (run) { const end = run.finish; run.finish = () => { end(); then(); }; } else then();
  }
  // the usual order again
  function straighten() {
    settle(); pins = usual(); moved = false; keepPins(); row = [first, ...pins.filter(p => row.includes(p)), ...row.filter(p => canMove(p) && !pins.includes(p)), last]; count();
    row.forEach(p => { const a = tabs.get(p); if (a) lane.append(a); }); measure(); foot(front); rest(); dispatchEvent(new Event('pins'));
  }

  // a press on a tab that can still become a lift: a mouse has to move 6 px, a finger has to stay for a moment. Anything else is a tap, or a scroll of the row.
  let press = null, spentAt = -1e9;
  const along = e => { const r = bar.getBoundingClientRect(); return WAY < 0 ? r.right - e.clientX : e.clientX - r.left; };
  const letBe = () => { clearTimeout(press?.timer); press = null; };
  function begun() { const { p, x, id } = press; letBe(); raise(p, x, id); if (lift) try { bar.setPointerCapture(id); } catch {} }
  bar.addEventListener('pointerdown', e => {
    if (lift) return; letBe(); spentAt = -1e9; if (!e.isPrimary || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const a = e.target.closest('.tab'), p = [...tabs].find(([, t]) => t === a)?.[0]; if (!canMove(p)) return;
    press = { p, id: e.pointerId, x: along(e), y: e.clientY, mouse: e.pointerType === 'mouse' }; if (!press.mouse) press.timer = setTimeout(begun, 350);
  });
  addEventListener('pointermove', e => {
    const x = along(e);
    if (press?.id === e.pointerId) { if (press.mouse) { if (Math.abs(x - press.x) > 6) begun(); } else if (Math.hypot(x - press.x, e.clientY - press.y) > 8) letBe(); }
    if (lift?.id !== e.pointerId || lift.id === null) return;
    const l = lift; l.far = Math.max(l.far, Math.abs(x - l.begin)); l.finger = x; l.most = Math.max(l.most, x); l.least = Math.min(l.least, x); arrange();
  });
  const landed = e => {
    if (press?.id === e.pointerId) letBe(); if (!lift || lift.id !== e.pointerId) return;
    const { p, far } = lift, tap = e.type === 'pointerup' && far < 12; spentAt = performance.now(); put(e.type === 'pointerup' && !tap); if (tap) { run?.finish(); pressed(p.id); }      // held and let go in its place: that's a tap
  };
  addEventListener('pointerup', landed); addEventListener('pointercancel', landed);
  addEventListener('click', e => { if (performance.now() - spentAt < 400 && bar.contains(e.target)) { e.preventDefault(); e.stopPropagation(); spentAt = -1e9; } }, true);      // the click that a browser makes out of a drag
  bar.addEventListener('touchmove', e => { if (lift && e.cancelable) e.preventDefault(); }, { passive: false });
  bar.addEventListener('contextmenu', e => { if (lift || press && !press.mouse) e.preventDefault(); });

  // ---- changing the front card ----
  function begin(p, a) {                     // p: the card to bring up. a: how the row was, when its tabs have changed since
    measure();
    a ??= layout(front, offset);
    const now = row, then = row = row.filter(q => q !== front || q === first || q === last || pins.includes(q));      // a guest's tab goes, but only once the change is made
    const b = layout(p), to = p.el;
    foot(p); globe(p); row = now;
    to.style.opacity = 0; to.inert = true; to.classList.add('on'); to.querySelector('.inside').scrollTop = 0;
    return { a, b, then, g: 0, all: [...new Set([...a.items.keys(), ...b.items.keys()])].sort((x, y) => x.i - y.i) };
  }
  // every change goes through here: tabs, edges, arrows, keys, swipes, the list and the browser's back button
  let going = null;                          // the page that a running change ends on
  function finish(c, go, ms, curveOf) {
    const from = c.g, to = go ? 1 : 0;
    going = (go ? c.b : c.a).p.id;
    if (addressed() !== going) history.pushState(null, '', addressOf(going));
    move(ms, t => show(c, mix(from, to, t)), () => { if (go) { front = c.b.p; row = c.then; } rest(); }, curveOf);
  }
  function open(id) {
    let p = byId.get(id) || first; if (p.off) p = p.away ? first : last;
    if (run && going === p.id) return;
    settle();
    if (p === front) return;
    measure(); const a = layout(front, offset);
    if (!p.loose) add(p);
    finish(begin(p, a), true, 440, ease);
  }
  const beside = dir => front.loose && dir < 0 ? tabFor(front) : row[row.indexOf(tabFor(front)) + dir];
  function step(dir) {
    settle();
    const p = beside(dir);
    if (p) open(p.id);
  }

  // ---- finger, trackpad, keys, links ----
  let hold = null;
  box.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || !e.isPrimary) return; hold = { x: e.clientX, y: e.clientY, at: performance.now(), id: e.pointerId }; });
  addEventListener('pointermove', e => {
    if (!hold || e.pointerId !== hold.id) return;
    const dx = (e.clientX - hold.x) * WAY, dy = e.clientY - hold.y;
    if (!hold.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { hold = null; return; }
      if (Math.abs(dx) < 10) return;
      settle(); hold.on = true; hold.x = e.clientX; return;
    }
    const dir = dx < 0 ? 1 : -1, p = beside(dir);
    if (hold.dir !== dir) { settle(); hold.dir = dir; if (p) drag = begin(p); }
    if (drag) { drag.g = Math.min(1, Math.abs(dx) / (W * .6)); show(drag, drag.g); }
    hold.v = (e.clientX - (hold.lx ?? hold.x)) * WAY / Math.max(1, performance.now() - (hold.lt ?? hold.at)); hold.lx = e.clientX; hold.lt = performance.now();
  });
  const letGo = e => {
    if (!hold || e.pointerId !== hold.id) return;
    const h = hold, c = drag; hold = drag = null;
    if (!c) return;
    const speed = performance.now() - h.lt < 90 ? h.v : 0, go = e.type !== 'pointercancel' && (c.g > .5 || -h.dir * speed > .35 && c.g > .1);
    finish(c, go, 120 + 280 * (go ? 1 - c.g : c.g), out);
  };
  addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);
  let pushed = 0, quiet = 0, spent = false;
  box.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    clearTimeout(quiet); quiet = setTimeout(() => { pushed = 0; spent = false; }, 140);
    pushed += e.deltaX * WAY;
    if (!spent && Math.abs(pushed) > 60) { spent = true; step(Math.sign(pushed)); }
  }, { passive: true });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && lift) { put(false); return; }
    const p = e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey && /^Arrow(Left|Right)$/.test(e.key) && [...tabs].find(([, a]) => a === e.target)?.[0]; if (p) { e.preventDefault(); nudge(p, e.key === 'ArrowRight' ? WAY : -WAY); return; }
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') step(WAY); else if (e.key === 'ArrowLeft') step(-WAY);
  });
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href^="#"], .tab'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); if (e.detail) a.blur();      // a tap leaves no ring behind
    const id = a.getAttribute('href').split('#')[1]; if (a.matches('.tab')) pressed(id); else open(id);
  });
  function pressed(id) { const here = !run && front.id === id; open(id); if (here) dispatchEvent(new CustomEvent('again', { detail: id })); }      // a press on the tab that is open already
  const fromAddress = () => { const id = location.hash.slice(1); const p = byId.get(id) || cards.find(p => id && p.was === id);
    if (p?.away) { history.replaceState(null, '', addressOf(first.id)); return first.id; }
    if (p && addressOf(p.id) !== '#' + id) history.replaceState(null, '', addressOf(p.id));      // a link from before the project was renamed, or one to the first card by its id
    return (p || first).id; };
  addEventListener('popstate', () => open(fromAddress())); addEventListener('hashchange', () => open(fromAddress()));

  // ---- start, and fit again whenever the cards get another size, as when a phone is turned ----
  function fit() { settle(); measure(); deck.setAttribute('viewBox', `0 0 ${W} ${H}`); foot(front); rest(); }
  const asked = location.hash.slice(1);
  front = byId.get(fromAddress()); if (front.off) front = last; if (!front.loose) add(front);
  cards.forEach(p => { p.el.inert = true; });
  history.replaceState(null, '', addressOf(front.id));
  globe(front); fit(); new ResizeObserver(() => { if (box.clientWidth !== W || box.clientHeight !== H) fit(); }).observe(box); addEventListener('shade', fit); document.fonts?.ready.then(fit);
  setTimeout(hint, 1500);
  return { get projects() { return [...projects.filter(p => !p.off).sort((a, b) => (b.since || 1e15) - (a.since || 1e15)), last]; }, change, wear, redraw, join, open, step, pin, isPinned: p => pins.includes(typeof p === 'string' ? byId.get(p) : p), canPin: p => projects.includes(p), hasTab: p => row.includes(p), straighten, get moved() { return moved; }, get now() { return front.id; } };
})();
