// What the app shows. It listens and tries to name the song by itself (core.js). When it can't, it asks people, with the same recording.
// In this try-out there's no server: the people who answer are made up and say so, or someone answers on this same phone.
const SCREENS = (() => {
  const VERSION = '0.1.0', APP = PHONE.real, NAME = APP ? 'Which Song' : 'Human Shazam';      // both are working names. Shazam is a trademark of Apple, and Apple doesn't allow it in an app's name
  const LISTEN = APP ? 12 : 15, TELL = 40;                        // seconds: a song, and someone who describes one
  const PART = new URLSearchParams(location.search).has('part'), page = document.getElementById('page'), tabs = document.getElementById('tabs');
  if (PART) { document.documentElement.classList.add('part'); new ResizeObserver(() => parent.postMessage({ height: document.body.offsetHeight }, '*')).observe(document.body); }

  const KINDS = { pop: LANG('Pop'), rock: LANG('Rock'), hiphop: LANG('Hip-hop'), electronic: LANG('Electronic'), classical: LANG('Classical'), folk: LANG('Folk and old songs'), film: LANG('Films and games'), children: LANG('Children’s songs') };
  const TIMES = { old: LANG('Before 1960'), sixties: LANG('60s and 70s'), eighties: LANG('80s and 90s'), new: LANG('Since 2000') };
  // Questions to try the other side with. The songs are real old tunes, hummed by the app; the people are made up.
  const OTHERS = [
    ['Korobeiniki', ['film', 'folk'], LANG('I know it from an old computer game with falling blocks.')],
    ['Swan Lake', ['classical'], LANG('It’s from a ballet. This is the only part I remember.')],
    ['Greensleeves', ['folk'], LANG('Someone played it on a flute at my school.')],
    ['The Entertainer', ['classical', 'film'], LANG('A piano played it in an old film.')],
    ['Frère Jacques', ['children'], LANG('My grandmother sang it to me in French.')],
    ['In the Hall of the Mountain King', ['classical', 'film'], LANG('It begins slowly and gets faster and faster.')],
    ['Oh! Susanna', ['folk'], LANG('Someone sings it with a banjo.')],
  ].map(([name, kinds, text]) => ({ tune: CORE.tunes.find(t => t.name === name), kinds, text }));

  // ---- what's kept: only on this phone ----
  const read = (key, or) => { try { return JSON.parse(localStorage.getItem('song.' + key)) ?? or; } catch { return or; } };
  const write = (key, what) => { try { localStorage.setItem('song.' + key, JSON.stringify(what)); } catch {} };
  let songs = read('list', []), know = read('know', []), named = read('named', []);
  const save = () => write('list', songs.map(({ blob, ...rest }) => rest));      // the recording itself is in the browser's database (sound.js)
  const fresh = () => ({ id: Date.now().toString(36), at: Date.now(), line: [], text: '', kinds: [], time: '', answers: [], found: null });

  // ---- building blocks: every screen is made of these ----
  const say = (tag, what, more = {}) => { const e = document.createElement(tag); e.append(...[].concat(what ?? []).filter(x => x != null && x !== false)); for (const [k, v] of Object.entries(more)) k in e && k !== 'list' ? e[k] = v : e.setAttribute(k, v); return e; };
  const button = (text, go, kind = '') => say('button', text, { type: 'button', className: kind, onclick: go });
  const box = (kind, ...what) => say('div', what, { className: kind });
  const choose = (all, on, press, name) => say('div', Object.entries(all).map(([k, text]) => say('button', text, { type: 'button', 'aria-pressed': on(k), onclick: e => { press(k); for (const [i, b] of [...e.currentTarget.parentElement.children].entries()) b.setAttribute('aria-pressed', on(Object.keys(all)[i])); } })), { className: 'chips', role: 'group', 'aria-label': name });
  const kinds = song => [...song.kinds.map(k => KINDS[k]), song.time && TIMES[song.time]].filter(Boolean).join(' · ');
  const nice = t => say('span', t, { translate: false, dir: 'auto', className: 'name' });
  const where = (title, by) => `https://www.youtube.com/results?search_query=${encodeURIComponent([title, by].filter(Boolean).join(' '))}`;
  const link = (text, href) => say('a', text, { href, target: '_blank', rel: 'noopener', className: 'button quiet' });

  // The record. Whatever was hummed is a groove on it: higher is further out, and one round is the whole recording. It turns while it plays.
  function groove(line, share = 1) {
    const list = line.filter(v => v !== null); if (!list.length) return ''; const mid = [...list].sort((a, b) => a - b)[list.length >> 1]; let d = '', pen = false;
    line.forEach((v, i) => { if (v === null) { pen = false; return; } const a = i / line.length * share * 2 * Math.PI - Math.PI / 2, r = 104 + Math.max(-28, Math.min(28, (v - mid) * 3)); d += `${pen ? 'L' : 'M'}${(150 + r * Math.cos(a)).toFixed(1)} ${(150 + r * Math.sin(a)).toFixed(1)}`; pen = true; });
    return d;
  }
  const SIGNS = { mic: '<rect x="138" y="122" width="24" height="38" rx="12"/><path d="M129 146a21 21 0 0 0 42 0M150 167v13M139 180h22"/>', stop: '<rect class="full" x="135" y="135" width="30" height="30" rx="5"/>', play: '<path class="full" d="M141 132v36l28-18z"/>', none: '' };
  function record({ line = [], share = 1, sign = 'none', name, go, id, small }) {
    const e = say(go ? 'button' : 'div', [], { className: 'record' + (small ? ' small' : '') }); if (go) { e.type = 'button'; e.onclick = go; e.setAttribute('aria-label', name); } if (id) e.dataset.play = id;
    e.innerHTML = `<svg viewBox="0 0 300 300" aria-hidden="true"><circle class="ring" cx="150" cy="150" r="147"/><g class="disc"><circle class="black" cx="150" cy="150" r="146"/>${[138, 126, 114, 102, 90, 78, 66].map(r => `<circle class="line" cx="150" cy="150" r="${r}"/>`).join('')}<path class="shine" d="M150 150L88 27A138 138 0 0 1 124 15ZM150 150L212 273A138 138 0 0 1 176 285Z"/><path class="groove" d="${groove(line, share)}"/></g><circle class="label" cx="150" cy="150" r="50"/><g class="sign">${SIGNS[sign]}</g></svg>`;
    return e;
  }
  const sign = (e, s) => { e.querySelector('.sign').innerHTML = SIGNS[s]; };
  const player = (id, line, what, small) => record({ line, id, small, sign: SOUND.now === id ? 'stop' : 'play', name: LANG('Play it, or stop it'), go: async () => { const w = await what(); if (w) SOUND.play(id, w); } });
  SOUND.onplay(now => document.querySelectorAll('[data-play]').forEach(e => { const on = e.dataset.play === now; e.classList.toggle('turns', on); sign(e, on ? 'stop' : 'play'); }));
  const own = (song, small) => song.line.length ? player(song.id, song.line, () => song.blob || SOUND.read(song.id), small) : null;
  const slow = tune => { const { list } = tune.parts[0], some = [], each = tune.parts[0].long / list.length, beat = Math.min(.42, .36 / each); let t = 0; for (const [n, long] of list) { if (t > 11) break; some.push([n - 5, long * beat]); t += long * beat; } return some; };
  const drawn = notes => notes.flatMap(([n, long]) => Array(Math.max(1, Math.round(long * 14))).fill(n));
  const tuned = (tune, small) => { const n = slow(tune); return player('tune' + tune.id, drawn(n), () => n, small); };
  const thin = line => { const by = Math.max(1, Math.ceil(line.length / 220)); return line.length ? line.filter((_, i) => i % by === 0).map(v => v === null ? null : Math.round(v * 10) / 10) : [null]; };

  // ---- the screens ----
  let open = 'start', song = null, note = '', ear = null, wait = [];
  const later = (f, ms) => wait.push(setTimeout(f, ms));
  function go(to, more = {}) { wait.forEach(clearTimeout); wait = []; SOUND.silence(); note = ''; state.barred = false; open = to; Object.assign(state, more); draw(); if (PART) parent.postMessage({ top: true }, '*'); else page.scrollTop = 0; page.querySelector('h1')?.focus({ preventScroll: true }); }
  const state = {};
  const TRY = () => say('p', APP ? LANG('This is a try-out: the people and their answers are made up. To name a song, Apple gets a fingerprint of the sound, never the recording.') : LANG('This is a try-out: the people and their answers are made up. Nothing leaves your phone unless you send it to a friend.'), { className: 'small' });
  const settings = () => state.barred && button(LANG('Open the settings'), () => PHONE.ask('settings'), 'slim quiet');
  const listen = (title, by, at) => at ? link(LANG('Listen on Apple Music'), at) : link(LANG('Listen on YouTube'), where(title, by));      // a song that Shazam named leads to Apple Music: Apple asks for that

  async function hear(seconds, then, find) {
    if (ear) { ear.stop(); return; }
    note = ''; state.barred = false; SOUND.silence(); const disc = page.querySelector('.record.main'), told = page.querySelector('.told');
    const no = text => { note = text; draw(); };
    if (!SOUND.can()) return no(LANG('This browser doesn’t let the page listen. You can still describe the song.'));
    let on, left = false; const busy = ear = { stop: () => { left = true; on?.stop(); } }; told.textContent = APP ? '' : LANG('Your phone may ask if the page can use the microphone.');
    try {
      on = await SOUND.listen(seconds, (line, loud, t) => {
        if (!disc.isConnected) return on?.stop(); disc.classList.add('hears'); if (disc.dataset.sign !== 'stop') { disc.dataset.sign = 'stop'; sign(disc, 'stop'); disc.setAttribute('aria-label', LANG('Stop')); told.textContent = LANG('Listening. Tap the record when you’re done.'); }
        disc.style.setProperty('--loud', Math.min(1, loud * 9).toFixed(2)); disc.querySelector('.groove').setAttribute('d', groove(line, Math.min(1, t / seconds)));
      }, find);
      if (left) on.stop(); tell(); const got = await on.done; if (ear === busy) ear = null; tell(); if (!disc.isConnected) return;
      if (got.loud < .004) return no(LANG('I didn’t hear anything. Try once more, closer to the phone.'));
      then(got);
    } catch (e) { if (ear === busy) ear = null; tell(); if (disc.isConnected) no(e.name === 'NotAllowedError' ? APP ? (state.barred = true, LANG('The app isn’t allowed to listen. You can change that in the phone’s settings, or describe the song.')) : LANG('The page isn’t allowed to listen. You can change that in your browser’s settings, or describe the song.') : LANG('The microphone didn’t start. Try once more, or describe the song.')); }
  }

  const views = {
    start: () => [
      say('h1', LANG('Which song is it?')),
      record({ sign: 'mic', name: LANG('Listen'), go: () => hear(LISTEN, got => {
        song = { ...fresh(), line: thin(got.line), blob: got.blob }; if (got.known) return go('found', { tunes: [got.known] }); go('think'); later(() => { const r = CORE.name(got.line); r.found.length ? go('found', { tunes: r.found }) : go('ask', { missed: true, unreached: got.unreached }); }, 700);
      }, APP) }),
      say('p', note || LANG('Tap the record, then play the song, hum it or sing it.'), { className: 'told', role: 'status' }),
      settings(), button(LANG('I can only describe it'), () => { song = fresh(); go('ask', { missed: false }); }, 'quiet'),
      say('p', APP ? LANG('First it asks Shazam, Apple’s music recognition. Then it compares your voice with {n} old tunes. When nobody knows it, it asks people.', { n: CORE.tunes.length }) : LANG('First the app tries to name it by itself. When it can’t, it asks people.')), TRY(),
    ],
    think: () => [say('h1', LANG('Looking for it')), Object.assign(record({ line: song.line }), { className: 'record turns' }), say('p', LANG('Comparing it with the {n} tunes that it knows by itself.', { n: CORE.tunes.length }), { className: 'told', role: 'status' })],
    found: () => [
      say('h1', state.tunes.length > 1 ? LANG('Is it one of these?') : LANG('Is it this one?')),
      ...state.tunes.map(t => box('one', t.shazam ? own(song, true) : tuned(t, true), box('words', say('h2', nice(t.name)), t.by && say('p', nice(t.by)), t.shazam && say('p', LANG('Recognized by Shazam'), { className: 'small' })), box('pair', button(LANG('Yes, that’s it'), () => settle({ title: t.name, by: t.by, how: t.shazam ? 'shazam' : 'app', link: t.link })), listen(t.name, t.shazam ? t.by : '', t.link)))),
      button(LANG('No, ask people'), () => go('ask', { missed: false }), 'quiet'),
    ],
    ask: () => [
      say('h1', LANG('Let’s ask people')),
      state.missed && say('p', !APP ? LANG('I didn’t recognize it. So far I know only {n} old tunes by myself, so someone else may know it.', { n: CORE.tunes.length }) : state.unreached ? LANG('Shazam couldn’t be asked just now, and it isn’t one of the {n} old tunes that I know.', { n: CORE.tunes.length }) : LANG('Shazam doesn’t know it, and it isn’t one of the {n} old tunes that I know. Someone else may.', { n: CORE.tunes.length })),
      song.line.length ? own(song) : record({ sign: 'mic', name: LANG('Record it'), go: () => again() }),
      say('p', note || (song.line.length ? LANG('This is what people will hear.') : LANG('Tap the record to say or sing what you remember, or write it below.')), { className: 'told', role: 'status' }),
      settings(), song.line.length > 0 && button(LANG('Record it again'), () => { SOUND.drop(song.id); song.line = []; song.blob = null; go('ask', { missed: false }); }, 'slim quiet'),
      say('label', [say('b', LANG('What do you remember?')), say('textarea', [], { value: song.text, maxLength: 400, rows: 3, dir: 'auto', placeholder: LANG('A few words of it, who sings it, where you heard it'), oninput: e => { song.text = e.target.value; tell(); } })], { className: 'field' }),
      box('field', say('b', LANG('What kind of music is it?')), choose(KINDS, k => song.kinds.includes(k), k => { song.kinds = song.kinds.includes(k) ? song.kinds.filter(x => x !== k) : [...song.kinds, k]; }, LANG('What kind of music is it?'))),
      box('field', say('b', LANG('When is it from?')), choose(TIMES, k => song.time === k, k => { song.time = song.time === k ? '' : k; }, LANG('When is it from?'))),
      say('p', LANG('People who know that kind of music are asked first. If you’re not sure, leave it open.'), { className: 'small' }),
      button(LANG('Ask people'), post), friend(), TRY(),
    ],
    asked: () => [
      say('h1', song.answers.length ? LANG('Someone answered') : LANG('Asking people')),
      say('p', LANG('People who know this kind of music get this on their phone:')),
      box('notice', own(song, true) || record({ small: true }), box('words', say('b', LANG('Someone is looking for a song')), say('p', kinds(song) || LANG('Any kind of music')), song.text && say('p', song.text, { dir: 'auto', translate: false, className: 'quote' }))),
      ...song.answers.map((a, i) => box('one answer' + (a.no ? ' no' : ''), box('words', say('p', a.made ? LANG('{who}, made up', { who: a.who }) : a.who, { className: 'small' }), say('h2', a.made ? a.title : nice(a.title)), a.by && say('p', a.made ? a.by : nice(a.by))),
        a.no ? say('p', LANG('Not this one'), { className: 'small' }) : box('pair', button(LANG('That’s it'), () => settle({ title: a.title, by: a.by, how: 'people', made: a.made })), button(LANG('Not this one'), () => { a.no = true; save(); draw(); }, 'quiet')))),
      !song.answers.length && say('p', LANG('Waiting for an answer'), { className: 'told waits', role: 'status' }),
      box('panel', say('h2', LANG('Is someone with you who may know it?')), say('p', LANG('Give them the phone. They hear it and answer, as they would on their own.')), button(LANG('Answer on this phone'), () => go('answer'), 'quiet')),
      friend(), TRY(),
    ],
    answer: () => {
      const title = say('input', [], { maxLength: 80, dir: 'auto', autocomplete: 'off' }), by = say('input', [], { maxLength: 80, dir: 'auto', autocomplete: 'off' });
      return [
        say('h1', LANG('Someone is looking for a song')), own(song), kinds(song) && say('p', kinds(song)), song.text && say('p', song.text, { dir: 'auto', translate: false, className: 'quote' }),
        say('form', [say('label', [say('b', LANG('Which song is it?')), title], { className: 'field' }), say('label', [say('b', LANG('Who is it by? Leave it open if you don’t know.')), by], { className: 'field' }), say('button', LANG('Send the answer'))],
          { className: 'form', onsubmit: e => { e.preventDefault(); const t = title.value.trim(); if (!t) return title.focus(); song.answers.unshift({ who: LANG('Someone on this phone'), title: t, by: by.value.trim() }); save(); go('asked'); } }),
        button(LANG('I don’t know it'), () => go('asked'), 'quiet'),
      ];
    },
    done: () => [
      say('h1', LANG('Found it')),
      box('one', box('words', say('h2', song.found.made ? song.found.title : nice(song.found.title)), song.found.by && say('p', song.found.made ? song.found.by : nice(song.found.by)))),
      song.found.made ? say('p', LANG('This answer was made up for the try-out, so there’s no such song.')) : listen(song.found.title, song.found.how === 'app' ? '' : song.found.by, song.found.link),
      say('p', LANG('Your recording is deleted now. The song stays in Your songs.'), { className: 'small' }),
      button(LANG('Find another song'), () => go('start')),
    ],
    help: () => {
      const list = OTHERS.filter(o => !know.length || o.kinds.some(k => know.includes(k)));
      return [
        say('h1', LANG('Someone is looking for a song')),
        box('field', say('b', LANG('What music do you know well?')), choose(KINDS, k => know.includes(k), k => { know = know.includes(k) ? know.filter(x => x !== k) : [...know, k]; write('know', know); draw(); }, LANG('What music do you know well?'))),
        say('p', LANG('You’d get a notification only for that music. These questions are made up, and the app hums them.'), { className: 'small' }),
        ...list.map(question), !list.length && say('p', LANG('Nobody is looking for that kind of song right now.')),
      ];
    },
    mine: () => [
      say('h1', LANG('Your songs')),
      ...songs.map(s => box('one', s.found ? null : own(s, true), box('words', say('h2', s.found ? s.found.made ? s.found.title : nice(s.found.title) : LANG('Still looking')), say('p', s.found ? s.found.made ? LANG('{by}, made up', { by: s.found.by }) : nice(s.found.by || '') : kinds(s) || LANG('Any kind of music')), !s.found && s.text && say('p', s.text, { dir: 'auto', translate: false, className: 'quote' }), say('p', LANG.date(s.at, { day: 'numeric', month: 'long' }), { className: 'small' })),
        box('pair', s.found ? s.found.made ? null : listen(s.found.title, s.found.how === 'app' ? '' : s.found.by, s.found.link) : button(LANG('Open'), () => { song = s; go('asked'); }), button(LANG('Delete'), () => { songs = songs.filter(x => x !== s); save(); SOUND.drop(s.id); SOUND.silence(); draw(); }, 'quiet')))),
      !songs.length && say('p', LANG('Songs that you find or ask about are listed here.')),
      songs.length > 1 && button(state.sure ? LANG('Yes, delete everything') : LANG('Delete everything'), () => { if (!state.sure) { state.sure = true; return draw(); } state.sure = false; songs = []; save(); SOUND.clear(); draw(); }, 'quiet'),
      box('panel', say('h2', LANG('What’s kept')), say('p', APP ? LANG('Your list and recordings are only on this phone. To name a song, Apple gets a fingerprint of the sound, never the recording. A recording goes to someone only when you send it to a friend.') : LANG('Your list and recordings are only in this browser, on this phone. The page can’t send them anywhere by itself. A recording goes to someone only when you send it to a friend.'))),
      say('p', [APP ? LANG('Version {n}', { n: VERSION }) : say('a', LANG('Version {n}', { n: VERSION }), { href: 'CHANGELOG.md', target: '_blank', rel: 'noopener' }), ...PART ? [] : [' · ', say('a', 'aftpeople.net', { href: `https://aftpeople.net/${LANG.now}/song`, translate: false })]], { className: 'small' }),
    ],
  };

  // one made-up question of the other side
  const tries = {};
  function question(o) {
    const id = o.tune.id, had = named.includes(id), t = tries[id] ??= {}, input = say('input', [], { maxLength: 80, dir: 'auto', autocomplete: 'off', 'aria-label': LANG('Which song is it?'), placeholder: LANG('Which song is it?') });
    const know1 = box('words', say('p', o.text, { className: 'quote' }), say('p', o.kinds.map(k => KINDS[k]).join(' · '), { className: 'small' }), (had || t.shown) && say('h2', nice(o.tune.name)), had && say('p', LANG('Yes, that’s it. Thank you!'), { role: 'status' }), t.wrong && !had && !t.shown && say('p', LANG('It isn’t that one. Listen once more.'), { role: 'status' }));
    return box('one', tuned(o.tune, true), know1, had || t.shown ? null : say('form', [input, box('pair', say('button', LANG('Send the answer')), button(LANG('Show me'), () => { t.shown = true; draw(); }, 'quiet'))], { className: 'form', onsubmit: e => { e.preventDefault(); if (!input.value.trim()) return input.focus(); if (CORE.means(input.value, o.tune)) { named.push(id); write('named', named); } else t.wrong = true; draw(); } }));
  }

  // ---- what the buttons do ----
  const again = () => hear(TELL, got => { song.line = thin(got.line); song.blob = got.blob; go('ask', { missed: false }); });
  async function post() {
    if (!song.line.length && !song.text.trim()) { note = LANG('Record something or write a few words first.'); draw(); page.querySelector('.told').scrollIntoView({ block: 'center' }); if (PART) parent.postMessage({ to: Math.max(0, page.querySelector('.told').getBoundingClientRect().top - 60) }, '*'); return; }
    if (song.blob) await SOUND.keep(song.id, song.blob); if (!songs.includes(song)) songs.unshift(song); save(); go('asked');
    const mine = song, answer = a => { if (song !== mine || open !== 'asked') return; mine.answers.push(a); save(); draw(); };
    if (!song.answers.length) { later(() => answer({ who: LANG('Listener 1'), made: true, title: LANG('Seven Paper Umbrellas'), by: LANG('The Cardboard Kings') }), 4000); later(() => answer({ who: LANG('Listener 2'), made: true, title: LANG('The Left Shoe Waltz'), by: LANG('Granny and the Biscuits') }), 7500); }
  }
  function settle(found) { SOUND.drop(song.id); delete song.blob; song.found = found; song.line = []; song.answers = []; if (!songs.includes(song)) songs.unshift(song); save(); go('done'); }

  // Sending it to a friend is real: the phone's own share menu opens, and nothing goes out before a person is picked there. Where a browser can't share a recording, it can be saved.
  const file = blob => new File([blob], /wav/.test(blob.type) ? 'song.wav' : /mp4/.test(blob.type) ? 'song.m4a' : /ogg/.test(blob.type) ? 'song.ogg' : 'song.webm', { type: blob.type.split(';')[0] });
  const words = () => [LANG('Do you know this song?'), song.text.trim()].filter(Boolean).join('\n');
  function friend() {
    const told = say('p', '', { className: 'small', role: 'status' });
    const send = async () => {
      const blob = song.blob || (song.line.length ? await SOUND.read(song.id) : null), what = blob ? { files: [file(blob)], text: words() } : { text: words() };
      if (PHONE.real) { await PHONE.ask('share', { text: words(), ...blob && { file: await PHONE.text(blob), name: file(blob).name } }); return; }
      if (navigator.share && (!blob || navigator.canShare?.(what))) { try { await navigator.share(what); } catch {} return; }
      if (blob) { const url = URL.createObjectURL(blob), a = say('a', '', { href: url, download: file(blob).name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 9000); told.textContent = LANG('The recording is saved, so you can send it yourself.'); return; }
      try { await navigator.clipboard.writeText(words()); told.textContent = LANG('Copied, so you can paste it into a message.'); } catch {}
    };
    return box('friend', button(LANG('Send it to a friend'), send, 'quiet'), told);
  }

  // ---- drawing ----
  const NAV = [['start', LANG('Find a song')], ['help', LANG('Help others')], ['mine', LANG('Your songs')]];
  const tell = () => { if (parent !== window) parent.postMessage({ holds: !!ear || open === 'ask' && !!(song?.text.trim() || song?.line.length) }, '*'); };
  function draw() {
    const main = NAV.some(([k]) => k === open) ? open : 'start', back = !['start', 'help', 'mine', 'think'].includes(open);
    if (ear && open !== 'start' && open !== 'ask') ear.stop();
    page.dataset.view = open; page.replaceChildren(...[back && button(LANG('Back'), () => go(open === 'answer' ? 'asked' : 'start'), 'back'), ...views[open]()].filter(Boolean));
    page.querySelector('h1').tabIndex = -1; const disc = page.querySelector(':scope > .record'); if (disc) disc.classList.add('main');
    tabs.replaceChildren(...NAV.map(([k, text]) => { const b = button(text, () => { ear?.stop(); state.sure = false; go(k); }); if (k === main) b.setAttribute('aria-current', 'page'); return b; })); tell();
  }
  // Another page of the site is in front: nothing listens or plays behind it.
  addEventListener('message', e => { if (e.source === parent && e.origin === location.origin && e.data?.front === false) { ear?.stop(); SOUND.silence(); } });
  // The phone's own way back: true when there was somewhere to go.
  const back = () => { const b = page.querySelector('.back'); if (b) b.click(); else if (open !== 'start') { ear?.stop(); go('start'); } else return false; return true; };
  if (APP) PHONE.ask('ready');
  document.title = NAME; if (!PART) document.getElementById('name').textContent = NAME; LANG.page(); draw();
  return { VERSION, go, back, get song() { return song; }, get songs() { return songs; }, get open() { return open; } };
})();
