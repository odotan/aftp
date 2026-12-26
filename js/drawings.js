// Every drawing on the page: the marks on the tabs, the globe of cells, the puck, the hexagons.
const DRAW = (() => {
  const svg = (box, inner) => `<svg viewBox="${box}" aria-hidden="true">${inner}</svg>`;
  const ink = { night: '#110D1C', white: '#FFFFFF', sky: '#26B9FC', aqua: '#00F6FF', green: '#1CC580', amber: '#F8BF4C', coral: '#FF6162', pink: '#FF64FE', violet: '#6E4CD4' };

  // the puck's two eyes. "pupil" moves when the pointer does.
  const eyes = (x, y, r, light, dark) => [-1, 1].map(s => `<g transform="translate(${x + s * 1.18 * r} ${y}) scale(${r})"><g class="eye"><circle r="1" fill="${light}"/><g class="pupil"><circle cx=".12" cy="-.06" r=".52" fill="${dark}"/><circle cx=".31" cy="-.27" r=".14" fill="${light}"/></g></g></g>`).join('');

  // the platform's mark: many different rings making one round thing
  const rings = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${c}" stroke-width="2.6"><ellipse cx="-3" cy="-8" rx="5" ry="3.4" transform="rotate(-35 -3 -8)"/><circle cx="7.5" cy="-3.5" r="4"/><ellipse cx="-9" cy="2.5" rx="2.8" ry="4.4"/><circle cx="-.6" cy="1.6" r="2.4"/><ellipse cx="0" cy="10" rx="4.4" ry="3" transform="rotate(30 0 10)"/><circle cx="9" cy="7.5" r="3.2"/></g>`;
  const hexPath = 'M0 76V31.2C0 28.1 1.7 25.2 4.3 23.6L42.2 1.2C44.9-.4 48.2-.4 50.9 1.2L88.8 23.6C91.5 25.2 93.1 28.1 93.1 31.2V76C93.1 79.2 91.5 82.1 88.8 83.7L50.9 106.1C48.2 107.7 44.9 107.7 42.2 106.1L4.3 83.7C1.7 82.1 0 79.2 0 76Z';

  const mark = {
    platform: svg('0 0 32 32', rings(16, 16, 1.12, 'currentColor')),
    puck: svg('0 0 32 32', `<circle cx="16" cy="16" r="15.5" fill="none"/>` + eyes(16, 16, 7, ink.white, ink.night)),
    any: svg('-7 -3 107 113', `<path d="${hexPath}" fill="none" stroke="currentColor" stroke-width="9"/>`),
    hi: svg('-7 -3 107 113', `<path fill="currentColor" fill-rule="evenodd" d="${hexPath}M22 28H32V47C35 44 38 43 42 43C53 43 58 49 58 59V79H48V60C48 54 45 51.500 40.500 51.500C35 51.500 32 55 32 61V79H22ZM66 44H76V79H66ZM71 25.500A6 6 0 1 0 71 37.500A6 6 0 1 0 71 25.500Z"/>`),
    idea: svg('0 0 32 32', '<path d="M16 5V27M5 16H27" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'),
  };

  // the puck itself: name, color, ink, place and size of each marble, in parts of the screen's radius
  const marbles = [
    ['Create a|wallet', ink.sky, ink.night, -.4, .42, .31], ['I have a|wallet', ink.violet, ink.white, .3, .54, .28],
    ['Settings', ink.green, ink.night, .55, 0, .22], ['Colors', ink.amber, ink.night, .05, .0, .18], ['Scan', ink.coral, ink.night, -.52, -.1, .17]];
  // sky running into aqua, as on the old page
  const blend = (id, size) => `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${size}" y1="0" x2="0" y2="${size}"><stop offset="0" stop-color="${ink.sky}"/><stop offset="1" stop-color="${ink.aqua}"/></linearGradient></defs>`;
  const puck = () => svg('0 0 400 400', blend('ring', 400) + `<rect x="180" y="2" width="40" height="16" rx="5" fill="url(#ring)"/><circle cx="200" cy="203" r="194" fill="url(#ring)"/><circle cx="200" cy="203" r="180" fill="${ink.night}"/>`
    + eyes(200, 84, 25, ink.white, ink.night)
    + marbles.map(([t, c, i, x, y, r]) => { const X = 200 + x * 178, Y = 203 + y * 178, R = r * 178, f = Math.max(13, R * .3), l = t.split('|');
      return `<circle cx="${X}" cy="${Y}" r="${R}" fill="${c}"/>` + l.map((q, n) => `<text x="${X}" y="${Y + f * .34 + (n - (l.length - 1) / 2) * f * 1.15}" text-anchor="middle" font-size="${f}" font-weight="600" fill="${i}">${q}</text>`).join(''); }).join(''));

  const hex = `<svg class="hex" viewBox="-3 -3 99 113.3" aria-hidden="true"><path d="${hexPath}"/></svg>`;
  const icon = {
    call: '<path d="M6 3.5h4l2 5-2.6 1.8a12 12 0 0 0 5.3 5.3L16.5 13l5 2v4a2 2 0 0 1-2.2 2A17 17 0 0 1 4 5.7 2 2 0 0 1 6 3.500Z"/>',
    mail: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    chat: '<path d="M4 4.500h16a1.5 1.5 0 0 1 1.5 1.500v9a1.5 1.5 0 0 1-1.5 1.500h-8.500L7 20.500v-4H4A1.5 1.5 0 0 1 2.5 15V6A1.5 1.5 0 0 1 4 4.500Z"/>',
    video: '<rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="m15.5 10.5 6-3.500v10l-6-3.5"/>',
    photos: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="9.5" r="1.8"/><path d="m4 18 5.5-5 3.5 3 3-2.5 4.5 4"/>',
    bulb: '<path d="M9 17.500h6M10 21h4M8.500 14.500A6.500 6.500 0 1 1 15.500 14.500c-.6.6-.9 1.600-.9 3h-5.200c0-1.400-.3-2.400-.9-3Z"/>',
    hand: '<path d="M14.500 4.500a4.500 4.500 0 0 0-5 6L3.500 16.500a2.500 2.500 0 0 0 4 4L13.500 14.500a4.500 4.500 0 0 0 6-5l-3 2.500-3-1-1-3Z"/>',
    people: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 2.600-6.500 6.500-6.500s6.500 2.500 6.500 6.500M15.500 4.800a3.500 3.500 0 0 1 0 6.400M17.500 14c2.500.7 4 2.900 4 6"/>',
    heart: '<path d="M12 20S3.500 15 3.500 9.200A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 8.500 2.700C20.500 15 12 20 12 20Z"/>',
    meet: '<path d="M12 21.500s7-6.2 7-11.500a7 7 0 0 0-14 0c0 5.3 7 11.5 7 11.500Z"/><circle cx="12" cy="10" r="2.5"/>',
  };

  // a round thing made of cells. The first few cells belong to projects, the others are still empty.
  function globe(projects) {
    const R = 500, k = .2, spots = [[-3, 1], [-2, -1], [-4, 3], [-1, -3], [-3, 4]], out = [];
    const put = (x, y) => { const d = Math.hypot(x, y), t = Math.min(Math.PI / 2, d * k), f = d ? R * Math.sin(t) / d : 0; return [x * f, y * f]; };
    const cell = (x, y, size) => [...Array(6)].map((_, i) => { const a = Math.PI / 3 * i + Math.PI / 6; return put(x + size * Math.cos(a), y + size * Math.sin(a)); });
    const path = c => 'M' + c.map(q => q.map(n => (n + R + 6).toFixed(1)).join(' ')).join('L') + 'Z';
    for (let r = -6; r <= 6; r++) for (let q = -8; q <= 8; q++) {
      const x = Math.sqrt(3) * (q + r / 2) * .62, y = 1.5 * r * .62, d = Math.hypot(x, y) * k;
      if (d > 1.5) continue;
      const n = spots.findIndex(s => s[0] === q && s[1] === r), p = projects[n], shape = path(cell(x, y, .55));
      if (!p) { out.push(`<path d="${shape}" fill="none" stroke="url(#cells)" stroke-width="4.5" stroke-linejoin="round"/>`); continue; }
      const [cx, cy] = put(x, y), s = 60;
      out.push(`<a href="#${p.id}" tabindex="-1"><path d="${shape}" style="fill:var(--${p.color});stroke:var(--${p.color})" stroke-width="10" stroke-linejoin="round"/><g class="project ${p.color}" style="color:var(--bright)" transform="translate(${(cx + R + 6 - s / 2).toFixed(1)} ${(cy + R + 6 - s / 2).toFixed(1)})">${mark[p.mark].replace('<svg', `<svg width="${s}" height="${s}"`)}</g></a>`);
    }
    return svg(`0 0 ${2 * R + 12} ${2 * R + 12}`, blend('cells', 2 * R) + out.join(''));
  }
  return { mark, puck, hex, icon, globe };
})();
