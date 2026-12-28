// The looks that the Generator can give a project: a logo, a picture, a pattern and colors, all drawn from one short code. A posted project, and a draft, can keep the code of the idea it came from.
// Only the drawings come from the code. The words on the page are always the ones that somebody wrote or approved.
const LOOKS = (() => {
  const FONTS = ['Nunito', 'Familjen Grotesk', 'Inter', 'Outfit', 'Space Grotesk', 'Fraunces'];
  const src = document.currentScript?.src || 'js/looks.js', near = name => src.replace(/looks\.js/, name);
  const el = (tag, cls, text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });
  const drawing = (cls, svg) => { const e = el('div', cls); e.innerHTML = svg; return e; };      // only for drawings from js/generator-art.js, which makes every name safe
  const bring = name => new Promise((done, fail) => { const s = document.createElement('script'); s.src = near(name); s.onload = done; s.onerror = () => { s.remove(); fail(name); }; document.head.append(s); });
  // the stock and the pens: fetched once, when somebody first needs them
  let ready = null, here = false;
  const load = () => ready ??= Promise.all(['things', 'shapes', 'icons', 'colors'].map(n => bring(`generator-${n}.js`))).then(() => Promise.all(['ideas', 'art'].map(n => bring(`generator-${n}.js`)))).then(() => { here = true; }).catch(e => { ready = null; throw e; });

  // gives a page the idea's colors and letters, and answers the colors
  function paint(root, idea) {
    const C = ART.colors(idea.look), h = c => '#' + c;
    Object.entries({ page: C.page, ink: C.ink, loud: C.loud, panel: C.panel, 'on-loud': C.on(C.loud), 'on-panel': C.on(C.panel) }).forEach(([k, v]) => root.style.setProperty('--' + k, h(v)));
    root.style.setProperty('--face', `"${IDEAS.one(IDEAS.chance(idea.code + 'font'), FONTS)}"`);
    return C;
  }
  const idea = p => here && p.from ? IDEAS.picture(p.from, p.name) : null;
  const logo = p => { const i = idea(p); return i ? ART.logo(i, ART.colors(i.look)) : null; };

  // The words of a project in parts: a first line that can be a headline, lines like "Name: what it is" as steps, and the rest.
  function parts(text) {
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean), head = lines.length > 1 && lines[0].length <= 110 ? lines.shift().replace(/([^.])\.$/, '$1') : '';
    const steps = lines.map(l => /^([^:]{2,60}): (.+)$/.exec(l)).filter(Boolean).map(m => [m[1], m[2]]);
    return { head, lead: lines.filter(l => !/^([^:]{2,60}): (.+)$/.test(l)).join('\n'), steps };
  }
  // dresses up a card that js/posted.js has filled, or takes it all off again
  function dress(card, p) {
    const inside = card.querySelector('.inside'), i = idea(p), first = inside.querySelector('.first');
    inside.querySelectorAll('.made-head, .made-scene, .made-rest').forEach(e => e.remove()); inside.classList.toggle('made', !!i);
    if (!i) { if (p.from && !here) load().then(() => dispatchEvent(new CustomEvent('looks'))).catch(() => {}); return; }
    const C = paint(inside, i), { head, lead, steps } = parts(p.what);
    const top = el('header', 'made-head'); top.append(drawing('made-logo', ART.logo(i, C)), el('p', 'made-name', p.name)); first.before(top);
    const big = card.querySelector('.big'), say = card.querySelector('.lead'); big.textContent = head; big.hidden = !head; say.textContent = lead; say.hidden = !lead;
    first.append(drawing('made-scene', ART.scene(i, C)));
    const rest = el('div', 'made-rest');
    if (steps.length) { const how = el('section', 'made-how'), ol = el('ol', ''); how.append(el('h3', '', 'How it works'), ol); for (const [a, b] of steps) { const li = el('li', ''); li.append(el('b', '', a), el('span', '', b)); ol.append(li); } rest.append(how); }
    rest.append(drawing('made-pattern', ART.pattern(i, C)));
    const ways = card.querySelector('.ways'); if (ways.children.length) { const facts = ways.cloneNode(true); facts.className = 'made-facts'; rest.append(facts); ways.replaceChildren(); }
    rest.append(el('p', 'made-small', 'The logo, the picture and the colors were made up by the Generator.')); inside.append(rest);
  }
  return { load, paint, logo, dress };
})();
