// Checks the cards' colors: node tools/colors.mjs
// No two tabs may look alike, and no background may look like any tab, because every tab can show in front of every background.
// The number is CIEDE2000, the usual measure of how different two colors look: 0 is the same color, 100 is black next to white.
// Pairs that blended on this site measured 8 to 15, and the ones that are easy to tell apart 17 and more.
import { readFileSync } from 'fs';
const LEAST = 16;
const css = readFileSync(new URL('../css/tabs.css', import.meta.url), 'utf8');
const named = Object.fromEntries([...css.matchAll(/--([\w-]+): (#[0-9a-f]{6});/gi)].map(m => [m[1], m[2]]));
const hex = v => v.startsWith('#') ? v : named[v.match(/var\(--([\w-]+)\)/)[1]];
const cards = [...css.matchAll(/^\.(?:project\.)?(\w+) \{ --sheet: ([^;]+); --desk: ([^;]+);/gm)].map(m => ({ name: m[1], tab: hex(m[2]), background: hex(m[3]) }));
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
const check = (what, a, b) => { const d = apart(a, b), ok = d >= LEAST; if (!ok) bad++; console.log(`${ok ? 'ok ' : 'BAD'} ${d.toFixed(0).padStart(3)}  ${what}`); };
cards.forEach((a, i) => cards.slice(i + 1).forEach(b => check(`${a.name} tab, ${b.name} tab`, a.tab, b.tab)));
cards.forEach(a => cards.forEach(b => check(`${a.name} background, ${b.name} tab`, a.background, b.tab)));
console.log(cards.length < 2 ? 'BAD no cards found' : bad ? `${bad} too close` : `all good: ${cards.length} cards`);
process.exit(bad || cards.length < 2 ? 1 : 0);
