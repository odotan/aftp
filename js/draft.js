// A visitor's own idea: the form on the last card, and the page it makes. It stays in the visitor's browser until they post it (js/account.js).
// It runs before js/tabs.js, so that a draft that was kept has its card, and its tab, from the start.
const DRAFT = (() => {
  const $ = id => document.getElementById(id), KEY = 'aftp-idea', form = $('idea'), says = $('idea-says'), card = $('my-idea'), FIELDS = Object.keys(RULES.fields);
  // Besides the words, a posted one keeps: id, its address; sent, the words that were posted; and state, as the server calls it
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
  let kept = read();

  $('idea-colors').innerHTML = Object.entries(RULES.colors).map(([k, name]) => [k, LANG(name)]).map(([k, name]) => `<label title="${name}"><input type="radio" name="color" value="${k}" aria-label="${name}"><span class="project ${k}"></span></label>`).join('');
  for (const k of FIELDS) form.elements[k].maxLength = RULES.fields[k].most;
  function write(p) { for (const k of FIELDS) form.elements[k].value = typeof p[k] === 'string' ? p[k] : ''; form.elements.color.value = Object.hasOwn(RULES.colors, p.color) ? p.color : 'forest'; form.elements.from.value = RULES.look(p.from) || ''; form.elements.code.value = typeof p.code === 'string' ? p.code : ''; looks(); }
  // a draft from the Generator keeps the idea's looks, until someone takes them off
  const row = $('idea-look');
  function looks() {
    const from = form.elements.from.value; row.hidden = !from; if (!from) return;
    LOOKS.load().then(() => { row.firstChild.innerHTML = LOOKS.logo({ from: form.elements.from.value, name: form.elements.name.value }) || ''; }).catch(() => {});
  }
  row.lastChild.onclick = () => { form.elements.from.value = ''; looks(); keep(); };
  addEventListener('looks', () => { if (kept.name && kept.from) { show(false, true); } });
  write(kept);

  // every box grows with what's in it
  const grow = el => { if (el.tagName !== 'TEXTAREA') return; el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; };
  const growAll = () => FIELDS.forEach(k => grow(form.elements[k]));
  addEventListener('front', e => { if (e.detail === 'your-idea') growAll(); }); growAll();

  const now = () => ({ ...Object.fromEntries([...FIELDS, 'color'].map(k => [k, form.elements[k].value.trim()])), from: form.elements.from.value || undefined, code: form.elements.code.value.trim() || undefined }), same = p => JSON.stringify(p);
  function keep(more = {}) { const { id, sent, state } = kept; kept = { ...now(), id, sent, state, ...more }; try { localStorage.setItem(KEY, JSON.stringify(kept)); return true; } catch { return false; } }

  // ---- the page, and what its box says and offers ----
  const BOX = {
    draft: ['This is how your page looks.', 'Only you can see it. Post it, and someone looks at it before everyone can.', 'Post it for everyone'],
    waiting: ['It’s posted.', 'Someone looks at it before everyone can see it. When that’s done, this page tells you.'],
    changed: ['This change isn’t posted yet.', 'Someone looks at it before everyone sees the new words.', 'Post the change'],
    declined: ['This one wasn’t taken.', 'Nobody else can see these words. You can change them and post it again.'],
    down: ['This page was taken down.', 'Nobody else can see it. You can change it and post it again.'],
  };
  const state = () => !kept.id ? 'draft' : kept.sent !== same(now()) ? 'changed' : BOX[kept.state] ? kept.state : 'waiting';
  function box() {
    const [title, text, post] = BOX[state()].map(words => LANG(words));
    $('mine-title').textContent = title; $('mine-text').textContent = text; $('mine-post').hidden = $('mine-rules').hidden = !post; if (post) $('mine-post').textContent = post;
    $('mine-new').hidden = !kept.id; $('mine-delete').hidden = !!kept.id; $('mine-says').textContent = '';
  }
  function show(front = true, again = false) {
    PAGE.fill(card, kept); if (again) { TABS.redraw('my-idea'); return; } box();
    if (typeof TABS !== 'undefined') { TABS.change('my-idea', { name: kept.name, line: PAGE.line(kept), color: kept.color, tab: front }); return; }
    delete card.dataset.off; Object.assign(card.dataset, { name: kept.name, line: PAGE.line(kept) }); card.className = 'sheet project written ' + kept.color;      // the page is just loading: js/tabs.js reads the card after this
  }
  form.addEventListener('input', e => { grow(e.target); looks(); says.textContent = LANG(keep() ? 'Kept in this browser.' : 'This browser doesn’t let the page keep it. Copy your words before you leave.'); });
  form.addEventListener('submit', e => {
    const code = form.elements.code, address = RULES.code(code.value); if (address) code.value = address;
    e.preventDefault(); keep();
    if (!kept.name) { says.textContent = LANG('Give it a name first.'); form.elements.name.focus(); return; }
    if (kept.code && !address) { says.textContent = LANG(RULES.noCode); code.focus(); return; }
    document.activeElement?.blur(); show(); TABS.open('my-idea');
  });

  function clear() { try { localStorage.removeItem(KEY); } catch {} kept = {}; write(kept); growAll(); says.textContent = ''; TABS.change('my-idea', { off: true }); }
  $('mine-change').onclick = () => TABS.open('your-idea');
  $('mine-new').onclick = () => { clear(); TABS.open('your-idea'); };
  PAGE.copy($('mine-copy'), () => kept);
  PAGE.twice($('mine-delete'), LANG('Press again to delete it'), clear);
  if (kept.name) { const { id, sent, state } = kept; kept = { ...now(), id, sent, state }; show(); }
  return {
    get id() { return kept.id; }, get words() { return now(); }, get any() { return !!kept.name; }, clear,
    // after it was posted, and whenever the server says how it stands
    posted(id) { keep({ id, sent: same(now()), state: 'waiting' }); show(); },
    stands(state) { if (kept.state === state) return; keep({ state }); box(); },
    lost() { keep({ id: undefined, sent: undefined, state: undefined }); box(); },      // it isn't on the server any more, but its words are still here
    // one that was posted before goes back into the form
    take(p) { write(p); keep({ id: p.id, sent: undefined, state: p.state }); keep({ sent: same(now()) }); growAll(); says.textContent = ''; show(); TABS.open('your-idea'); },
  };
})();
