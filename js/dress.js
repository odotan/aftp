// The look of a page, changed while you see it: its font, a ready color scheme, or its colors one by one. The same panel for a made-up idea and for one that somebody wrote.
// On a computer it stands beside the page, on a phone it lies under it, so the page itself is always in view. What was chosen goes to the page as one short text (RULES.wear).
const DRESS = (() => {
  const NAMES = Object.keys(RULES.fonts), PARTS = [[0, LANG('Background')], [1, LANG('Words')], [2, LANG('Highlight')], [5, LANG('Around it')]], pick = list => list[Math.floor(Math.random() * list.length)];
  const make = (tag, cls = '', text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text }), button = (cls, text, act) => { const b = make('button', cls, text); b.type = 'button'; b.onclick = act; return b; };
  let panel = null, fonts, schemes, singles, on = null;      // on: the card that it's open on, what it wore before, what it wears now, and whom to tell
  const swap = ([page, ink, loud, a, b, desk]) => [ink, page, loud, a, b, desk === ink ? page : desk];

  // Words that are hard to read on a new background move toward black or white until they're easy to read.
  function clear(c) {
    const page = c[0], end = RULES.contrast('000000', page) > RULES.contrast('ffffff', page) ? 0 : 255, from = [0, 2, 4].map(i => parseInt(c[1].slice(i, i + 2), 16)); let ink = c[1];
    for (let t = 0; RULES.contrast(ink, page) < 4.6 && t < 1; t += .05) ink = from.map(v => Math.round(v + (end - v) * Math.min(1, t + .05)).toString(16).padStart(2, '0')).join('');
    return [page, ink, ...c.slice(2)];
  }

  function build() {
    panel = make('div', 'dress'); panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', LANG('Its look')); panel.tabIndex = -1;
    const top = make('div', 'dress-top'), lucky = button('lucky', LANG('Surprise me'), () => set({ font: pick(LOOKS.lively.filter(k => k !== on.look.font)), colors: (c => Math.random() < .25 ? swap(c) : c)(pick(PALETTES).split(' ')) }, true));
    lucky.insertAdjacentHTML('afterbegin', `<span data-mark="again">${DRAW.mark.again}</span>`); top.append(lucky, button('', LANG('As it was'), () => set(on.was, true)), button('done', LANG('Done'), () => close()));
    fonts = make('div', 'dress-fonts'); schemes = make('div', 'dress-schemes'); singles = make('div', 'dress-singles');
    // each name is written in its own font, which is only fetched when it comes into view
    const seen = new IntersectionObserver(list => { for (const { isIntersecting, target: b } of list) if (isIntersecting) { b.style.fontFamily = `"${RULES.fonts[b.dataset.font][0]}"`; seen.unobserve(b); } }, { root: fonts, rootMargin: '60px' });
    for (const k of NAMES) { const b = button('', RULES.fonts[k][0], () => set({ ...on.look, font: k })); b.dataset.font = k; b.lang = 'en'; fonts.append(b); seen.observe(b); }
    PALETTES.forEach((text, i) => {
      const c = text.split(' '), b = button('', '', () => set({ ...on.look, colors: c })); b.dataset.colors = text; b.setAttribute('aria-label', LANG('Colors {n}', { n: i + 1 }));
      b.style.background = `linear-gradient(90deg, #${c[0]} 46%, #${c[1]} 0 60%, #${c[2]} 0 74%, #${c[3]} 0 87%, #${c[4]} 0)`; schemes.append(b);
    });
    for (const [i, name] of PARTS) { const l = make('label'), box = Object.assign(make('input'), { type: 'color' }); box.dataset.part = i; box.oninput = () => { const c = [...on.six]; c[i] = box.value.slice(1).toLowerCase(); set({ ...on.look, colors: clear(c) }); }; l.append(box, make('span', '', name)); singles.append(l); }
    singles.append(button('', LANG('Swap background and words'), () => set({ ...on.look, colors: swap(on.six) })));
    const note = make('p', 'note'), palettes = Object.assign(make('a', '', 'ColourLovers'), { href: 'https://www.colourlovers.com/palettes', target: '_blank', rel: 'noopener noreferrer' }); note.append(...LANG.nodes('The color schemes are from {palettes}.', { palettes }));
    const part = (title, box) => { const s = make('section'); s.append(make('h3', '', title), box); return s; };
    panel.append(top, part(LANG('Font'), fonts), part(LANG('Colors'), schemes), part(LANG('One by one'), singles), note);
    panel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
    new ResizeObserver(() => on?.el.style.setProperty('--dress', panel.offsetHeight + 'px')).observe(panel);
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
  // el: the card. text: what it wears. plain: its six colors when it wears none of its own. tell: gets the new look after every change
  async function open(el, text, plain, tell) {
    try { await LOOKS.schemes(); } catch { PAGE.tell(LANG('That didn’t load. Are you online?')); return; }
    if (on) close(); if (!panel) build();
    const look = RULES.worn(text) || { font: NAMES[0] }; on = { el, was: look, look, plain, six: look.colors || plain, tell };
    el.append(panel); el.classList.add('dressing'); el.style.setProperty('--dress', panel.offsetHeight + 'px'); el.querySelector('.inside').scrollTop = 0; mark(true); panel.focus({ preventScroll: true });
  }
  function close() { if (!on) return; const { el } = on; on = null; el.classList.remove('dressing'); panel.remove(); dispatchEvent(new Event('pins')); }
  // the page has another idea now
  function follow(text) { if (!on) return; const look = RULES.worn(text); on.was = on.look = look; on.six = look.colors || on.plain; mark(true); }
  addEventListener('front', e => { if (on && e.detail !== on.el.id) close(); });
  return { open, close, follow, get on() { return on?.el.id; } };
})();
