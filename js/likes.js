// How many people like each project, and how many added its tab. js/account.js brings the numbers and sends the presses; this file keeps them and shows them.
// It runs before js/tabs.js, which puts the like button at the foot of a project.
const LIKES = (() => {
  const COUNTS = 'aftp-counts', LIKED = 'aftp-liked';
  const read = (key, or) => { try { return JSON.parse(localStorage.getItem(key)) || or; } catch { return or; } }, keep = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} };
  let counts = read(COUNTS, {}), liked = new Set([].concat(read(LIKED, []))), at = 0;      // counts: id → [likes, adds]. at: when someone last pressed something here
  const whole = n => Number.isSafeInteger(n) && n > 0 ? n : 0;
  const of = id => ({ likes: whole(counts[id]?.[0]), adds: whole(counts[id]?.[1]), on: liked.has(id) });
  const can = id => RULES.ours.includes(id) || !!document.getElementById(id)?.matches('[data-posted]');
  function says(id) { const { likes, adds } = of(id); return [likes && LANG.many(likes, '{n} like', '{n} likes'), adds && LANG('added by {n}', { n: LANG.number(adds) })].filter(Boolean).map(t => t.replace(/ /g, '\u00A0')).join(' · '); }

  // ---- the button ----
  function dress(b) {
    const { likes, on } = of(b.dataset.id);
    b.setAttribute('aria-pressed', on); b.title = LANG(on ? 'Take your like back' : 'Like it'); b.setAttribute('aria-label', LANG('Like, {n} so far', { n: likes }));
    b.querySelector('span').textContent = LANG(on ? 'Liked' : 'Like'); b.querySelector('b').textContent = likes ? LANG.number(likes) : '';
  }
  function button(id) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'like'; b.dataset.id = id;
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${DRAW.icon.heart}</svg><span></span><b></b>`; dress(b);
    b.onclick = () => dispatchEvent(new CustomEvent('like', { detail: { id, on: !of(id).on } })); return b;
  }
  function changed() { keep(COUNTS, counts); keep(LIKED, [...liked]); document.querySelectorAll('.like').forEach(dress); dispatchEvent(new Event('likes')); }

  // everyone's numbers, and what this person likes. Either can be left out.
  function bring(all, mine) {
    const before = JSON.stringify([counts, [...liked]]);
    if (all && typeof all === 'object') counts = all; if (Array.isArray(mine)) liked = new Set(mine);
    if (JSON.stringify([counts, [...liked]]) !== before) changed();
  }
  // one project's numbers after a press: first as they'll be, then as the server has them
  function put(id, { likes, adds, on }) { at = Date.now(); counts = { ...counts, [id]: [likes, adds] }; if (on !== undefined) on ? liked.add(id) : liked.delete(id); changed(); }
  return { of, can, says, button, bring, put, get at() { return at; } };
})();
