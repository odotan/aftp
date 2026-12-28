// The small ANY OS desktop on its card: two styles, five apps, one window at a time. Its pictures and icons come from the real desktops.
{
  const $ = id => document.getElementById(id), screen = $('os-screen'), sign = DRAW.mark.os;
  const icon = n => `<span class="app-icon" style="--n:${n}"></span>`;
  // name, how wide the window is in hundredths of the screen, what's in it
  const APPS = [
    ['Welcome', 58, () => `<div class="hello">${icon(0)}<b>${LANG('This is ANY OS')}</b><span>${LANG('It works the way you already know. Press an app below.')}</span></div>`],
    ['Files', 64, () => `<div class="rows">${FILES.map(([name, kind], k) => `<button type="button" data-file="${k}">${icon(kind === 'App' ? 4 : 2)}<b>${LANG(name)}</b><span>${LANG(kind)}</span></button>`).join('')}</div>`],
    ['Notes', 56, () => `<div class="paper"><h3>${LANG('Things to try')}</h3>${todo.map(([text, done], k) => `<button type="button" data-todo="${k}" aria-pressed="${done}"><i></i><span>${LANG(text)}</span></button>`).join('')}</div>`],
    ['Calculator', 40, () => `<div class="sums"><output>${sum || '0'}</output><div>${[...'789÷456×123−0C=+'].map(k => `<button type="button" data-key="${k}"${/\d/.test(k) ? '' : ' class="do"'} aria-label="${LANG(SAID[k] || k)}"><span>${k}</span></button>`).join('')}</div></div>`],
    ['Terminal', 64, () => `<div class="black"><pre>~ $ about\n  __      ANY OS\n /  \\__   Style   ${style === 'mac' ? 'like a Mac' : 'like Windows'}\n \\__/  \\  Made of our own parts\n /  \\__/  Base    Linux\n \\__/\n~ $ <i></i></pre></div>`]];
  const FILES = [['Things to try', 'Note'], ['The idea', 'Note'], ['Terminal', 'App'], ['Groceries', 'Note']];
  const TEXT = { 1: ['The idea', 'One computer, every system.'], 3: ['Groceries', 'Bread, olives, tomatoes, lemons.'] };
  const SAID = { '÷': 'Divide', '×': 'Times', '−': 'Minus', '+': 'Plus', '=': 'Equals', C: 'Clear' };
  let style = 'mac', open = 0, page = null, sum = '', fresh = false;
  const todo = [['Open the calculator', false], ['Switch to the other style', false], ['Tick this line', false]];

  const line = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const light = (c, d) => `<span style="--c:${c}"><i></i>${line(d)}</span>`, less = light('#F2B62E', 'M5 12h14'), full = light('#3DBB5D', 'M6 6h12v12H6z');
  const shut = `<button type="button" data-close="" aria-label="${LANG('Close')}" style="--c:#F25F52"><i></i>${line('M6 6l12 12M18 6 6 18')}</button>`;
  const clock = () => new Date().toLocaleTimeString(LANG.local, { hour: 'numeric', minute: '2-digit' });
  function draw() {
    screen.dataset.style = style;
    const app = APPS[open], words = page && TEXT[page];
    screen.innerHTML = `<div class="menu-bar"><span class="sign">${sign}</span><b>${LANG(app ? app[0] : 'Files')}</b>${['File', 'Edit', 'View'].map(t => `<span>${LANG(t)}</span>`).join('')}<span class="clock">${clock()}</span></div>`
      + (app ? `<div class="window" style="--w:${app[1]}em"><div class="title">${icon(open)}<b>${LANG(words ? words[0] : app[0])}</b><div class="lights">${style === 'mac' ? shut + less + full : less + full + shut}</div></div><div class="body">${words ? `<div class="paper"><h3>${LANG(words[0])}</h3><button type="button" data-back><span>${LANG(words[1])}</span></button></div>` : app[2]()}</div></div>` : '')
      + `<div class="dock">${APPS.map(([name], n) => `<button type="button" data-app="${n}" aria-label="${LANG(name)}" title="${LANG(name)}" aria-pressed="${n === open}">${icon(n)}</button>`).join('')}<span class="clock">${clock()}</span></div>`;
  }
  // the calculator: from left to right, one step at a time, like the simplest pocket one
  function press(k) {
    const m = sum.match(/^(−?[\d.]+)([÷×−+])(\d+)$/), num = s => +s.replace('−', '-');
    const now = () => { const [a, b] = [num(m[1]), num(m[3])], r = { '÷': a / b, '×': a * b, '−': a - b, '+': a + b }[m[2]]; return Number.isFinite(r) ? String(+r.toPrecision(8)).replace('-', '−') : ''; };
    if (k === 'C') sum = ''; else if (k === '=') { if (m) { sum = now(); fresh = true; } return; }
    else if (/\d/.test(k)) sum = fresh || sum === '0' ? k : sum.length < 13 ? sum + k : sum;
    else if (sum) sum = (m ? now() : sum.replace(/[÷×−+]$/, '')) + k;
    fresh = false;
  }
  function set(s) {
    if (s !== style) todo[1][1] = true;
    style = s; draw();
    for (const b of $('os-style').children) b.setAttribute('aria-pressed', b.dataset.style === s);
  }
  screen.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset, again = Object.entries(d)[0];
    if ('app' in d) { open = open === +d.app ? null : +d.app; page = null; if (open === 3) todo[0][1] = true; }
    else if ('close' in d) open = null;
    else if ('file' in d) { const k = +d.file; if (TEXT[k]) page = k; else { open = k ? 4 : 2; page = null; } }
    else if ('back' in d) page = null;
    else if ('todo' in d) todo[d.todo][1] = !todo[d.todo][1];
    else if ('key' in d) press(d.key);
    draw();
    if (again) screen.querySelector(`[data-${again[0]}="${again[1]}"]`)?.focus({ preventScroll: true });      // the same button, drawn again
  });
  $('os-style').addEventListener('click', e => { const b = e.target.closest('button'); if (b) set(b.dataset.style); });
  addEventListener('front', e => { if (e.detail === 'any-os') draw(); });       // the clock is right when the card opens
  set('mac');
}
