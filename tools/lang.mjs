// Checks the languages: node tools/lang.mjs
// Every sentence that the site can show has to be in every file of lang/, with the same {places} in it. It reads the pages and scripts themselves, so a new sentence can't be forgotten.
//   node tools/lang.mjs --list      writes all the English ones, one to a line
import { readFileSync, readdirSync } from 'fs';
const at = f => new URL('../' + f, import.meta.url), file = f => readFileSync(at(f), 'utf8'), dir = d => readdirSync(at(d));
// names, and what stays as it is in every language
const SAME = new Set(['Automatic for the People', 'Jonemo', 'ANY network', 'hiu.sh', 'ANY OS', 'thanx', 'Prezzo', 'BTC', 'github.com/name/project', 'Wikipedia', 'CC BY-SA 4.0', 'ColourLovers', 'NotAllowedError']);
const all = new Set(), add = t => { t = t?.replace(/\s+/g, ' ').trim(); if (t && /\p{L}/u.test(t) && !SAME.has(t)) all.add(t); };
const plain = t => t.replace(/&amp;/g, '&').replace(/&nbsp;/g, '\u00A0');
for (const f of ['index.html', 'try/index.html', 'open/index.html', 'talk/index.html']) {
  const page = file(f).replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|select)\b[\s\S]*?<\/\1>/g, '').replace(/<p hidden class="version">.*?<\/p>/, '');
  for (const m of page.matchAll(/>([^<]+)</g)) add(plain(m[1]));
  for (const m of page.matchAll(/\s(placeholder|aria-label|title|alt|data-title|data-name|data-line|data-state)="([^"]*)"/g)) add(plain(m[2]));
  add(/<meta name="description" content="([^"]*)"/.exec(page)?.[1]);
}
// in the scripts: LANG('…'), LANG(when ? '…' : '…'), LANG.many(n, '…', '…') and LANG.nodes('…')
const text = /'((?:[^'\\]|\\.)*)'/g;
for (const f of [...dir('js').map(f => 'js/' + f), 'try/try.js', 'open/open.js', 'talk/talk.js', 'lang/lang.js']) {
  const js = file(f);
  for (const m of js.matchAll(/(?:LANG(?:\.many|\.nodes)?|\bsay|\bout|\bline)\(/g)) {
    let deep = 1, i = m.index + m[0].length, quote = ''; const from = i;
    for (; deep && i < js.length; i++) { const c = js[i]; if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; } else if (c === "'") quote = c; else if ('([{'.includes(c)) deep++; else if (')]}'.includes(c)) deep--; }
    for (const s of js.slice(from, i).matchAll(text)) if (/^\p{Lu}(?!\d)|^\p{L}+ |^\{|^“/u.test(s[1])) add(s[1]);
  }
}
// words that wait in a list until they are shown
const lists = [['js/inside.js', /\['(?:call|mail|chat|meet|photos|video|noodles|pizza|salad|cake)'[^\]]*\]/g], ['js/inside.js', /\['(?:Maya|Leo|Ella)', '[^\]]*\]/g], ['js/inside.js', /people = \[[^\]]*\]/g], ['js/draft.js', /const BOX = \{[\s\S]*?\n  \};/g], ['js/account.js', /const HOW = .*/g], ['js/account.js', /button\('[^']*'/g],
  ['js/any-os.js', /const (?:FILES|TEXT|SAID|todo) = .*/g], ['js/any-os.js', /\['(?:Welcome|Files|Notes|Calculator|Terminal)'/g], ['js/any-os.js', /\['File'[^\]]*\]/g], ['js/rules.js', /title: '[^']*'|colors: \{[^}]*\}|noCode: '[^']*'|error: '[^']*'/g], ['try/try.js', /const CLOSE = \[[\s\S]*?\n  \];/g], ['server/store.js', /error: '[^']*'|error: `[^`]*`|TOO_MANY = '[^']*'/g], ['server/worker.js', /error: '[^']*'/g]];
for (const [f, what] of lists) for (const m of file(f).matchAll(what)) for (const s of m[0].replace(/`/g, "'").replace('${MOST.waiting}', '3').matchAll(text)) if (/^\p{Lu}[^A-Z#]|^\p{L}+ |^3 /u.test(s[1]) && !/^(what|SELECT)/.test(s[1])) add(s[1]);
for (const t of ['waiting', 'online', 'declined', 'down', 'No.']) all.delete(t);
if (process.argv[2] === '--list') { console.log([...all].join('\n')); process.exit(); }
let bad = 0;
const places = t => (t.match(/\{\w+\}/g) || []).sort().join();
for (const f of dir('lang').filter(f => /^[a-z]{2}\.js$/.test(f))) {
  let words; new Function('LANG', file('lang/' + f))({ words: w => { words = w; } });
  const gone = [...all].filter(t => !Object.hasOwn(words, t)), extra = Object.keys(words).filter(t => !all.has(t)), odd = Object.entries(words).filter(([k, t]) => !t || [...new Set(places(k).split(','))].join() !== [...new Set(places(t).split(','))].join());
  bad += gone.length + extra.length + odd.length;
  console.log(`${f} ${Object.keys(words).length} of ${all.size}`); for (const [what, list] of [['missing', gone], ['not used any more', extra], ['its places differ', odd.map(o => o[0])]]) for (const t of list) console.log(`  ${what}: ${t}`);
}
console.log(bad ? `${bad} BAD` : 'all good'); process.exit(bad ? 1 : 0);
