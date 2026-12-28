// Writes bot/projects.js (the words) and trial/looks.js (colors and drawings for the trial page) from the site's own index.html.
//   node tools/projects.mjs [folder of the site]      needs jsdom, in the folder JSDOM_AT or in this one. Run it again when a project's words change on the site.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'fs'; import { createRequire } from 'module';
const { JSDOM } = createRequire(process.env.JSDOM_AT ?? process.cwd() + '/')('jsdom');
const here = new URL('..', import.meta.url), site = process.argv[2] ?? new URL('..', here).pathname, file = f => readFileSync(`${site}/${f}`, 'utf8');
// Meta's rules: a business may not promote virtual currency. For these two the bot only says where the page and the group are.
const QUIET = ['jonemo', 'thanx'], ALSO = { 'hiu-sh': ['hiush', 'hiu'], 'any-os': ['anyos'], 'any-network': ['anynetwork'], platform: ['aftp', 'aft people'] };
const w = new JSDOM(file('index.html'), { runScripts: 'outside-only' }).window, words = e => e?.textContent.trim().replace(/\s+/g, ' ') ?? '';
w.eval(file('js/drawings.js') + '\n;window.DRAW = DRAW'); const css = file('css/tabs.css');
const lead = card => { const l = card.querySelector('.lead').cloneNode(true); l.querySelectorAll('a').forEach(a => a.remove()); return words(l); };
const cards = [w.document.getElementById('platform'), ...w.document.querySelectorAll('.sheet.project')].filter(c => !('away' in c.dataset)).filter(c => c.id === 'platform' || (c.querySelector('.say') && !['my-idea', 'your-idea', 'generator'].includes(c.id)));
const ours = cards.map(c => ({ id: c.id, name: c.dataset.name, says: c.id === 'platform' ? 'A place to bring ideas to life together' : c.dataset.line, what: lead(c), code: c.id === 'platform' ? undefined : c.querySelector('a.open-code')?.href, also: ALSO[c.id], quiet: QUIET.includes(c.id) || undefined }));
const vars = Object.fromEntries([...css.matchAll(/--([\w-]+): (#[0-9A-Fa-f]{6})/g)].map(m => [m[1], m[2]]));
const looks = Object.fromEntries(cards.map(c => { const name = c.id === 'platform' ? 'platform' : [...c.classList].find(n => !/^(sheet|project|written)$/.test(n)), rule = new RegExp(`\\.${name} \\{ ([^}]*)\\}`).exec(css.replace('.platform .', ''))[1], get = k => { const v = new RegExp(`--${k}: ([^;]+);`).exec(rule)?.[1]; return v?.replace(/var\(--([\w-]+)\)/, (_, n) => vars[n]); };
  return [c.id, { sheet: get('sheet'), desk: get('desk'), ink: get('ink') ?? vars.white, bright: get('bright'), mark: String(w.DRAW.mark[c.dataset.mark]).replace(/var\(--([\w-]+)\)/g, (all, n) => vars[n] ?? all), big: words(c.querySelector('.big, h1')) }]; }));
const out = (name, what, note) => `// ${note}\n// Made by tools/projects.mjs from the site's own page. Don't change it by hand.\nexport const ${name} = ${JSON.stringify(what, null, 1)};\n`;
writeFileSync(new URL('bot/projects.js', here), out('ours', ours, 'What the bot knows about the site\'s own projects.'));
// what the bot says about them in the site's other languages, from the site's own files in lang/
const used = [...new Set(ours.flatMap(o => [o.name, o.says, o.what]))], abroad = {};
for (const f of readdirSync(`${site}/lang`).filter(f => /^[a-z]{2}\.js$/.test(f)).sort()) {
  let all; new Function('LANG', file('lang/' + f))({ words: x => { all = x; } });
  abroad[f.slice(0, 2)] = { first: all['Hi! Tell me about {name}'], [ours[0].says]: all[w.document.querySelector('meta[name=description]').content].split(/[.!?。！？।]/)[0], ...Object.fromEntries(used.filter(t => all[t]).map(t => [t, all[t]])) };
}
writeFileSync(new URL('bot/words.js', here), out('words', abroad, 'What the bot says about the site\'s own projects in other languages. first is the line that the site\'s button writes.'));
if (existsSync(new URL('trial/', here))) writeFileSync(new URL('trial/looks.js', here), out('looks', looks, 'The colors and drawings of the projects, for the trial page.'));
console.log(ours.map(p => p.id).join(' ')); console.log(Object.entries(looks).map(([k, l]) => `${k} ${l.sheet} ${l.desk} ${l.ink} ${l.bright} ${l.mark.length}`).join('\n'));
