/* Inside another page, as in its tab on aftpeople.net, this page has no background and no scroller of its own.
   It is as tall as what is in it and tells the page around it how tall that is: { height }. Only that number goes out.
   A pop-up opens in the part of the frame that is on the screen, which an IntersectionObserver can tell from in here. */
(function () {
  'use strict';
  // the site's repository holds this folder too, so aftpeople.net/cards/ would open it at the site's own address: the tab opens instead
  if (/^(www\.)?aftpeople\.net$/.test(location.hostname)) { window.stop(); location.replace('/#cards'); return; }
  // open by itself, the foot leads to its tab, in the same language
  if (window.parent === window) {
    var code = new URLSearchParams(location.search).get('lang');
    if (/^[a-z]{2}$/.test(code || '')) document.addEventListener('DOMContentLoaded', function () { document.getElementById('a_home').href = 'https://aftpeople.net/' + code + '/cards'; });
    return;
  }
  var root = document.documentElement, told = 0, card = null, top = 0; root.classList.add('in-tab');
  // from the first moment on: css/tab.css, which says the same, is only read after the page's own background
  document.head.append(Object.assign(document.createElement('style'), { textContent: 'html.in-tab, html.in-tab body { background: transparent !important; }' }));
  var app = function () { return document.getElementById('a_app'); };
  function tell() {
    if (!app()) return;
    var h = Math.ceil(Math.max(app().offsetHeight, card && card.isConnected ? top + card.offsetHeight + 24 : 0));
    root.style.setProperty('--tall', h + 'px');
    if (h !== told) { told = h; parent.postMessage({ height: h }, '*'); }
  }
  var sizes = new ResizeObserver(tell);
  // answers the part of the frame that is on the screen, once
  function seen(answer) {
    var o = new IntersectionObserver(function (list) { o.disconnect(); answer(list[list.length - 1].intersectionRect); });
    o.observe(document.body);
  }
  // beside: it stays where it opened, next to what was tapped, as far as the screen allows
  function place(box, inner, beside) {
    card = inner; box.style.visibility = 'hidden';
    seen(function (r) {
      if (!box.isConnected) return;
      var h = inner.offsetHeight, room = r.height - 24, y = beside ? inner.offsetTop : r.top + (r.height - h) / 2;
      top = Math.round(Math.max(12, h > room ? r.top + 12 : Math.max(r.top + 12, Math.min(r.bottom - h - 12, y))));
      inner.style.position = 'absolute'; inner.style.top = top + 'px'; box.style.visibility = ''; sizes.observe(inner); tell();
    });
  }
  document.addEventListener('DOMContentLoaded', function () {
    sizes.observe(app()); tell();
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        m.addedNodes.forEach(function (n) {
          if (n.id === 'w_sheet' || n.id === 'a_confirm') place(n, n.firstElementChild);
          if (n.id === 'a_coinMenu') place(n, n.firstElementChild, true);
          if (n.id === 'w_update') seen(function (r) { n.style.top = r.bottom - n.offsetHeight - 14 + 'px'; });
        });
        if (m.removedNodes.length && card && !card.isConnected) { card = null; tell(); }
      });
    }).observe(document.body, { childList: true });
  });
})();
