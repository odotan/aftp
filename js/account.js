// Posting for everyone: who someone is here, sending a project, and the projects that others posted. All that this page asks a server is in this file.
{
  const $ = id => document.getElementById(id), API = 'https://api.aftpeople.net', VISIT = 'aftp-visit', SEEN = 'aftp-seen';
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } }, keep = (key, v) => { try { v === null ? localStorage.removeItem(key) : localStorage.setItem(key, v); } catch {} };
  let token = read(VISIT), me = null, pending = null;       // pending: what someone pressed before they signed up. { post: true } or { like: a project's id }

  async function ask(what, body = {}) {
    try {
      const r = await (await fetch(`${API}/${what}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body) })).json();
      if (r.out) visit(null); if (r.error) r.error = LANG(r.error); return r;
    } catch { return { error: LANG('No connection. Your words are still in this browser. Try again in a moment.'), offline: true }; }
  }
  function visit(t) { token = t; keep(VISIT, t); if (!t) { me = null; LIKES.bring(null, []); } draw(); }

  // ---- passkeys: the phone's or the computer's own way of knowing you ----
  const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), text = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const can = () => !!(window.PublicKeyCredential && navigator.credentials), CANT = LANG('This browser can’t do passkeys. Open aftpeople.net in Safari or Chrome.');
  // The challenge is there before the button is pressed, because some browsers only open the passkey window right after a press
  let ready = null;
  const challenge = async () => { if (!ready || Date.now() - ready.at > 4 * 60e3) await prepare(); const c = ready; ready = null; return c; };
  async function prepare() { const r = await ask('start'); ready = r.error ? { error: r.error, at: 0 } : { ...r, at: Date.now() }; }
  async function make(name) {
    const c = await challenge(); if (c.error) return c;
    try {
      const k = await navigator.credentials.create({ publicKey: { rp: { id: 'aftpeople.net', name: 'Automatic for the People' }, user: { id: crypto.getRandomValues(new Uint8Array(16)), name, displayName: name }, challenge: bytes(c.challenge),
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { residentKey: 'required', requireResidentKey: true, userVerification: 'required' }, attestation: 'none', timeout: 300000 } }), r = k.response;
      return { id: k.id, key: text(r.getPublicKey()), alg: r.getPublicKeyAlgorithm(), clientData: text(r.clientDataJSON), authData: text(r.getAuthenticatorData()) };
    } catch (e) { return { error: LANG(e.name === 'NotAllowedError' ? 'That was stopped, so nothing was made.' : 'This device couldn’t make a passkey.') }; }
  }
  async function use() {
    const c = await challenge(); if (c.error) return c;
    try { const k = await navigator.credentials.get({ publicKey: { rpId: 'aftpeople.net', challenge: bytes(c.challenge), userVerification: 'required', timeout: 300000 } }), r = k.response; return { id: k.id, clientData: text(r.clientDataJSON), authData: text(r.authenticatorData), signature: text(r.signature) }; }
    catch { return { error: LANG('No passkey was used. If you have your paper code, sign in with that.') }; }
  }

  // ---- the card "Your account" ----
  const says = t => { $('you-says').textContent = t || ''; };
  let panel = 'out';                         // out, paper (typing the code), code (writing it down) or in
  function draw() {
    if (token && panel !== 'code') panel = 'in'; else if (!token && panel !== 'paper') panel = 'out';
    document.querySelectorAll('#you [data-when]').forEach(el => { el.hidden = !el.dataset.when.split(' ').includes(panel); });
    $('you-title').textContent = panel === 'in' && me ? LANG('Hello {name}', { name: me.name }) : LANG(panel === 'in' ? 'Your account' : panel === 'code' ? 'Write this down on paper' : panel === 'paper' ? 'Your paper code' : pending?.like ? 'Who likes it?' : 'Who’s posting?');
    $('you-done').textContent = LANG(!pending ? 'I wrote it down' : pending.like ? 'I wrote it down. Now like it' : 'I wrote it down. Post my project');
    $('you-projects').replaceChildren(...(me?.projects || []).map(own));
    $('you-none').hidden = panel !== 'in' || !me || me.projects.length > 0;
  }
  const HOW = { waiting: p => p.online ? 'Online. The change waits for a look.' : 'Waits for a look', online: () => 'Online', declined: p => p.online ? 'Online. The change wasn’t taken.' : 'Wasn’t taken', down: () => 'Taken down' };
  function own(p) {
    const li = document.createElement('li'), b = document.createElement('b'), how = document.createElement('span'), row = document.createElement('div'); row.className = 'acts';
    b.textContent = p.name; how.textContent = HOW[p.state] ? LANG(HOW[p.state](p)) : '';
    const button = (words, act) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = LANG(words); act(x); row.append(x); };
    if (p.online && PAGE.has(p.id)) button('Open', x => { x.onclick = () => TABS.open(p.id); });
    button('Change it', x => { x.onclick = () => DRAFT.take(p); });
    button('Remove', x => PAGE.twice(x, LANG('Press again to remove it'), async () => { const r = await ask('remove', { id: p.id }); if (r.error) { says(r.error); return; } if (DRAFT.id === p.id) DRAFT.clear(); ASIDE.take(p.id); gone.add(p.id); me.projects = me.projects.filter(q => q !== p); draw(); sync(); }));
    li.append(b, how, row); return li;
  }
  const gone = new Set();                    // removed here a moment ago: everyone's list can still have it for a minute
  const busy = async (b, act) => { b.disabled = true; says(LANG('One moment.')); try { says(await act()); } finally { b.disabled = false; } };
  async function come(r) {                   // someone is signed in now
    if (r.error) return r.error;
    if (r.paper) { $('you-code').textContent = r.paper; panel = 'code'; } else panel = 'in';
    visit(r.token); sync(); if (!r.paper) carryOn(); return '';
  }
  function carryOn() { const p = pending; if (p?.like) { pending = null; TABS.open(p.like); mark(p.like, 'like', true); } else if (p) post(); }
  $('you-new').addEventListener('submit', e => { e.preventDefault(); const name = RULES.clean($('you-name').value, RULES.person.most, false);
    if (!name) { says(LANG('Pick a name first.')); $('you-name').focus(); return; } if (!can()) { says(CANT); return; }
    busy($('you-up'), async () => { const k = await make(name); return k.error || come(await ask('up', { ...k, name })); }); });
  $('you-in').onclick = e => { if (!can()) { says(CANT); return; } busy(e.currentTarget, async () => { const k = await use(); return k.error || come(await ask('in', k)); }); };
  $('you-lost').onclick = () => { panel = 'paper'; says(); draw(); $('you-paper').focus(); };
  $('you-back').onclick = () => { panel = 'out'; says(); draw(); };
  $('you-with-paper').addEventListener('submit', e => { e.preventDefault(); busy(e.submitter || $('you-with-paper').querySelector('button'), async () => { const r = await ask('paper', { code: $('you-paper').value }); if (!r.error) $('you-paper').value = ''; return come(r); }); });
  $('you-done').onclick = () => { $('you-code').textContent = ''; panel = 'in'; says(); draw(); carryOn(); };
  $('you-key').onclick = e => { if (!can()) { says(CANT); return; } busy(e.currentTarget, async () => { const k = await make(me?.name || 'Me'); if (k.error) return k.error; const r = await ask('key', k); return r.error || LANG('This device can sign you in now.'); }); };
  $('you-out').onclick = async () => { await ask('out'); ASIDE.clear(); visit(null); says(LANG('You’re signed out.')); };
  PAGE.twice($('you-leave'), LANG('Press again: everything goes'), async () => { const mine = me?.projects.map(p => p.id) || [], r = await ask('leave'); if (r.error) { says(r.error); return; } mine.forEach(id => gone.add(id)); if (DRAFT.id) DRAFT.clear(); ASIDE.clear(); visit(null); keep(SEEN, null); says(LANG('Your account and your projects are gone.')); sync(); });

  // ---- posting ----
  // How it went stands in the card's own box, which can be below the fold on a phone, so the page moves there: once the card is in front and its tools have come up
  let aim = false, soon = 0; const point = () => { aim = true; if (TABS.now === 'my-idea') there(); };
  function there() { clearTimeout(soon); soon = setTimeout(() => { aim = false; $('mine-title').closest('.form').scrollIntoView({ block: 'end', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, 250); }
  addEventListener('front', e => { if (aim && e.detail === 'my-idea') there(); else { aim = false; clearTimeout(soon); } });
  async function post() {
    const b = $('mine-post'), note = $('mine-says'), end = words => { note.textContent = words; point(); };
    if (!DRAFT.any) { pending = null; return; }
    if (b.hidden) { pending = null; TABS.open('my-idea'); point(); return; }      // it's posted already
    const { error } = RULES.project(DRAFT.words); if (error) { pending = null; TABS.open('my-idea'); end(LANG(error)); return; }
    if (!token) { signUpFor({ post: true }); return; }
    pending = null; TABS.open('my-idea'); b.disabled = true; end(LANG('One moment.'));
    const r = await ask('post', { id: DRAFT.id, project: DRAFT.words }); b.disabled = false;
    if (r.out) { signUpFor({ post: true }, LANG('Sign in once more, and it’s posted.')); return; }
    if (r.gone) { DRAFT.lost(); end(LANG('It was removed, so this would be a new one. Press again to post it.')); return; }
    if (r.error) { end(r.error); return; }
    DRAFT.posted(r.id, me?.name); point(); sync();
  }
  $('mine-post').onclick = post; addEventListener('post', post);
  addEventListener('report', async ({ detail: { id, b } }) => { const r = await ask('report', { id }); PAGE.flash(b, r.error || LANG('Thanks. Someone will look at it.')); });

  // ---- likes, and tabs that someone added ----
  function signUpFor(what, words) { TABS.open('you'); pending = what; panel = 'out'; says(words); draw(); }
  let marks = Promise.resolve();             // one after the other, so that two quick presses end as the last one says
  function mark(id, what, on) {
    const was = LIKES.of(id), n = what === 'like' && on !== was.on ? on ? 1 : -1 : 0; if (what === 'like') LIKES.put(id, { likes: Math.max(0, was.likes + n), adds: was.adds, on });
    marks = marks.then(async () => {
      const r = await ask('mark', { id, what, on });
      if (!r.error) { LIKES.put(id, { likes: r.likes, adds: r.adds, on: what === 'like' ? r.on : undefined }); return; }
      if (what !== 'like') return;
      LIKES.put(id, was); if (r.out) signUpFor({ like: id }, LANG('Sign in once more, and you like it.')); else PAGE.tell(r.offline ? LANG('No connection. Try again in a moment.') : r.error);
    });
  }
  addEventListener('like', ({ detail: { id, on } }) => { if (token) mark(id, 'like', on); else signUpFor({ like: id }); });
  addEventListener('pinned', ({ detail: { id, on } }) => { if (token && LIKES.can(id)) mark(id, 'add', on); });

  // ---- what's new: everyone's projects, and how your own stand ----
  function news(list) {
    let seen; try { seen = JSON.parse(read(SEEN)) || {}; } catch { seen = {}; }
    const fresh = list.filter(p => seen[p.id] === 'waiting' && p.state !== 'waiting'), p = fresh.find(p => p.state === 'online') || fresh[0];
    keep(SEEN, JSON.stringify(Object.fromEntries(list.map(p => [p.id, p.state]))));
    if (!p) return;
    const a = document.createElement('a'); a.href = p.state === 'online' ? '#' + p.id : '#you'; a.textContent = LANG(p.state === 'online' ? 'Open it' : 'Look at it');
    $('news').replaceChildren(LANG(p.state === 'online' ? 'Everyone can see “{name}” now.' : '“{name}” wasn’t taken.', { name: p.name }) + ' ', a); $('news').hidden = false;
    if (p.state === 'online' && !TABS.isPinned(p.id)) TABS.pin(p.id);
  }
  const wordsOf = p => Object.fromEntries([...Object.keys(RULES.fields), 'color', 'from', 'code'].map(k => [k, p[k]]));
  let running = null;
  const sync = () => running ??= (async () => {
    const from = Date.now(), had = DRAFT.id;
    if (token) for (const id of ASIDE.deleted) await ask('remove', { id });
    const [all, mine] = await Promise.all([fetch(`${API}/projects`).then(r => r.ok ? r.json() : null).catch(() => null), token ? ask('me') : null]);
    if (mine && !mine.error) me = mine;
    if (LIKES.at < from) LIKES.bring(mine?.counts ?? all?.counts, mine?.likes);      // a press in the meantime is newer
    let list = Array.isArray(all?.projects) ? all.projects : PAGE.posted();
    // your own are up to date, even while everyone's list is a minute old
    if (me) for (const p of me.projects) {
      const at = list.findIndex(q => q?.id === p.id);
      if (!p.online) { if (at >= 0) list.splice(at, 1); continue; }
      if (p.state !== 'online') { const old = PAGE.posted().find(q => q.id === p.id); if (at < 0 && old) list.unshift(old); continue; }      // the new words aren't for everyone yet
      const q = { ...list[at], ...wordsOf(p), id: p.id, by: me.name, since: list[at]?.since ?? Date.now() };
      at >= 0 ? list[at] = q : list.unshift(q);
    }
    PAGE.bring(list.filter(p => p && !gone.has(p.id)));
    if (me && mine && !mine.error) {
      const d = me.projects.find(p => p.id === DRAFT.id);
      if (DRAFT.id && !d) { if (DRAFT.id === had) (DRAFT.by ?? me.name) === me.name ? DRAFT.clear() : DRAFT.lost(); }      // removed from somewhere else, so it goes here too. One that somebody else posted from this browser keeps its words.
      else if (d && d.state !== 'online') DRAFT.stands(d.state, d.online, me.name);
      else if (d && JSON.stringify(DRAFT.words) === JSON.stringify(wordsOf(d))) { const here = TABS.now === 'my-idea'; DRAFT.clear(); if (here) TABS.open(d.id); }      // it has its own page now
      ASIDE.bring(me.projects, DRAFT.id); news(me.projects);
    }
    draw(); asked = Date.now();
  })().finally(() => { running = null; });
  let asked = 0; const again = () => { if (!document.hidden && Date.now() - asked > 60e3) sync(); };
  addEventListener('front', e => { if (e.detail !== 'you' && pending?.like) { pending = null; draw(); } if (e.detail === 'you' && !token) prepare(); if (/^(you|projects|my-idea|your-idea|platform)$/.test(e.detail)) again(); });
  document.addEventListener('visibilitychange', again); addEventListener('deleted', async () => { await running; sync(); });
  draw(); sync(); if (TABS.now === 'you' && !token) prepare();
}
