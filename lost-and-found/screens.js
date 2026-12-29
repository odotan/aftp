// What the app shows. In this try-out there's no server: the day, the finds and the people are made up, and whoever tries it plays both phones.
const SCREENS = (() => {
  const VERSION = '0.0.2', PART = new URLSearchParams(location.search).has('part'), page = document.getElementById('page'), tabs = document.getElementById('tabs');
  const tell = what => { if (PART) { parent.postMessage(what, '*'); } };
  if (PART) { document.documentElement.classList.add('part'); new ResizeObserver(() => { tell({ height: document.body.offsetHeight }); }).observe(document.body); }
  document.documentElement.dataset.version = VERSION;
  const { PLACES, KINDS, COLORS, ASK, NOW } = DAY;

  // ---- building blocks: every screen is made of these ----
  const say = (tag, what, more = {}) => { const e = document.createElement(tag); e.append(...[].concat(what ?? []).filter(x => x != null && x !== false)); for (const [k, v] of Object.entries(more)) k in e && k !== 'list' ? e[k] = v : e.setAttribute(k, v); return e; };
  const button = (text, go, kind = '') => say('button', text, { type: 'button', className: kind, onclick: go });
  const box = (kind, ...what) => say('div', what, { className: kind });
  const small = text => say('p', text, { className: 'small' });
  const drawn = (kind, inner, more = {}) => { const e = box(kind); e.innerHTML = inner; for (const [k, v] of Object.entries(more)) e.setAttribute(k, v); return e; };
  const back = to => button(LANG('Back'), () => go(to), 'back');
  const trying = (text, act) => box('try', say('span', LANG('Try-out')), button(text, act, 'quiet'));      // what only a try-out has: it makes the other people do something
  const clock = t => { const d = new Date(); d.setHours(0, t, 0, 0); return d.toLocaleTimeString(LANG.now === 'en' ? undefined : `${LANG.local}-u-nu-latn`, { hour: 'numeric', minute: '2-digit' }); };
  const own = text => say('span', text, { translate: false, dir: 'auto' });
  let note = '', ids = 0;
  const noted = () => note && say('p', note, { className: 'note', role: 'status' });

  // One of several. A second press leaves it open again, where that's allowed.
  function choose(name, all, now, pick, must) {
    const id = 'q' + ++ids, set = say('div', all.map(([k, text, dot]) => say('button', [dot && say('i', [], { style: `background:${dot}` }), text], { type: 'button', 'aria-pressed': now() === k, onclick: () => { pick(now() === k && !must ? '' : k); for (const [i, b] of [...set.children].entries()) b.setAttribute('aria-pressed', now() === all[i][0]); } })), { className: 'chips', role: 'group', 'aria-labelledby': id });
    return box('field', say('h2', name, { id }), set);
  }
  const field = (name, value, type, more = {}) => say('label', [say('b', name), say('input', [], { value, maxLength: 120, dir: 'auto', autocomplete: 'off', oninput: e => { type(e.target.value); holds(); }, ...more })], { className: 'field' });

  // ---- drawings ----
  const SIGN = {
    keys: '<circle cx="7.800" cy="16.200" r="4.700"/><path d="M11.200 12.800L20.500 3.500M16.300 7.700L19.600 11"/>', wallet: '<path d="M4 7.500h14.500a1.500 1.500 0 0 1 1.500 1.500v9a1.500 1.500 0 0 1-1.500 1.500H5.500A1.500 1.500 0 0 1 4 18zM4 7.500a2 2 0 0 1 1.500-2L16 4v3.500M20 11.500h-4a2 2 0 0 0 0 4h4"/>',
    phone: '<rect x="6.500" y="2.800" width="11" height="18.400" rx="2.500"/><path d="M11 18h2"/>', bag: '<path d="M5 8.500h14l1 12H4zM8.500 8.500V7a3.500 3.500 0 0 1 7 0v1.500"/>', glasses: '<circle cx="6.500" cy="14" r="3.800"/><circle cx="17.500" cy="14" r="3.800"/><path d="M10.300 13.500q1.700-1.500 3.400 0M2.700 13L5 6.500M21.300 13L19 6.500"/>',
    earphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.500" height="6.500" rx="2"/><rect x="16.500" y="14" width="4.500" height="6.500" rx="2"/>', jacket: '<path d="M9 3.500L4 6.500 2.800 17H6v3.500h12V17h3.200L20 6.500l-5-3L12 7zM12 7v13.500M6 17V11M18 17V11"/>', umbrella: '<path d="M3 12.500a9 9 0 0 1 18 0zM12 12.500V19a2 2 0 0 0 4 0M12 3.500V2.500"/>', other: '<path d="M4 8l8-4.500L20 8v8.500l-8 4.500-8-4.500zM4 8l8 4.500L20 8M12 12.500V21"/>',
  };
  const icon = kind => `<g fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${SIGN[kind]}</g>`;
  const badge = kind => drawn('badge', `<svg viewBox="0 0 24 24">${icon(kind)}</svg>`, { 'aria-hidden': 'true' });

  // The town from above, 5 metres to a point: the way through the day, its stops with their numbers, and finds as drops
  function map(finds = [], way = true) {
    const [W, H] = DAY.SIZE.map(n => n / 5), at = ([x, y]) => [x / 5, y / 5], shown = [];
    for (const [i, s] of state.day.entries()) { const [x, y] = at(DAY.AT[s.place]), same = shown.find(o => o.x === x && o.y === y); if (same) { same.n.push(i + 1); same.out &&= s.out; } else shown.push({ x, y, n: [i + 1], out: s.out }); }
    const stop = ({ x, y, n, out }) => `<g transform="translate(${x} ${y})" class="stop${out ? ' out' : ''}"><rect x="${n.length > 1 ? -20 : -13}" y="-13" width="${n.length > 1 ? 40 : 26}" height="26" rx="13"/><text y="5.500">${n.join(' · ')}</text></g>`;
    const drop = f => `<g transform="translate(${f.x / 5} ${f.y / 5 - 12})" class="drop"><path d="M0 0C-15-16-19-22-19-30a19 19 0 0 1 38 0C19-22 15-16 0 0z"/><svg x="-12" y="-42" width="24" height="24" viewBox="0 0 24 24">${icon(f.kind)}</svg></g>`;
    return drawn('map', `<svg viewBox="0 0 ${W} ${H}"><path class="land" d="M0 0H${W}V${H}H0z"/><path class="green" d="M184 92h84a4 4 0 0 1 4 4v58a4 4 0 0 1-4 4h-84a4 4 0 0 1-4-4V96a4 4 0 0 1 4-4z"/>
      <path class="street" d="M0 80H${W}M0 170H${W}M0 245H${W}M60 0V${H}M170 0V${H}M285 0V${H}"/><g class="trees"><circle cx="200" cy="112" r="8"/><circle cx="252" cy="108" r="9"/><circle cx="198" cy="142" r="7"/><circle cx="256" cy="140" r="7"/></g>
      ${way ? `<path class="way" d="M${DAY.WAY.map(p => at(p).join(' ')).join('L')}"/>${shown.map(stop).join('')}` : ''}${finds.map(drop).join('')}</svg>`, { role: 'img', 'aria-label': finds.length ? LANG('A map of your day, with what was found near it') : LANG('A map of your day') });
  }

  // ---- what is known: only in this page, and gone with it ----
  const state = { day: DAY.day(), finds: DAY.finds(), tab: 'day', at: { day: 'day', lost: 'lost', found: 'found' }, side: 'lost', lost: {}, mine: {}, one: null, tries: {}, answer: '', talk: [], write: '' };
  const again = () => { state.day = DAY.day(); state.finds = DAY.finds(); state.tries = {}; };
  const holds = () => { tell({ holds: !!(state.answer || state.write || state.mine.kept) }); };
  const name = f => KINDS[f.kind][0] + (f.color ? ' · ' + COLORS[f.color][0] : '');
  const nearest = f => Object.keys(DAY.AT).map(k => [k, Math.hypot(DAY.AT[k][0] - f.x, DAY.AT[k][1] - f.y)]).sort((a, b) => a[1] - b[1])[0][0];
  const kinds = Object.entries(KINDS).map(([k, [text]]) => [k, text]), colors = Object.entries(COLORS);
  const seen = f => { const o = CORE.open(f); return box('card', badge(o.kind), box('words', say('h2', name(o)), say('p', LANG('About {time}, near here: {place}', { time: clock(o.t), place: PLACES[nearest(f)] })), say('p', ASK[o.ask], { className: 'quote' }))); };
  const pairs = list => say('dl', list.map(([a, b]) => box('', say('dt', a), say('dd', b))), { className: 'pairs' });

  const answered = right => {
    const f = state.one, lost = state.side === 'lost', said = state.answer; state.answer = '';
    if (right) { state.talk = [{ text: lost ? { me: LANG('Hi! I have it with me. We can meet where I found it.'), desk: LANG('Hi! I handed it in at the counter there. Just ask for it.'), there: LANG('Hi! It’s still there. I put it where you see it easily.') }[f.where] : LANG('That’s mine! Thank you so much. Where can I get it?') }]; return go('talk'); }
    const n = state.tries[f.id] = (state.tries[f.id] || 0) + 1;
    if (!lost) return go('out', LANG('They hear that it wasn’t right. After two wrong answers nobody can ask again.'));
    if (n < CORE.TRIES) return go('claim', LANG('That wasn’t it. You have one try left.')); go('list', LANG('Both tries are used up, so that one is closed for you.'));
  };
  const send = text => { if (!text.trim()) return; const first = !state.talk.some(m => m.mine); state.talk.push({ mine: true, text: text.trim() }); if (first) state.talk.push({ text: LANG('Yes, that’s fine. See you there.') }); state.write = ''; draw(); };

  // ---- the screens ----
  const views = {
    day: () => !state.day.length ? [say('h1', LANG('This day is deleted')), say('p', LANG('Without it, the app can’t tell where you may have lost something.')), button(LANG('Start the day again'), () => { again(); go('day'); })] : [
      say('h1', LANG('Where you were today')), map(),
      say('p', LANG('The app notices this by itself and keeps it on your phone, so it’s there when you lose something.')),
      say('ol', state.day.map((s, i) => say('li', [say('b', i + 1), box('words', say('h2', PLACES[s.place]), say('p', LANG('{from} to {to}', { from: clock(s.from), to: clock(s.to) }))), say('button', s.out ? LANG('Put back') : LANG('Leave out'), { type: 'button', className: 'slim quiet', 'aria-label': `${s.out ? LANG('Put back') : LANG('Leave out')}: ${PLACES[s.place]}, ${clock(s.from)}`, onclick: () => { s.out = !s.out; draw(); } })], { className: s.out ? 'out' : '' })), { className: 'stops' }),
      small(LANG('A place that you leave out isn’t used when you look for something.')),
      button(LANG('Delete this day'), () => { state.day = []; go('day'); }, 'quiet'),
    ],
    lost: () => !state.day.length ? [say('h1', LANG('What did you lose?')), say('p', LANG('Without it, the app can’t tell where you may have lost something.')), button(LANG('Start the day again'), () => { again(); draw(); })] : [
      say('h1', LANG('What did you lose?')), noted(),
      choose(LANG('What is it?'), kinds, () => state.lost.kind, k => { state.lost.kind = k; }, true),
      choose(LANG('Which color?'), colors.map(([k, [text, dot]]) => [k, text, dot]), () => state.lost.color || '', k => { state.lost.color = k; }),
      choose(LANG('Where did you still have it?'), state.day.map(s => [s.from, `${PLACES[s.place]}, ${clock(s.from)}`]), () => state.lost.since ?? '', k => { state.lost.since = k === '' ? null : k; }),
      small(LANG('Leave open what you’re not sure about.')),
      button(LANG('Look for it'), () => { if (!state.lost.kind) { note = LANG('First say what it is.'); return draw(); } go('list'); }),
    ],
    list: () => {
      const { fits, not } = CORE.look(state.finds.map(CORE.open), state.lost, state.day), left = fits.filter(f => (state.tries[f.find.id] || 0) < CORE.TRIES), some = state.day.some(s => !s.out && s.to > (state.lost.since ?? -1));
      return [
        back('lost'), say('h1', left.length ? LANG('This may be yours') : LANG('Nothing fits yet')), map(left.map(f => f.find)), noted(),
        ...left.map(({ find, much, stretch: s }) => box('card', badge(find.kind), box('words', say('p', [LANG('Could be yours'), LANG('Fits your day well'), LANG('Fits your day very well')][CORE.grade(much)], { className: 'fit' }), say('h2', name(find)),
          say('p', LANG('Near here: {place}. You were there from {from} to {to}, and it was found at about {time}.', { place: PLACES[s.place], from: clock(s.from), to: clock(s.to), time: clock(find.t) }))), button(LANG('Is it mine?'), () => { state.one = state.finds.find(f => f.id === find.id); state.side = 'lost'; state.answer = ''; go('claim'); }))),
        !left.length && say('p', some ? LANG('The app keeps looking, and tells you as soon as someone finds something that fits.') : LANG('You left out every place, so there’s nothing to compare with.')),
        not.length > 0 && small(LANG('Can’t be yours: {n}. Found before you came by, or where you never were.', { n: not.length })),
        some && !left.length && trying(LANG('Someone finds it'), () => { const f = DAY.later(state.lost, state.day); state.finds.push({ ...f, id: f.id + '-' + state.finds.length }); go('list'); }),
        small(LANG('Your phone compared this by itself. Nobody sees where you were.')),
      ];
    },
    claim: () => [
      back('list'), say('h1', LANG('Is it yours?')), noted(), box('card', badge(state.one.kind), box('words', say('p', LANG('Whoever found it kept one thing back, and asks:')), say('h2', ASK[state.one.ask]))),
      say('form', [field(LANG('Your answer'), state.answer, v => { state.answer = v; }, { required: true }), button(LANG('Send the answer'), null)], { className: 'form', onsubmit: e => { e.preventDefault(); if (state.answer.trim()) go('judge'); } }),
      box('try', say('span', LANG('Try-out')), say('p', [LANG('The right answer here:'), ' ', say('b', state.one.kept)]), button(LANG('Fill it in'), () => { state.answer = state.one.kept; draw(); }, 'quiet')),
      small(LANG('Only whoever found it sees your answer. Two wrong ones, and it’s closed for you.')),
    ],
    judge: () => { const lost = state.side === 'lost'; return [
      say('h1', lost ? LANG('Now on the other phone') : LANG('Someone thinks it’s theirs')), lost && say('p', LANG('Whoever found it compares the two and decides. In this try-out, that’s you.')),
      pairs([[LANG('The question'), ASK[state.one.ask]], [LANG('Their answer'), own(state.answer)], [LANG('Kept back'), own(state.one.kept)]]),
      box('pair', button(LANG('That’s right'), () => answered(true)), button(LANG('That’s not it'), () => answered(false), 'quiet')),
      small(LANG('An app can’t tell whether “a boat” and “a little ship” are the same. A person can.')),
    ]; },
    talk: () => [
      say('h1', LANG('You’re in touch')), say('p', LANG('No names and no numbers. You write to each other here, and all of it is deleted once the thing is back.')),
      say('ul', state.talk.map(m => say('li', own(m.text), { className: m.mine ? 'mine' : '' })), { className: 'talk', 'aria-live': 'polite' }),
      !state.talk.some(m => m.mine) && box('chips', ...[LANG('Today at eight?'), LANG('Tomorrow morning?'), LANG('At the counter?')].map(t => button(t, () => send(t)))),
      say('form', [field(LANG('Write a message'), state.write, v => { state.write = v; }), button(LANG('Send'), null, 'quiet')], { className: 'form', onsubmit: e => { e.preventDefault(); send(state.write); } }),
      say('p', LANG('Meet where other people are, and never send money first.'), { className: 'note' }), button(LANG('It’s back'), () => { const f = state.one; state.finds = state.finds.filter(o => o !== f); Object.assign(state, { talk: [], write: '', answer: '', one: null }); state[state.side === 'lost' ? 'lost' : 'mine'] = {}; go('done'); }),
    ],
    done: () => [drawn('smile', '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="56"/><path d="M40 46v6M80 46v6M34 72q26 26 52 0"/></svg>', { 'aria-hidden': 'true' }), say('h1', LANG('It’s back where it belongs')), say('p', LANG('The messages, the find and what was kept back are deleted on both phones.')), button(LANG('Done'), () => { const side = state.side; state.at[side] = side; go('day'); })],
    found: () => {
      const m = state.mine; m.where ||= 'me'; m.t ??= NOW;
      return [
        say('h1', LANG('What did you find?')), noted(),
        choose(LANG('What is it?'), kinds, () => m.kind, k => { m.kind = k; m.ask = KINDS[k][1]; draw(); }, true),
        choose(LANG('Which color?'), colors.map(([k, [text, dot]]) => [k, text, dot]), () => m.color || '', k => { m.color = k; }),
        choose(LANG('Where was it?'), Object.entries(PLACES).filter(([k]) => k !== 'home'), () => m.place, k => { m.place = k; }, true),
        choose(LANG('When?'), [[NOW, LANG('Just now')], [NOW - 60, LANG('An hour ago')], [600, LANG('This morning')]], () => m.t, k => { m.t = k; }, true),
        choose(LANG('Where is it now?'), [['me', LANG('I have it')], ['desk', LANG('Handed in at a counter')], ['there', LANG('Still there')]], () => m.where, k => { m.where = k; }, true),
        m.kind && choose(LANG('What do you ask the owner?'), KINDS[m.kind].slice(1).map(k => [k, ASK[k]]), () => m.ask, k => { m.ask = k; }, true),
        m.kind && field(LANG('The answer. Keep it to yourself.'), m.kept || '', v => { m.kept = v; }),
        m.kind && small(LANG('It stays on your phone. If there’s a name or a number in it, don’t write that down.')),
        button(LANG('Tell the others'), () => { if (!m.kind || !m.place || !m.kept?.trim()) { note = LANG('Still open: what it is, where it was, or the answer that you keep.'); return draw(); } const [x, y] = DAY.AT[m.place]; state.one = { ...m, id: 'mine-' + Date.now(), kept: m.kept.trim(), x, y }; state.side = 'found'; m.kept = ''; m.asked = 0; go('out'); }),
      ];
    },
    out: () => { const f = state.mine, one = state.one; return [
      say('h1', LANG('The others can find it now')), noted(), map([one], false), say('b', LANG('What others see')), seen(one),
      say('p', LANG('It fits only the phones that were near there before. You hear nothing until someone thinks it’s theirs.')),
      trying(LANG('Someone answers'), () => { state.side = 'found'; state.answer = f.asked++ ? one.kept : LANG('I’m not sure any more'); go('judge'); }),
      button(LANG('Take it back'), () => { state.mine = {}; state.one = null; go('found'); }, 'quiet'),
    ]; },
  };

  // Each tab keeps its place. What belongs to one side (the find, the answer, the messages) is put aside with it.
  const aside = {}, OWN = ['side', 'one', 'answer', 'talk', 'write'], TABS_ = { day: LANG('My day'), lost: LANG('I lost something'), found: LANG('I found something') };
  const tabOf = view => ({ day: 'day', lost: 'lost', list: 'lost', claim: 'lost', found: 'found', out: 'found' })[view] || state.side;
  const focus = () => { tell({ top: true }); if (!PART) page.scrollTop = 0; page.querySelector('h1')?.focus({ preventScroll: true }); };
  function go(view, said = '') { note = said; state.tab = tabOf(view); state.at[state.tab] = view; draw(); focus(); }
  function turn(tab) { if (tab === state.tab) return; aside[state.tab] = Object.fromEntries(OWN.map(k => [k, state[k]])); Object.assign(state, { one: null, answer: '', talk: [], write: '', side: tab }, aside[tab]); note = ''; state.tab = tab; if (tab === 'lost' && !state.day.length) state.at.lost = 'lost'; draw(); focus(); }
  function draw() {
    const view = state.at[state.tab], was = page.dataset.view === view ? [...page.querySelectorAll('button, input')].indexOf(document.activeElement) : -1;
    page.dataset.view = view; page.replaceChildren(...views[view]().filter(Boolean)); const h1 = page.querySelector('h1'); if (h1) h1.tabIndex = -1;
    for (const b of page.querySelectorAll('form > button')) b.type = 'submit';
    tabs.replaceChildren(...Object.entries(TABS_).map(([k, text]) => say('button', text, { type: 'button', onclick: () => turn(k), ...(k === state.tab ? { 'aria-current': 'page' } : {}) })));
    if (was >= 0) page.querySelectorAll('button, input')[was]?.focus({ preventScroll: true }); if (note) page.querySelector('.note')?.scrollIntoView({ block: 'nearest' }); holds();
  }
  LANG.page(); document.getElementById('name').textContent = document.title = LANG('Lost and Found'); document.getElementById('made-up').textContent = LANG('This is a try-out: the day, the finds and the people are made up. Nothing leaves this page.'); draw();
  return { state, draw, go };
})();
