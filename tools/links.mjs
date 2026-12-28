// Writes the short links: node tools/links.mjs
// aftpeople.net/he/shawarma opens the Shawarma page in Hebrew, whatever the phone's language is. Every project has one in every language, and so has the first page: aftpeople.net/he/
// Apps that show a preview of a link read only the page's own code, and nothing after a # reaches them. So each link is a small page with its title and words in that language, and it opens the real page at once, at the app if the project has one.
// aftpeople.net/he/shawarma-app opens only the app, without this site around it. Its picture is pictures/link-ID-app.png, or the project's own.
// The words come from index.html and lang/. Run it after either has changed. A picture in pictures/link-ID-xx.png is used for that project in that language, then pictures/link-ID.png, then pictures/link.png.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'fs';
import { createHash } from 'crypto';
const at = f => new URL('../' + f, import.meta.url), file = f => readFileSync(at(f), 'utf8'), SITE = 'https://aftpeople.net/';
const page = file('index.html').replace(/<!--[\s\S]*?-->/g, ''), plain = t => t?.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(), safe = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const CODES = Object.keys(new Function('return ' + /ALL = (\{[^}]*\})/.exec(file('lang/lang.js'))[1])()), RIGHT = ['he', 'ar'];

const pages = [{ id: '', title: 'Automatic for the People', words: [/<meta name="description" content="([^"]*)"/.exec(page)[1]] }];
for (const [, id, more, inside] of page.matchAll(/<section class="sheet project [^"]*" id="([^"]+)"([^>]*)>([\s\S]*?)<\/section>/g)) {
  if (id === 'my-idea') continue;
  if (/\bdata-away\b/.test(more)) { pages.push({ ...pages[0], file: id }); continue; }      // put away for now: its old links open the first page
  const of = k => new RegExp(`data-${k}="([^"]*)"`).exec(more)[1], big = plain(/<h2 class="big"[^>]*>([\s\S]*?)<\/h2>/.exec(inside)?.[1]);
  pages.push({ id, title: big || of('name'), words: big ? [/<p class="lead"[^>]*>([^<]*)/.exec(inside)[1], /<p class="lead" data-leads[^>]*>([^<]*)/.exec(inside)?.[1]].filter(Boolean).map(plain) : [of('line')], app: /class="whole/.test(inside) });
  const whole = /<div class="whole[^>]*>/.exec(inside)?.[0]; if (!whole) continue;
  const { id: _, words, ...rest } = pages.at(-1), own = k => new RegExp(` data-${k}="([^"]*)"`).exec(whole)?.[1] || '', to = new URL(own('from') + own('path'), SITE); for (const k of ['part', 'in']) to.searchParams.delete(k);
  pages.push({ ...rest, id: id + '-app', app: false, words: words.slice(0, 1), alone: to, name: of('name') });
}
const pictureOf = (id, code) => { const of = id.replace(/-app$/, ''), f = [of !== id && `link-${id}.png`, `link-${of}-${code}.png`, `link-${of}.png`, 'link.png'].filter(Boolean).find(f => existsSync(at('pictures/' + f))); return `${SITE}pictures/${f}?v=${createHash('sha256').update(readFileSync(at('pictures/' + f))).digest('hex').slice(0, 8)}`; };

let n = 0;
for (const code of CODES) {
  let its = {}; if (code !== 'en') new Function('LANG', file(`lang/${code}.js`))({ words: w => { its = w; } });
  const say = t => { if (code !== 'en' && !Object.hasOwn(its, t) && t !== 'Automatic for the People') throw new Error(`${code}: ${t}`); return safe(its[t] ?? t); };
  if (existsSync(at(code))) for (const f of readdirSync(at(code))) rmSync(at(`${code}/${f}`)); else mkdirSync(at(code));
  for (const { id, title, words, app, alone, name = 'Automatic for the People', file = id || 'index' } of pages) {
    const to = id ? '#' + id : ''; let there = null; if (alone) { alone.searchParams.set('lang', code); there = alone.href.replace(SITE, '/'); }
    writeFileSync(at(`${code}/${file}.html`), `<!DOCTYPE html>
<html lang="${code}"${RIGHT.includes(code) ? ' dir="rtl"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${say(title)}</title>
<meta name="description" content="${words.map(say).join(['zh', 'ja'].includes(code) ? '' : ' ')}">
<meta name="robots" content="noindex">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${safe(its[name] ?? name)}">
<meta property="og:url" content="${SITE}${code}/${id}">
<meta property="og:title" content="${say(title)}">
<meta property="og:description" content="${words.map(say).join(['zh', 'ja'].includes(code) ? '' : ' ')}">
<meta property="og:image" content="${pictureOf(id, code)}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<style>body { margin: 0; background: #070707; } a { display: block; padding: 40px 24px; color: #F8F8F8; font: 700 22px/1.4 ui-rounded, system-ui, sans-serif; } .js a { display: none; }</style>
<script>
${there ? `document.documentElement.className = 'js'; location.replace('${there}' + location.hash);` : `// The language holds for this visit, so the address can stay without it. A browser that keeps nothing gets it in the address.
document.documentElement.className = 'js';
let kept = false; try { sessionStorage.setItem('lang', '${code}'); kept = sessionStorage.getItem('lang') === '${code}';${app ? " sessionStorage.setItem('aftp-to', 'app');" : ''} } catch {}
location.replace('/' + (kept ? '' : '?lang=${code}') + '${to}');`}
</script>
</head>
<body><a href="${there || `/?lang=${code}${to}`}">${say(title)}</a></body>
</html>
`); n++;
  }
}
console.log(`${n} links, in ${CODES.length} languages`);
