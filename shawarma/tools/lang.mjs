// Finds every sentence of the app, and says what is missing or left over in each lang/xx.js. --list writes them all.
import { readFileSync, existsSync } from 'node:fs'
const app = new URL('../', import.meta.url), code = ['screens.js', 'map.js'].map(f => readFileSync(new URL(f, app), 'utf8')).join('\n'), all = new Set(['Language'])
const text = s => s.slice(1, -1).replace(/\\'/g, "'")
for (const m of code.matchAll(/LANG(?:\.nodes)?\(('(?:[^'\\]|\\.)*')/g)) all.add(text(m[1]))
for (const m of code.matchAll(/LANG\.many\([^']*?('(?:[^'\\]|\\.)*'), ('(?:[^'\\]|\\.)*')\)/g)) all.add(text(m[1])).add(text(m[2]))
for (const m of code.matchAll(/\[('\{n\} place [^']*'), ('\{n\} places [^']*')\]/g)) all.add(text(m[1])).add(text(m[2]))
if (process.argv.includes('--list')) { console.log([...all].join('\n')); process.exit() }
let bad = 0; const holes = s => (s.match(/\{\w+\}/g) || []).sort().join()
for (const l of 'es pt fr de ru he ar hi zh ja'.split(' ')) {
  const f = new URL(`lang/${l}.js`, app); if (!existsSync(f)) { console.log(l, 'no file'); bad++; continue }
  let words; new Function('LANG', readFileSync(f, 'utf8'))({ words: w => { words = w } })
  const missing = [...all].filter(k => !words[k]), more = Object.keys(words).filter(k => !all.has(k)), wrong = Object.keys(words).filter(k => holes(k) !== holes(words[k]))
  if (missing.length + more.length + wrong.length) { bad++; console.log(l, { missing, more, wrong }) }
}
console.log(all.size, 'sentences', bad ? 'NOT complete' : 'complete in every language'); process.exit(bad ? 1 : 0)
