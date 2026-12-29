// An app without this site around it. Two signs stand at the foot of every project that has an app, beside its like and its pin: one opens the app by itself, in a new tab of the browser, and one shares a link to only the app.
// The app still works inside its own tab (js/app.js). This file runs before js/tabs.js, which puts them there.
const ALONE = (() => {
  const sign = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const out = sign('M14 4H20V10M20 4L11 13M10 5H6.500A2.500 2.500 0 0 0 4 7.500V17.500A2.500 2.500 0 0 0 6.500 20H16.500A2.500 2.500 0 0 0 19 17.500V14'), send = sign('M12 15V3.500M7.500 8L12 3.500L16.500 8M8 11H6.500A1.500 1.500 0 0 0 5 12.500V19A1.500 1.500 0 0 0 6.500 20.500H17.500A1.500 1.500 0 0 0 19 19V12.500A1.500 1.500 0 0 0 17.500 11H16');
  const appOf = card => card.querySelector('.whole');
  // The app's own page, in this page's language. "part" and "in" are only for an app inside its tab.
  function address(card) { const { from = '', path } = appOf(card).dataset, to = new URL(from + path, document.baseURI); to.hash = ''; for (const k of ['part', 'in']) to.searchParams.delete(k); to.searchParams.set('lang', LANG.now); return to.href; }
  // the short link to share, which shows a preview in that language (tools/links.mjs)
  const link = card => new URL(`/${LANG.now}/${card.id}-app`, location).href;
  async function share(card) {
    const url = link(card);
    try { if (navigator.share) { await navigator.share({ title: card.dataset.name, url }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); PAGE.tell(LANG('The link is copied. Paste it into a message.')); } catch { PAGE.tell(url); }
  }

  function button(card) {
    const box = document.createElement('div'); box.className = 'alone';
    box.innerHTML = `<a target="_blank" rel="noopener" title="${LANG('Open in new tab')}">${out}<span>${LANG('Open in new tab')}</span></a><button type="button" title="${LANG('Share only the app')}" aria-label="${LANG('Share only the app')}">${send}</button>`;
    const [open, pass] = box.children; open.href = address(card); pass.onclick = () => share(card);
    return box;
  }
  return { has: card => !!appOf(card), button, address, link };
})();
