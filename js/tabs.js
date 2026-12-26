// Two tabs, two sheets: the platform, and the project that is open. A sheet unfolds out of its own corner over the other one.
// Projects slide left and right under the left tab. There can be thousands: never more than two sheets are drawn.
const TABS = (() => {
  const $ = id => document.getElementById(id);
  const box = $('sheets'), bar = document.querySelector('.tabs'), left = $('tab-project'), right = $('tab-platform'), platform = $('platform');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const label = (el, p) => { el.innerHTML = '<span class="mark"></span><span class="words"></span>'; el.firstChild.innerHTML = DRAW.mark[p.mark] || ''; el.lastChild.textContent = p.name; };
  const projects = [...document.querySelectorAll('.sheet.project')].map((el, i) => ({ el, i, id: el.id, name: el.dataset.name, mark: el.dataset.mark, line: el.dataset.line || '', color: [...el.classList].find(c => c !== 'sheet' && c !== 'project') || 'night' }));
  const byId = new Map(projects.map(p => [p.id, p]));
  let now = projects[0], home = true;       // the project on the left tab, and whether the platform is the sheet on top

  // ---- where everything on the bar goes ----
  // The open project's name stands on the left, the platform's on the right. Every other project shows only its edge:
  // the ones before it on the left of its name, the ones after it on the right, as many as there is room for.
  const MOST = 6, NARROWEST = 28, NEVER_CUT = 132;
  const px = name => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  let W = 0, H = 0, E = 0, T = 0, R = 0, S = 0, G = 0, SIDE = 0, STRIP = 0;
  function measure() {
    W = box.clientWidth; H = box.clientHeight; E = px('--edge'); T = px('--tab-h'); G = px('--gap'); S = px('--curve'); STRIP = px('--strip');
    R = Math.min(30, T * .4); SIDE = E + parseFloat(getComputedStyle(platform.querySelector('.inside')).paddingLeft);
  }
  function plan(p, name) {                   // name: the element with this project's name on it
    const corner = W - right.offsetWidth - G, others = Math.min(MOST, projects.length - 1);
    name.style.maxWidth = 'none';
    const full = Math.ceil(name.getBoundingClientRect().width), start = before => before ? E + G : SIDE;
    const wide = Math.min(full, Math.max(NEVER_CUT, corner - G - SIDE - Math.min(2, others) * NARROWEST));
    let before = [], after = [], step = 0;
    for (let n = others; n > 0; n--) {
      before = []; after = [];
      for (let d = 1; before.length + after.length < n; d++) {
        if (projects[p.i + d]) after.push(projects[p.i + d]);
        if (projects[p.i - d] && before.length + after.length < n) before.push(projects[p.i - d]);
      }
      step = Math.min(STRIP, (corner - G - wide - start(before.length)) / n);
      if (step >= NARROWEST) break;
      before = []; after = [];
    }
    const x = before.length ? E + before.length * step + G : SIDE, width = Math.min(wide, corner - G - after.length * step - x);
    name.style.maxWidth = width + 'px'; name.style.left = x + 'px';
    return { p, before, after, step, x, corner, near: x + width + G, far: corner - after.length * step, middle: x + width / 2 };
  }

  // ---- the S curve, and the sheets and edges that it cuts out ----
  // c: the middle of the curve. lean 1: it runs to the right on its way down. lean -1: to the left.
  const down = (c, lean) => { const a = c - lean * S / 2, b = c + lean * S / 2; return `${a} ${E}C${a + (b - a) * .55} ${E} ${a + (b - a) * .45} ${T} ${b} ${T}`; };
  const up = (c, lean) => { const a = c - lean * S / 2, b = c + lean * S / 2; return `${b} ${T}C${a + (b - a) * .45} ${T} ${a + (b - a) * .55} ${E} ${a} ${E}`; };
  const arc = (x, y, sweep = 0, r = R) => `A${r} ${r} 0 0 ${sweep} ${x} ${y}`;
  const paint = (color, d) => `<path style="fill:var(--${color})" d="${d}Z"/>`;
  function sheets(l, onTop) {                // onTop: the project is the open sheet. If not, the platform is, and the projects hang from the edge.
    const X = W - E, Y = H - E, lean = onTop ? 1 : -1, first = onTop ? l.far : l.near, m = l.before.length;
    let out = onTop ? '' : `<path class="own" d="M${E + R} ${E}H${X - R}${arc(X, E + R, 1)}V${Y - R}${arc(X - R, Y, 1)}H${E + R}${arc(E, Y - R, 1)}V${E + R}${arc(E + R, E, 1)}Z"/>`;
    for (let k = l.after.length; k > 0; k--) out += paint(l.after[k - 1].color, `M${l.middle} ${E}L${down(first + k * l.step, lean)}H${l.middle}`);
    for (let k = m; k > 0; k--) out += paint(l.before[k - 1].color, k === m
      ? `M${l.middle} ${E}H${E + R}${arc(E, E + R)}V${T + R}` + (onTop ? `H${E + R}V${T}` : arc(E + R, T, 1)) + `H${l.middle}`
      : `M${l.middle} ${E}L${down(E + (m - k) * l.step, -lean)}H${l.middle}`);
    const c = E + m * l.step;
    if (!onTop) return out + paint(l.p.color, m ? `M${down(c, 1)}L${up(first, -1)}` : `M0 ${E}L${down(first, -1)}H${E + R}${arc(E, T + R)}H0`);
    const r = m ? Math.max(0, Math.min(R, m * l.step - S / 2)) : R;
    return out + `<path class="own" d="M${m ? c + S / 2 : E + R} ${E}L${down(first, 1)}H${X - R}${arc(X, T + R, 1)}V${Y - R}${arc(X - R, Y, 1)}H${E + R}${arc(E, Y - R, 1)}`
      + (m ? `V${T + r}${arc(E + r, T, 1, r)}L${up(c, -1)}` : `V${E + R}${arc(E + R, E, 1)}`) + 'Z"/>';
  }
  const cap = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  cap.setAttribute('class', 'cap'); cap.setAttribute('aria-hidden', 'true'); bar.append(cap);
  function draw(el, l) {
    let s = el.querySelector('.shape'), edges = el.querySelector('.edges');
    if (!s) {
      s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'shape'); s.setAttribute('aria-hidden', 'true');
      edges = document.createElement('nav'); edges.className = 'edges'; edges.setAttribute('aria-label', 'More projects'); el.prepend(s, edges);
    }
    const onTop = el !== platform, first = onTop ? l.far : l.near, m = l.before.length;
    s.setAttribute('viewBox', `0 0 ${W} ${H}`);
    s.innerHTML = sheets(l, onTop);
    const edge = (p, x) => { const a = document.createElement('a'); a.href = '#' + p.id; a.title = p.name; a.setAttribute('aria-label', p.name); a.className = 'edge project ' + p.color;
      a.style.left = x + 'px'; a.style.width = l.step + 'px'; a.innerHTML = `<span class="mark">${DRAW.mark[p.mark] || ''}</span>`; return a; };
    edges.replaceChildren(...l.before.map((p, k) => edge(p, E + (m - 1 - k) * l.step)).reverse(), ...l.after.map((p, k) => edge(p, first + k * l.step)));
  }
  function drawCap(l) {
    const c = l.corner, x = c - S / 2;
    cap.setAttribute('width', W - x); cap.setAttribute('height', T); cap.setAttribute('viewBox', `${x} 0 ${W - x} ${T}`);
    cap.innerHTML = `<path d="M${x} 0V${E}L${down(c, 1)}H${W}V0Z"/>`;
  }

  // ---- previous and next, at the foot of a project ----
  const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M20 12H4M11 5L4 12L11 19' : 'M4 12H20M13 5L20 12L13 19'}"/></svg>`;
  function foot(p) {
    if (p.el.querySelector('.near')) return;
    const nav = document.createElement('nav'), a = projects[p.i - 1], b = projects[p.i + 1];
    nav.className = 'near'; nav.setAttribute('aria-label', 'Other projects');
    nav.innerHTML = `<button type="button">${arrow(-1)}<span></span></button>` + (b ? `<button type="button"><span></span>${arrow(1)}</button>` : '');
    const [x, y] = nav.children;
    x.querySelector('span').textContent = a ? a.name : 'All projects';
    x.onclick = () => step(-1);
    if (b) { y.querySelector('span').textContent = b.name; y.onclick = () => step(1); }
    p.el.append(nav);
  }

  // ---- one clock for everything that moves. A new move first finishes the one before. ----
  let run = null;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2, out = t => 1 - (1 - t) ** 3;
  function move(ms, frame, end, curveOf = ease) {
    const t0 = performance.now(), me = run = { finish() { if (run !== me) return; run = null; cancelAnimationFrame(me.id); frame(1); end(); } };
    if (calm.matches || document.hidden) return me.finish();
    const tick = () => { const t = Math.min(1, (performance.now() - t0) / ms); if (t >= 1) return me.finish(); frame(curveOf(t)); me.id = requestAnimationFrame(tick); };
    frame(0); me.id = requestAnimationFrame(tick);
  }
  const settle = () => { run?.finish(); if (drag) { rest(); drag = null; } };

  // ---- what is on top, once nothing moves ----
  function rest() {
    const top = home ? platform : now.el;
    for (const el of box.querySelectorAll('.sheet.on')) { el.style.cssText = ''; if (el !== top) { el.classList.remove('on'); el.inert = true; } }
    top.classList.add('on'); top.inert = false; platform.style.setProperty('--back', `var(--${now.color})`); left.style.transform = '';
    bar.classList.remove('sliding'); bar.querySelector('.guest')?.remove();
    right.setAttribute('aria-current', home ? 'page' : 'false'); left.setAttribute('aria-current', home ? 'false' : 'page');
    document.querySelector('meta[name=theme-color]').content = getComputedStyle(home ? now.el : platform).getPropertyValue('--sheet').trim() || '#110D1C';
    history.replaceState(null, '', '#' + (home ? 'platform' : now.id));
  }
  function dress(p) {                        // put a project's name on the left tab, and its color round the platform
    label(left, p); left.className = 'tab project ' + p.color; left.href = '#' + p.id;
  }

  // ---- from one sheet to the other: it unfolds out of its own corner ----
  function open(id) {
    const p = byId.get(id), toHome = !p;
    settle();
    if (toHome ? home : !home && p === now) return;
    if (p && !home) return slideTo(p, Math.sign(p.i - now.i));
    if (p && p !== now) { now = p; dress(p); }
    measure();
    const from = toHome ? now.el : platform, to = toHome ? platform : now.el, l = plan(now, left), w = toHome ? W - l.corner + S / 2 : l.near + S / 2;
    if (!toHome) foot(now);
    platform.style.setProperty('--back', `var(--${now.color})`);
    draw(platform, l); draw(now.el, l); to.classList.add('on'); to.querySelector('.inside').scrollTop = 0;
    from.style.zIndex = 1; to.style.zIndex = 2; home = toHome;
    move(560, t => {
      const x = (W - w) * (1 - t), y = (H - T) * (1 - t), r = 30 * Math.min(1, 6 * (1 - t));
      to.style.clipPath = toHome ? `inset(0 0 ${y}px ${x}px round 0 0 0 ${r}px)` : `inset(0 ${x}px ${y}px 0 round 0 0 ${r}px 0)`;
    }, rest);
  }

  // ---- from one project to the next: both slide, and so do their names ----
  let drag = null;                           // the pair of projects being slid
  function pair(p, dir) {
    const guest = document.createElement('span');
    drawCap(plan(now, left));
    if (p) { label(guest, p); guest.className = 'tab project guest ' + p.color; bar.prepend(guest); foot(p); p.el.inert = true; draw(p.el, plan(p, guest)); p.el.classList.add('on'); }
    bar.classList.add('sliding');
    return { from: now, to: p, dir, guest, x: 0 };
  }
  function place(d, x) {
    d.x = x;
    const far = x + d.dir * W;
    d.from.el.style.transform = left.style.transform = `translateX(${x}px)`;
    if (d.to) d.to.el.style.transform = d.guest.style.transform = `translateX(${far}px)`;
  }
  function finish(d, go) {
    const a = d.x, b = go ? -d.dir * W : 0;
    move(go ? 200 + 260 * Math.abs(b - a) / W : 260, t => place(d, a + (b - a) * t), () => {
      if (go) { now = d.to; dress(now); plan(now, left); now.el.querySelector('.inside').scrollTop = 0; }
      rest();
    }, out);
  }
  function slideTo(p, dir) { measure(); finish(pair(p, dir), true); }
  function step(dir) {
    settle();
    if (home) return;
    const p = projects[now.i + dir];
    if (p) slideTo(p, dir); else if (dir < 0) open('platform');
  }

  // ---- finger, trackpad, keys, links ----
  let hold = null;
  box.addEventListener('pointerdown', e => { if (home || e.pointerType === 'mouse' || !e.isPrimary) return; hold = { x: e.clientX, y: e.clientY, at: performance.now(), id: e.pointerId }; });
  addEventListener('pointermove', e => {
    if (!hold || e.pointerId !== hold.id) return;
    const dx = e.clientX - hold.x, dy = e.clientY - hold.y;
    if (!hold.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { hold = null; return; }
      if (Math.abs(dx) < 10) return;
      settle(); if (home) { hold = null; return; }
      hold.on = true; hold.x = e.clientX; measure(); return;
    }
    const dir = dx < 0 ? 1 : -1;
    if (!drag || drag.dir !== dir) { if (drag) { drag.from.el.style.cssText = ''; if (drag.to) { drag.to.el.style.cssText = ''; drag.to.el.classList.remove('on'); drag.guest.remove(); } } drag = pair(projects[now.i + dir], dir); }
    place(drag, drag.to ? dx : dx * .25);
    hold.v = (e.clientX - (hold.lx ?? hold.x)) / Math.max(1, performance.now() - (hold.lt ?? hold.at)); hold.lx = e.clientX; hold.lt = performance.now();
  });
  const drop = e => {
    if (!hold || e.pointerId !== hold.id) return;
    const h = hold, d = drag; hold = drag = null;
    if (!d) return;
    const speed = performance.now() - h.lt < 90 ? h.v : 0, far = Math.abs(d.to ? d.x : d.x * 4);
    const go = e.type !== 'pointercancel' && (far > W * .3 || -d.dir * speed > .35 && far > 24);
    if (go && !d.to) { finish(d, false); if (d.dir < 0) open('platform'); } else finish(d, go);
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  let pushed = 0, quiet = 0, spent = false;
  box.addEventListener('wheel', e => {
    if (home || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    clearTimeout(quiet); quiet = setTimeout(() => { pushed = 0; spent = false; }, 140);
    pushed += e.deltaX;
    if (!spent && Math.abs(pushed) > 60) { spent = true; step(Math.sign(pushed)); }
  }, { passive: true });
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
  });
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href^="#"]'); if (!a) return;
    e.preventDefault(); open(a.getAttribute('href').slice(1));
  });
  const fromAddress = () => { const id = location.hash.slice(1); return byId.has(id) ? id : 'platform'; };
  addEventListener('hashchange', () => open(fromAddress()));

  // ---- start, and fit again whenever the window changes ----
  const fit = () => { settle(); measure(); const l = plan(now, left); draw(platform, l); if (!home) { foot(now); draw(now.el, l); } };
  const first = byId.get(fromAddress());
  if (first) { now = first; home = false; }
  platform.inert = true;
  dress(now); projects.forEach(p => { p.el.inert = true; }); rest(); fit();
  addEventListener('resize', fit);
  document.fonts?.ready.then(fit);
  return { projects, open, step, get home() { return home; }, get now() { return now.id; } };
})();
