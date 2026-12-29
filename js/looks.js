// The looks of a project. The Generator gives it a logo and a picture, both drawn from one short code: a posted project, and a draft, can keep the code of the idea it came from. And each can wear a font and colors of its own (RULES.worn).
// Only the drawings come from the code. The words on the page are always the ones that somebody wrote or approved.
const LOOKS = (() => {
  const src = document.currentScript?.src || 'js/looks.js', near = name => src.replace(/looks\.js/, name);
  const drawing = (cls, svg) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = svg; return e; };      // only for drawings from js/generator-art.js, which makes every name safe
  const bring = name => new Promise((done, fail) => { const s = document.createElement('script'); s.src = near(name); s.onload = done; s.onerror = () => { s.remove(); fail(name); }; document.head.append(s); });
  // the stock and the pens: fetched once, when somebody first needs them
  let ready = null, here = false;
  const load = () => ready ??= Promise.all(['things', 'shapes', 'icons', 'colors'].map(n => bring(`generator-${n}.js`))).then(() => Promise.all(['ideas', 'art'].map(n => bring(`generator-${n}.js`)))).then(() => { here = true; }).catch(e => { ready = null; throw e; });

  // the color schemes alone, for js/dress.js
  let few = null; const schemes = () => few ??= Promise.resolve(globalThis.PALETTES || bring('generator-colors.js')).catch(e => { few = null; throw e; });
  const lively = Object.keys(RULES.fonts).slice(4);      // for one picked at random: the plainest ones stay for those who choose them
  const scheme = n => PALETTES[n % PALETTES.length].split(' ');

  // ---- what a card wears. Small text and marks only get the lively color when it's easy to read ----
  const colors = ([page, ink, loud, , , desk]) => ({ '--sheet': '#' + page, '--desk': '#' + desk, '--ink': '#' + ink, '--soft': '#' + ink, '--rule': `#${ink}40`, '--bright': '#' + (RULES.contrast(loud, page) >= 5.5 ? loud : ink) });
  function wear(el, text) {
    const w = RULES.worn(text), own = w?.colors ? colors(w.colors) : null, s = el.style, [name, words, lines] = w ? RULES.fonts[w.font] : [];
    el.toggleAttribute('data-font', !!w); for (const [k, v] of [['--big', name && `"${name}"`], ['--font', name && `"${words ? RULES.fonts[words][0] : name}"`], ['--lines', lines]]) v ? s.setProperty(k, v) : s.removeProperty(k);
    if (typeof TABS !== 'undefined' && TABS.wear(el.id, own)) return;
    for (const k in own) s.setProperty(k, own[k]); el.own = own;      // the page is just loading: js/tabs.js reads the card after this
  }
  // waits a moment for a font, so that a page doesn't change its letters while it's read
  const font = text => { const w = RULES.worn(text); return w && document.fonts ? Promise.race([document.fonts.load(`700 40px "${RULES.fonts[w.font][0]}"`), new Promise(done => setTimeout(done, 700))]).catch(() => {}) : Promise.resolve(); };
  // the six colors of a card that wears none of its own
  const plain = el => { const s = getComputedStyle(el), c = k => s.getPropertyValue(k).trim().slice(1, 7).toLowerCase(); return ['--sheet', '--ink', '--bright', '--rule', '--soft', '--desk'].map(c); };

  // where a made-up idea comes from
  const link = (text, href) => Object.assign(document.createElement('a'), { textContent: text, href, target: '_blank', rel: 'noopener noreferrer' }), palettes = () => link('ColourLovers', 'https://www.colourlovers.com/palettes');
  const credit = () => { const wikipedia = link('Wikipedia', 'https://en.wikipedia.org/'), license = link('CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'); return LANG.nodes('Made up by a machine. Some things come from {wikipedia} ({license}), the colors from {palettes}.', { wikipedia, license, palettes: palettes() }); };
  const schemesFrom = () => LANG.nodes('The color schemes are from {palettes}.', { palettes: palettes() });

  const idea = p => here && p.from ? IDEAS.picture(p.from, p.name) : null;
  const logo = p => { const i = idea(p); if (!i) return null; const w = RULES.worn(p.wear); return ART.logo(ART.vary(i, w?.picture), ART.colors(w?.colors || i.look)); };
  // the color of a card, by the name of its class
  const probe = document.createElement('i'), cards = {};
  function cardOf(color) {
    if (!cards[color]) { probe.className = 'project ' + color; probe.hidden = true; document.body.append(probe); cards[color] = getComputedStyle(probe).getPropertyValue('--sheet').trim().slice(1); probe.remove(); }
    return cards[color];
  }
  // puts the picture on a card that js/posted.js has filled, or takes it off again. Everything else on it is like on any other project.
  function dress(card, p) {
    wear(card, p.wear); const { colors: own, picture } = RULES.worn(p.wear) || {}, i = idea(p), side = card.querySelector('.picture'); side.querySelector('.scene')?.remove();
    if (i) side.prepend(drawing('scene', ART.scene(ART.vary(i, picture), own ? ART.colors(own) : ART.colors(i.look, cardOf(p.color)))));
    else if (p.from && !here) load().then(() => dispatchEvent(new CustomEvent('looks'))).catch(() => {});
  }
  return { load, schemes, scheme, lively, wear, font, plain, credit, schemesFrom, logo, drawing, dress };
})();
