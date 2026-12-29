// The look of a page, changed while you see it: its font, a ready color scheme, its colors one by one, and for a made-up idea its picture too. The same panel for an idea and for a page that somebody writes.
// Every tool of such a page is on it, so the page itself looks the way it will once it's posted. The six used most are two rows of three, and they stay where they are when the rest opens above them. It's there from the start: whole beside the page on a computer, and only the six on a phone. Put away, a round sign brings it back.
// What was chosen goes to the page as one short text (RULES.wear).
const DRESS = (() => {
  const NAMES = Object.keys(RULES.fonts), PARTS = [[0, LANG('Background')], [1, LANG('Words')], [2, LANG('Highlight')], [5, LANG('Around it')]], pick = list => list[Math.floor(Math.random() * list.length)];
  const small = matchMedia('(max-width: 860px), (max-height: 520px)'), PICTURES = 99, sign = (d, more = '') => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/>${more}</svg>`;
  const PALETTE = sign('M12 3a9 9 0 1 0 0 18c1.700 0 2.200-1.100 1.800-2.300-.5-1.500.3-2.700 1.900-2.700H18a3 3 0 0 0 3-3C21 7 17 3 12 3Z', [[7.5, 12], [9.5, 7.800], [14.500, 7.500]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.300"/>`).join(''));
  const make = (tag, cls = '', text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text }), button = (cls, text, act) => { const b = make('button', cls, text); b.type = 'button'; b.onclick = act; return b; };
  let panel = null, bring, main, fonts, schemes, singles, more, back, picture, turn, note, on = null;      // on: the card that it's open on, what it wore before, what it wears now, whom to tell, and the tools that are the card's own
  const swap = ([page, ink, loud, a, b, desk]) => [ink, page, loud, a, b, desk === ink ? page : desk];

  // Words that are hard to read on a new background move toward black or white until they're easy to read.
  function clear(c) {
    const page = c[0], end = RULES.contrast('000000', page) > RULES.contrast('ffffff', page) ? 0 : 255, from = [0, 2, 4].map(i => parseInt(c[1].slice(i, i + 2), 16)); let ink = c[1];
    for (let t = 0; RULES.contrast(ink, page) < 4.6 && t < 1; t += .05) ink = from.map(v => Math.round(v + (end - v) * Math.min(1, t + .05)).toString(16).padStart(2, '0')).join('');
    return [page, ink, ...c.slice(2)];
  }
  // another font, other colors and another picture, all at once
  const another = () => (on.look.picture || 0) % PICTURES + 1;
  function anew() { set({ font: pick(LOOKS.lively.filter(k => k !== on.look.font)), colors: (c => Math.random() < .25 ? swap(c) : c)(pick(PALETTES).split(' ')), picture: on.pictures ? another() : undefined }, true); }

  function build() {
    panel = make('div', 'dress'); panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', LANG('Its look')); panel.tabIndex = -1;
    const top = make('div', 'dress-top'), rest = make('div', 'dress-rest'), named = (b, name, svg) => { b.title = name; b.setAttribute('aria-label', name); b.innerHTML = svg; return b; };
    // the six: another idea, the first of the card's own buttons and the way to the rest, then everything that changes the look at once
    main = make('div', 'dress-main'); more = button('more-ideas', LANG('Another idea'), () => on.more()); picture = button('', LANG('New picture'), () => set({ ...on.look, picture: another() }));
    turn = button('turn', '', () => stand(on.el.dataset.dress === 'low' ? 'whole' : 'low'));
    main.append(more, turn, picture, button('lucky', LANG('New look'), anew), button('', LANG('Invert colors'), () => set({ ...on.look, colors: swap(on.six) })));
    back = named(button('back', '', () => on.back()), LANG('The one before'), sign('M20 12H4M11 5L4 12L11 19'));
    top.append(back, make('h2', '', LANG('Its look')), button('was', LANG('As it was'), () => set(on.was, true)), named(button('away', '', () => { stand('bare'); bring.focus({ preventScroll: true }); }), LANG('Show only the page'), sign('M6 6L18 18M18 6L6 18')));
    bring = named(button('dress-back', '', () => { stand(small.matches ? 'low' : 'whole'); panel.focus({ preventScroll: true }); }), LANG('Its look'), PALETTE);
    fonts = make('div', 'dress-fonts'); schemes = make('div', 'dress-schemes'); singles = make('div', 'dress-singles');
    // each name is written in its own font, which is only fetched when it comes into view
    const seen = new IntersectionObserver(list => { for (const { isIntersecting, target: b } of list) if (isIntersecting) { b.style.fontFamily = `"${RULES.fonts[b.dataset.font][0]}"`; seen.unobserve(b); } }, { root: fonts, rootMargin: '60px' });
    for (const k of NAMES) { const b = button('', RULES.fonts[k][0], () => set({ ...on.look, font: k })); b.dataset.font = k; b.lang = 'en'; fonts.append(b); seen.observe(b); }
    PALETTES.forEach((text, i) => {
      const c = text.split(' '), b = button('', '', () => set({ ...on.look, colors: c })); b.dataset.colors = text; b.setAttribute('aria-label', LANG('Colors {n}', { n: i + 1 }));
      b.style.background = `linear-gradient(90deg, #${c[0]} 46%, #${c[1]} 0 60%, #${c[2]} 0 74%, #${c[3]} 0 87%, #${c[4]} 0)`; schemes.append(b);
    });
    for (const [i, name] of PARTS) { const l = make('label'), box = Object.assign(make('input'), { type: 'color' }); box.dataset.part = i; box.oninput = () => { const c = [...on.six]; c[i] = box.value.slice(1).toLowerCase(); set({ ...on.look, colors: clear(c) }); }; l.append(box, make('span', '', name)); singles.append(l); }
    note = make('p', 'note');
    const part = (title, box) => { const s = make('section'); s.append(make('h3', '', title), box); return s; };
    rest.append(top, part(LANG('Font'), fonts), part(LANG('Colors'), schemes), part(LANG('One by one'), singles), note); panel.append(rest, main);
    panel.addEventListener('keydown', e => { if (e.key === 'Escape' && on.el.dataset.dress === 'whole') { e.stopPropagation(); stand('low'); turn.focus(); } });
    new ResizeObserver(() => on?.el.style.setProperty('--dress', panel.offsetHeight + 'px')).observe(panel);
  }
  // whole, low (only the six) or bare (put away)
  function stand(as) {
    on.el.dataset.dress = as; const whole = as === 'whole'; turn.replaceChildren(whole ? LANG('Collapse') : LANG('Expand')); turn.insertAdjacentHTML('beforeend', sign('M6 15L12 9L18 15')); turn.setAttribute('aria-expanded', whole);
    on.el.style.setProperty('--dress', panel.offsetHeight + 'px'); if (as === 'whole') mark(true); dispatchEvent(new Event('pins'));
  }
  // shows in the panel what the page wears now. bring: also scrolls to it
  function mark(bring) {
    const now = on.look.colors?.join(' ');
    for (const b of fonts.children) b.setAttribute('aria-pressed', b.dataset.font === on.look.font);
    for (const b of schemes.children) b.setAttribute('aria-pressed', b.dataset.colors === now);
    for (const box of singles.querySelectorAll('input')) if (box !== document.activeElement || bring) box.value = '#' + on.six[box.dataset.part];
    if (bring) for (const box of [fonts, schemes]) { const b = box.querySelector('[aria-pressed=true]'); if (b) box.scrollTo({ left: b.offsetLeft - (box.clientWidth - b.offsetWidth) / 2, top: b.offsetTop - (box.clientHeight - b.offsetHeight) / 2 }); }
  }
  let waits = 0;
  function set(look, bring = false) {
    on.look = look; on.six = look.colors || on.plain; mark(bring);
    cancelAnimationFrame(waits); waits = requestAnimationFrame(() => on?.tell(RULES.wear(look)));
  }
  // the page has these looks now. idea: a machine made it up, so it has other pictures too. before: there's an idea to go back to. first: where As it was leads
  function follow(text, idea, before = false, first = text) {
    const plain = { font: NAMES[0] }, look = RULES.worn(text) || plain; Object.assign(on, { was: RULES.worn(first) || plain, look, six: look.colors || on.plain, pictures: idea });
    picture.hidden = !idea; more.hidden = !on.more; back.hidden = !before; note.replaceChildren(...(idea ? LOOKS.credit() : LOOKS.schemesFrom())); if (on.more && LANG.now !== 'en') note.append(' ' + LANG('It only makes up ideas in English for now.')); mark(true);
  }
  // el: the card. text: what it wears. plain: its six colors when it wears none of its own. tell: gets the new look after every change. tools: the card's own buttons, which are on the panel while it's open, the first of them among the six. more, back: another idea, and the one before. whole: someone asked for all of it
  async function open(el, { text, plain, idea, tell, tools, more, back, before, first, whole }) {
    try { await LOOKS.schemes(); } catch { if (whole) PAGE.tell(LANG('That didn’t load. Are you online?')); return; }
    if (!el.classList.contains('on')) return; if (on) close(); if (!panel) build();
    on = { el, plain, tell, tools, home: tools.parentNode, more, back, first: [...tools.children].slice(0, more ? 1 : 2) }; turn.before(...on.first); note.before(tools); el.append(panel, bring); follow(text, idea, before, first); stand(whole || !small.matches ? 'whole' : 'low');
  }
  function close() { if (!on) return; const { el, tools, home, first: own } = on; on = null; delete el.dataset.dress; tools.prepend(...own); if (home) home.append(tools); else tools.remove(); panel.remove(); bring.remove(); dispatchEvent(new Event('pins')); }
  addEventListener('front', e => { if (on && e.detail !== on.el.id) close(); });
  return { open, close, follow, get on() { return on?.el.id; } };
})();
