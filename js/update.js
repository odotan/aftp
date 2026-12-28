// The page refreshes itself as soon as a newer version is online, the same way as Jonemo's.
// While it's open and in front, it asks every 5 seconds, and whenever someone comes back to it, whether index.html has changed, and reads the new version number from it.
// It never refreshes over something that would be lost: words that someone typed, a paper code that is still being written down (data-hold), or a real project in a frame that someone has used. Then a button offers it instead.
{
  const RUNNING = /\d+(\.\d+)+/, EVERY = 5000, REST = 11;         // REST: how many checks to leave out after one that got no answer
  const numberIn = text => RUNNING.exec(/class="version">([^<]*)/.exec(text)?.[1] || '')?.[0];
  const running = RUNNING.exec(document.querySelector('.version').textContent)[0];
  const newer = (a, b) => { const [x, y] = [a, b].map(v => v.split('.').map(Number)), i = x.findIndex((n, k) => n !== y[k]); return i >= 0 && x[i] > y[i]; };
  const visit = { get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} }, drop: k => { try { sessionStorage.removeItem(k); } catch {} } };
  const TRIED = 'aftp-tried', PLACE = 'aftp-place';

  // ---- just refreshed: the plain address again, and the same place on the page ----
  if (visit.get(TRIED) === running) visit.drop(TRIED);
  if (/[?&]v=/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash);
  const place = visit.get(PLACE); visit.drop(PLACE);
  const inside = () => document.querySelector('.sheet.on .inside');
  if (place) requestAnimationFrame(() => { const el = inside(); if (el) el.scrollTop = +place; });

  // ---- what would be lost ----
  const boxes = () => [...document.querySelectorAll('textarea, input:not([type=range], [type=radio], [type=checkbox])')];
  const words = new Map(), learn = () => boxes().forEach(b => words.set(b, b.value));
  learn(); addEventListener('submit', () => setTimeout(learn));  // what was sent is kept, so it's no longer in the way
  let used = false;                          // a tap inside a frame never reaches this page: it only loses the focus to it
  addEventListener('blur', () => setTimeout(() => { if (document.activeElement?.tagName === 'IFRAME') used = true; }));
  const holds = () => used || !!document.querySelector('[data-hold]:not([hidden]), #you button:disabled') || boxes().some(b => b.value.trim() && (b.type === 'search' ? b === document.activeElement : b.value !== (words.get(b) ?? '')));

  // ---- the refresh ----
  let found = null, asking = false, rest = 0, seen = null, button = null;
  function refresh() { visit.set(TRIED, found); visit.set(PLACE, inside()?.scrollTop || 0); location.replace(`${location.pathname}?v=${found}${location.hash}`); }
  function go() {
    if (!holds()) { refresh(); return; }
    if (!button) { button = Object.assign(document.createElement('button'), { type: 'button', className: 'button refresh', onclick: refresh }); document.body.append(button); }
    button.textContent = LANG('Version {n} is here. Tap when you’re done.', { n: found });
  }
  async function check() {
    if (asking || document.hidden) return;
    if (found) { go(); return; }
    if (rest) { rest--; return; }
    asking = true;
    try {
      const ask = method => fetch(`${location.pathname}?check=${Date.now()}`, { method, cache: 'no-store' }).then(r => { if (!r.ok) throw r.status; return r; });
      const mark = (await ask('HEAD')).headers.get('etag');      // a few bytes. The page itself is only fetched when it has changed.
      if (!mark || mark !== seen) {
        const page = numberIn(await (await ask('GET')).text()); seen = mark;
        if (page && newer(page, running)) {
          if (visit.get(TRIED) === page) { visit.drop(TRIED); rest = REST; seen = null; }      // the refresh still brought the old page: give the new one time to arrive everywhere
          else { found = page; go(); }
        }
      }
    } catch { rest = REST; }
    asking = false;
  }
  setInterval(check, EVERY); document.addEventListener('visibilitychange', check); addEventListener('focus', check);
}
