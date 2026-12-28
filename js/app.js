// A project's app, inside its own card. Every project that has one opens it in the same way.
// A button with data-opens fills its card with that page of the project's own site, under one thin bar that leads back. The card's empty box with class "whole" says the rest:
// data-from, the site, or nothing for this one; data-own, the address where the app fills a whole window; data-allow, what it may ask the browser for.
// The page stays loaded when it's closed and while another card is in front, so nothing in it is lost. There's no sandbox: ANY OS opens a small window for its login.
// It's a page like the others: the browser's back button closes it, and so does a press on the card's own tab.
for (const whole of document.querySelectorAll('.whole')) {
  const sheet = whole.closest('.sheet'), inside = sheet.querySelector('.inside'), { from = '', own, allow } = whole.dataset, first = sheet.querySelector('[data-opens]').dataset.opens;
  whole.innerHTML = `<div class="bar"><button type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4M11 5L4 12L11 19"/></svg><span>${LANG('Back')}</span></button><a target="_blank" rel="noopener" translate="no" dir="ltr"></a></div><div class="real"></div>`;
  const [back, link] = whole.firstChild.children, box = whole.lastChild; link.href = own; link.textContent = link.href.replace(/^https?:\/\/|\/$/g, '');
  let shown = '', by = null;
  function fill(path) {
    if (path !== shown) { shown = path; box.replaceChildren(Object.assign(document.createElement('iframe'), { src: `${from}${path}?lang=${LANG.now}`, title: sheet.dataset.name, allow })); }
    link.hidden = path !== first; sheet.classList.add('filled'); whole.inert = false; inside.inert = true; box.firstChild.focus();
  }
  function clear() { if (!sheet.classList.contains('filled')) return; sheet.classList.remove('filled'); whole.inert = true; inside.inert = false; by?.focus({ preventScroll: true }); }
  const leave = () => { clear(); if (history.state?.whole) history.back(); };
  back.onclick = leave; addEventListener('again', e => { if (e.detail === sheet.id) leave(); });
  sheet.addEventListener('click', e => { const b = e.target.closest('[data-opens]'); if (!b) return; by = b; history.pushState({ whole: b.dataset.opens }, ''); fill(b.dataset.opens); });
  const look = () => { if (location.hash !== '#' + sheet.id) return; const path = history.state?.whole; if (path) fill(path); else clear(); };
  addEventListener('popstate', look); look();
}
