// The looks that the Generator gives a project: a logo and a picture, both drawn from one short code. A posted project, and a draft, can keep the code of the idea it came from.
// Only the drawings come from the code. The words on the page are always the ones that somebody wrote or approved.
const LOOKS = (() => {
  const src = document.currentScript?.src || 'js/looks.js', near = name => src.replace(/looks\.js/, name);
  const drawing = (cls, svg) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = svg; return e; };      // only for drawings from js/generator-art.js, which makes every name safe
  const bring = name => new Promise((done, fail) => { const s = document.createElement('script'); s.src = near(name); s.onload = done; s.onerror = () => { s.remove(); fail(name); }; document.head.append(s); });
  // the stock and the pens: fetched once, when somebody first needs them
  let ready = null, here = false;
  const load = () => ready ??= Promise.all(['things', 'shapes', 'icons', 'colors'].map(n => bring(`generator-${n}.js`))).then(() => Promise.all(['ideas', 'art'].map(n => bring(`generator-${n}.js`)))).then(() => { here = true; }).catch(e => { ready = null; throw e; });

  const idea = p => here && p.from ? IDEAS.picture(p.from, p.name) : null;
  const logo = p => { const i = idea(p); return i ? ART.logo(i, ART.colors(i.look)) : null; };
  // the color of a card, by the name of its class
  const probe = document.createElement('i'), cards = {};
  function cardOf(color) {
    if (!cards[color]) { probe.className = 'project ' + color; probe.hidden = true; document.body.append(probe); cards[color] = getComputedStyle(probe).getPropertyValue('--sheet').trim().slice(1); probe.remove(); }
    return cards[color];
  }
  // puts the picture on a card that js/posted.js has filled, or takes it off again. Everything else on it is like on any other project.
  function dress(card, p) {
    const i = idea(p), side = card.querySelector('.picture'); side.querySelector('.scene')?.remove();
    if (i) side.prepend(drawing('scene', ART.scene(i, ART.colors(i.look, cardOf(p.color)))));
    else if (p.from && !here) load().then(() => dispatchEvent(new CustomEvent('looks'))).catch(() => {});
  }
  return { load, logo, drawing, dress };
})();
