// Projects of the visitor's own that nobody else can see, because they were taken down or never taken. They have no tab: they wait in a small part of the last card.
// It runs before js/draft.js, which puts one here when that's how it stands. js/account.js brings the ones that the server knows.
const ASIDE = (() => {
  const $ = id => document.getElementById(id), KEY = 'aftp-aside', DELETED = 'aftp-deleted', WHY = { down: 'This page was taken down.', declined: 'This one wasn’t taken.' };
  const read = key => { try { const l = JSON.parse(localStorage.getItem(key)); return Array.isArray(l) ? l : []; } catch { return []; } };
  let list = read(KEY).filter(p => p && typeof p.id === 'string' && Object.hasOwn(WHY, p.state)), deleted = read(DELETED).filter(id => typeof id === 'string');      // deleted: the server hears about them when someone is signed in
  const out = p => !!p.id && !p.online && Object.hasOwn(WHY, p.state);
  function save() { try { localStorage.setItem(KEY, JSON.stringify(list)); localStorage.setItem(DELETED, JSON.stringify(deleted)); } catch {} draw(); }

  // someone's words in the form are only replaced after a second press
  const over = (b, act) => { b.onclick = () => { if (DRAFT.alone && !b.dataset.sure) { PAGE.flash(b, LANG('Replace your draft?')); b.dataset.sure = 1; return; } act(); }; };
  function row(p) {
    const li = document.createElement('li'), name = document.createElement('b'), why = document.createElement('span'), acts = document.createElement('div'); acts.className = 'acts';
    name.textContent = p.name; name.dir = 'auto'; why.textContent = LANG(WHY[p.state]);
    const button = (words, act) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = LANG(words); act(b); acts.append(b); };
    button('Change it', b => over(b, () => { DRAFT.take(p); $('idea').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }));
    button('Post it again', b => over(b, () => { DRAFT.take(p); DRAFT.show(); dispatchEvent(new Event('post')); }));
    button('Delete it', b => PAGE.twice(b, LANG('Press again to delete it'), () => drop(p.id)));
    li.append(name, why, acts); return li;
  }
  function draw() { $('aside-list').replaceChildren(...list.map(row)); $('aside').hidden = !list.length; }

  function take(id) { if (!list.some(p => p.id === id)) return; list = list.filter(p => p.id !== id); save(); }
  function put(p) { if (deleted.includes(p.id)) return; list = [p, ...list.filter(q => q.id !== p.id)]; save(); }
  function drop(id) { if (!deleted.includes(id)) deleted.push(id); list = list.filter(p => p.id !== id); save(); dispatchEvent(new Event('deleted')); }
  // what the server says of someone's own projects. Words that were changed here stay, unless newer ones were posted from somewhere else. but: the one that's in the form now
  function bring(mine, but) {
    deleted = deleted.filter(id => mine.some(p => p.id === id));
    list = mine.filter(p => out(p) && p.id !== but && !deleted.includes(p.id)).map(p => { const here = list.find(q => q.id === p.id); return here && (here.no ?? p.no) === p.no ? { ...here, no: p.no, state: p.state } : p; }); save();
  }
  draw();
  return { out, put, take, drop, bring, clear() { list = []; deleted = []; save(); }, get deleted() { return [...deleted]; } };
})();
