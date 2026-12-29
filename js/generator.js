// The Generator: a page that invents a project. It has no tab of its own: a button on the last card, or on the first one, makes an idea, and the button on its page makes the next. The same idea is there after a reload.
// Its page is made like every other project's: one background, a few words and a picture. The font and the colors change with the idea, and anyone can pick others (js/dress.js).
// This file is the page and its buttons. js/looks.js fetches the rest when somebody opens it: things, shapes, icons and colors are the stock, ideas makes the text, and art draws.
{
  const $ = id => document.getElementById(id), ID = 'generator', sheet = $(ID), root = $('generated'), KEEP = 'aftp-generator', WORN = 'aftp-generator-worn', MOST = 60;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const read = () => { try { const l = JSON.parse(localStorage.getItem(KEEP)); return Array.isArray(l) ? l.filter(c => typeof c === 'string').slice(0, MOST) : []; } catch { return []; } };
  const write = () => { try { localStorage.setItem(KEEP, JSON.stringify(was)); } catch {} };
  let worn = {}; try { worn = JSON.parse(localStorage.getItem(WORN)) || {}; } catch {}      // the looks that somebody picked for an idea, by its code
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

  // ---- the page. Words go in as plain text, never as code ----
  function el(tag, cls, ...inside) { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...inside.filter(x => x !== null && x !== undefined)); return e; }
  const button = (text, act) => { const b = el('button', '', text); b.type = 'button'; b.onclick = () => act(b); return b; };
  const flash = (b, says) => { const was = b.textContent; b.textContent = says; clearTimeout(b.timer); b.dataset.sure = 1; b.timer = setTimeout(() => { b.textContent = was; delete b.dataset.sure; }, 3200); };
  const link = (text, href) => Object.assign(el('a', '', text), { href, target: '_blank', rel: 'noopener noreferrer' });

  const lookOf = p => RULES.wear(worn[p.code]) || p.wear;
  function dress(text) {
    const p = page; if (text === p.wear) delete worn[p.code]; else worn[p.code] = text;
    for (const k in worn) if (!was.includes(k)) delete worn[k]; try { localStorage.setItem(WORN, JSON.stringify(worn)); } catch {}
    show(p); place(); LOOKS.font(text);
  }
  function show(p) {
    page = p; const look = lookOf(p), C = ART.colors(RULES.worn(look).colors), more = button(LANG('Generate another idea'), next), back = was.indexOf(p.code) < was.length - 1 ? button(LANG('The one before'), before) : null;
    more.className = 'button more-ideas'; more.insertAdjacentHTML('afterbegin', `<span data-mark="again">${DRAW.mark.again}</span>`);
    root.replaceChildren(
      el('div', 'say',
        el('p', 'brand', LOOKS.drawing('logo', ART.logo(p, C)), p.name), ...[el('h2', 'big', p.head), el('p', 'lead', p.lead), el('p', 'state', p.state)].map(e => Object.assign(e, { lang: 'en', dir: 'ltr' })),
        el('div', 'styles', button(LANG('Submit it'), b => pass(b, false)), button(LANG('Edit it'), b => pass(b, true)), button(LANG('Change its look'), () => DRESS.open(sheet, lookOf(page), LOOKS.scheme(page.look), dress)), back, button(LANG('Start fresh'), () => { DRAFT.fresh(true); TABS.open('your-idea'); })),
        el('p', 'note', ...LANG.nodes('Made up by a machine. Some things come from {wikipedia} ({license}), the colors from {palettes}.', { wikipedia: link('Wikipedia', 'https://en.wikipedia.org/'), license: link('CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'), palettes: link('ColourLovers', 'https://www.colourlovers.com/palettes') }), LANG.now === 'en' ? null : ' ' + LANG('It only makes up ideas in English for now.'))),
      el('div', 'picture', LOOKS.drawing('scene', ART.scene(p, C)), more));
    LOOKS.wear(sheet, look);
  }

  // ---- a new one, the one before, and the address ----
  const inLink = (k = 'idea') => new URLSearchParams(location.search).get(k);
  function put(code) { was = [code, ...was.filter(c => c !== code)].slice(0, MOST); write(); }
  const place = () => { if (page && TABS.now === ID) history.replaceState(null, '', PAGE.address({ idea: page.code, look: lookOf(page) === page.wear ? null : lookOf(page) }, '#' + ID)); };
  let fetched = Promise.resolve(), busy = false, ahead = [];      // ahead: the ones that somebody went back from
  function reveal(p, spin) {
    const inside = sheet.querySelector('.inside'), go = () => { show(p); place(); inside.scrollTop = 0; if (DRESS.on === ID) DRESS.follow(lookOf(p)); };
    if (calm.matches || !spin || !root.animate) { go(); return; }
    busy = true; root.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.97)' }], { duration: 130, easing: 'ease-in' }).onfinish = () => { go(); root.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2, .8, .3, 1)' }); busy = false; };
  }
  async function next() {
    if (busy) return; await start(); let p = null;
    for (let i = 0; i < 9 && !p; i++) p = IDEAS.make(IDEAS.invent(was, pool));
    if (p) { put(p.code); await LOOKS.font(lookOf(p)); reveal(p, true); }
  }
  async function before() {
    if (busy) return; const code = was[was.indexOf(page.code) + 1]; if (!code) return;
    was = was.filter(c => c !== page.code); write(); await learn(code).catch(() => {}); const p = IDEAS.make(code); if (p) { await LOOKS.font(lookOf(p)); reveal(p, true); } else if (was.length > 1) { was = was.filter(c => c !== code); write(); }
  }

  // ---- into the form of the last card. It takes a name, some text and one of the site's colors ----
  const NEAR = { blue: '006EB8', forest: '005236', raspberry: 'B71F57', madder: '762C19', plum: '36082E', olive: '4C5C00' };
  function nearest(c) { const v = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), a = v(c); return Object.entries(NEAR).map(([k, h]) => [k, v(h).reduce((s, x, i) => s + (x - a[i]) ** 2, 0)]).sort((x, y) => x[1] - y[1])[0][0]; }
  function pass(b, edit) {
    const form = $('idea'), p = page, mine = form.elements.name.value.trim();
    if (mine && mine !== p.name && !b.dataset.sure) { flash(b, LANG('Replace your draft?')); return; }
    if (typeof DRAFT !== 'undefined') DRAFT.fresh();      // what was in the form can be brought back there, and one that was posted before stays posted
    const say = { name: p.name, what: `${p.head.replace(/[.?!]$/, '')}.\n${p.lead}`, can: '', who: '', pay: '' };
    for (const [k, v] of Object.entries(say)) { form.elements[k].value = v; form.elements[k].dispatchEvent(new Event('input', { bubbles: true })); }
    const look = lookOf(p); form.elements.color.value = nearest(RULES.worn(look).colors[0]); form.elements.wear.value = look; form.elements.from.value = p.code; form.elements.code.value = '';
    if (edit) { form.dispatchEvent(new Event('input')); addEventListener('front', () => form.scrollIntoView({ block: 'start' }), { once: true }); TABS.open('your-idea'); } else form.requestSubmit();
  }

  // ---- start: the first time that its page is in front ----
  const start = () => ready ??= LOOKS.load().then(() => { fetched = fetchNews(); }).catch(e => { ready = null; throw e; });
  let anew = false;                          // someone asked for one on the last card, so it has to be a new one
  for (const b of document.querySelectorAll('[data-anew]')) b.onclick = e => { e.preventDefault(); e.stopPropagation(); anew = true; TABS.open(ID); };
  async function front() {
    const wanted = anew ? null : inLink(), look = RULES.worn(wanted && inLink('look')); if (look?.colors) worn[wanted] = RULES.wear(look);
    const old = anew ? null : was[0]; if (anew && page) { anew = false; next(); return; } if (!anew && page && (!wanted || wanted === page.code)) { place(); return; }
    try { await start(); } catch { const b = button(LANG('Try again'), front); b.className = 'button more-ideas'; root.replaceChildren(el('div', 'say', el('p', 'lead', LANG('The Generator didn’t load. Are you online?')), b)); return; }
    let p = null; anew = false;
    for (const code of [wanted, old]) if (!p && code) { await learn(code).catch(() => {}); p = IDEAS.make(code); }
    if (!p) { await Promise.race([fetched, new Promise(done => setTimeout(done, 1500))]); for (let i = 0; i < 9 && !p; i++) p = IDEAS.make(IDEAS.invent(was, pool)); }
    if (p) { put(p.code); await LOOKS.font(lookOf(p)); reveal(p, false); }
  }
  addEventListener('front', e => { if (e.detail === ID) front(); else if (inLink()) history.replaceState(null, '', PAGE.address({ idea: null, look: null })); });
  if (TABS.now === ID) front(); else if (inLink()) TABS.open(ID);
}
