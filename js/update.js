// The page refreshes itself when a newer version is online.
// While it can be seen, it asks once a minute whether index.html has changed, and reads the new version number from it. A hidden tab doesn't ask at all, so it can sleep. It asks at once when someone comes back.
// Then it says so, with the new number and the one that's open, and counts down from 30, with a button to refresh now and one to cancel, which leaves the page alone until the next version. Someone who only just opened it, or came back to it, gets the new one at once.
// It never refreshes over something that would be lost. The countdown waits while someone types, while a paper code is still being written down (data-hold), and while an app in a frame holds something.
// Such an app tells it, and never what it is: { holds: true } or { holds: false }, whenever that changes. One that doesn't tell may hold something once it was used. That's only a guess, so it ends when nobody has touched the app for two minutes and another page is in front.
// While it waits, it says for which page, and a tap on the name goes there.
{
  const RUNNING = /\d+(\.\d+)+/, EVERY = 60000, REST = 50000, WAIT = 30, AFTER = 10, PAUSE = 5000, GUESS = 120000, GESTURE = 5200;      // EVERY: how long between two looks; REST: how long it leaves out looks after one that got no answer; WAIT: seconds to count down; AFTER: the least of them that are left once nothing holds it any more; PAUSE: how long after the last letter someone is still typing; GUESS: how long an app that doesn't tell is waited for once it's left; GESTURE: a press counts as recent for this long in browsers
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
  let typed = -PAUSE, where = null; addEventListener('input', e => { typed = performance.now(); where = e.target; }, true);
  const used = new Map(), told = new Map(), frames = () => [...document.querySelectorAll('.real iframe')], sheetOf = el => el.closest('.sheet');      // used: when a frame was last touched
  // A tap inside a frame never reaches this page: it loses the focus to the frame, and the browser only says that there was a press somewhere. A frame that takes the focus by itself comes with no press, or with the one that opened its page.
  let pressed = -GESTURE; for (const what of ['pointerdown', 'pointerup', 'keydown']) addEventListener(what, () => { pressed = performance.now(); }, true);
  function touch() { const f = document.activeElement, now = performance.now(); if (f?.tagName === 'IFRAME' && (!navigator.userActivation || navigator.userActivation.isActive && now - pressed > GESTURE)) used.set(f, now); }
  addEventListener('blur', () => setTimeout(touch)); setInterval(touch, 1000);
  addEventListener('message', e => { if (typeof e.data?.holds !== 'boolean') return; const f = frames().find(f => f.contentWindow === e.source); if (f && new URL(f.src).origin === e.origin) told.set(f, e.data.holds); });
  const written = page => [...page.querySelectorAll('textarea, input:not([type]), input[type=text]')].some(b => b.value.trim());
  const sure = f => { if (told.has(f)) return told.get(f); try { if (f.contentDocument) return written(f.contentDocument); } catch {} };      // true, false, or undefined when nobody can tell
  const guess = f => sure(f) === undefined && used.has(f) && (sheetOf(f).classList.contains('on') || performance.now() - used.get(f) < GUESS);
  const unsent = b => !(keeps && b.closest('#idea')) && b.value.trim() && (b.type === 'search' ? b === document.activeElement : b.value !== (words.get(b) ?? ''));
  // what it waits for: a kind, and the page that it's on. null: nothing
  function holds() {
    const typing = performance.now() - typed < PAUSE, box = boxes().find(unsent) || typing && where, code = document.querySelector('[data-hold]:not([hidden])'), known = !code && !box && frames().find(sure), maybe = !code && !box && !known && frames().find(guess);
    if (code) return { why: 'code', on: sheetOf(code) }; if (box) return { why: 'words', on: sheetOf(box) }; if (known) return { why: 'app', on: sheetOf(known) }; if (document.querySelector('#you button:disabled')) return { why: 'sent' };
    return maybe ? { why: 'maybe', on: sheetOf(maybe) } : null;
  }
  const way = on => Object.assign(document.createElement('button'), { type: 'button', className: 'to-it', textContent: on.dataset.name, onclick: () => TABS.open(on.id) });
  function says({ why, on }) {
    if (!on || why === 'sent') return [LANG('It waits until you’re done.')];
    const name = way(on); if (why === 'app') return LANG.nodes('It waits for {name}.', { name }); if (why === 'maybe') return LANG.nodes('{name} may have something open.', { name });
    if (why === 'code') return LANG.nodes('It waits for your paper code on {name}.', { name }); return LANG.nodes('It waits for your words on {name}.', { name });
  }

  // ---- the refresh ----
  let found = null, past = running, asking = false, rest = 0, seen = null, box = null, left = 0, came = true;
  function refresh() { visit.set(TRIED, found); visit.set(PLACE, JSON.stringify({ top: inside()?.scrollTop || 0, whole: history.state?.whole })); location.replace(PAGE.address({ v: found })); }
  function cancel() { past = found; found = null; box.remove(); box = null; }
  function count() {
    if (!box || document.hidden) return; const waits = holds();
    if (waits) left = Math.max(left, AFTER); else if (left-- <= 0) { left = WAIT; refresh(); return; }
    const line = box.querySelector('span'), now = waits ? waits.why + (waits.on?.id || '') : '';
    if (!waits) line.textContent = LANG.many(Math.max(left, 0), 'Refreshing in 1 second', 'Refreshing in {n} seconds'); else if (line.dataset.for !== now) line.replaceChildren(...says(waits)); line.dataset.for = now;      // the same words stay, so that a tap on the name isn't lost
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
    if (performance.now() < rest) return;
    asking = true;
    try {
      const ask = method => fetch(`${location.pathname}?check=${Date.now()}`, { method, cache: 'no-store' }).then(r => { if (!r.ok) throw r.status; return r; });
      const mark = (await ask('HEAD')).headers.get('etag');      // a few bytes. The page itself is only fetched when it has changed.
      if (!mark || mark !== seen) {
        const page = numberIn(await (await ask('GET')).text()); seen = mark;
        if (page && newer(page, past)) {
          if (visit.get(TRIED) === page) { visit.drop(TRIED); rest = performance.now() + REST; seen = null; }      // the refresh still brought the old page: give the new one time to arrive everywhere
          else { found = page; offer(); }
        }
      }
    } catch { rest = performance.now() + REST; }
    asking = came = false;
  }
  check(); setInterval(check, EVERY); document.addEventListener('visibilitychange', () => { came = !document.hidden; check(); }); addEventListener('focus', check);
}
