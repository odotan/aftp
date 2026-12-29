// The pages of posted projects, and of a visitor's own draft: they're all made here, in one way. The words go in as plain text, never as code.
// It runs before js/tabs.js, so that the projects this browser already knows have their cards, and their tabs, from the start. js/account.js then asks for the newest ones.
const PAGE = (() => {
  const KEY = 'aftp-posted', words = Object.keys(RULES.fields);
  const make = (tag, text, more) => Object.assign(document.createElement(tag), { textContent: text }, more);
  const line = p => p.what.split(/[.!?]\s|\n/)[0].slice(0, 90);      // for the lists: the first sentence
  function fill(card, p) {
    DRAW.mark[card.dataset.mark] = DRAW.letter(p.name);
    const big = card.querySelector('.big'); big.textContent = p.name; big.hidden = false; DRAW.mark[card.dataset.mark] = LOOKS.logo(p) || DRAW.mark[card.dataset.mark];
    const lead = card.querySelector('.lead'); lead.textContent = p.what; lead.hidden = !p.what;
    card.querySelector('.ways').replaceChildren(...words.filter(k => RULES.fields[k].title && p[k]).map(k => { const div = document.createElement('div'); div.append(make('dt', LANG(RULES.fields[k].title)), make('dd', p[k], { dir: 'auto' })); return div; }));
    const code = RULES.code(p.code);
    if (code) { const div = document.createElement('div'), dd = make('dd', ''); dd.append(make('a', LANG('See it on GitHub'), { href: code, target: '_blank', rel: 'noopener nofollow ugc' })); div.append(make('dt', LANG('Open code')), dd); card.querySelector('.ways').append(div); }
    if (card.querySelector('.build')) BUILD.offer(card, code);
    LOOKS.dress(card, p);
  }
  const text = p => [p.name, p.what, ...words.filter(k => RULES.fields[k].title && p[k]).map(k => `${LANG(RULES.fields[k].title)}: ${p[k]}`), RULES.code(p.code) && `${LANG('Open code')}: ${RULES.code(p.code)}`].filter(Boolean).join('\n\n');
  // a button that says something else for a moment, and one that needs two presses so that nothing goes by accident
  const flash = (b, says) => { b.dataset.was ??= b.textContent; b.textContent = says; clearTimeout(b.timer); b.timer = setTimeout(() => { b.textContent = b.dataset.was; delete b.dataset.sure; }, 3000); };
  const twice = (b, says, act) => { b.onclick = () => { if (!b.dataset.sure) { flash(b, says); b.dataset.sure = 1; return; } clearTimeout(b.timer); b.textContent = b.dataset.was; delete b.dataset.sure; act(b); }; };
  const clip = async (b, words, says) => { try { await navigator.clipboard.writeText(words); flash(b, says); } catch { flash(b, LANG('This browser can’t copy it')); } };
  const copy = (b, p) => { b.onclick = () => clip(b, text(p()), LANG('Copied')); };

  // a few words over the foot of the page, for a moment
  let told = null;
  function tell(says) { told?.remove(); const p = told = make('p', says, { className: 'button refresh' }); p.setAttribute('role', 'status'); document.body.append(p); setTimeout(() => p.remove(), 3500); }

  const when = t => LANG.date(t, { month: 'short', day: 'numeric', year: 'numeric' });
  const state = p => LANG('By {name}', { name: p.by });
  const kept = new Map();                    // what each posted card says now
  function card(p) {
    const el = document.createElement('section'); el.className = `sheet project written ${p.color}`; el.id = p.id;
    Object.assign(el.dataset, { name: p.name, mark: 'by-' + p.id, line: line(p), state: state(p), since: p.since, posted: '' });
    el.innerHTML = '<div class="inside"><div class="first"><div class="say"><h2 class="big" dir="auto"></h2><p class="lead" dir="auto"></p><dl class="ways"></dl></div><div class="picture wide"><div class="form own-idea"><p class="who"></p>'
      + '<button type="button" class="button" data-do="copy">' + LANG('Copy the text') + '</button><button type="button" class="button quiet" data-do="report">' + LANG('Something’s wrong with it') + '</button></div></div></div></div>';
    el.querySelector('.who').append(make('b', LANG('Posted by {name}', { name: p.by })), document.createElement('br'), when(p.since));
    if (p.from) { const from = make('p', '', { className: 'note' }); from.append(...LOOKS.credit()); el.querySelector('.own-idea').append(from); }
    copy(el.querySelector('[data-do=copy]'), () => kept.get(p.id));
    twice(el.querySelector('[data-do=report]'), LANG('Press again to report it'), b => dispatchEvent(new CustomEvent('report', { detail: { id: p.id, b } })));
    BUILD.add(el, () => { const p = kept.get(el.id); return { name: p.name, text: text(p), code: RULES.code(p.code) }; });
    fill(el, p); kept.set(p.id, p); return el;
  }
  const good = p => p && typeof p.id === 'string' && /^[a-z0-9-]{6,60}$/.test(p.id) && !document.getElementById(p.id)?.matches(':not([data-posted])') && typeof p.name === 'string' && typeof p.what === 'string' && typeof p.by === 'string' && Object.hasOwn(RULES.colors, p.color);
  // the newest list: new projects get a card, changed ones their new words, and those that are gone are taken away
  function bring(list) {
    list = list.filter(good).map(p => ({ ...p, from: RULES.look(p.from), wear: RULES.wear(p.wear), code: RULES.code(p.code) })); const ids = new Set(list.map(p => p.id));
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {}
    for (const id of [...kept.keys()]) if (!ids.has(id)) { kept.delete(id); TABS.change(id, { off: true }); }
    for (const p of list) {
      const was = kept.get(p.id), el = document.getElementById(p.id); if (was && JSON.stringify(was) === JSON.stringify(p)) continue;
      if (!el) { TABS.join(card(p)); continue; }
      fill(el, p); kept.set(p.id, p); TABS.change(p.id, { name: p.name, line: line(p), color: p.color, tab: false });
    }
  }
  // the pens are here now: every card that waits for its looks gets them, and its mark on the tab and in the lists too
  addEventListener('looks', () => { for (const p of kept.values()) if (p.from) { const el = document.getElementById(p.id); fill(el, p); TABS.redraw(p.id); } });
  try { for (const p of JSON.parse(localStorage.getItem(KEY)) || []) if (good(p) && (!p.from || RULES.look(p.from))) document.getElementById('my-idea').before(card(p)); } catch {}
  // this page's address with some of its parts changed, or taken out with null. The rest stays, like the language of the link.
  const address = (parts, hash = location.hash) => { const q = new URLSearchParams(location.search); for (const [k, v] of Object.entries(parts)) v == null ? q.delete(k) : q.set(k, v); return location.pathname + `?${q}`.replace(/^\?$/, '') + hash; };
  return { address, fill, line, flash, twice, clip, copy, tell, bring, posted: () => [...kept.values()], has: id => kept.has(id) };
})();
