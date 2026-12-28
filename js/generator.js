// The Generator: a tab that invents a project. The refresh sign on its tab makes a new one, and nothing else does: the same idea is there after a reload and on the next visit.
// This file is the page and its buttons. js/looks.js fetches the rest when somebody opens the tab: things, shapes, icons and colors are the stock, ideas makes the text, and art draws.
{
  const $ = id => document.getElementById(id), ID = 'generator', sheet = $(ID), root = $('generated'), KEEP = 'aftp-generator', MOST = 60;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const read = () => { try { const l = JSON.parse(localStorage.getItem(KEEP)); return Array.isArray(l) ? l.filter(c => typeof c === 'string').slice(0, MOST) : []; } catch { return []; } };
  const write = () => { try { localStorage.setItem(KEEP, JSON.stringify(was)); } catch {} };
  let was = read(), page = null, ready = null;      // was: the codes of the ideas that this browser has seen, the newest first

  // ---- the internet: what's new, in two questions without a key. Nothing about the visitor is in them ----
  const WIKI = 'https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&prop=description%7Cpageviews&pvipdays=3';
  const KINDS = ['Novelty items', 'Kitchenware', 'Food preparation utensils', 'Hand tools', 'Domestic implements', 'Containers', 'Traditional toys', 'Cleaning tools', 'Home appliances', 'Office equipment', 'Stationery', 'Garden tools', 'Serving utensils', 'Party equipment', 'Tools', 'Machines', 'Consumer electronics', 'Bags', 'Beds', 'Seats', 'Gadgets', 'Furniture', 'Lighting', 'Alarms', 'Clocks', 'Outdoor recreation', 'Bathroom equipment', 'Pet equipment', 'Packaging', 'Educational toys', 'Camping equipment', 'Musical toys'];
  const ask = async url => { const stop = new AbortController(), t = setTimeout(() => stop.abort(), 6000); try { const r = await fetch(url, { signal: stop.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw r.status; return await r.json(); } finally { clearTimeout(t); } };
  const pages = async (more, newest) => ((await ask(WIKI + more)).query?.pages || []).map(p => ({ ...p, newest }));
  const search = sort => `&generator=search&gsrnamespace=0&gsrlimit=50&gsrsort=${sort}&gsrsearch=${encodeURIComponent(`incategory:"${KINDS.join('|')}"`)}`;
  const news = { pool: [], titles: [] };
  async function fetchNews() {
    const take = list => { for (const t of list.map(IDEAS.fresh)) if (t && !news.pool.some(o => o.key === t.key)) news.pool.push(t); };
    await Promise.allSettled([
      pages(search('create_timestamp_desc'), true).then(take), pages(search('random'), false).then(take),
      ask('https://hn.algolia.com/api/v1/search_by_date?tags=show_hn&hitsPerPage=100&attributesToRetrieve=title&attributesToHighlight=').then(a => { news.titles = (a.hits || []).map(h => String(h.title || '').replace(/^Show HN:\s*/i, '')).filter(Boolean); }),
    ]);
  }
  // how many people looked something up, for the stock's own things
  const views = new Map();
  async function look(t) {
    if (t.viewed) return t.viewed; if (views.has(t.key)) return views.get(t.key);
    const [p] = await pages('&redirects=1&titles=' + encodeURIComponent(t.wiki.replace(/_/g, ' ')), false), last = Object.entries(p?.pageviews || {}).filter(([, v]) => v).pop(), out = last ? { day: last[0], times: last[1] } : null;
    views.set(t.key, out); return out;
  }
  // an idea from a link can be about something that this browser hasn't heard of yet
  async function learn(code) { const names = IDEAS.missing(code); if (names.length) (await pages('&redirects=1&titles=' + encodeURIComponent(names.join('|')), false)).map(IDEAS.fresh).filter(Boolean).forEach(IDEAS.keep); }

  const SIGN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 12a7.5 7.5 0 1 1-2.300-5.400M19.500 3.500v4.500h-4.500"/></svg>';

  // ---- the page. Words go in as plain text, never as code ----
  function el(tag, cls, ...inside) { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...inside.filter(x => x !== null && x !== undefined)); return e; }
  const art = (cls, svg) => { const e = el('div', cls); e.innerHTML = svg; return e; };      // only for drawings from js/generator-art.js, which makes every name safe
  const button = (text, act, quiet) => { const b = el('button', 'button' + (quiet ? ' quiet' : ''), text); b.type = 'button'; b.onclick = () => act(b); return b; };
  const flash = (b, says) => { b.dataset.was ??= b.textContent; b.textContent = says; clearTimeout(b.timer); b.timer = setTimeout(() => { b.textContent = b.dataset.was; delete b.dataset.sure; }, 3200); };
  const doors = () => el('div', 'made-doors', button('Submit it', b => pass(b, false)), button('Edit it, then submit', b => pass(b, true), true));

  const another = quiet => { const b = button('', () => next(), quiet); b.innerHTML = SIGN + '<span>Make another one</span>'; b.classList.add('made-another'); return b; };

  function show(p) {
    page = p; const C = LOOKS.paint(root, p); root.parentNode.style.setProperty('--made', '#' + C.page);
    const back = was.indexOf(p.code) < was.length - 1 ? button('Back', () => before(), true) : null;
    const news = el('ul', 'made-news'); news.hidden = true;
    const stars = n => { const s = el('span', 'made-stars', '★'.repeat(n) + '☆'.repeat(5 - n)); s.setAttribute('aria-label', `${n} of 5 stars`); s.setAttribute('role', 'img'); return s; };
    root.replaceChildren(
      el('div', 'made-top', el('p', '', 'A machine just made this up. None of it exists yet.'), el('div', 'made-turns', another(), back)),
      el('header', 'made-head', art('made-logo', ART.logo(p, C)), el('p', 'made-name', p.name)),
      el('div', 'made-first', el('div', 'made-say', el('h2', 'big', p.head), el('p', 'made-lead', p.lead)), art('made-scene', ART.scene(p, C)), el('div', 'made-like', el('p', '', 'Does this one make sense?'), doors())),
      el('section', 'made-how', el('h3', '', 'How it works'), el('ol', '', ...p.how.map(([a, b]) => el('li', '', el('b', '', a), el('span', '', b))))),
      art('made-pattern', ART.pattern(p, C)),
      el('dl', 'made-facts', ...[['Who it’s for', p.who], ['What it costs', p.pay], [p.ask[0], p.ask[1]], ['What could go wrong', p.risk]].map(([a, b]) => el('div', '', el('dt', '', a), el('dd', '', b)))),
      el('section', 'made-today', el('h3', '', 'Why today'), news),
      el('section', 'made-reviews', el('h3', '', 'What people would say, if there were any'), ...p.reviews.map(([t, by, n]) => el('blockquote', '', stars(n), el('p', '', `“${t.replace(/^“([^“”]*)”$/, '$1').replace(/“/g, '‘').replace(/”/g, '’')}”`), el('cite', '', by)))),
      el('section', 'made-end', art('made-shirt', ART.shirt(p, C)), el('div', '', el('h3', '', 'So far, only the T-shirt is ready'), el('p', '', p.state), el('p', '', el('b', '', 'Who’s needed: '), p.need), el('p', 'made-ask', 'If this one makes sense to you, it can become a real project.'), doors(), el('div', 'made-doors', another(true), button('Send it to a friend', send, true)))),
      el('p', 'made-small', 'The words come from the Generator’s own stock and from the internet: names and short descriptions from ', link('Wikipedia', 'https://en.wikipedia.org/'), ' (', link('CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'), '), and the newest projects on ', link('Hacker News', 'https://news.ycombinator.com/shownew'), '. The colors are a scheme from ', link('ColourLovers', 'https://www.colourlovers.com/palettes'), '. The reviews are nobody’s.'));
    tellNews(p, news);
  }
  const link = (text, href) => Object.assign(el('a', '', text), { href, target: '_blank', rel: 'noopener noreferrer' });
  function fillNews(p, list, viewed) {
    const items = IDEAS.today(p, { titles: news.titles, views: viewed }); if (!items.length) return;
    list.replaceChildren(...items.map(x => el('li', '', x.text + ' ', x.wiki ? link('Wikipedia', 'https://en.wikipedia.org/wiki/' + encodeURIComponent(x.wiki)) : link('Hacker News', 'https://news.ycombinator.com/shownew')))); list.hidden = false; list.parentNode.classList.add('on');
  }
  async function tellNews(p, list) {
    fillNews(p, list, null);
    const viewed = p.about[0] ? await look(p.about[0]).catch(() => null) : null; await fetched; if (page === p) fillNews(p, list, viewed);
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
    for (let i = 0; i < 9 && !p; i++) p = IDEAS.make(IDEAS.invent(was, news.pool));
    if (p) { put(p.code); reveal(p, true); }
  }
  async function before() {
    if (busy) return; const code = was[was.indexOf(page.code) + 1]; if (!code) return;
    was = was.filter(c => c !== page.code); write(); await learn(code).catch(() => {}); const p = IDEAS.make(code); if (p) reveal(p, true); else if (was.length > 1) { was = was.filter(c => c !== code); write(); }
  }
  async function send(b) {
    const url = new URL(address(page.code), location.href).href;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title: page.name, text: page.head, url }); } catch {} return; }
    try { await navigator.clipboard.writeText(url); flash(b, 'The link is copied'); } catch { flash(b, 'This browser can’t copy it'); }
  }

  // ---- into the form of the last card. It takes a name, some text and one of the site's colors ----
  const NEAR = { blue: '006EB8', forest: '005236', raspberry: 'B71F57', madder: '762C19', yellow: 'FFF200', plum: '36082E', olive: '4C5C00' };
  function nearest(c) { const v = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), a = v(c); return Object.entries(NEAR).map(([k, h]) => [k, v(h).reduce((s, x, i) => s + (x - a[i]) ** 2, 0)]).sort((x, y) => x[1] - y[1])[0][0]; }
  const cut = (text, most) => { if (text.length <= most) return text; const t = text.slice(0, most - 1); return t.slice(0, Math.max(t.lastIndexOf('. ') + 1, t.lastIndexOf('\n'))) || t; };
  function pass(b, edit) {
    const form = $('idea'), p = page, mine = form.elements.name.value.trim();
    if (mine && mine !== p.name && !b.dataset.sure) { flash(b, 'Press again: it replaces your draft'); b.dataset.sure = 1; return; }
    if (typeof DRAFT !== 'undefined' && DRAFT.id) DRAFT.clear();      // one that was posted before stays posted
    const say = { name: p.name, what: cut([`${p.head.replace(/[.?!]$/, '')}.`, p.lead, ...p.how.map(([a, b]) => `${a}: ${b}`)].join('\n'), 600), can: '', who: cut(p.need, 400), pay: cut(p.pay, 400) };
    for (const [k, v] of Object.entries(say)) { form.elements[k].value = v; form.elements[k].dispatchEvent(new Event('input', { bubbles: true })); }
    form.elements.color.value = nearest(ART.colors(p.look).loud); form.elements.from.value = p.code;
    if (edit) { form.dispatchEvent(new Event('input')); TABS.open('your-idea'); } else form.requestSubmit();
  }

  // ---- the refresh sign on the tab: only there while the tab is open ----
  function sign() {
    const name = document.querySelector(`.tab[href="#${ID}"] .words`); if (!name || name.querySelector('button')) return;
    const b = el('button', 'again'); b.type = 'button'; b.title = 'Make a new one'; b.setAttribute('aria-label', 'Make a new project'); b.innerHTML = SIGN;
    b.onclick = e => { e.preventDefault(); e.stopPropagation(); if (TABS.now !== ID) { TABS.open(ID); return; } if (!calm.matches) b.firstChild.animate([{ transform: 'none' }, { transform: 'rotate(360deg)' }], { duration: 520, easing: 'cubic-bezier(.3, .1, .2, 1)' }); next(); };
    name.append(b);
  }
  new MutationObserver(sign).observe(document.querySelector('.tabs .lane'), { childList: true }); sign();

  // ---- start: the first time that the tab is in front ----
  const start = () => ready ??= LOOKS.load().then(() => { fetched = fetchNews(); }).catch(e => { ready = null; throw e; });
  let anew = false;                          // someone asked for one on the last card, so it has to be a new one
  $('make-up').onclick = () => { anew = true; TABS.open(ID); };
  async function front() {
    const wanted = anew ? null : inLink(), old = anew ? null : was[0]; if (anew && page) { anew = false; next(); return; } if (!anew && page && (!wanted || wanted === page.code)) { place(); return; }
    try { await start(); } catch { root.replaceChildren(el('p', 'made-wait', 'The Generator didn’t load. Are you online? Press the sign on its tab to try again.')); return; }
    let p = null; anew = false;
    for (const code of [wanted, old]) if (!p && code) { await learn(code).catch(() => {}); p = IDEAS.make(code); }
    if (!p) { await Promise.race([fetched, new Promise(done => setTimeout(done, 1500))]); for (let i = 0; i < 9 && !p; i++) p = IDEAS.make(IDEAS.invent(was, news.pool)); }
    if (p) { put(p.code); reveal(p, false); }
  }
  addEventListener('front', e => { if (e.detail === ID) front(); else if (inLink()) history.replaceState(null, '', location.pathname + location.hash); });
  if (TABS.now === ID) front(); else if (inLink()) TABS.open(ID);
}
