// The rules, with no screen and no network: what a find shows to others, and which finds fit someone's day. All of it runs on the phone of whoever lost something.
// A day is a list of stretches { place, x, y, x2, y2, from, to }: places in metres, times in minutes. A ride has another end (x2, y2).
const CORE = (() => {
  const SQUARE = 100, QUARTER = 15, NEAR = 220, TRIES = 2;      // metres, minutes, metres (150 and the rounding of a square), answers for each find

  // What leaves the finder's phone: the kind, the color, a square of 100 m, the quarter of an hour and the question. The answer that was kept back never does.
  const open = f => ({ id: f.id, kind: f.kind, color: f.color || '', x: (Math.floor(f.x / SQUARE) + .5) * SQUARE, y: (Math.floor(f.y / SQUARE) + .5) * SQUARE, t: Math.floor(f.t / QUARTER) * QUARTER, ask: f.ask });

  // How close a stretch of the day came to a point, and when
  function close(s, p) {
    const dx = (s.x2 ?? s.x) - s.x, dy = (s.y2 ?? s.y) - s.y, long = dx * dx + dy * dy, k = long ? Math.max(0, Math.min(1, ((p.x - s.x) * dx + (p.y - s.y) * dy) / long)) : 0;
    const far = Math.hypot(s.x + k * dx - p.x, s.y + k * dy - p.y), at = s.from + k * (s.to - s.from); return { far, from: long ? at : s.from, to: long ? at : s.to };
  }

  // Does this find fit? Only what was found after someone came by can be theirs. The closer the place and the sooner after they left, the better.
  function fit(find, lost, day) {
    if (find.kind !== lost.kind) return null;
    let best = null, early = false;
    for (const s of day) {
      if (s.out || s.to <= (lost.since ?? -Infinity)) continue; const c = close(s, find); if (c.far > NEAR) continue;
      if (find.t + QUARTER <= Math.max(c.from, lost.since ?? -Infinity)) { early = true; continue; }
      const gap = Math.max(0, find.t - c.to), much = (.6 * (1 - c.far / NEAR) + .4 * Math.exp(-gap / 360)) * (lost.color && find.color && lost.color !== find.color ? .6 : 1);
      if (!best || much > best.much) best = { find, much, stretch: s };
    }
    return best || { find, no: early ? 'early' : 'far' };
  }
  function look(finds, lost, day) { const all = finds.map(f => fit(f, lost, day)).filter(Boolean); return { fits: all.filter(a => !a.no).sort((a, b) => b.much - a.much), not: all.filter(a => a.no) }; }
  const grade = much => much >= .65 ? 2 : much >= .42 ? 1 : 0;

  return { open, fit, look, grade, TRIES, SQUARE };
})();
if (typeof module !== 'undefined') module.exports = CORE;
