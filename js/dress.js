// The look of a page, changed while you see it: its font, a ready color scheme, its colors one by one, and for a made-up idea its picture too. The same panel for an idea and for a page that somebody writes.
// Every tool of such a page is on it, so the page itself looks the way it will once it's posted. The ones used most are two rows, and they stay where they are when the rest opens above them. It's there from the start: whole beside the page on a computer, and only those two rows on a phone. Put away, a round sign brings it back.
// What was chosen goes to the page as one short text (RULES.wear).
const DRESS = (() => {
  const NAMES = Object.keys(RULES.fonts), PARTS = [[0, LANG('Background')], [1, LANG('Words')], [2, LANG('Highlight')], [5, LANG('Around it')]], pick = list => list[Math.floor(Math.random() * list.length)];
  const small = matchMedia('(max-width: 860px), (max-height: 520px)'), PICTURES = 99, sign = (d, more = '') => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/>${more}</svg>`;
  const PALETTE = sign('M12 3a9 9 0 1 0 0 18c1.700 0 2.200-1.100 1.800-2.300-.5-1.500.3-2.700 1.900-2.700H18a3 3 0 0 0 3-3C21 7 17 3 12 3Z', [[7.5, 12], [9.5, 7.800], [14.500, 7.500]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.300"/>`).join(''));
  const make = (tag, cls = '', text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text }), button = (cls, text, act) => { const b = make('button', cls, text); b.type = 'button'; b.onclick = act; return b; };
  let panel = null, bring, main, fonts, schemes, singles, more, undo, reset, picture, turn, flip, note, on = null;      // on: the card that it's open on, what it wore before, what it wears now, whether its colors are inverted, whom to tell, and the tools that are the card's own
  const swap = ([page, ink, loud, a, b, desk]) => [ink, page, loud, a, b, desk === ink ? page : desk === page ? ink : desk];
  // Inverted or not: a ready scheme the other way around tells it by itself. Of colors that somebody mixed, this browser keeps which ones are inverted.
  const KEY = 'aftp-inverted'; let mixed = []; try { const l = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(l)) mixed = l; } catch {}
  const inverted = c => !!c && (PALETTES.includes(swap(c).join(' ')) || mixed.includes(c.join(' ')));
  function remember(c, is) { if (!c || inverted(c) === is) return; const k = c.join(' '); mixed = [...(is ? [k] : []), ...mixed.filter(x => x !== k)].slice(0, 60); try { localStorage.setItem(KEY, JSON.stringify(mixed)); } catch {} }
  const facing = c => on.inverted ? swap(c) : c;

  // Words that are hard to read on a new background move toward black or white until they're easy to read.
  function clear(c) {
    const page = c[0], end = RULES.contrast('000000', page) > RULES.contrast('ffffff', page) ? 0 : 255, from = [0, 2, 4].map(i => parseInt(c[1].slice(i, i + 2), 16)); let ink = c[1];
    for (let t = 0; RULES.contrast(ink, page) < 4.6 && t < 1; t += .05) ink = from.map(v => Math.round(v + (end - v) * Math.min(1, t + .05)).toString(16).padStart(2, '0')).join('');
    return [page, ink, ...c.slice(2)];
  }
  // each of these changes one thing and leaves the others alone
  const newPicture = () => set({ ...on.look, picture: (on.look.picture || 0) % PICTURES + 1 });
  const newFont = () => set({ ...on.look, font: pick(LOOKS.lively.filter(k => k !== on.look.font)) }, { bring: true });
  const newColors = () => set({ ...on.look, colors: facing(pick(PALETTES.filter(t => t !== facing(on.six).join(' '))).split(' ')) }, { bring: true });
  const invert = () => set({ ...on.look, colors: swap(on.six) }, { is: !on.inverted });
  const asItStarted = () => set(on.was, { bring: true, is: inverted(on.was.colors) });

  function build() {
    panel = make('div', 'dress'); panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', LANG('Its look')); panel.tabIndex = -1;
    const top = make('div', 'dress-top'), rest = make('div', 'dress-rest'), named = (b, name, svg) => { b.title = name; b.setAttribute('aria-label', name); b.innerHTML = svg; return b; };
    // two rows: another idea, the first of the card's own buttons with Reset before the last of them, and a small arrow to the rest. Then what changes the look, and a small arrow one step back
    main = make('div', 'dress-main'); more = button('more-ideas', LANG('Another idea'), () => on.more());
    reset = button('', LANG('Reset'), asItStarted); undo = named(button('undo', '', back), LANG('Undo'), DRAW.mark.undo);
    turn = button('turn', '', () => stand(on.el.dataset.dress === 'low' ? 'whole' : 'low')); turn.innerHTML = sign('M5 15L12 8L19 15');
    picture = button('new', LANG('New picture'), newPicture); flip = button('new', LANG('Invert colors'), invert);
    main.append(more, reset, turn, button('new font', LANG('New font'), newFont), picture, button('new', LANG('New colors'), newColors), flip, undo);
    top.append(make('h2', '', LANG('Its look')), named(button('away', '', () => { stand('bare'); bring.focus({ preventScroll: true }); }), LANG('Show only the page'), sign('M6 6L18 18M18 6L6 18')));
    bring = named(button('dress-back', '', () => { stand(small.matches ? 'low' : 'whole'); panel.focus({ preventScroll: true }); }), LANG('Its look'), PALETTE);
    fonts = make('div', 'dress-fonts'); schemes = make('div', 'dress-schemes'); singles = make('div', 'dress-singles');
    // each name is written in its own font, which is only fetched when it comes into view
    const seen = new IntersectionObserver(list => { for (const { isIntersecting, target: b } of list) if (isIntersecting) { b.style.fontFamily = `"${RULES.fonts[b.dataset.font][0]}"`; seen.unobserve(b); } }, { root: fonts, rootMargin: '60px' });
    for (const k of NAMES) { const b = button('', RULES.fonts[k][0], () => set({ ...on.look, font: k })); b.dataset.font = k; b.lang = 'en'; fonts.append(b); seen.observe(b); }
    PALETTES.forEach((text, i) => {
      const c = text.split(' '), b = button('', '', () => set({ ...on.look, colors: facing(c) })); b.dataset.colors = text; b.setAttribute('aria-label', LANG('Colors {n}', { n: i + 1 }));
      c.slice(0, 5).forEach((v, n) => b.style.setProperty('--c' + n, '#' + v)); schemes.append(b);
    });
    for (const [i, name] of PARTS) { const l = make('label'), box = Object.assign(make('input'), { type: 'color' }); box.dataset.part = i; box.oninput = () => { const c = [...on.six]; c[i] = box.value.slice(1).toLowerCase(); set({ ...on.look, colors: clear(c) }, { part: i }); }; l.append(box, make('span', '', name)); singles.append(l); }
    note = make('p', 'note');
    const part = (title, box) => { const s = make('section'); s.append(make('h3', '', title), box); return s; };
    rest.append(top, part(LANG('Font'), fonts), part(LANG('Colors'), schemes), part(LANG('One by one'), singles), note); panel.append(rest, main);
    panel.addEventListener('keydown', e => { if (e.key === 'Escape' && on.el.dataset.dress === 'whole') { e.stopPropagation(); stand('low'); turn.focus(); } });
    new ResizeObserver(() => on?.el.style.setProperty('--dress', panel.offsetHeight + 'px')).observe(panel);
  }
  // whole, low (only the two rows) or bare (put away)
  function stand(as) {
    on.el.dataset.dress = as; const whole = as === 'whole'; turn.title = whole ? LANG('Collapse') : LANG('Expand'); turn.setAttribute('aria-label', turn.title); turn.setAttribute('aria-expanded', whole);
    on.el.style.setProperty('--dress', panel.offsetHeight + 'px'); if (as === 'whole') mark(true); dispatchEvent(new Event('pins'));
  }
  // shows in the panel what the page wears now. bring: also scrolls to it
  function mark(bring) {
    const now = on.look.colors && facing(on.look.colors).join(' '); flip.setAttribute('aria-pressed', on.inverted); schemes.classList.toggle('inverted', on.inverted);
    for (const b of fonts.children) b.setAttribute('aria-pressed', b.dataset.font === on.look.font);
    for (const b of schemes.children) b.setAttribute('aria-pressed', b.dataset.colors === now);
    for (const box of singles.querySelectorAll('input')) if (box !== document.activeElement || bring) box.value = '#' + on.six[box.dataset.part];
    if (bring) for (const box of [fonts, schemes]) { const b = box.querySelector('[aria-pressed=true]'); if (b) box.scrollTo({ left: b.offsetLeft - (box.clientWidth - b.offsetWidth) / 2, top: b.offsetTop - (box.clientHeight - b.offsetHeight) / 2 }); }
  }
  // ---- what can be taken back, one step at a time: the looks that a page wore, or something else that its own script puts back. After the last step of an idea comes the idea before it ----
  let steps = [], waits = 0;
  function step(key, to) { steps.push({ key, at: Date.now(), ...to }); steps = steps.slice(-300); ready(); }
  const last = () => steps.map(s => s.key).lastIndexOf(on.key());
  function back() { const i = last(); if (i < 0) { if (on.before) on.back(); return; } const [s] = steps.splice(i, 1); if (s.back) s.back(); else put(s.look, s.is, true); ready(); }
  function forget(key) { steps = steps.filter(s => s.key !== key); }
  function ready() { if (!on?.look) return; undo.disabled = last() < 0 && !on.before; reset.disabled = RULES.wear(on.look) === RULES.wear(on.was); }

  // part: one of the single colors. Mixing it is one step, however many shades go by
  function set(look, { bring = false, part, is = on.inverted } = {}) {
    const key = on.key(), s = steps.at(-1), same = part !== undefined && s?.part === part && s.key === key && Date.now() - s.at < 1500;
    if (same) s.at = Date.now(); else if (RULES.wear(look) !== RULES.wear(on.look)) step(key, { look: on.look, is: on.inverted, part }); put(look, is, bring); ready();
  }
  function put(look, is, bring) {
    on.inverted = is; on.look = look; on.six = look.colors || on.plain; remember(look.colors, on.inverted); mark(bring);
    cancelAnimationFrame(waits); waits = requestAnimationFrame(() => on?.tell(RULES.wear(look)));
  }
  // the page has these looks now. idea: a machine made it up, so it has other pictures too. before: there's an idea to go back to. first: where Reset leads
  function follow(text, idea, before = false, first = RULES.wear(on.was)) {
    const plain = { font: NAMES[0] }, look = RULES.worn(text) || plain; Object.assign(on, { was: RULES.worn(first) || plain, look, six: look.colors || on.plain, inverted: inverted(look.colors), pictures: idea, before });
    picture.hidden = !idea; main.classList.toggle('few', !idea); more.hidden = !on.more; note.replaceChildren(...(idea ? LOOKS.credit() : LOOKS.schemesFrom())); if (on.more) note.append(' ' + LANG('When you post it, the house rules go for you too.') + ' ', Object.assign(make('a', '', LANG('Read the house rules')), { href: '#rules' })); if (on.more && LANG.now !== 'en') note.append(' ' + LANG('It only makes up ideas in English for now.')); mark(true); ready();
  }
  // el: the card. key: answers which page is on it, for its steps back. text: what it wears. plain: its six colors when it wears none of its own. tell: gets the new look after every change. tools: the card's own buttons, which are on the panel while it's open, the first of them in the upper row. more, back: another idea, and the one before. whole: someone asked for all of it
  async function open(el, { key, text, plain, idea, tell, tools, more, back, before, first, whole }) {
    try { await LOOKS.schemes(); } catch { if (whole) PAGE.tell(LANG('That didn’t load. Are you online?')); return; }
    if (!el.classList.contains('on')) return; if (on) close(); if (!panel) build();
    on = { el, key, plain, tell, tools, home: tools.parentNode, more, back, first: [...tools.children].slice(0, more ? 2 : 3) }; reset.before(...on.first.slice(0, -1)); reset.after(on.first.at(-1)); note.before(tools); tools.hidden = !tools.children.length; el.append(panel, bring); follow(text, idea, before, first ?? text); stand(whole || !small.matches ? 'whole' : 'low');
  }
  function close() { if (!on) return; const { el, tools, home, first: own } = on; on = null; delete el.dataset.dress; tools.prepend(...own); tools.hidden = false; if (home) home.append(tools); else tools.remove(); panel.remove(); bring.remove(); dispatchEvent(new Event('pins')); }
  addEventListener('front', e => { if (on && e.detail !== on.el.id) close(); });
  // a look with its colors inverted, when those of another one are
  function like(text, other) { const w = RULES.worn(text); if (!w?.colors || !inverted(RULES.worn(other)?.colors) || inverted(w.colors)) return text; w.colors = swap(w.colors); remember(w.colors, true); return RULES.wear(w); }
  return { open, close, follow, like, step, forget, get on() { return on?.el.id; } };
})();
