// The scroll bar, finding a project, the rocket, Jonemo, who looks at you, and the ways to reach someone.
{
  const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-mark]').forEach(el => { if (!el.matches('.sheet')) el.innerHTML = DRAW.mark[el.dataset.mark]; });

  // projects that are put away for now leave the lists that stand in the page itself too
  for (const el of document.querySelectorAll('.sheet[data-away]')) document.querySelectorAll(`li:has(> a[href="#${el.id}"])`).forEach(li => li.remove());
  document.querySelectorAll('.sign').forEach(el => { el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${DRAW.icon[el.dataset.icon]}</svg>`; });
  FONT.box($('font')); SHADE.box($('shade'), $('strength'), $('times'));

  // ---- the scroll bar shows while a card scrolls, and goes away a second after it stops. A card that is on its way up starts at its top, which isn't scrolling. ----
  const stopping = new WeakMap();
  $('sheets').addEventListener('scroll', ({ target: el }) => {
    if (!el.matches('.inside') || el.parentElement.inert) return;
    el.classList.add('scrolls'); clearTimeout(stopping.get(el)); stopping.set(el, setTimeout(() => el.classList.remove('scrolls'), 1000));
  }, { capture: true, passive: true });

  // ---- find a project: names that start with it, then words that do, then anything that has it ----
  const MOST = 4, plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  let all;
  const learn = () => { all = TABS.projects.map(p => ({ p, name: plain(p.name), more: plain(`${p.name} ${p.line} ${p.was} ${p.id.replace(/-/g, ' ')}`) })); };
  learn();
  const rank = (a, q) => a.name.startsWith(q) ? 0 : (' ' + a.name).includes(' ' + q) ? 1 : a.name.includes(q) ? 2 : a.more.includes(q) ? 3 : 9;
  // by: likes, adds or nothing, which is the newest first. Those with the same number stay in that order.
  const matches = (text, by) => { const q = plain(text), of = a => by ? LIKES.of(a.p.id)[by] : 0, list = all.map(a => ({ p: a.p, rank: q ? rank(a, q) : 0, n: of(a) })); return list.filter(h => h.rank < 9).sort((a, b) => a.rank - b.rank || b.n - a.n).map(h => h.p); };
  function link(p, state = '') {             // a project in a list: its mark, its name, one line, and how far it is with how many like it
    const li = document.createElement('li');
    li.innerHTML = `<a><span class="mark project ${p.color}">${DRAW.mark[p.mark] || ''}</span><span class="words"><b></b><span></span></span></a>`;
    li.firstChild.href = '#' + p.id; li.querySelector('.mark').style.backgroundImage = SHADE.css(SHADE.on('card', [0, 0, 0]));      // the marks are small tabs, so they get the same shading
    li.querySelector('b').textContent = p.name; li.querySelector('.words span').textContent = p.line;
    const says = [state, LIKES.says(p.id)].filter(Boolean).join(' · '); if (says) { const i = document.createElement('i'); i.textContent = says; li.querySelector('.words').append(i); }
    return li;
  }
  function tell(note, hits, most) { note.textContent = !hits.length ? LANG('No project by that name yet.') : hits.length > most ? LANG('Showing {most} of {all}. Type to narrow it down.', { most: LANG.number(most), all: LANG.number(hits.length) }) : ''; }
  // the short list, on the first page: the ones that most people like
  function search() {
    const hits = matches($('ask').value, 'likes');
    $('found').replaceChildren(...hits.slice(0, MOST).map(p => link(p))); if ($('ask').value.trim()) tell($('count'), hits, MOST); else $('count').textContent = LIKES.of(hits[0].id).likes ? LANG('The most liked ones are on top.') : '';
    return hits;
  }
  // what people posted last, on the first page too
  function fresh() {
    const posted = TABS.projects.filter(p => p.since).slice(0, 3);
    $('newest').replaceChildren(...posted.map(p => link(p, p.state))); $('fresh').hidden = !posted.length;
  }
  fresh(); addEventListener('shade', fresh);
  // the page with all of them, each with how far it is and its pin
  const PAGE = 60, pinIcon = `<svg viewBox="0 0 24 24" aria-hidden="true">${DRAW.icon.pin}</svg>`;
  const order = $('order'); let by = '';
  order.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; by = b.dataset.by; for (const o of order.children) o.setAttribute('aria-pressed', o === b); list(); });
  function list() {
    const hits = matches($('which').value, by);
    $('list').replaceChildren(...hits.slice(0, PAGE).map(p => {
      const li = link(p, p.state);
      if (TABS.canPin(p)) {
        const b = document.createElement('button'), on = TABS.isPinned(p); b.type = 'button'; b.className = 'pin'; b.dataset.id = p.id; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', LANG('Pin {name}', { name: p.name }));
        b.innerHTML = pinIcon + `<span>${LANG(on ? 'Pinned' : 'Pin')}</span>`; li.append(b);
      }
      return li; }));
    tell($('many'), hits, PAGE); return hits;
  }
  $('list').addEventListener('click', e => { const b = e.target.closest('.pin'); if (!b) return; TABS.pin(b.dataset.id, true); $('list').querySelector(`[data-id="${b.dataset.id}"]`)?.focus({ preventScroll: true }); });
  for (const [form, input, fill] of [['find', 'ask', search], ['look', 'which', list]]) {
    $(input).addEventListener('input', fill); addEventListener('shade', fill);
    $(form).addEventListener('submit', e => { e.preventDefault(); const h = fill(); if ($(input).value.trim() && h[0]) { $(input).blur(); TABS.open(h[0].id); } });
    fill();
  }
  addEventListener('pins', () => { learn(); search(); list(); fresh(); }); addEventListener('likes', () => { search(); list(); fresh(); });

  $('rocket').innerHTML = DRAW.rocket();

  // ---- Jonemo looks around, and at your finger or mouse ----
  const pic = $('jonemo-picture');
  pic.innerHTML = DRAW.jonemo();
  if (!calm.matches) {
    const pupils = pic.querySelectorAll('.pupil'), eyes = pic.querySelectorAll('.eye'), here = () => TABS.now === 'jonemo' && !document.hidden;
    const look = (x, y) => pupils.forEach(p => { p.style.transition = 'transform .25s'; p.style.transform = `translate(${x}px, ${y}px)`; });
    let seen = 0;
    addEventListener('pointermove', e => { if (!here()) return; const r = pic.getBoundingClientRect();
      const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height * .2, d = Math.hypot(dx, dy) || 1, k = Math.min(.36, d / 500);
      seen = Date.now(); look(dx / d * k, dy / d * k); }, { passive: true });
    setInterval(() => { if (here() && Date.now() - seen > 4000) look((Math.random() - .5) * .6, (Math.random() - .5) * .4); }, 2600);
    setInterval(() => { if (here()) eyes.forEach(e => e.animate?.([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.06)' }, { transform: 'scaleY(1)' }], { duration: 190 })); }, 4300);
  }

  // ---- a flower: one hexagon in the middle and six around it. This is where each one stands, the middle first. ----
  const at = [[34.5, 31.3], [18, 2.4], [51, 2.4], [67.5, 31.3], [51, 60.3], [18, 60.3], [1.5, 31.3]];
  const place = i => `left:${at[i][0]}%;top:${at[i][1]}%`;

  // ---- ways to reach Maya ----
  const ways = [
    ['call', 'Call', '#26B9FC', 'Call: your phone rings Maya’s. You never had to look up the number.'],
    ['mail', 'Mail', '#F8BF4C', 'Mail: your own mail app opens, with Maya’s address filled in.'],
    ['chat', 'Chat', '#1CC580', 'Chat: the chat app Maya likes best opens, on your conversation.'],
    ['meet', 'Meet', '#FF6162', 'Meet: Maya shares a place on the map with friends only, and you’re one.'],
    ['photos', 'Photos', '#FF64FE', 'Photos: Maya’s page opens in the photo app you both use.'],
    ['video', 'Video', '#A48BFF', 'Video: a video call starts in the app you both have.']];
  const comb = $('comb');
  comb.innerHTML = `<div class="cell person" style="${place(0)};--c:var(--white)">${DRAW.hex}<span>${LANG('Maya')}</span></div>`
    + ways.map(([k, name, c], i) => `<button type="button" class="cell way" aria-pressed="false" style="${place(i + 1)};--c:${c}">${DRAW.hex}<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${DRAW.icon[k]}</svg><span>${LANG(name)}</span></button>`).join('');
  comb.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const every = [...comb.querySelectorAll('button')];
    every.forEach(o => o.setAttribute('aria-pressed', o === b));
    $('reach').textContent = LANG(ways[every.indexOf(b)][3]);
    $('reach').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
  });

  // ---- saying hi, as on hiu.sh: your count with someone runs until they press back. Here they always do, after a few seconds. ----
  const people = ['Maya', 'Noa', 'Leo', 'Ella', 'Sam', 'Ivy', 'Max'].map(name => LANG(name)), hi = $('hi'), says = $('hi-says');
  hi.innerHTML = people.map((name, i) => `<button type="button" class="cell press" aria-pressed="false" style="${place(i)}">${DRAW.hex}<span>${name}</span><span class="count" aria-hidden="true"></span></button>`).join('');
  let score = 0;
  hi.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const name = people[[...hi.children].indexOf(b)], count = b.querySelector('.count'), until = 8 + Math.floor(Math.random() * 8);
    if (b.getAttribute('aria-pressed') === 'true') { says.textContent = LANG('You said hi already. Now it’s {name}’s turn.', { name }); return; }
    let n = 0;
    b.setAttribute('aria-pressed', 'true'); count.textContent = '+0'; says.textContent = LANG('You said hi. Every block is a point for you, until {name} says hi back.', { name });
    const blocks = setInterval(() => {                // Solana makes about 2.5 blocks a second
      if (n < until) { count.textContent = '+' + ++n; return; }
      clearInterval(blocks); score += n;
      b.setAttribute('aria-pressed', 'false'); count.textContent = '';
      says.textContent = LANG('{name} said hi back. You have {score} points, and now the count runs for {name}.', { name, score });
    }, 400);
  });

  // ---- thanx: the last four digits of a payment say thanks ----
  $('offers').innerHTML = [['Maya', 'fixed my bike', '0.0004'], ['Leo', 'taught me guitar', '0.0003'], ['Ella', 'baked us bread', '0.0001']].map(([who, what, paid]) =>
    `<li><button type="button" class="sign" aria-pressed="false" aria-label="${LANG('Say thanks to {name}', { name: LANG(who) })}"><svg viewBox="0 0 24 24" aria-hidden="true">${DRAW.icon.heart}</svg></button><p><b>${LANG(who)}</b> ${LANG(what)}<span class="paid" dir="ltr">${paid}<b>0000</b> BTC</span></p></li>`).join('');
  $('offers').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const on = b.getAttribute('aria-pressed') !== 'true', p = b.nextSibling, who = p.firstChild.textContent;
    b.setAttribute('aria-pressed', on); p.querySelector('.paid b').textContent = on ? '9999' : '0000';
    $('thanx-says').textContent = on ? LANG('{name} can see how happy you are: 9999.', { name: who }) : LANG('Press a heart and look at the last four digits.');
  });

  // ---- Lost and Found ----
  $('map').innerHTML = DRAW.map();

  // ---- Parking ----
  $('street').innerHTML = DRAW.street();

  // ---- Shawarma ----
  $('spit').innerHTML = DRAW.spit();

  // ---- Prezzo: a menu in pictures ----
  $('dishes').innerHTML = [['noodles', 'Noodle soup'], ['pizza', 'Pizza'], ['salad', 'Green salad'], ['cake', 'Cherry cake']].map(([k, name]) => `<button type="button" class="dish">${DRAW.dish[k]}<span>${LANG(name)}</span></button>`).join('') + `<button type="button" class="waiter">${LANG('Call the waiter')}</button>`;
  let ordered = 0;
  $('dishes').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $('prezzo-says').textContent = b.matches('.waiter') ? LANG('The waiter is on the way to your table.') : LANG(++ordered === 1 ? '{dish} is ordered. That’s one dish for your table.' : '{dish} is ordered. That’s {n} dishes for your table.', { dish: b.textContent, n: ordered });
  });

  // ---- the real thing, from the project's own site, in a frame that loads when its card is opened for the first time ----
  // This page can't look inside the frame. data-needs is a file that says the site is there and ready: without it, the drawing or the example stays.
  function real(box, ready) {
    const { from, path = '/', needs = '/', card, title, allow } = box.dataset;
    const load = async e => {
      if (e.detail !== card) return;
      removeEventListener('front', load);
      try { if (!(await fetch(from + needs, { method: 'HEAD' })).ok) return; } catch { return; }
      const frame = Object.assign(document.createElement('iframe'), { src: `${from}${path}${path.includes('?') ? '&' : '?'}lang=${LANG.now}`, title, allow });
      ready(frame, from); box.append(frame);
    };
    addEventListener('front', load); load({ detail: TABS.now });
  }
  const playing = (box, on) => box.parentElement.classList.toggle('playing', on);
  // Jonemo takes the place of its drawing as soon as it has loaded
  real($('jonemo-real'), frame => frame.addEventListener('load', () => playing($('jonemo-real'), true), { once: true }));
  // hiu.sh says which of its two screens is showing. "door": only its button, which asks at hiu.sh who you are. "play": your own game,
  // and then it takes the place of the example. It never says who you are.
  real($('hi-real'), (frame, from) => addEventListener('message', m => {
    if (m.origin !== from || m.source !== frame.contentWindow || !/^(door|play)$/.test(m.data?.hiush)) return;
    $('hi-real').className = 'real ' + m.data.hiush; playing($('hi-real'), m.data.hiush === 'play');
  }));
}
