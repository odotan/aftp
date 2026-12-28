// Run before a release: node cards/tools/release.mjs
// It writes the hashes of the scripts that stand in index.html into the page's own rules, and RELEASE.sha256, the hash of every file.
import { readFileSync, writeFileSync, readdirSync } from 'fs';
import { createHash } from 'crypto';
const at = new URL('../', import.meta.url), sum = (data, as) => createHash('sha256').update(data).digest(as);
const page = readFileSync(new URL('index.html', at), 'utf8');
const inline = [...page.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<script(?: type="importmap")?>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${sum(m[1], 'base64')}'`);
writeFileSync(new URL('index.html', at), page.replace(/script-src 'self'[^;]*;/, `script-src 'self' 'unsafe-eval' ${inline.join(' ')};`));
const files = (dir = '') => readdirSync(new URL('./' + dir, at), { withFileTypes: true }).flatMap(f => f.isDirectory() ? files(dir + f.name + '/') : dir + f.name);
const list = files().filter(f => f !== 'RELEASE.sha256').sort();
writeFileSync(new URL('RELEASE.sha256', at), list.map(f => `${sum(readFileSync(new URL('./' + f, at)), 'hex')}  ${f}\n`).join(''));
console.log(`${inline.length} scripts in the page, ${list.length} files`);
