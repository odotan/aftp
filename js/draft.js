// A visitor's own idea: the form on the last card, and the page it makes. It stays in the visitor's browser until they post it (js/account.js).
// It runs before js/tabs.js, so that a draft that was kept has its card, and its tab, from the start.
const DRAFT = (() => {
  const $ = id => document.getElementById(id), KEY = 'aftp-idea', BEFORE = 'aftp-idea-before', form = $('idea'), says = $('idea-says'), card = $('my-idea'), FIELDS = Object.keys(RULES.fields);
  // Besides the words, a posted one keeps: id, its address; sent, the words that were posted; state, as the server calls it; online, when everyone sees an earlier version; and by, whose it is
  const about = ({ id, sent, state, online, by }) => ({ id, sent, state, online, by });
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
  let kept = read();

  $('idea-colors').innerHTML = Object.entries(RULES.colors).map(([k, name]) => [k, LANG(name)]).map(([k, name]) => `<label title="${name}"><input type="radio" name="color" value="${k}" aria-label="${name}"><span class="project ${k}"></span></label>`).join('');
  for (const k of FIELDS) form.elements[k].maxLength = RULES.fields[k].most;
  function write(p) { for (const k of FIELDS) form.elements[k].value = typeof p[k] === 'string' ? p[k] : ''; form.elements.color.value = Object.hasOwn(RULES.colors, p.color) ? p.color : 'forest'; form.elements.from.value = RULES.look(p.from) || ''; form.elements.wear.value = RULES.wear(p.wear) || ''; form.elements.code.value = typeof p.code === 'string' ? p.code : ''; looks(); }
  // a draft from the Generator keeps the idea's looks, until someone takes them off
  const row = $('idea-look');
  function looks() {
    const from = form.elements.from.value; $('idea-colors').classList.toggle('others', !!RULES.worn(form.elements.wear.value)?.colors); row.hidden = !from; if (!from) return;
    LOOKS.load().then(() => { row.firstChild.innerHTML = LOOKS.logo({ from: form.elements.from.value, wear: form.elements.wear.value, name: form.elements.name.value }) || ''; }).catch(() => {});
  }
  // one of the seven colors takes the place of a page's own ones, and its font stays
  $('idea-colors').addEventListener('click', e => { if (!e.target.matches('input')) return; const w = RULES.worn(form.elements.wear.value); form.elements.wear.value = w ? w.font : ''; looks(); keep(); });
  row.lastChild.onclick = () => { form.elements.from.value = ''; looks(); keep(); };
  addEventListener('looks', () => { if (kept.name && kept.from) { show(false, true); } });
  write(kept);

  $('own-words').onclick = () => { form.elements.name.focus({ preventScroll: true }); form.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };

  // every box grows with what's in it
  const grow = el => { if (el.tagName !== 'TEXTAREA') return; el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; };
  const growAll = () => FIELDS.forEach(k => grow(form.elements[k]));
  addEventListener('front', e => { if (e.detail === 'your-idea') growAll(); }); growAll();

  const now = () => ({ ...Object.fromEntries([...FIELDS, 'color'].map(k => [k, form.elements[k].value.trim()])), from: form.elements.from.value || undefined, wear: form.elements.wear.value || undefined, code: form.elements.code.value.trim() || undefined }), same = p => JSON.stringify(p);
  function keep(more = {}) { kept = { ...now(), ...about(kept), ...more }; try { localStorage.setItem(KEY, JSON.stringify(kept)); return true; } catch { return false; } }

  // ---- the page, and what its box says and offers ----
  const BOX = {
    draft: ['This is how your page looks.', 'Only you can see it. Post it, and someone looks at it before everyone can.', 'Post it for everyone'],
    waiting: ['It’s posted.', 'Someone looks at it before everyone can see it. When that’s done, this page tells you.'],
    changed: ['This change isn’t posted yet.', 'Someone looks at it before everyone sees the new words.', 'Post the change'],
    declined: ['This one wasn’t taken.', 'Nobody else can see these words. You can change them and post it again.', 'Post it again'],
    down: ['This page was taken down.', 'Nobody else can see it. You can change it and post it again.', 'Post it again'],
  };
  const state = () => !kept.id ? 'draft' : ASIDE.out(kept) ? kept.state : kept.sent !== same(now()) ? 'changed' : BOX[kept.state] ? kept.state : 'waiting';
  function box() {
    const [title, text, post] = BOX[state()].map(words => LANG(words));
    $('mine-title').textContent = title; $('mine-text').textContent = text; $('mine-post').hidden = $('mine-rules').hidden = !post; if (post) $('mine-post').textContent = post;
    $('mine-delete').hidden = !!kept.id && !ASIDE.out(kept); $('mine-says').textContent = '';
  }
  let seen = null;                           // what its page showed last
  function show(front = true, again = false) {
    seen = now(); PAGE.fill(card, kept); if (again) { TABS.redraw('my-idea'); return; } box();
    if (typeof TABS !== 'undefined') { TABS.change('my-idea', { name: kept.name, line: PAGE.line(kept), color: kept.color, tab: front }); return; }
    delete card.dataset.off; Object.assign(card.dataset, { name: kept.name, line: PAGE.line(kept) }); card.className = 'sheet project written ' + kept.color;      // the page is just loading: js/tabs.js reads the card after this
  }
  // ---- its look, picked on the page itself (js/dress.js) ----
  function dress(text) { form.elements.wear.value = text; looks(); keep(); show(false, true); box(); }
  let soon = false;                          // someone asked for all of it in the form
  $('idea-dress').onclick = () => { form.requestSubmit(); soon = !!kept.name; };
  addEventListener('front', e => { if (e.detail !== 'my-idea') return; DRESS.open(card, { key: () => 'my-idea', text: kept.wear, plain: LOOKS.plain(card), idea: !!kept.from, tell: dress, tools: $('mine-tools'), whole: soon }); soon = false; });
  form.addEventListener('input', e => { grow(e.target); looks(); says.textContent = LANG(keep() ? 'Kept in this browser.' : 'This browser doesn’t let the page keep it. Copy your words before you leave.'); more(); });
  form.addEventListener('submit', e => {
    const code = form.elements.code, address = RULES.code(code.value); if (address) code.value = address;
    e.preventDefault(); keep();
    if (!kept.name) { says.textContent = LANG('Give it a name first.'); form.elements.name.focus(); return; }
    if (kept.code && !address) { says.textContent = LANG(RULES.noCode); code.focus(); return; }
    const old = seen; if (old && same(old) !== same(now())) DRESS.step('my-idea', { back() { write(old); keep(); show(false, true); box(); DRESS.follow(kept.wear, !!kept.from); } });
    document.activeElement?.blur(); show(); TABS.open('my-idea');
  });

  // One that nobody else can see goes back to its own part of the last card. Its words are never lost here.
  function clear() { if (ASIDE.out(kept)) ASIDE.put({ ...kept, sent: undefined }); try { localStorage.removeItem(KEY); } catch {} kept = {}; seen = null; DRESS.forget('my-idea'); write(kept); growAll(); says.textContent = ''; more(); TABS.change('my-idea', { off: true }); }

  // ---- an empty form again. Words that are nowhere else are kept in this browser, the newest first, and The one before brings them back. ----
  let was = []; try { const l = JSON.parse(localStorage.getItem(BEFORE)); if (Array.isArray(l)) was = l.filter(p => p && typeof p.name === 'string').slice(0, 9); } catch {}
  const wordsOf = p => FIELDS.map(k => p[k] || '').join('\n'), any = () => !!wordsOf(now()).trim();
  const others = () => was.filter(p => wordsOf(p) !== wordsOf(now())), store = () => { try { localStorage.setItem(BEFORE, JSON.stringify(was)); } catch {} };
  function more() { $('idea-fresh').hidden = !any(); $('idea-before').hidden = !others().length; $('idea-more').hidden = $('idea-fresh').hidden && $('idea-before').hidden; }
  const mine = () => any() && !ASIDE.out(kept) && !(kept.id && kept.sent === same(now())) ? [{ ...now(), ...about(kept) }] : [];
  function fresh() { was = [...mine(), ...others()].slice(0, 9); store(); clear(); }
  $('idea-fresh').onclick = $('mine-new').onclick = () => { TABS.open('your-idea'); fresh(); };
  $('idea-before').onclick = () => {
    const [p, ...rest] = others(); if (!p) return; was = [...rest, ...mine()]; store(); clear();
    kept = p; write(p); keep(); growAll(); if (kept.name) show(); more();
  };
  more();
  $('mine-change').onclick = () => TABS.open('your-idea');
  PAGE.copy($('mine-copy'), () => kept);
  PAGE.twice($('mine-delete'), LANG('Press again to delete it'), () => { if (kept.id) ASIDE.drop(kept.id); clear(); });
  if (kept.name) { kept = { ...now(), ...about(kept) }; if (ASIDE.out(kept)) { ASIDE.put({ ...kept, sent: undefined }); kept = {}; try { localStorage.removeItem(KEY); } catch {} write(kept); } else show(); }
  return {
    get id() { return kept.id; }, get by() { return kept.by; }, get words() { return now(); }, get any() { return !!kept.name; }, clear, fresh, show,
    get alone() { return !!kept.name && !ASIDE.out(kept) && kept.sent !== same(now()); },      // its words are nowhere else
    // after it was posted, and whenever the server says how it stands. Once nobody else can see it, it has no tab any more, unless someone is writing in it right now
    posted(id, by) { keep({ id, sent: same(now()), state: 'waiting', by }); show(); },
    stands(state, online, by) {
      if (kept.state === state && !!kept.online === online) return; keep({ state, online, by });
      if (!ASIDE.out(kept) || form.contains(document.activeElement)) { box(); return; }
      if (TABS.now === 'my-idea') TABS.open('your-idea'); clear();
    },
    lost() { keep({ id: undefined, sent: undefined, state: undefined, online: undefined, by: undefined }); box(); },      // it isn't on the server any more, but its words are still here
    // one that was posted before goes back into the form
    take(p) {
      if (ASIDE.out(kept) && kept.id !== p.id) ASIDE.put({ ...kept, sent: undefined }); ASIDE.take(p.id);
      write(p); keep({ ...about(p), sent: undefined }); keep({ sent: same(now()) }); growAll(); says.textContent = ''; more();
      if (ASIDE.out(kept)) TABS.change('my-idea', { off: true }); else show(); TABS.open('your-idea');
    },
  };
})();
