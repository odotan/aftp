// The two pictures of an idea: its logo, and a scene that goes with its shape. Both are drawn here, from the idea's own things, in its own colors and right on the color of the card.
globalThis.ART = (() => {
  const hex = c => [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)), { contrast } = RULES;
  const vivid = c => { const v = hex(c); return Math.max(...v) - Math.min(...v); };
  // the colors of one idea. on(c): what to write with on the color c. next(c, not): the liveliest one that stands out from c
  // look: six colors, or the number of an idea's own scheme. card: the color of the card that it's drawn on, when that isn't the idea's own
  function colors(look, card) {
    let [page, ink, loud, panel, extra, desk] = typeof look === 'number' ? LOOKS.scheme(look) : look;
    if (card) {
      const best = [page, ink, loud, panel, extra, '110D1C', 'FFFFFF'].sort((a, b) => contrast(b, card) - contrast(a, card)); ink = best[0];
      [loud, panel, extra] = [page, loud, panel, extra].filter(c => c !== ink).sort((a, b) => (contrast(b, card) > 2) - (contrast(a, card) > 2) || vivid(b) - vivid(a)); page = card;
    }
    const all = [page, ink, loud, panel, extra];
    const on = c => all.filter(x => x !== c).sort((a, b) => contrast(b, c) - contrast(a, c))[0];
    const next = (c, ...not) => [loud, extra, panel, page, ink].find(x => x !== c && !not.includes(x) && contrast(x, c) > 1.7) || on(c);
    return { page, ink, loud, panel, extra, desk, on, next };
  }
  const safe = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // ---- things ----
  // One that came from the internet gets a drawing when one of its words has one. Otherwise it stands there under a cloth.
  const ALSO = { hood: 'lamp-pendant', kite: 'kite', skewer: 'fork-knife', peeler: 'fork-knife', dish: 'hand-soap', basin: 'bowl-steam', bowl: 'bowl-steam', pan: 'cooking-pot', pot: 'cooking-pot', carafe: 'wine', bottle: 'bottle-soda', helmet: 'hard-hat', hat: 'hat-fedora', cap: 'baseball-cap', cabinet: 'dresser', cupboard: 'dresser', shelf: 'dresser', clock: 'clock', timer: 'timer', mug: 'coffee', cup: 'coffee', jug: 'beer-stein', stove: 'stove', heater: 'radiator', lantern: 'flashlight', torch: 'flashlight', trolley: 'shopping-cart', cart: 'shopping-cart', bench: 'chair', seat: 'chair', cushion: 'bed', blanket: 'towel', cloth: 'towel', mop: 'broom', brush: 'paint-brush', pencil: 'pencil', marker: 'pen', toy: 'puzzle-piece', puzzle: 'puzzle-piece', doll: 'teddy-bear', ball: 'basketball', shoe: 'sneaker', slipper: 'sock', refrigerator: 'fridge', freezer: 'fridge', synthesizer: 'piano-keys', globe: 'globe-stand', fan: 'fan', alarm: 'alarm', journal: 'notebook', bookmark: 'bookmark-simple', scraper: 'paint-roller', tool: 'hammer', balance: 'scales', scale: 'scales', box: 'package', tray: 'fork-knife', whisk: 'fork-knife', grater: 'cheese', opener: 'key', dispenser: 'spray-bottle', sprayer: 'spray-bottle', grill: 'stove', toaster: 'toaster', bag: 'tote', sack: 'tote', pouch: 'tote', lamp: 'lamp', light: 'lightbulb', chandelier: 'lamp-pendant', hammock: 'towel', raft: 'boat', whistle: 'bell', gong: 'bell', cake: 'cake', sandwich: 'hamburger', soup: 'bowl-steam', cookie: 'cookie', stamp: 'stamp', stapler: 'paperclip', clip: 'paperclip', saw: 'hand-saw', spatula: 'fork-knife', ladle: 'silverware-spoon', spoon: 'silverware-spoon', curtain: 'towel', carpet: 'rug', mat: 'rug' };
  function named(n) {
    for (const w of [n.replace(/ /g, '-'), ...n.split(' ').reverse()]) { if (Object.hasOwn(ALSO, w)) return ALSO[w]; for (const k of [w, w + '-simple']) if (Object.hasOwn(ICONS, k)) return k; }
    return null;
  }
  const CLOTH = 'M128 34C150 34 176 44 184 62L212 206C205 220 192 219 186 206C178 221 164 221 157 207C149 222 135 222 128 208C121 222 107 222 99 207C92 221 78 221 70 206C64 219 51 220 44 206L72 62C80 44 106 34 128 34Z';
  const shape = name => name.startsWith('cloth:') ? named(name.slice(6)) || name : name;
  // one drawing with its middle at x, y
  function put(name, x, y, size, c, more = '') {
    name = shape(name); const d = name.startsWith('cloth:') ? CLOTH : ICONS[name] || CLOTH, own = d[0] === '*', k = size / (own ? 24 : 256);
    return `<path fill="#${c}" d="${own ? d.slice(1) : d}" transform="translate(${x} ${y}) ${more} scale(${k}) translate(${own ? '-12 -12' : '-128 -128'})"/>`;
  }
  // the same, printed twice, with the second color a little off
  const print = (name, x, y, size, c, under, more = '') => put(name, x + size * .045, y + size * .045, size, under, more) + put(name, x, y, size, c, more);
  const words = (s, x, y, size, c, { most = 999, at = 'middle', heavy = 700, more = '' } = {}) => { const fit = Math.min(size, most / (s.length * .56)); return `<text x="${x}" y="${y + fit * .35}" font-size="${fit.toFixed(1)}" font-weight="${heavy}" text-anchor="${at}" fill="#${c}" ${more}>${safe(s)}</text>`; };
  // a longer text on two lines, when one would make it small
  function lines(s, x, y, size, c, o) {
    if (s.length * .56 * size <= o.most || !s.includes(' ')) return words(s, x, y, size, c, o);
    const all = s.split(' '); let cut = 1; for (let i = 1; i < all.length; i++) if (Math.abs(all.slice(0, i).join(' ').length - s.length / 2) < Math.abs(all.slice(0, cut).join(' ').length - s.length / 2)) cut = i;
    const two = [all.slice(0, cut).join(' '), all.slice(cut).join(' ')], fit = Math.min(size, ...two.map(t => o.most / (t.length * .56)));
    return words(two[0], x, y - fit * .56, fit, c, o) + words(two[1], x, y + fit * .56, fit, c, o);
  }
  const box = (x, y, w, h, c, r = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#${c}" ${more}/>`;
  const round = (x, y, r, c, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="#${c}" ${more}/>`;
  const svg = (w, h, inner, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${safe(label).replace(/"/g, '&quot;')}">${inner}</svg>`;

  // ---- the logo ----
  const star = (n, a, b) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? b : a, t = Math.PI * i / n; return `${(60 + r * Math.sin(t)).toFixed(1)} ${(60 - r * Math.cos(t)).toFixed(1)}`; }).join('L');
  const BADGES = [c => round(60, 60, 54, c), c => `<path fill="#${c}" stroke="#${c}" stroke-width="7" stroke-linejoin="round" d="M${star(12, 54, 46)}Z"/>`, c => box(8, 8, 104, 104, c, 30),
    c => `<path fill="#${c}" stroke="#${c}" stroke-width="12" stroke-linejoin="round" d="M60 11L102 35.500V84.500L60 109L18 84.500V35.500Z"/>`, c => `<path fill="#${c}" d="M12 14Q60 2 108 14V62Q104 98 60 116Q16 98 12 62Z"/>`, c => `<path fill="#${c}" d="M14 114V58A46 46 0 0 1 106 58V114Z"/>`, c => `<path fill="#${c}" d="M60 4C96 4 118 28 114 62S92 118 58 115S2 92 6 56S28 4 60 4Z"/>`];
  function logo(p, C) {
    const n = p.look >> 8, badge = BADGES[n % BADGES.length], ground = [C.loud, C.loud, C.extra, C.ink][(n >> 4) % 4], face = contrast(C.on(ground), ground) > 3 ? C.on(ground) : C.ink, second = p.icons[p.shape === 'rescue' || p.shape === 'revival' ? 1 : p.icons.length - 1];
    const spot = C.next(ground, face), tilt = ((n >> 6) % 3 - 1) * 9, by = (n >> 8) % 4 === 2 && contrast(spot, face) < 2.6 ? 0 : (n >> 8) % 4;
    const main = by === 2 ? put(p.icons[0], 60, 58, 84, spot) + put(second, 60, 60, 40, face) : print(p.icons[0], 60, 60, 66, face, contrast(spot, ground) > 1.2 ? spot : ground, `rotate(${tilt})`);
    const corner = by === 0 ? round(97, 97, 21, C.page) + round(97, 97, 18, face) + put(second, 97, 97, 23, C.on(face)) : '';
    return svg(120, 120, badge(ground) + (by === 2 && shape(p.icons[0]) === shape(second) ? print(p.icons[0], 60, 60, 66, face, spot) : main) + corner, `The logo of ${p.name}`);
  }

  // ---- the scenes, 400 by 300 ----
  const SCENES = {
    shop(p, C, w) {
      const { ground: g, dark: A, loud: B, other: D } = w, [thing] = p.icons, sign = p.sign, door = C.on(A);
      return round(330, 62, 30, B) + box(0, 262, 400, 38, A, 0, 'opacity=".25"') + box(58, 92, 284, 172, A, 6) + `<path fill="#${A}" d="M44 96L70 66H330L356 96Z"/>`
        + box(78, 40, 244, 48, B, 10) + words(p.name, 200, 64, 26, C.on(B), { most: 222 })
        + Array.from({ length: 10 }, (_, i) => `<path fill="#${i % 2 ? door : B}" d="M${66 + i * 26.8} 104h26.8v16a13.400 13.400 0 0 1-26.800 0Z"/>`).join('')
        + box(80, 146, 76, 74, door, 5) + put(thing, 118, 184, 54, A) + box(244, 146, 76, 74, door, 5) + put(sign, 282, 184, 48, A) + box(174, 150, 52, 114, B, 5) + round(216, 210, 3.500, C.on(B)) + put(thing, 200, 180, 26, C.on(B)) + put('potted-plant', 52, 240, 46, A) + put(thing, 366, 238, 46, A);
    },
    match(p, C, w) {
      const { ground: g, dark: A, loud: B } = w, face = C.on(A), card = (x, name, t, turn) => `<g transform="translate(${x} 150) rotate(${turn})">${box(-70, -105, 140, 210, A, 18)}${box(-58, -93, 116, 118, B, 10)}${print(name, 0, -34, 84, C.on(B), C.next(B, C.on(B)))}${words(t, 0, 48, 19, face, { most: 112 })}${words('2 miles away', 0, 70, 12, face, { heavy: 400 })}${[-34, 0, 34].map((q, i) => round(q, 90, 5, i ? B : face)).join('')}</g>`;
      return card(112, p.icons[0], p.about[0].n, -7) + card(288, p.icons[1], p.about[1].n, 7) + round(200, 150, 33, C.on(g)) + put('heart', 200, 152, 40, contrast(B, C.on(g)) > 1.7 ? B : g);
    },
    stage(p, C, w) {
      const { ground: g, dark: A, loud: B, other: D } = w, t = p.icons[0];
      return `<path fill="#${B}" opacity=".35" d="M200 -10L330 226H70Z"/>` + [0, 1].map(s => `<g transform="${s ? 'translate(400) scale(-1 1)' : ''}"><path fill="#${B}" d="M0 0H92C92 70 70 130 20 156V232H0Z"/>${[18, 40, 62].map(x => `<path fill="none" stroke="#${C.on(B)}" stroke-width="2" opacity=".35" d="M${x} 0C${x} 60 ${x * .75} 110 ${x * .3} 148"/>`).join('')}</g>`).join('')
        + print(t, 200, 108, 116, A, D) + box(150, 172, 100, 58, A, 5) + put(p.sign, 200, 201, 38, C.on(A)) + box(94, 196, 56, 34, A, 4) + box(250, 206, 56, 24, A, 4) + words('2', 122, 213, 20, C.on(A)) + words('3', 278, 218, 16, C.on(A)) + put(t, 122, 172, 44, A) + put(t, 278, 184, 40, A) + box(0, 230, 400, 70, A)
        + Array.from({ length: 9 }, (_, i) => put(t, 26 + i * 43.500, 270 + (i % 2) * 8, 38, i === 5 ? B : C.on(A))).join('');
    },
    talk(p, C, w) {
      const { ground: g, dark: A, loud: B, other: D } = w, t = p.about[0], a = (/^[aeiou]/i.test(t.n) ? 'an ' : 'a ') + t.n;
      const says = { couch: `Hello, I’m ${a}.`, scales: 'No comment.', headset: 'Have you looked behind it?', translate: '…finally.' }[p.sign] || 'Hello.';
      return round(128, 176, 92, B) + print(p.icons[0], 128, 170, 124, C.on(B), C.next(B, C.on(B))) + box(0, 258, 400, 42, A) + `<path fill="#${A}" d="M206 40H366A18 18 0 0 1 384 58V118A18 18 0 0 1 366 136H252L214 168L222 136H206A18 18 0 0 1 188 118V58A18 18 0 0 1 206 40Z"/>` + lines(says, 286, 88, 25, C.on(A), { most: 168 }) + put(p.sign, 316, 212, 88, A) + round(40, 48, 9, A) + round(66, 34, 5, A);
    },
    poster(p, C, w) {
      const { ground: g, dark: A, loud: B, other: D } = w, face = C.on(B), rays = Array.from({ length: 14 }, (_, i) => { const a = i * Math.PI / 7, b = a + Math.PI / 14, q = v => `${(200 + 260 * Math.cos(v)).toFixed(0)} ${(150 + 260 * Math.sin(v)).toFixed(0)}`; return `<path d="M200 150L${q(a)}L${q(b)}Z"/>`; }).join('');
      return `<clipPath id="paper"><rect x="92" y="14" width="216" height="272" rx="6"/></clipPath><g transform="rotate(-2 200 150)">` + box(98, 22, 216, 272, A, 6, 'opacity=".45"') + `<g clip-path="url(#paper)">${box(92, 14, 216, 272, B)}<g fill="#${face}" opacity=".16">${rays}</g></g>` + words(p.name.toUpperCase(), 200, 48, 28, face, { most: 165 }) + print(p.icons[0], 200, 146, 136, face, C.next(B, face)) + box(112, 226, 176, 2.500, face) + words(p.steps[0], 200, 246, 16, face, { most: 180 }) + words('Made up by a machine', 200, 268, 11.500, face, { heavy: 400 }) + '</g>' + box(178, 4, 46, 17, A, 1, 'transform="rotate(-5 200 12)"') + put(p.sign, 48, 80, 52, A) + put(p.sign, 354, 226, 52, A);
    },
    box(p, C, w) {
      const { ground: g, dark: A, loud: B, other: D } = w, t = p.icons[0], up = [[92, 118, 58, -24], [150, 74, 70, -10], [214, 52, 82, 6], [276, 82, 66, 16], [318, 132, 52, 28]];
      return round(200, 150, 128, B) + up.map(([x, y, s, r], i) => print(t, x, y, s, C.on(B), i % 2 ? A : C.next(B, C.on(B)), `rotate(${r})`)).join('') + `<path fill="#${A}" d="M92 170H308V274A10 10 0 0 1 298 284H102A10 10 0 0 1 92 274Z"/><path fill="#${A}" d="M92 170L50 200L70 214L110 184ZM308 170L350 200L330 214L290 184Z"/>` + box(186, 170, 28, 114, C.on(A), 0, 'opacity=".25"') + words(p.name, 200, 232, 22, C.on(A), { most: 190 }) + put(t, 278, 262, 26, C.on(A));
    },
    receipt(p, C, w) {
      const { ground: g, dark: A, loud: B, other: D } = w, face = C.on(A), n = p.about[0].n[0].toUpperCase() + p.about[0].n.slice(1);
      const lines = { budget: [[n, '$9'], ['Choosing a color', '$12'], ['Touching it', '$22'], ['Paying', '$31'], ['Total', '$74']], rent: [['Unlocking it', '$1.00'], ['47 minutes', '$11.75'], ['Forgot to stop it', '$199.25'], ['Helmet', 'free'], ['Total', '$212.00']], insurance: [[n + ', damage', '$500'], ['Weather', '-$120'], ['People', '-$230'], ['Time', '-$139'], ['We pay', '$11']] }[p.shape];
      const zig = Array.from({ length: 13 }, (_, i) => `L${290 - i * 15} ${i % 2 ? 284 : 274}`).join('');
      return round(308, 88, 56, B) + print(p.icons[0], 308, 88, 76, C.on(B), C.next(B, C.on(B))) + round(70, 220, 40, B) + put(p.sign, 70, 220, 46, C.on(B)) + `<g transform="rotate(2 200 150)"><path fill="#${A}" d="M110 16H290V274${zig}Z"/>` + words(p.name, 200, 42, 20, face, { most: 160 }) + box(124, 62, 152, 2, face) + lines.map(([a, b], i) => words(a, 126, 86 + i * 32 + (i === 4 ? 10 : 0), i === 4 ? 19 : 15, face, { at: 'start', most: 104, heavy: i === 4 ? 700 : 400 }) + words(b, 274, 86 + i * 32 + (i === 4 ? 10 : 0), i === 4 ? 19 : 15, face, { at: 'end' })).join('') + box(124, 206, 152, 2, face) + Array.from({ length: 26 }, (_, i) => box(130 + i * 5.500, 246, 1 + (p.look >> i) % 3, 18, face)).join('') + '</g>';
    },
    frames(p, C, w) {
      const { ground: g, dark: A, loud: B, other: D } = w, t = p.icons[0], frame = (x, y, wide, high, back, face, inner) => box(x - 7, y - 7, wide + 14, high + 14, A, 2) + `<svg x="${x}" y="${y}" width="${wide}" height="${high}" viewBox="0 0 ${wide} ${high}">${box(0, 0, wide, high, back)}${inner(face, back)}</svg>`;
      return frame(34, 58, 92, 116, B, C.on(B), f => put(t, 46, 58, 74, f)) + frame(152, 36, 116, 146, C.on(A), A, f => put(t, 70, 60, 190, f, 'rotate(-14)')) + frame(294, 58, 76, 116, B, C.on(B), (f, b) => [0, 1].flatMap(i => [0, 1, 2].map(j => put(t, 19 + i * 38, 20 + j * 38, 32, (i + j) % 2 ? f : C.next(b, f)))).join(''))
        + box(302, 186, 60, 12, A, 2) + box(50, 186, 60, 12, A, 2) + box(180, 196, 60, 12, A, 2) + box(0, 258, 400, 42, A) + [64, 200, 336].map(x => box(x - 3, 222, 6, 46, A) + round(x, 219, 7, A)).join('') + `<path fill="none" stroke="#${B}" stroke-width="6" stroke-linecap="round" d="M68 226Q132 262 196 226M204 226Q268 262 332 226"/>`;
    },
    shelf(p, C, w) {
      const { ground: g, dark: A, loud: B, other: D } = w; let x = 34;
      return Array.from({ length: 11 }, (_, i) => { const wide = 25 + (p.look >> i) % 3 * 3, high = 150 + (p.look >> i * 2) % 4 * 12, c = [A, B, A][i % 3], lean = i === 10 ? 'transform="rotate(9 ' + (x + 20) + ' 236)"' : ''; const out = `<g ${lean}>${box(x, 236 - high, wide, high, c, 3)}${box(x, 252 - high, wide, 3, C.on(c))}${box(x, 218, wide, 3, C.on(c))}${words(String(i + 1), x + wide / 2, 206, 17, C.on(c))}${put(p.icons[0], x + wide / 2, 274 - high, 20, C.on(c))}</g>`; x += wide + 2; return out; }).join('') + box(16, 236, 368, 14, A, 3) + box(44, 250, 12, 26, A) + box(344, 250, 12, 26, A);
    },
    phone(p, C, w) {
      const { ground: g, dark: A, loud: B, other: D } = w, face = C.on(A), t = p.icons[0];
      const says = { smart: ['It’s still there.', 'Update 3 of 41', 'New: a darker blue'], sitter: ['All good here!', 'It’s asleep now.', 'Where’s the pizza?'], remind: ['Do you have it?', 'Are you sure?', 'Really sure?'] }[p.shape] || ['Hello.', 'Hello?', 'Hello!'];
      return round(200, 150, 132, B) + `<g transform="rotate(5 200 150)">` + box(128, 10, 144, 280, A, 24) + box(137, 20, 126, 260, B, 16) + box(182, 25, 36, 8, A, 4) + print(t, 200, 82, 72, C.on(B), C.next(B, C.on(B))) + words(p.name, 200, 132, 16, C.on(B), { most: 112 }) + says.map((s, i) => box(146, 152 + i * 39, 108, 32, A, 9) + put(t, 162, 168 + i * 39, 17, face) + words(s, 174, 168 + i * 39, 11, face, { at: 'start', most: 76 })).join('') + '</g>' + put(p.sign, 62, 70, 56, A) + put(t, 340, 232, 62, A);
    },
    card(p, C, w) {
      const { ground: g, dark: A, loud: B, other: D } = w, face = C.on(A), n = p.about[0].n;
      return `<g transform="rotate(-4 200 150)">` + box(48, 56, 312, 194, A, 18, 'opacity=".4"') + box(40, 46, 312, 194, A, 18) + box(40, 64, 312, 34, B) + words(p.name, 196, 81, 20, C.on(B), { most: 280 }) + box(60, 114, 92, 106, B, 8) + print(p.icons[0], 106, 168, 76, C.on(B), C.next(B, C.on(B))) + [['May own', 'one ' + n], ['Class', 'B, with trailer'], ['Valid until', '2036']].map(([a, b], i) => words(a, 170, 122 + i * 34, 11, face, { at: 'start', heavy: 400 }) + words(b, 170, 137 + i * 34, 16, face, { at: 'start', most: 150 })).join('') + `<g transform="rotate(-16 306 194)"><circle cx="306" cy="194" r="30" fill="none" stroke="#${B}" stroke-width="4"/>${words('PASSED', 306, 188, 12, B)}${words('just', 306, 203, 11, B)}</g></g>` + put('car-profile', 340, 268, 46, A);
    },
    forecast(p, C, w) {
      const { ground: g, dark: A, loud: B, other: D } = w, t = p.icons[0], face = C.on(A), at = [[112, 92, 46], [196, 66, 34], [262, 116, 52], [150, 172, 56], [236, 206, 40]];
      return `<path fill="#${A}" d="M70 60C104 20 168 44 204 32S300 40 322 88S296 150 316 196S262 262 208 252S140 270 98 238S62 190 74 150S46 88 70 60Z"/><path fill="none" stroke="#${face}" stroke-width="2" stroke-dasharray="6 7" opacity=".5" d="M90 130C150 110 180 150 310 130M190 40C180 110 220 170 200 250"/>` + at.map(([x, y, s], i) => put(t, x, y, s, i % 2 ? (contrast(B, A) > 2 ? B : face) : face)).join('') + box(286, 22, 98, 68, B, 12) + words('60%', 335, 48, 30, C.on(B)) + words('or not', 335, 73, 14, C.on(B), { heavy: 400 }) + put(p.sign, 48, 246, 64, A);
    },
    plan(p, C, w) {
      const { ground: g, dark: face, loud: B } = w, A = g, pair = p.shape === 'both' || p.shape === 'swap', a = p.icons[0], b = pair ? p.icons[1] : p.sign;
      const grid = Array.from({ length: 19 }, (_, i) => `M${20 * (i + 1)} 0V300`).join('') + Array.from({ length: 14 }, (_, i) => `M0 ${20 * (i + 1)}H400`).join('');
      const hot = contrast(B, A) > 2.2 ? B : face, note = (x, y, tx, ty, s, at) => `<path fill="none" stroke="#${face}" stroke-width="1.800" d="M${x} ${y}L${tx} ${ty}"/>${round(x, y, 4, face)}` + lines(s, at === 'start' ? tx + 6 : tx - 6, ty, 15, face, { at, most: 104 });
      const main = p.shape === 'swap' ? put(b, 122, 138, 88, face) + `<path stroke="#${hot}" stroke-width="7" stroke-linecap="round" d="M74 90L170 186M170 90L74 186"/>` + put(a, 268, 138, 112, hot) : p.shape === 'both' ? put(a, 178, 138, 124, face) + put(b, 226, 160, 104, A, 'scale(1.140)') + put(b, 226, 160, 104, hot) : put(a, 200, 138, 132, face) + round(256, 92, 27, A) + round(256, 92, 23, hot) + put(b, 256, 92, 30, C.on(hot));
      return `<path stroke="#${face}" stroke-width=".7" opacity=".28" d="${grid}"/>` + main + (p.shape === 'swap' ? words('until Friday', 122, 212, 15, face) + words('from Monday', 268, 212, 15, face) : note(150, 110, 118, 60, p.steps[0], 'end') + note(248, 176, 284, 214, p.steps[1], 'start') + `<path stroke="#${face}" stroke-width="1.800" d="M136 222H264M136 215V229M264 215V229"/>` + words('about this big', 200, 238, 13, face, { heavy: 400 }))
        + box(250, 258, 136, 28, face, 3) + words(p.name, 318, 272, 14, A, { most: 124 }) + words('Fig. 1, not to scale', 14, 278, 12, face, { at: 'start', heavy: 400 });
    },
    // ---- these fit every idea ----
    billboard(p, C, w) {
      const { dark: A, loud: B, other: D } = w, face = C.on(B), t = p.icons[0];
      return round(338, 66, 46, D) + box(98, 196, 12, 70, A) + box(290, 196, 12, 70, A) + box(44, 30, 312, 172, A, 8) + box(54, 40, 292, 152, B, 4) + print(t, 124, 116, 112, face, C.next(B, face)) + lines(p.name, 262, 96, 28, face, { most: 148 }) + box(208, 134, 108, 3, face) + words(p.steps[0], 262, 156, 14, face, { most: 148, heavy: 400 })
        + [104, 200, 296].map(x => `<path fill="none" stroke="#${A}" stroke-width="4" d="M${x} 32V16h${x > 200 ? -16 : 16}"/>${round(x + (x > 200 ? -20 : 20), 18, 6, A)}`).join('') + box(0, 262, 400, 38, A) + Array.from({ length: 6 }, (_, i) => box(14 + i * 68, 279, 38, 4, C.on(A))).join('') + put('car-profile', 200, 240, 62, A);
    },
    magazine(p, C, w) {
      const { dark: A, loud: B, other: D } = w, face = C.on(B), t = p.icons[0];
      return `<g transform="rotate(-12 200 150)">${box(108, 18, 184, 268, A, 4, 'opacity=".45"')}</g><g transform="rotate(4 200 150)">${box(108, 12, 184, 276, B, 4)}${words(p.name.toUpperCase(), 200, 40, 32, face, { most: 142 })}${box(122, 62, 156, 2, face)}${words('Issue 1', 122, 74, 11, face, { at: 'start' })}${words('The only issue', 278, 74, 11, face, { at: 'end', heavy: 400 })}${print(t, 200, 150, 122, face, C.next(B, face))}${box(108, 222, 184, 66, A)}${words(p.steps[0], 200, 243, 17, C.on(A), { most: 164 })}${words(p.steps[1], 200, 267, 12, C.on(A), { most: 164, heavy: 400 })}</g>`
        + put(p.sign, 48, 76, 58, A) + put(t, 352, 226, 58, A);
    },
    balloon(p, C, w) {
      const { dark: A, loud: B, other: D } = w, face = C.on(B), t = p.icons[0], small = (x, y, r, c, what) => `<path stroke="#${A}" stroke-width="1.800" d="M${x - r * .4} ${y + r}L${x - r * .2} ${y + r * 1.7}M${x + r * .4} ${y + r}L${x + r * .2} ${y + r * 1.7}"/>` + round(x, y, r, c) + box(x - r * .26, y + r * 1.65, r * .52, r * .36, A, 2) + put(what, x, y, r * 1.1, C.on(c));
      return round(322, 60, 30, D) + small(58, 92, 30, A, p.sign) + small(344, 142, 24, A, t) + `<path stroke="#${A}" stroke-width="2.500" d="M170 194L184 226M230 194L216 226"/><path fill="#${B}" d="M200 8C258 8 294 48 294 96C294 142 250 176 232 198H168C150 176 106 142 106 96C106 48 142 8 200 8Z"/><path fill="none" stroke="#${face}" stroke-width="2" opacity=".3" d="M200 8C160 40 156 150 184 198M200 8C240 40 244 150 216 198"/>` + print(t, 200, 96, 108, face, C.next(B, face)) + box(178, 224, 44, 30, A, 5)
        + `<path fill="#${A}" d="M0 300V272Q90 236 180 264T400 254V300Z"/>` + words(p.name, 200, 283, 17, C.on(A), { most: 300 });
    },
    monument(p, C, w) {
      const { ground: g, dark: A, loud: B, other: D } = w, t = p.icons[0], off = contrast(D, g) > 1.3 ? D : A;
      return round(200, 116, 104, B) + put('tree', 52, 208, 104, A) + put('tree', 352, 220, 84, A) + print(t, 200, 108, 138, A, contrast(B, A) > 1.3 ? off : B) + box(136, 178, 128, 13, A, 2) + box(146, 191, 108, 62, A) + box(126, 253, 148, 13, A, 2) + words(p.name, 200, 215, 17, C.on(A), { most: 96 }) + words('The first of its kind', 200, 235, 11, C.on(A), { most: 92, heavy: 400 })
        + put('bird', 278, 246, 30, A) + put('bird', 104, 252, 26, A, 'scale(-1 1)') + put('bird', 226, 26, 26, A) + box(0, 266, 400, 34, A, 0, 'opacity=".28"');
    },
    shirt(p, C, w) {
      const { ground: g, dark: A, loud: B, other: D } = w, face = C.on(A), t = p.icons[0];
      return `<path fill="#${A}" stroke="#${A}" stroke-width="8" stroke-linejoin="round" d="M86 46L124 30Q146 54 168 30L206 46L240 96L208 118L202 110V262H90V110L84 118L52 96Z"/>` + print(t, 146, 146, 86, face, C.next(A, face)) + words(p.name, 146, 208, 15, face, { most: 100 }) + `<path fill="none" stroke="#${B}" stroke-width="13" d="M340 180h8a20 20 0 0 1 20 20v8a20 20 0 0 1-20 20h-8"/>` + box(256, 160, 88, 100, B, 10) + put(t, 300, 210, 60, C.on(B)) + round(306, 80, 46, D) + `<circle cx="306" cy="80" r="39" fill="none" stroke="#${C.on(D)}" stroke-width="2"/>` + put(p.sign, 306, 80, 48, C.on(D)) + box(24, 264, 352, 5, A, 2);
    },
    orbit(p, C, w) {
      const { dark: A, loud: B, other: D } = w, face = C.on(A), t = p.icons[0], hot = C.next(A, face), at = [[34, 40, 2.5], [84, 92, 1.6], [58, 226, 2], [122, 30, 1.6], [262, 28, 2], [366, 44, 2.6], [352, 158, 1.6], [330, 262, 2], [150, 270, 1.6], [28, 142, 1.6], [240, 262, 2.4]];
      return box(0, 0, 400, 300, A) + at.map(([x, y, r]) => round(x, y, r, face)).join('') + `<ellipse cx="200" cy="142" rx="166" ry="50" fill="none" stroke="#${face}" stroke-width="2.500" stroke-dasharray="2 9" stroke-linecap="round" transform="rotate(-16 200 142)"/>` + round(200, 142, 78, hot) + print(t, 200, 142, 104, C.on(hot), C.next(hot, C.on(hot))) + put('rocket-launch', 350, 96, 56, face) + round(50, 184, 21, face) + put(p.sign, 50, 184, 26, A) + words(p.name, 200, 262, 20, face, { most: 260 });
    },
    // somebody comes to help, or something old comes back: each in two ways
    visit(p, C, w) {
      const { ground: g, dark: A, loud: B, other: D } = w, [big, small, tool] = p.icons, old = p.shape === 'revival', face = C.on(B), way = (p.look >> 5) % 2, off = C.next(B, face);
      const foot = box(0, 260, 400, 40, A) + (tool !== big ? put(tool, 40, 280, 24, C.on(A)) + put(tool, 360, 280, 24, C.on(A)) : '') + words(p.name, 200, 281, 18, C.on(A), { most: 240 });
      const oh = (x, y, c) => [[-38, -30], [0, -50], [38, -30]].map(([a, b]) => `<path stroke="#${c}" stroke-width="4" stroke-linecap="round" d="M${x + a} ${y + b}l${a / 4} ${b / 4}"/>`).join(''), table = box(268, 206, 104, 9, A, 3) + box(280, 215, 7, 48, A) + box(353, 215, 7, 48, A);
      const crowd = put(small, 296, 214, 66, A) + put(small, 350, 220, 52, A) + put(small, 322, 158, 44, A);
      if (old && way === 1) {      // on a postage stamp
        const holes = Array.from({ length: 15 }, (_, i) => round(44 + i * 14.300, 22, 5, g) + round(44 + i * 14.300, 246, 5, g)).join('') + Array.from({ length: 16 }, (_, i) => round(37, 28 + i * 14.200, 5, g) + round(251, 28 + i * 14.200, 5, g)).join('');
        return `<g transform="rotate(-3 144 134)">` + box(37, 22, 214, 224, A) + holes + box(54, 39, 180, 190, B) + print(big, 144, 128, 118, face, off) + words('18 cents', 144, 212, 15, face) + '</g>' + `<g transform="rotate(12 300 80)"><circle cx="312" cy="78" r="42" fill="none" stroke="#${A}" stroke-width="4"/><circle cx="312" cy="78" r="32" fill="none" stroke="#${A}" stroke-width="2"/>${words('BACK', 312, 71, 14, A)}${words('AGAIN', 312, 87, 14, A)}</g>` + put(small, 306, 200, 74, A) + put(small, 362, 214, 50, A) + foot;
      }
      if (!old && way === 1) {     // in the spotlight
        const rays = Array.from({ length: 12 }, (_, i) => { const a = Math.PI * (1 + i / 12), b = a + Math.PI / 24, q = v => `${(200 + 330 * Math.cos(v)).toFixed(0)} ${(262 + 330 * Math.sin(v)).toFixed(0)}`; return `<path fill="#${B}" opacity=".55" d="M200 262L${q(a)}L${q(b)}Z"/>`; }).join('');
        return rays + round(200, 142, 106, B) + print(big, 200, 134, 150, face, off) + print(small, 334, 212, 64, A, contrast(B, g) > 1.3 ? B : A) + put(small, 66, 222, 48, A) + foot;
      }
      return (old ? `<path fill="#${B}" d="M36 262V136A104 104 0 0 1 244 136V262Z"/>` + print(big, 140, 158, 136, face, off) + crowd : `<path fill="#${B}" d="M58 262V44A8 8 0 0 1 66 36H222A8 8 0 0 1 230 44V262Z"/>` + print(big, 144, 156, 146, face, off) + round(74, 158, 5, face) + table + print(small, 320, 166, 72, A, contrast(B, g) > 1.3 ? B : A) + oh(320, 164, A)) + foot;
    },
  };
  function scene(p, C) {
    const ground = C.page, dark = C.ink, fits = c => contrast(c, ground) > 1.5 && contrast(c, dark) > 1.5, loud = [C.loud, C.panel, C.extra].find(fits) || C.loud, other = [C.extra, C.panel].find(c => c !== loud && fits(c)) || loud;
    return svg(400, 300, (SCENES[p.scene] || SCENES.visit)(p, C, { ground, dark, loud, other }), `A picture of ${p.name}: ${p.head}`);
  }
  // Other pictures of the same idea. picture: 0 is its first one, and every number after that is another scene with its things, and another logo.
  const EVERY = ['shop', 'poster', 'stage', 'box', 'frames', 'plan', 'phone', 'shelf', 'billboard', 'magazine', 'balloon', 'monument', 'shirt', 'orbit'], mix = n => Math.imul(n ^ n >>> 15, 2654435761) >>> 1;
  function vary(p, picture = 0) {
    if (!picture) return p; const others = EVERY.filter(s => s !== p.scene).map((s, i) => [mix(p.look + i * 7919), s]).sort((a, b) => a[0] - b[0]).map(x => x[1]), all = [p.scene, ...others];
    return { ...p, scene: all[picture % all.length], sign: p.sign || p.icons.at(-1), look: mix(p.look + picture) };
  }
  return { colors, logo, scene, vary, put, svg };
})();
