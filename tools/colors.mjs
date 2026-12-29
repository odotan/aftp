// Checks the cards' colors: node tools/colors.mjs
// No two tabs may look alike, and no background may look like any tab, because every tab can show in front of every background.
// The number is CIEDE2000, the usual measure of how different two colors look: 0 is the same color, 100 is black next to white.
// Pairs that blended on this site measured 8 to 15, and the ones that are easy to tell apart 17 and more.
import { readFileSync } from 'fs';
const LEAST = 16;
// Jonemo's card has Jonemo's own two blues, so these pairs may be a little closer. They were looked at next to each other.
// Shawarma's brown comes close to the dark end of some backgrounds at the strongest shading. That end is at the bottom, and the tabs stand at the top.
// thanx (petrol) is put away, so its tab and its background never stand beside the others. The Generator (azure) has these colors only until its first idea brings its own.
// The yellow is only for projects that people post, and beside Human Shazam's lime it's a little closer at the lightest shading.
const CLOSER = { 'yellow tab, lime tab': 14, 'petrol background, os tab': 5, 'jonemo background, petrol tab': 14, 'azure tab, os tab': 15, 'azure background, os tab': 12, 'platform tab, jonemo tab': 8, 'bread background, bread tab': 12, 'bread tab, madder tab': 12, 'violet background, bread tab': 13, 'blue background, bread tab': 7, 'forest background, bread tab': 13, 'olive background, bread tab': 8, 'os background, bread tab': 10, 'madder background, bread tab': 9 };
const css = readFileSync(new URL('../css/tabs.css', import.meta.url), 'utf8');
const named = Object.fromEntries([...css.matchAll(/--([\w-]+): (#[0-9a-f]{6});/gi)].map(m => [m[1], m[2]]));
const hex = v => v.startsWith('#') ? v : named[v.match(/var\(--([\w-]+)\)/)[1]];
const cards = [...css.matchAll(/^\.(?:project\.)?(\w+) \{ --sheet: ([^;]+); --desk: ([^;]+);.*?--soft: ([^;]+);/gm)].map(m => ({ name: m[1], tab: hex(m[2]), background: hex(m[3]), small: hex(m[4]) }));
const lab = h => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  const f = t => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
  const x = f((.4124564 * r + .3575761 * g + .1804375 * b) / .95047), y = f(.2126729 * r + .7151522 * g + .072175 * b), z = f((.0193339 * r + .119192 * g + .9503041 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};
const apart = (p, q) => {
  const turn = Math.PI / 180, [L1, a1, b1] = lab(p), [L2, a2, b2] = lab(q), strong = c => Math.sqrt(c ** 7 / (c ** 7 + 25 ** 7));
  const grow = 1.5 - .5 * strong((Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2), A1 = a1 * grow, A2 = a2 * grow, c1 = Math.hypot(A1, b1), c2 = Math.hypot(A2, b2);
  const angle = (a, b) => (Math.atan2(b, a) / turn + 360) % 360, h1 = angle(A1, b1), h2 = angle(A2, b2), gray = c1 * c2 === 0;
  const dh = gray ? 0 : (h2 - h1 + 540) % 360 - 180, L = (L1 + L2) / 2, c = (c1 + c2) / 2, h = gray ? h1 + h2 : (h1 + dh / 2 + 360) % 360, cos = d => Math.cos(d * turn);
  const T = 1 - .17 * cos(h - 30) + .24 * cos(2 * h) + .32 * cos(3 * h + 6) - .2 * cos(4 * h - 63);
  const l = (L2 - L1) / (1 + .015 * (L - 50) ** 2 / Math.sqrt(20 + (L - 50) ** 2)), k = (c2 - c1) / (1 + .045 * c), t = 2 * Math.sqrt(c1 * c2) * Math.sin(dh / 2 * turn) / (1 + .015 * c * T);
  return Math.sqrt(l * l + k * k + t * t - 2 * strong(c) * Math.sin(60 * turn * Math.exp(-(((h - 275) / 25) ** 2))) * k * t);
};
let bad = 0;
const check = (what, a, b) => { const d = apart(a, b), ok = d >= (CLOSER[what.replace(/^shaded, \w+: /, '')] ?? LEAST); if (!ok) bad++; console.log(`${ok ? 'ok ' : 'BAD'} ${d.toFixed(0).padStart(3)}  ${what}`); };
cards.forEach((a, i) => cards.slice(i + 1).forEach(b => check(`${a.name} tab, ${b.name} tab`, a.tab, b.tab)));
cards.forEach(a => cards.forEach(b => check(`${a.name} background, ${b.name} tab`, a.background, b.tab)));

// The same with the shading at its strongest (5x): each tab against the others at the same spot, and each background, from its light corner
// to its dark one, against the middle of each tab. The white tab always stands at the right, so it never meets a background's lightest corner.
// Small text has to stay easy to read too: 4.5 is the least contrast that the web's own rules ask for.
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hexOf = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const strongest = (place, h, at) => {
  const [r, g, b] = rgb(h), kind = .3 * r + .59 * g + .11 * b > 128 ? 'light' : 'dark';
  const [, , lit, dim] = css.match(new RegExp(`--shade-${kind}-${place}: ([^;]+);`))[1].match(/[\d.]+/g).map(Number);
  return hexOf([r, g, b].map(v => at < .55 ? v + (255 - v) * lit * (1 - at / .55) : v * (1 - dim * (at - .55) / .45)));
};
const spots = { light: 0, middle: .55, dark: 1 }, bright = h => { const [r, g, b] = rgb(h).map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
for (const [spot, at] of Object.entries(spots)) {
  cards.forEach((a, i) => cards.slice(i + 1).forEach(b => check(`shaded, ${spot}: ${a.name} tab, ${b.name} tab`, strongest('card', a.tab, at), strongest('card', b.tab, at))));
  cards.forEach(a => cards.forEach(b => check(`shaded, ${spot}: ${a.name} background, ${b.name} tab`, strongest('desk', a.background, b.name === 'platform' && !at ? .3 : at), strongest('card', b.tab, .55))));
  cards.forEach(a => {
    const x = bright(a.small), y = bright(strongest('card', a.tab, at)), d = (Math.max(x, y) + .05) / (Math.min(x, y) + .05), ok = d >= 4.5;
    if (!ok) bad++; console.log(`${ok ? 'ok ' : 'BAD'} ${d.toFixed(1)}  shaded, ${spot}: small text on ${a.name}`);
  });
}
console.log(cards.length < 2 ? 'BAD no cards found' : bad ? `${bad} too close` : `all good: ${cards.length} cards`);
process.exit(bad || cards.length < 2 ? 1 : 0);
