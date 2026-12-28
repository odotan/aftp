// Jonemo's circle outside its frame. A frame cuts off what goes past its edge, so the whole frame is carried instead: Jonemo falls in from above the page, in front of the tabs too,
// and when nobody has touched the page for as long as Jonemo's own screensaver waits, it floats about the window, bounces off its sides and rolls as a ball does. Only its circle shows, the rest of the frame is see-through.
// Jonemo says when: { jonemo: 'drop' } and { jonemo: 'show' } (js/circle-framed.js in ODOTAN/cards), with the place of its circle in the frame. It gets back 'carry', 'landed' and 'back', and nothing else.
// On its way it lies in the browser's top layer (a popover), which no card cuts off and which doesn't load the frame again. A browser without that, or someone who wants less motion, gets Jonemo as it comes in by itself.
const CARRY = (() => {
  const FLOAT = { part: .5, speed: .26, grip: .55, least: .35, soft: 6.5, most: .18, past: .25, swell: .5, shake: 16, calm: 5, home: 7, clear: 24 };      // part: how much of the window's shorter side the circle takes at most; speed: of that side in a second; grip: how much a side takes hold of it, as of a hollow ball; least: how much of its speed always goes along a side; soft: how fast its rubber springs back, less being softer; most: how deep the hardest hit goes, of its radius; past: the share of that which the window's edge cuts off, its flat side; swell: how much wider it gets where it is pressed; shake, calm: how fast it trembles after a hit, and how soon that ends; home: how fast it goes back; clear: how far a finger or the mouse may shake
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), able = 'popover' in HTMLElement.prototype, ends = ['pointerdown', 'pointermove', 'wheel', 'scroll', 'keydown', 'touchstart'];
  let touched = performance.now(); const busy = () => { touched = performance.now(); }; for (const e of ends) addEventListener(e, busy, { capture: true, passive: true });

  function carry(box, f, card, begins) {
    const from = new URL(f.src).origin, say = jonemo => f.contentWindow?.postMessage({ jonemo }, from), front = () => TABS.now === card && !document.hidden;
    const cover = document.createElement('div'); cover.className = 'cover'; cover.popover = 'manual'; f.popover = 'manual'; document.body.append(cover);
    let way = null, circle, x = 0, y = 0, k = 1, a = 0, vx = 0, vy = 0, va = 0, flat = [0, 0], press = [0, 0], shake = [0, 0], hit = [null, null], fall, last = 0, show = null, tick = 0, held = false;      // x, y: how far it is from its place; k: how big; a: how far it has turned; way: 'fall', 'float' or 'home'

    // ---- in front of everything, and back into its card ----
    function put() {
      const r = box.getBoundingClientRect(), s = f.style; s.left = r.left + 'px'; s.top = r.top + 'px'; s.width = r.width + 'px'; s.height = r.height + 'px';
      s.transformOrigin = `${circle.x}px ${circle.y}px`; s.transform = `translate(${x}px, ${y}px) scale(${k * (1 + flat[0])}, ${k * (1 + flat[1])}) rotate(${a}rad)`;
    }
    function start(next) { const now = way; way = next; if (now) return; put(); f.showPopover(); last = 0; requestAnimationFrame(step); }
    function stop() { if (!way) return; const was = way; way = null; x = y = a = vx = vy = va = 0; k = 1; flat = [0, 0]; f.hidePopover(); f.removeAttribute('style'); uncover(); if (held) f.focus({ preventScroll: true }); held = false; if (was === 'fall') say('landed'); }
    const uncover = () => { if (cover.matches(':popover-open')) cover.hidePopover(); };

    // ---- the fall: the same as at jonemo.com (js/circle-place.js), with the numbers that Jonemo sends ----
    function drop(d) {
      const r = box.getBoundingClientRect(); if (calm.matches || !front() || r.top > innerHeight || r.bottom < 0) return;
      const h = r.top + circle.y + circle.d / 2; fall = { ...d, g: 2 * h / d.fall_s ** 2, s: -h, v: 0, b: 0, w: 0, hits: 0 }; x = 0; y = -h; begins(); start('fall'); say('carry');
    }
    function falls(dt) {
      const q = fall, W = q.spring;
      for (let i = 0; i < 8; i++) { const h = dt / 8;
        if (q.s < 0 || q.v < 0 && q.s <= q.b - .01) { q.v += q.g * h; q.w += (-W * W * q.b - 1.1 * W * q.w) * h; q.b += q.w * h; q.s += q.v * h; if (q.s >= q.b && q.v > 0) { q.hits++; q.s = q.b; q.v *= q.hits > 1 ? q.back : 1; } }
        else { const v0 = q.v; q.v += -W * W * q.s * h; q.s += q.v * h; q.b = q.s; q.w = q.v; if (v0 < 0 && q.s <= 0) { q.v *= q.back; if (Math.abs(q.v) < q.g * .06) return stop(); } }
      }
      if (q.hits > 1 && !q.said) { q.said = true; say('landed'); }
      y = q.s; const m = q.s > 0 ? Math.min(.05, q.s / circle.d * q.flat) : 0; y += m * circle.d / 2; flat = [m, -m];
    }

    // ---- floating: straight on, and off the sides of the window as a rubber ball without weight. A side holds on to it for a moment, which pushes it along and makes it roll,
    //      and presses it flat against itself: its edge stays at the window's own edge until it springs off, and then it trembles for a moment ----
    // press: how much longer than round it is across and down, below 0 being pressed; shake: how fast that changes; hit: the side it is against now
    const size = () => Math.min(1, FLOAT.part * Math.min(innerWidth, innerHeight) / circle.d);
    const speed = () => FLOAT.speed * Math.min(innerWidth, innerHeight);
    // along: its speed along the side; way: 1 where turning to the right moves its edge there forwards along the side, -1 where backwards. What comes back is its new speed along the side
    function grip(along, way, R) { const slip = along + way * va * R, g = FLOAT.grip; va -= way * slip / (1 + g) / R; const v = along - slip * g / (1 + g), least = FLOAT.least * speed(); return Math.abs(v) < least ? least * Math.sign(v || along || 1) : v; }
    function float() {
      const to = (Math.random() < .5 ? 0 : Math.PI) + (Math.random() < .5 ? -1 : 1) * (.35 + Math.random() * .5), v = speed(); vx = Math.cos(to) * v; vy = Math.sin(to) * v; press = [0, 0]; shake = [0, 0]; hit = [null, null];
      held = document.activeElement === f; if (held) f.blur();      // a key goes to this page now
      cover.showPopover(); start('float');
    }
    function floats(dt) {
      k += (size() - k) * Math.min(1, dt * 1.6); const r = box.getBoundingClientRect(), R = circle.d / 2 * k, at = [r.left + circle.x, r.top + circle.y], most = [cover.clientWidth, cover.clientHeight], p = [at[0] + x, at[1] + y], v = [vx, vy], S = speed(), W = Math.max(FLOAT.soft, S / (FLOAT.most * R));
      for (let n = 0; n < 4; n++) { const h = dt / 4;
        for (const i of [0, 1]) { const o = 1 - i; p[i] += v[i] * h;
          const end = p[i] > most[i] / 2 ? 1 : -1, deep = end > 0 ? p[i] + R - most[i] : R - p[i];
          if (hit[i] && deep <= 0) { v[i] = -hit[i].end * hit[i].off; if (hit[i].along != null) { v[o] = hit[i].along; va = hit[i].turn; } hit[i] = null; }
          else if (!hit[i] && deep > 0 && v[i] * end > 0 && deep < R * .1) {
            const q = hit[i] = { end, off: Math.abs(v[i]), along: null }; if (hit[o]) hit[o].along = null;
            else { const was = va, along = grip(v[o], i ? -end : end, R); q.turn = va; va = was; q.along = Math.sign(along) * Math.min(.95 * S, Math.abs(along)); q.off = Math.sqrt(S * S - q.along * q.along); }
          } else if (!hit[i] && deep > 0) { p[i] -= end * Math.min(deep, 600 * h); v[i] = -end * Math.abs(v[i]); }
          if (hit[i]) {
            v[i] -= end * W * W * deep * h; if (hit[i].along != null) { const e = Math.min(1, h * 12); v[o] += (hit[i].along - v[o]) * e; va += (hit[i].turn - va) * e; }
            press[i] = (1 - Math.max(0, deep) * (1 - FLOAT.past) / R) / (1 - FLOAT.swell * press[o]) - 1; shake[i] = -end * v[i] * (1 - FLOAT.past) / R;
          } else { shake[i] += (-(FLOAT.shake ** 2) * press[i] - 2 * FLOAT.calm * shake[i]) * h; press[i] += shake[i] * h; }
        }
        a += va * h;
      }
      if (!hit[0] && !hit[1]) { const e = 1 + (S / Math.hypot(...v) - 1) * Math.min(1, dt * 2); v[0] *= e; v[1] *= e; }
      [vx, vy] = v; x = p[0] - at[0]; y = p[1] - at[1]; flat = press.map((q, i) => (1 + q) * (1 - FLOAT.swell * press[1 - i]) - 1);
    }
    const up = a => Math.atan2(Math.sin(a), Math.cos(a));      // the short way back to upright
    function goes(dt) { const e = Math.exp(-dt * FLOAT.home); x *= e; y *= e; k = 1 + (k - 1) * e; a = up(a) * e; flat = flat.map(q => q * e); if (Math.hypot(x, y) < .5 && Math.abs(k - 1) < .002 && Math.abs(a) < .004) stop(); }
    function step(t) { if (!way) return; const dt = Math.min(.033, (t - (last || t)) / 1000); last = t; if (dt) ({ fall: falls, float: floats, home: goes })[way](dt); if (way) { put(); requestAnimationFrame(step); } }

    // ---- the first touch or key only brings it home: the cover takes it, so nothing under it is pressed ----
    function home() { if (way !== 'float') return; way = 'home'; say('back'); }
    let mouse = null; cover.addEventListener('pointermove', e => { mouse ??= [e.clientX, e.clientY]; if (Math.hypot(e.clientX - mouse[0], e.clientY - mouse[1]) > FLOAT.clear) { home(); uncover(); mouse = null; } });
    for (const e of ['pointerdown', 'wheel']) cover.addEventListener(e, () => { home(); if (e === 'wheel') uncover(); }, { passive: true });
    for (const e of ['click', 'pointercancel']) cover.addEventListener(e, () => { mouse = null; uncover(); });
    addEventListener('keydown', e => { if (way !== 'float') return; if (!e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); e.stopImmediatePropagation(); } home(); uncover(); }, true);

    function wait() { if (show && way !== 'float' && way !== 'home' && !calm.matches && front() && performance.now() - touched >= show.after * 1000 && !document.querySelector('dialog[open]')) float(); }
    addEventListener('message', e => {
      if (e.source !== f.contentWindow || e.origin !== from) return; const { jonemo, circle: c, fall: d, on, after } = e.data || {}; if (!/^(drop|show)$/.test(jonemo) || !(c?.d > 0)) return;
      circle = { x: +c.x, y: +c.y, d: +c.d }; clearInterval(tick);
      if (jonemo === 'drop') { show = null; stop(); drop(d); return; }
      show = on ? { after: +after || 20 } : null; if (show) tick = setInterval(wait, 500); else if (way === 'float') { way = 'home'; uncover(); }
    });
    addEventListener('front', e => { if (e.detail !== card) { if (way === 'float') say('back'); stop(); } }); document.addEventListener('visibilitychange', () => { if (document.hidden && way) { if (way === 'float') say('back'); stop(); } });
  }
  return { on(box, f, card, begins = () => {}) { if (able) carry(box, f, card, begins); } };
})();
