// Try a change before the yes: it lists what people offered for a project (open pull requests on GitHub), and shows the page with a change in it. #WHO/WHAT is a project's list, #WHO/WHAT/7 is change number 7.
// Anybody can offer a change, so its code is treated as harmful. It runs in a frame that is cut off:
// - the frame has no address of its own (sandbox), so what this site keeps in the browser, passkeys and the pages around it are out of its reach;
// - it can load only the files of that one version, from cdn.jsdelivr.net, and can't ask or send anything anywhere (policy);
// - nothing is put online, and the answer is given on GitHub, never here.
// It says how a change looks and works. It doesn't say that the code is safe, so the list also names the places to look at closely.
{
  LANG.page();
  const $ = id => document.getElementById(id), API = 'https://api.github.com/repos/', FILES = 'https://cdn.jsdelivr.net/gh/', MOST = 10;
  const make = (tag, text, more) => Object.assign(document.createElement(tag), { textContent: text }, more);
  const clean = (text, most) => RULES.clean(text, most, false);
  const when = t => LANG.date(t, { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const path = p => p.split('/').map(encodeURIComponent).join('/');

  // ---- questions to GitHub: its open data, with no key ----
  const known = new Map();
  function ask(what) {
    if (!known.has(what)) known.set(what, fetch(API + what, { headers: { Accept: 'application/vnd.github+json' } }).then(r => { if (!r.ok) throw r.status; return r.json(); }).catch(e => { known.delete(what); throw e; }));
    return known.get(what);
  }
  const why = e => LANG(e === 403 || e === 429 ? 'GitHub answers only so many questions an hour. Try again later.' : e === 404 ? 'It isn’t on GitHub any more.' : 'GitHub didn’t answer. Try again.');

  // Only the open code that this site's own pages and the posted projects link to, so that a link can't bring just anything here.
  async function projects() {
    const list = new Map(), add = (id, name, code) => { code = RULES.code(code); if (!code) return; const key = code.slice(19).toLowerCase(), p = list.get(key); if (p) p.names.push(name); else list.set(key, { id, repo: code.slice(19), names: [name] }); };
    add('', LANG('Automatic for the People'), 'https://github.com/ODOTAN/aftp');
    const page = new DOMParser().parseFromString(await (await fetch('../index.html')).text(), 'text/html');
    page.querySelectorAll('.project').forEach(card => { const a = card.querySelector('a.open-code'); if (a) add(card.id, LANG(card.dataset.name), a.getAttribute('href')); });
    try { for (const p of (await (await fetch('https://api.aftpeople.net/projects')).json()).projects) add(clean(p.id, 80), clean(p.name, 40), p.code); } catch {}
    return list;
  }

  // ---- what a change touches ----
  const CLOSE = [
    [/^\.github\//, 'what GitHub does by itself'], [/^server\/|(^|\/)wrangler\.\w+$/, 'the server'], [/(^|\/)CNAME$/, 'the site’s address'],
    [/(^|\/)(package(-lock)?\.json|external|vendor|node_modules)(\/|$)/, 'code that comes from others'], [/^esp32\/|\.(bin|elf)$/, 'the software of the device'],
    [/(^|\/)(sw|service-worker)\.js$/, 'what stays in a visitor’s browser'],
  ];
  const places = files => CLOSE.filter(([is]) => files.some(f => is.test(f.filename) || is.test(f.previous_filename || ''))).map(([, name]) => LANG(name));
  const and = all => new Intl.ListFormat(LANG.local, { type: 'conjunction' }).format(all);

  // the pages of a version, and which of them a change is on: for every changed file, the nearest folder above it that has a page
  function pages(tree, files) {
    const all = tree.tree.filter(f => f.type === 'blob' && /\.html$/i.test(f.path)).map(f => f.path), has = new Set(all), touched = new Set();
    for (const { filename: f } of files) {
      if (has.has(f)) { touched.add(f); continue; }
      for (let at = f.split('/').slice(0, -1); ; at.pop()) { const page = [...at, 'index.html'].join('/'); if (has.has(page)) { touched.add(page); break; } if (!at.length) break; }
    }
    return files.length ? [...touched] : all.filter(p => /(^|\/)index\.html$/.test(p)).sort((a, b) => a.split('/').length - b.split('/').length).slice(0, 12);
  }

  // ---- the frame ----
  // Goes in ahead of the page's own words. What a browser refuses to a page with no address gets a stand-in that forgets everything, so that the page still starts.
  const FIRST = `(() => {
    const box = () => { const m = new Map(); return new Proxy({ getItem: k => m.has(String(k)) ? m.get(String(k)) : null, setItem: (k, v) => { m.set(String(k), String(v)); }, removeItem: k => { m.delete(String(k)); }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null, get length() { return m.size; } },
      { get: (t, k) => k in t ? t[k] : m.get(k), set: (t, k, v) => { m.set(String(k), String(v)); return true; }, deleteProperty: (t, k) => { m.delete(k); return true; }, ownKeys: () => [...m.keys()], getOwnPropertyDescriptor: (t, k) => m.has(k) ? { value: m.get(k), enumerable: true, configurable: true, writable: true } : undefined }); };
    const put = (on, name, value) => { try { Object.defineProperty(on, name, { value, configurable: true, writable: true }); } catch {} };
    put(window, 'localStorage', box()); put(window, 'sessionStorage', box());
    try { Object.defineProperty(document, 'cookie', { get: () => '', set() {}, configurable: true }); } catch {}
    try { navigator.serviceWorker; } catch { put(navigator, 'serviceWorker', undefined); }
    for (const k of ['pushState', 'replaceState']) { const real = history[k].bind(history); put(history, k, (state, name, to) => { try { real(state, name, to); } catch {} }); }
    addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a) return; const to = a.getAttribute('href'); if (to[0] === '#') { if (!e.defaultPrevented) location.hash = to; } e.preventDefault(); });
  })();`;
  function wrap(html, root, folder) {          // root: where the files of this one version are
    const only = `default-src 'none'; script-src ${root} 'unsafe-inline' 'unsafe-eval' blob:; style-src ${root} 'unsafe-inline'; font-src ${root} data:; img-src ${root} data: blob:; media-src ${root} data: blob:; connect-src ${root}; worker-src blob:; frame-src 'none'; form-action 'none'; base-uri ${root}; webrtc 'block'`;
    const page = html.replace(/<meta\b[^>]*http-equiv\s*=\s*["']?(content-security-policy|refresh)[^>]*>/gi, '').replace(/(\s(?:href|src)\s*=\s*["'])\/(?!\/)/gi, `$1${root}`);
    return `<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${only}"><base href="${root}${folder}"><script>${FIRST}</${'script'}>${page}`;
  }
  let turn = 0;
  // The files of a version nobody has looked at yet come one after the other, each with a wait. Asking for all that the page names at once, ahead of it, makes them quick.
  const ahead = (root, html, files) => Promise.race([new Promise(r => setTimeout(r, 9000)), Promise.allSettled(files.filter(f => /\.(js|mjs|css)$/.test(f) && html.includes(f)).slice(0, 200).map(f => fetch(root + path(f)).then(r => r.arrayBuffer())))]);
  async function run(version, page, files) {   // version: { repo, sha }
    const mine = ++turn, root = `${FILES}${version.repo}@${version.sha}/`, wait = make('p', LANG('One moment. The first time takes longest.')); $('frame').replaceChildren(wait);
    let html;
    try { const r = await fetch(root + path(page)); if (!r.ok) throw r.status; html = await r.text(); }
    catch (e) { if (mine === turn) $('frame').replaceChildren(make('p', LANG(e === 404 ? 'This page isn’t in this version.' : 'The files didn’t come. Try again in a minute.'))); return; }
    await ahead(root, html, files); if (mine !== turn) return;
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts allow-forms'); frame.referrerPolicy = 'no-referrer'; frame.title = LANG('The page, as a try-out');
    frame.srcdoc = wrap(html, root, path(page.split('/').slice(0, -1).join('/')) + (page.includes('/') ? '/' : ''));
    frame.onload = () => wait.remove(); setTimeout(() => wait.remove(), 15000); $('frame').append(frame);
  }

  // ---- what shows ----
  function say(title, lead = '') { $('title').textContent = document.title = title; $('lead').textContent = lead; $('list').replaceChildren(); $('trial').hidden = true; $('frame').replaceChildren(); turn++; }
  const link = (text, href, more = '') => make('a', text, { href, className: `button ${more}`, ...(href[0] === '#' ? {} : { target: '_blank', rel: 'noopener' }) });
  const go = (...all) => { const p = make('div', '', { className: 'go' }); p.append(...all); return p; };

  function all(list) {
    say(LANG('Try a change'), LANG('Pick a project to see what people offered for it.'));
    $('list').append(...[...list.values()].map(p => { const a = make('article', ''); a.append(make('h2', and(p.names)), go(link(LANG('See the changes'), '#' + p.repo))); return a; }));
  }
  async function changes(p, still) {
    const open = await ask(`${p.repo}/pulls?state=open&per_page=100`); if (!still()) return;
    const name = and(p.names);
    if (!open.length) { say(name, LANG('Nobody has offered a change yet. When someone does, you can try it here before you say yes.')); $('list').append(go(link(LANG('Try the page as it is now'), `#${p.repo}/now`, 'quiet'))); return; }
    say(LANG('Changes for {name}', { name }), LANG('Try one here first. Nothing goes online until the person behind the project says yes on GitHub.'));
    $('list').append(...open.slice(0, MOST).map(c => {
      const at = make('article', ''), touches = make('p', '', { className: 'by' });
      at.append(make('h2', clean(c.title, 140) || LANG('Change {n}', { n: c.number }), { dir: 'auto' }), make('p', `${LANG('By {name}', { name: clean(c.user?.login, 40) || LANG('someone') })} · ${when(c.created_at)}`, { className: 'by' }), touches,
        go(link(LANG('Try it'), `#${p.repo}/${c.number}`), link(LANG('See what’s different'), `https://github.com/${p.repo}/pull/${c.number}/files`, 'quiet')));
      ask(`${p.repo}/pulls/${c.number}/files?per_page=100`).then(files => {
        const close = places(files); touches.textContent = files.length > 99 ? LANG('It changes 100 files or more.') : LANG.many(files.length, 'It changes {n} file.', 'It changes {n} files.');
        if (close.length) touches.after(make('p', LANG('Look closely: it changes {parts}.', { parts: and(close) }), { className: 'close' }));
      }).catch(() => { touches.textContent = LANG('What it changes didn’t come. Look on GitHub first.'); });
      return at;
    }));
    if (open.length > MOST) $('list').append(go(link(LANG('All the others on GitHub'), `https://github.com/${p.repo}/pulls`, 'quiet')));
  }
  async function trial(p, number, still) {
    const c = number && await ask(`${p.repo}/pulls/${number}`), main = c ? c.base.ref : (await ask(p.repo)).default_branch;
    const [files, tip] = await Promise.all([c ? ask(`${p.repo}/pulls/${number}/files?per_page=100`) : [], ask(`${p.repo}/commits/${encodeURIComponent(main)}`)]);
    const now = { repo: p.repo, sha: tip.sha }, next = c && { repo: c.head.repo && RULES.code('github.com/' + c.head.repo.full_name)?.slice(19) || p.repo, sha: c.head.sha };
    if (![now, next].every(v => !v || /^[0-9a-f]{40}$/.test(v.sha))) throw 0;
    const which = next || now, tree = await ask(`${which.repo}/git/trees/${which.sha}?recursive=1`), list = pages(tree, files); if (!still()) return;
    const close = places(files);
    say(c ? clean(c.title, 140) || LANG('Change {n}', { n: number }) : and(p.names), close.length ? LANG('Look closely at the code: it changes {parts}. That part doesn’t show here.', { parts: and(close) }) : '');
    if (c) { $('answer').href = c.html_url.startsWith('https://github.com/') ? c.html_url : `https://github.com/${p.repo}/pull/${number}`; }
    if (!list.length) { $('lead').textContent += ' ' + LANG('There’s no web page in it to try.'); $('list').append(go(link(LANG('See what’s different'), `https://github.com/${p.repo}/pull/${number}/files`))); return; }
    $('trial').hidden = false; $('which').hidden = $('answer').hidden = !c; $('pages-row').hidden = list.length < 2;
    $('pages').replaceChildren(...list.map(f => new Option(f === 'index.html' ? LANG('First page') : f.replace(/\/index\.html$/, ''), f)));
    let side = c ? 'new' : 'now';
    const show = () => { $('which').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.side === side)); run(side === 'new' ? next : now, $('pages').value, tree.tree.map(f => f.path)); };
    $('which').onclick = e => { const to = e.target.dataset?.side; if (to && to !== side) { side = to; show(); } }; $('pages').onchange = show;
    show();
  }

  let list, step = 0;
  async function start() {
    const mine = ++step, still = () => mine === step, [, repo, , number] = /^#([\w-]+\/[\w.-]+?)(\/(\d{1,7}|now))?$/.exec(location.hash) || [];
    let up = number ? '#' + repo : '../'; $('back').onclick = () => { location.href = up; };
    say(LANG('One moment'));
    try {
      list ??= projects().catch(e => { list = undefined; throw e; });
      const theirs = await list, p = repo && theirs.get(repo.toLowerCase()); if (!still()) return;
      if (p && !number) up = p.id ? '../#' + p.id : '../';
      if (!repo) all(theirs); else if (!p) say(LANG('Not here'), LANG('This page only shows changes for the projects on Automatic for the People that have open code.'));
      else if (number) await trial(p, number === 'now' ? 0 : +number, still); else await changes(p, still);
    } catch (e) { if (still()) { say(LANG('It didn’t work'), why(e)); $('list').append(go(make('button', LANG('Try again'), { className: 'button', onclick: start }))); } }
  }
  addEventListener('hashchange', start); start();
}
