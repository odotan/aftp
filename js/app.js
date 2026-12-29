// A project's app, at work inside its own card. Every project that has one shows it in the same way: a short description, the app, and then the rest of the page.
// The card's empty box with class "whole" stands where the app belongs. data-from: the site, or nothing for this one; data-path: its page there; data-own: the address where the app fills a whole window, if the page should show it; data-allow: what it may ask the browser for.
// The app loads when its card is opened for the first time, and stays loaded and in its place, so nothing in it is lost: neither another page of the site nor filling the card touches it. There's no sandbox: ANY OS opens a small window for its login. The box gets an event, "frame", before the page loads.
// An app that can say how high it is has class "tall": then it's a part of the page, there's one thing to scroll, and it's see-through. When it says that it needs a whole screen, as ANY OS does once it's open, it's as high as the others. Every other one is a bit lower than the card, so that the page can be scrolled past it. Its sign makes it fill the card, under a bar that stays in view.
// The ways back into the frame: Back, the same sign in the same place, Escape, a press on the card's own tab, the browser's back button and a reload. An app that has the keyboard tells this page about an Escape that it had no use for itself: { smaller: true }.
// An app in a folder of this site hears when its card is left and when it's in front again, { front: false } and { front: true }, so that it can stop listening or playing: the browser itself only says that when the whole page is left.
// A button with data-opens fills the card with another page of the project's site.
// A sentence that names another card leads there, in every language: data-leads says which card.
for (const words of document.querySelectorAll('[data-leads]')) {
  const id = words.dataset.leads, name = document.getElementById(id).dataset.name, at = words.textContent.indexOf(name); if (at < 0) continue;
  const text = words.firstChild.splitText(at); text.splitText(name.length); const a = document.createElement('a'); a.href = '#' + id; text.replaceWith(a); a.append(text);
}

// A short link (tools/links.mjs) goes straight to the app.
// Someone who reloads an app that fills its card gets it back in its frame. js/update.js fills it again after a refresh of its own.
if (history.state?.whole) history.replaceState(null, '');
const straight = () => { try { const to = sessionStorage.getItem('aftp-to'); sessionStorage.removeItem('aftp-to'); return to === 'app'; } catch { return false; } };
for (const whole of document.querySelectorAll('.whole')) {
  const sheet = whole.closest('.sheet'), inside = sheet.querySelector('.inside'), { from = '', path: first, own, allow } = whole.dataset, tall = whole.matches('.tall');
  const sign = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  whole.innerHTML = `<div class="bar"><button type="button" class="back">${sign('M20 12H4M11 5L4 12L11 19')}<span>${LANG('Back')}</span></button><a target="_blank" rel="noopener" translate="no" dir="ltr"></a><button type="button" class="big-one" aria-label="${LANG('Make it bigger')}" title="${LANG('Make it bigger')}">${sign('M14 4H20V10M20 4L13.500 10.500M10 20H4V14M4 20L10.500 13.500')}</button><button type="button" class="small-one" title="${LANG('Make it smaller')}"><span>${LANG('Make it smaller')}</span>${sign('M20 10H14V4M14 10L20.500 3.500M4 14H10V20M10 14L3.500 20.500')}</button></div><div class="real"></div>`;
  const [back, link, bigger, smaller] = whole.firstChild.children, box = whole.lastChild; link.hidden = !own; if (own) { link.href = own; link.textContent = link.href.replace(/^https?:\/\/|\/$/g, ''); }
  const frames = new Map();                  // one for each page of it that was opened
  let shown = null, by = null, place = 0;
  function show(path) {
    if (path === shown) return; shown = path; link.hidden = !own || path !== first;
    for (const [is, frame] of frames) frame.hidden = is !== path; if (frames.has(path)) return;
    const frame = Object.assign(document.createElement('iframe'), { src: `${from}${path}${path.includes('?') ? '&' : '?'}lang=${LANG.now}`, title: sheet.dataset.name, allow });
    frames.set(path, frame); if (tall && !from) frame.onload = () => {
      const page = frame.contentDocument, dress = () => page.documentElement.style.setProperty('--font', getComputedStyle(document.documentElement).getPropertyValue('--font'));
      page.head.append(Object.assign(page.createElement('link'), { rel: 'stylesheet', href: new URL('css/fonts.css', location).href })); dress(); addEventListener('font', dress);
    };
    if (!from) frame.addEventListener('load', () => frame.contentWindow.addEventListener('keydown', escape));
    whole.dispatchEvent(new CustomEvent('frame', { detail: frame })); box.append(frame);
  }
  // what a tall app tells: height, how high it is; screen, that it needs a whole one; to, which line of it to bring to the top of the view; top, back up to where it begins, if that's out of view
  if (tall) addEventListener('message', e => {
    if (e.source !== frames.get(first)?.contentWindow || e.origin !== new URL(from || '/', location).origin || !e.data) return; const { height, screen, to, top } = e.data;
    if (screen) whole.classList.add('screen'); else if (height > 0) { whole.classList.remove('screen'); box.style.setProperty('--high', height + 'px'); }
    if (open()) return;
    const y = box.getBoundingClientRect().top - inside.getBoundingClientRect().top;
    if (Number.isFinite(to)) inside.scrollTop += y + to - (whole.matches('.screen') ? whole.firstChild.offsetHeight : 0); if (top && y < 0) inside.scrollTop += y - 12;
  });
  const open = () => sheet.classList.contains('filled');
  const escape = e => { if (e.key === 'Escape' && !e.defaultPrevented && open() && !sheet.inert) leave(); }; addEventListener('keydown', escape);
  addEventListener('message', e => { if (e.data?.smaller === true && open() && [...frames.values()].some(f => f.contentWindow === e.source) && e.origin === new URL(from || '/', location).origin) leave(); });
  function fill(path) { show(path); if (!open()) { place = inside.scrollTop; sheet.classList.add('filled'); inside.scrollTop = 0; } frames.get(path).focus({ preventScroll: true }); }
  function clear() { if (!open()) return; sheet.classList.remove('filled'); show(first); inside.scrollTop = place; by?.focus({ preventScroll: true }); }
  const leave = () => { clear(); if (history.state?.whole) history.back(); }, enter = (path, e) => { by = e.currentTarget; history.pushState({ whole: path }, ''); fill(path); };
  back.onclick = smaller.onclick = leave; bigger.onclick = e => enter(first, e); for (const b of sheet.querySelectorAll('[data-opens]')) b.onclick = e => enter(b.dataset.opens, e);
  addEventListener('again', e => { if (e.detail === sheet.id) leave(); });
  const look = () => { if (location.hash !== '#' + sheet.id) return; const path = history.state?.whole; if (path) fill(path); else clear(); };
  addEventListener('popstate', look);
  const load = e => { if (e.detail !== sheet.id) return; removeEventListener('front', load); if (shown === null) show(first); if (straight()) inside.scrollTop = whole.offsetTop - 12; };
  // Jonemo is round, and all of it shows without scrolling, with free space around it: its class says so, and --room is what the words above leave free
  if (whole.matches('.round')) { const fit = new ResizeObserver(() => { if (!open()) whole.style.setProperty('--room', inside.clientHeight - whole.offsetTop - 28 + 'px'); }); fit.observe(inside); fit.observe(whole.parentElement); }
  if (!from) addEventListener('front', e => { for (const f of frames.values()) f.contentWindow?.postMessage({ front: e.detail === sheet.id }, location.origin); });
  addEventListener('front', load); load({ detail: TABS.now }); look();
}
