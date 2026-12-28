// The Generator: a tab that invents a project. The refresh sign on its tab makes a new one, and nothing else does: the same idea is there after a reload and on the next visit.
// Its page is made like every other project's: one background, a few words and a picture. Only the colors change with the idea.
// This file is the page and its buttons. js/looks.js fetches the rest when somebody opens the tab: things, shapes, icons and colors are the stock, ideas makes the text, and art draws.
{
  const $ = id => document.getElementById(id), ID = 'generator', sheet = $(ID), root = $('generated'), KEEP = 'aftp-generator', MOST = 60;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const read = () => { try { const l = JSON.parse(localStorage.getItem(KEEP)); return Array.isArray(l) ? l.filter(c => typeof c === 'string').slice(0, MOST) : []; } catch { return []; } };
  const write = () => { try { localStorage.setItem(KEEP, JSON.stringify(was)); } catch {} };
  let was = read(), page = null, ready = null;      // was: the codes of the ideas that this browser has seen, the newest first

  // ---- the internet: new things from Wikipedia, in two questions without a key. Nothing about the visitor is in them ----
  const WIKI = 'https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&prop=description';
  const KINDS = ['Novelty items', 'Kitchenware', 'Food preparation utensils', 'Hand tools', 'Domestic implements', 'Containers', 'Traditional toys', 'Cleaning tools', 'Home appliances', 'Office equipment', 'Stationery', 'Garden tools', 'Serving utensils', 'Party equipment', 'Tools', 'Machines', 'Consumer electronics', 'Bags', 'Beds', 'Seats', 'Gadgets', 'Furniture', 'Lighting', 'Alarms', 'Clocks', 'Outdoor recreation', 'Bathroom equipment', 'Pet equipment', 'Packaging', 'Educational toys', 'Camping equipment', 'Musical toys'];
  const ask = async url => { const stop = new AbortController(), t = setTimeout(() => stop.abort(), 6000); try { const r = await fetch(url, { signal: stop.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw r.status; return await r.json(); } finally { clearTimeout(t); } };
  const pages = async more => (await ask(WIKI + more)).query?.pages || [];
  const search = sort => `&generator=search&gsrnamespace=0&gsrlimit=50&gsrsort=${sort}&gsrsearch=${encodeURIComponent(`incategory:"${KINDS.join('|')}"`)}`;
  const pool = [];
  async function fetchNews() {
    const take = list => { for (const t of list.map(IDEAS.fresh)) if (t && !pool.some(o => o.key === t.key)) pool.push(t); };
    await Promise.allSettled(['create_timestamp_desc', 'random'].map(sort => pages(search(sort)).then(take)));
  }
  // an idea from a link can be about something that this browser hasn't heard of yet
  async function learn(code) { const names = IDEAS.missing(code); if (names.length) (await pages('&redirects=1&titles=' + encodeURIComponent(names.join('|')))).map(IDEAS.fresh).filter(Boolean).forEach(IDEAS.keep); }

  const SIGN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 12a7.5 7.5 0 1 1-2.300-5.400M19.500 3.500v4.500h-4.500"/></svg>';

  // ---- the page. Words go in as plain text, never as code ----
  function el(tag, cls, ...inside) { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...inside.filter(x => x !== null && x !== undefined)); return e; }
  const button = (text, act) => { const b = el('button', '', text); b.type = 'button'; b.onclick = () => act(b); return b; };
  const flash = (b, says) => { const was = b.textContent; b.textContent = says; clearTimeout(b.timer); b.dataset.sure = 1; b.timer = setTimeout(() => { b.textContent = was; delete b.dataset.sure; }, 3200); };
  const link = (text, href) => Object.assign(el('a', '', text), { href, target: '_blank', rel: 'noopener noreferrer' });

  // the card's own colors, for js/tabs.js. Small text and marks only get the idea's lively color when it's easy to read
  function colors(p) {
    const C = ART.colors(p.look), ink = '#' + C.ink;
    return { '--sheet': '#' + C.page, '--desk': '#' + C.desk, '--ink': ink, '--soft': ink, '--rule': ink + '40', '--bright': ART.contrast(C.loud, C.page) >= 5.5 ? '#' + C.loud : ink };
  }
  function show(p) {
    page = p; const C = ART.colors(p.look), more = button(LANG('Generate another idea'), next), back = was.indexOf(p.code) < was.length - 1 ? button(LANG('Back'), before) : null;
    more.className = 'button more-ideas'; more.insertAdjacentHTML('afterbegin', `<span data-mark="dice">${DRAW.mark.dice}</span>`);
    root.replaceChildren(
      el('div', 'say',
        el('p', 'brand', LOOKS.drawing('logo', ART.logo(p, C)), p.name), ...[el('h2', 'big', p.head), el('p', 'lead', p.lead), el('p', 'state', p.state)].map(e => Object.assign(e, { lang: 'en', dir: 'ltr' })),
        el('div', 'styles', button(LANG('Submit it'), b => pass(b, false)), button(LANG('Edit it'), b => pass(b, true)), back),
        el('p', 'note', ...LANG.nodes('Made up by a machine. Some things come from {wikipedia} ({license}), the colors from {palettes}.', { wikipedia: link('Wikipedia', 'https://en.wikipedia.org/'), license: link('CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'), palettes: link('ColourLovers', 'https://www.colourlovers.com/palettes') }), LANG.now === 'en' ? null : ' ' + LANG('It only makes up ideas in English for now.'))),
      el('div', 'picture', LOOKS.drawing('scene', ART.scene(p, C)), more));
    TABS.wear(ID, colors(p));
  }

  // ---- a new one, the one before, and the address ----
  const address = code => `${location.pathname}?idea=${code}#${ID}`, inLink = () => new URLSearchParams(location.search).get('idea');
  function put(code) { was = [code, ...was.filter(c => c !== code)].slice(0, MOST); write(); }
  const place = () => { if (page && TABS.now === ID) history.replaceState(null, '', address(page.code)); };
  let fetched = Promise.resolve(), busy = false, ahead = [];      // ahead: the ones that somebody went back from
  function reveal(p, spin) {
    const inside = sheet.querySelector('.inside'), go = () => { show(p); place(); inside.scrollTop = 0; };
    if (calm.matches || !spin || !root.animate) { go(); return; }
    busy = true; root.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.97)' }], { duration: 130, easing: 'ease-in' }).onfinish = () => { go(); root.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2, .8, .3, 1)' }); busy = false; };
  }
  async function next() {
    if (busy) return; await start(); let p = null;
    for (let i = 0; i < 9 && !p; i++) p = IDEAS.make(IDEAS.invent(was, pool));
    if (p) { put(p.code); reveal(p, true); }
  }
  async function before() {
    if (busy) return; const code = was[was.indexOf(page.code) + 1]; if (!code) return;
    was = was.filter(c => c !== page.code); write(); await learn(code).catch(() => {}); const p = IDEAS.make(code); if (p) reveal(p, true); else if (was.length > 1) { was = was.filter(c => c !== code); write(); }
  }

  // ---- into the form of the last card. It takes a name, some text and one of the site's colors ----
  const NEAR = { blue: '006EB8', forest: '005236', raspberry: 'B71F57', madder: '762C19', plum: '36082E', olive: '4C5C00' };
  function nearest(c) { const v = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), a = v(c); return Object.entries(NEAR).map(([k, h]) => [k, v(h).reduce((s, x, i) => s + (x - a[i]) ** 2, 0)]).sort((x, y) => x[1] - y[1])[0][0]; }
  function pass(b, edit) {
    const form = $('idea'), p = page, mine = form.elements.name.value.trim();
    if (mine && mine !== p.name && !b.dataset.sure) { flash(b, LANG('Replace your draft?')); return; }
    if (typeof DRAFT !== 'undefined' && DRAFT.id) DRAFT.clear();      // one that was posted before stays posted
    const say = { name: p.name, what: `${p.head.replace(/[.?!]$/, '')}.\n${p.lead}`, can: '', who: '', pay: '' };
    for (const [k, v] of Object.entries(say)) { form.elements[k].value = v; form.elements[k].dispatchEvent(new Event('input', { bubbles: true })); }
    form.elements.color.value = nearest(ART.colors(p.look).page); form.elements.from.value = p.code; form.elements.code.value = '';
    if (edit) { form.dispatchEvent(new Event('input')); TABS.open('your-idea'); } else form.requestSubmit();
  }

  // ---- the refresh sign on the tab: only there while the tab is open ----
  function sign() {
    const name = document.querySelector(`.tab[href="#${ID}"] .words`); if (!name || name.querySelector('button')) return;
    const b = el('button', 'again'); b.type = 'button'; b.title = LANG('Make a new one'); b.setAttribute('aria-label', LANG('Make a new project')); b.innerHTML = SIGN;
    b.onclick = e => { e.preventDefault(); e.stopPropagation(); if (TABS.now !== ID) { TABS.open(ID); return; } if (!calm.matches) b.firstChild.animate([{ transform: 'none' }, { transform: 'rotate(360deg)' }], { duration: 520, easing: 'cubic-bezier(.3, .1, .2, 1)' }); next(); };
    name.append(b);
  }
  new MutationObserver(sign).observe(document.querySelector('.tabs .lane'), { childList: true }); sign();

  // ---- start: the first time that the tab is in front ----
  const start = () => ready ??= LOOKS.load().then(() => { fetched = fetchNews(); }).catch(e => { ready = null; throw e; });
  let anew = false;                          // someone asked for one on the last card, so it has to be a new one
  for (const b of document.querySelectorAll('[data-anew]')) b.onclick = e => { e.preventDefault(); e.stopPropagation(); anew = true; TABS.open(ID); };
  async function front() {
    const wanted = anew ? null : inLink(), old = anew ? null : was[0]; if (anew && page) { anew = false; next(); return; } if (!anew && page && (!wanted || wanted === page.code)) { place(); return; }
    try { await start(); } catch { root.replaceChildren(el('p', 'lead', LANG('The Generator didn’t load. Are you online? Press the sign on its tab to try again.'))); return; }
    let p = null; anew = false;
    for (const code of [wanted, old]) if (!p && code) { await learn(code).catch(() => {}); p = IDEAS.make(code); }
    if (!p) { await Promise.race([fetched, new Promise(done => setTimeout(done, 1500))]); for (let i = 0; i < 9 && !p; i++) p = IDEAS.make(IDEAS.invent(was, pool)); }
    if (p) { put(p.code); reveal(p, false); }
  }
  addEventListener('front', e => { if (e.detail === ID) front(); else if (inLink()) history.replaceState(null, '', location.pathname + location.hash); });
  if (TABS.now === ID) front(); else if (inLink()) TABS.open(ID);
}
