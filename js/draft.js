// A visitor's own idea: the form on the last card, and the page it makes. Everything stays in the visitor's browser, and nothing is sent.
// It runs before js/tabs.js, so that a draft that was kept has its card, and its tab, from the start.
{
  const $ = id => document.getElementById(id), KEY = 'aftp-idea', form = $('idea'), says = $('idea-says');
  const COLORS = { blue: 'Blue', forest: 'Green', raspberry: 'Raspberry', madder: 'Brown', yellow: 'Yellow', plum: 'Plum', olive: 'Olive' }, FIELDS = ['name', 'what', 'can', 'who', 'pay'];
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
  let kept = read();

  $('idea-colors').innerHTML = Object.entries(COLORS).map(([k, name]) => `<label title="${name}"><input type="radio" name="color" value="${k}" aria-label="${name}"><span class="project ${k}"></span></label>`).join('');
  for (const k of FIELDS) form.elements[k].value = typeof kept[k] === 'string' ? kept[k] : '';
  form.elements.color.value = Object.hasOwn(COLORS, kept.color) ? kept.color : 'forest';

  // every box grows with what's in it
  const grow = el => { if (el.tagName !== 'TEXTAREA') return; el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; };
  const growAll = () => FIELDS.forEach(k => grow(form.elements[k]));
  addEventListener('front', e => { if (e.detail === 'your-idea') growAll(); }); growAll();

  const now = () => Object.fromEntries([...FIELDS, 'color'].map(k => [k, form.elements[k].value.trim()]));
  function keep() { kept = now(); try { localStorage.setItem(KEY, JSON.stringify(kept)); return true; } catch { return false; } }
  // the page: the words go in as plain text, never as code
  function show() {
    const d = kept, ways = $('mine-ways');
    DRAW.mark.mine = DRAW.letter(d.name);
    $('mine-name').textContent = d.name; $('mine-what').textContent = d.what; $('mine-what').hidden = !d.what;
    ways.replaceChildren(...[['What I can do', d.can], ['Who I’m looking for', d.who], ['What people would pay for', d.pay]].filter(([, text]) => text).map(([title, text]) => {
      const div = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = title; dd.textContent = text; div.append(dt, dd); return div; }));
    const line = d.what.split(/[.!?]\s|\n/)[0].slice(0, 90);
    if (typeof TABS !== 'undefined') { TABS.change('my-idea', { name: d.name, line, color: d.color }); return; }
    const card = $('my-idea'); delete card.dataset.off; Object.assign(card.dataset, { name: d.name, line }); card.className = 'sheet project ' + d.color;      // the page is just loading: js/tabs.js reads the card after this
  }
  form.addEventListener('input', e => { grow(e.target); says.textContent = keep() ? 'Kept in this browser.' : 'This browser doesn’t let the page keep it. Copy your words before you leave.'; });
  form.addEventListener('submit', e => {
    e.preventDefault(); keep();
    if (!kept.name) { says.textContent = 'Give it a name first.'; form.elements.name.focus(); return; }
    document.activeElement?.blur(); show(); TABS.open('my-idea');
  });

  $('mine-change').onclick = () => TABS.open('your-idea');
  const text = () => [kept.name, kept.what, kept.can && `What I can do: ${kept.can}`, kept.who && `Who I’m looking for: ${kept.who}`, kept.pay && `What people would pay for: ${kept.pay}`].filter(Boolean).join('\n\n');
  const flash = (b, words) => { b.dataset.was ??= b.textContent; b.textContent = words; clearTimeout(b.timer); b.timer = setTimeout(() => { b.textContent = b.dataset.was; delete b.dataset.sure; }, 2600); };
  $('mine-copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(text()); flash(b, 'Copied'); } catch { flash(b, 'This browser can’t copy it'); } };
  // two presses, so nobody loses a draft by accident
  $('mine-delete').onclick = e => {
    const b = e.currentTarget;
    if (!b.dataset.sure) { flash(b, 'Press again to delete it'); b.dataset.sure = 1; return; }
    try { localStorage.removeItem(KEY); } catch {}
    form.reset(); form.elements.color.value = 'forest'; kept = {}; growAll(); says.textContent = '';
    TABS.change('my-idea', { off: true });
  };
  if (kept.name) { kept = now(); show(); }
}
