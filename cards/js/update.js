/* A newer version: the page looks when it comes back in front, and every ten minutes. It reloads by itself only when nothing would be lost.
   A phrase, a mnemonic or a key in the box is kept nowhere, so then a small bar offers the update instead.
   In its tab on aftpeople.net it tells the page around it whether it holds something, so that page doesn't refresh over it either: { holds }. Only yes or no goes out, never what it is. */
(function () {
  'use strict';
  var EVERY = 10 * 60 * 1000, $ = function (id) { return document.getElementById(id); };
  var found = null, bar = null, asked = Date.now(), query = new URLSearchParams(location.search);
  if (query.has('v')) { query.delete('v'); history.replaceState(null, '', location.pathname + (String(query) ? '?' + query : '') + location.hash); }
  function numbers(v) { return v.replace(/^v/, '').split('.').map(Number); }
  function newer(a, b) { a = numbers(a); b = numbers(b); for (var i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]; return false; }
  function busy() { return !!($('w_sheet') || $('a_confirmPop') || $('a_coinMenu') || document.querySelector('.a_card.a_flipped')); }
  function holds() { var t = $('a_txt'), v = t ? t.value.trim() : ''; return v && !/^CARDS:VIEW1:/i.test(v); }
  function reload() { query.set('v', found.slice(1)); location.replace(location.pathname + '?' + query + location.hash); }
  function go() {
    if (busy()) return;
    if (!holds()) { reload(); return; }
    if (bar) return;
    bar = document.createElement('button'); bar.type = 'button'; bar.id = 'w_update';
    bar.textContent = 'Version ' + found + ' is ready. Tap to update (this clears the phrase box).';
    bar.onclick = function () { if (!busy()) reload(); };
    document.body.append(bar);
  }
  function check() {
    if (document.hidden || location.protocol === 'file:') return;
    if (found) { go(); return; }
    if (Date.now() - asked < 60 * 1000) return;
    asked = Date.now();
    fetch(location.pathname, { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (html) {
      var m = /PAGE_VERSION = '(v\d+\.\d+\.\d+)'/.exec(html);
      if (m && newer(m[1], PAGE_VERSION)) { found = m[1]; go(); }
    }).catch(function () {});
  }
  var told = null;
  function tell() { var h = busy() || !!holds(); if (h !== told) { told = h; parent.postMessage({ holds: h }, '*'); } }
  if (window.parent !== window) { tell(); setInterval(tell, 500); }
  setInterval(function () { if (found || Date.now() - asked >= EVERY) check(); }, 5000);
  document.addEventListener('visibilitychange', check);
  addEventListener('focus', check);
})();
