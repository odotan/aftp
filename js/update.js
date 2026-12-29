// The page refreshes itself when a newer version is online.
// While it's open and in front, it asks every 5 seconds, and whenever someone comes back to it, whether index.html has changed, and reads the new version number from it.
// Then it says so, with the new number and the one that's open, and counts down from 30, with a button to refresh now and one to cancel, which leaves the page alone until the next version. Someone who only just opened it, or came back to it, gets the new one at once.
// It never refreshes over something that would be lost. The countdown waits while someone types, while a paper code is still being written down (data-hold), and while an app in a frame holds something.
// Such an app tells it, and never what it is: { holds: true } or { holds: false }, whenever that changes. One that doesn't tell is taken to hold something once it was used.
{
  const RUNNING = /\d+(\.\d+)+/, EVERY = 5000, REST = 11, WAIT = 30, AFTER = 10, PAUSE = 5000;      // REST: how many checks to leave out after one that got no answer; WAIT: seconds to count down; AFTER: the least of them that are left once nothing holds it any more; PAUSE: how long after the last letter someone is still typing
  const numberIn = text => RUNNING.exec(/class="version">([^<]*)/.exec(text)?.[1] || '')?.[0];
  const running = RUNNING.exec(document.querySelector('.version').textContent)[0];
  const newer = (a, b) => { const [x, y] = [a, b].map(v => v.split('.').map(Number)), i = x.findIndex((n, k) => n !== y[k]); return i >= 0 && x[i] > y[i]; };
  const visit = { get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} }, drop: k => { try { sessionStorage.removeItem(k); } catch {} } };
  const TRIED = 'aftp-tried', PLACE = 'aftp-place';

  // ---- just refreshed: the plain address again, and the same place on the page ----
  if (visit.get(TRIED) === running) visit.drop(TRIED);
  if (/[?&]v=/.test(location.search)) history.replaceState(null, '', PAGE.address({ v: null }));
  let place = {}; try { place = JSON.parse(visit.get(PLACE)) || {}; } catch {} visit.drop(PLACE);
  const inside = () => document.querySelector('.sheet.on .inside');
  if (place.whole) { history.replaceState({ whole: place.whole }, ''); dispatchEvent(new PopStateEvent('popstate', { state: history.state })); }      // an app that filled its card does so again (js/app.js)
  else if (place.top) requestAnimationFrame(() => { const el = inside(); if (el) el.scrollTop = place.top; });

  // ---- what would be lost ----
  const boxes = () => [...document.querySelectorAll('textarea, input:not([type=range], [type=radio], [type=checkbox])')];
  const words = new Map(), learn = () => boxes().forEach(b => words.set(b, b.value));
  learn(); addEventListener('submit', () => setTimeout(learn));  // what was sent is kept, so it's no longer in the way
  let keeps = true; try { localStorage.length; } catch { keeps = false; }      // the words of an idea stay in this browser as they're typed (js/draft.js)
  let typed = -PAUSE; addEventListener('input', () => { typed = performance.now(); }, true);
  const used = new Set(), told = new Map(), frames = () => [...document.querySelectorAll('.real iframe')];
  addEventListener('blur', () => setTimeout(() => { if (document.activeElement?.tagName === 'IFRAME') used.add(document.activeElement); }));      // a tap inside a frame never reaches this page: it only loses the focus to it
  addEventListener('message', e => { if (typeof e.data?.holds !== 'boolean') return; const f = frames().find(f => f.contentWindow === e.source); if (f && new URL(f.src).origin === e.origin) told.set(f, e.data.holds); });
  const written = page => [...page.querySelectorAll('textarea, input:not([type]), input[type=text]')].some(b => b.value.trim());
  const app = f => { if (told.has(f)) return told.get(f); try { if (f.contentDocument) return written(f.contentDocument); } catch {} return used.has(f); };
  const holds = () => performance.now() - typed < PAUSE || !!document.querySelector('[data-hold]:not([hidden]), #you button:disabled') || boxes().some(b => !(keeps && b.closest('#idea')) && b.value.trim() && (b.type === 'search' ? b === document.activeElement : b.value !== (words.get(b) ?? ''))) || frames().some(app);

  // ---- the refresh ----
  let found = null, past = running, asking = false, rest = 0, seen = null, box = null, left = 0, came = true;
  function refresh() { visit.set(TRIED, found); visit.set(PLACE, JSON.stringify({ top: inside()?.scrollTop || 0, whole: history.state?.whole })); location.replace(PAGE.address({ v: found })); }
  function cancel() { past = found; found = null; box.remove(); box = null; }
  function count() {
    if (!box || document.hidden) return; const waits = holds();
    if (waits) left = Math.max(left, AFTER); else if (left-- <= 0) { left = WAIT; refresh(); return; }
    box.querySelector('span').textContent = waits ? LANG('It waits until you’re done.') : LANG.many(Math.max(left, 0), 'Refreshing in 1 second', 'Refreshing in {n} seconds');
  }
  function offer() {
    if (came && !holds()) { refresh(); return; }
    left = WAIT + 1; if (box) return;
    const make = (tag, text, more) => Object.assign(document.createElement(tag), { textContent: text, ...more }), button = (text, onclick, more = '') => make('button', text, { type: 'button', className: 'button' + more, onclick });
    box = make('div', '', { className: 'newer' }); box.setAttribute('role', 'group'); const title = make('b', ''); title.setAttribute('role', 'status');
    box.append(title, make('small', LANG('You have {n}', { n: running })), make('span', ''), button(LANG('Refresh now'), refresh), button(LANG('Cancel'), cancel, ' light')); document.body.append(box); title.textContent = LANG('New version {n}', { n: found }); count();
  }
  setInterval(count, 1000);
  async function check() {
    if (asking || document.hidden) return;
    if (found && box) return;
    if (rest) { rest--; return; }
    asking = true;
    try {
      const ask = method => fetch(`${location.pathname}?check=${Date.now()}`, { method, cache: 'no-store' }).then(r => { if (!r.ok) throw r.status; return r; });
      const mark = (await ask('HEAD')).headers.get('etag');      // a few bytes. The page itself is only fetched when it has changed.
      if (!mark || mark !== seen) {
        const page = numberIn(await (await ask('GET')).text()); seen = mark;
        if (page && newer(page, past)) {
          if (visit.get(TRIED) === page) { visit.drop(TRIED); rest = REST; seen = null; }      // the refresh still brought the old page: give the new one time to arrive everywhere
          else { found = page; offer(); }
        }
      }
    } catch { rest = REST; }
    asking = came = false;
  }
  check(); setInterval(check, EVERY); document.addEventListener('visibilitychange', () => { came = !document.hidden; check(); }); addEventListener('focus', check);
}
