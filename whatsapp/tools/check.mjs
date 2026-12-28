// Checks the bot without WhatsApp: node tools/check.mjs
import { answer, language } from '../bot/bot.js'; import { words } from '../bot/words.js'; import { read, write } from '../bot/whatsapp.js'; import { ours } from '../bot/projects.js'; import { texts } from '../bot/texts.js';
let bad = 0; const is = (what, got, want = true) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) bad++; console.log(ok ? 'ok ' : 'BAD', what, ok ? '' : JSON.stringify({ got, want })); };
const G = 'https://chat.whatsapp.com/AbCdEfGhIjKlMnOp', world = { projects: ours, groups: { 'hiu-sh': G }, person: 'https://example.test/', site: 'https://aftpeople.net' };
const ids = a => (a.list?.rows ?? a.buttons ?? []).map(b => b.id).join();
const say = t => answer({ text: t }, world), press = id => answer({ press: id }, world);
for (const p of ours) is(`the site's text finds ${p.id}`, ids(say(`Hi! Tell me about ${p.name}`)).includes(`help:${p.id}`));
is('hiush, in one word', ids(say('what is HIUSH?')), 'join:hiu-sh,help:hiu-sh,all:0');
is('join by words', say('can I join hiu.sh please').text.includes(G));
is('a tap on join', press('join:hiu-sh').text.includes(G));
is('no group yet', press('join:prezzo').text.includes('no group yet') && !ids(press('about:prezzo')).includes('join'));
is('names someone, and it isn\'t in there', say('Is Prezzo a game?').text.startsWith('*Prezzo*'));
is('join, but not which', [ids(say('join the group')).split(',')[0], say('let me in').text], ['join:platform', texts.en.which]); is('help, but not which', ids(say('I want to help')).startsWith('help:platform'));
is('hello', say('hello').text, texts.en.hello); is('nonsense', say('qwerty zxc').text, texts.en.lost); is('a picture', answer({}, world).text, texts.en.unread);
is('stop', say('STOP').buttons === undefined && say('stop').list === undefined); is('a person', say('I want to talk to a human').text.includes(world.person));
is('unknown taps', ['about:nope', 'x', 'join:__proto__', 'all:999', 'all:-1', ''].every(i => answer({ press: i }, world).list));
for (const id of ['jonemo', 'thanx'].filter(id => ours.some(p => p.id === id))) is(`${id}: no word about coins`, !/coin|bitcoin|wallet|payment/i.test(press(`about:${id}`).text) && !press('all:0').list.rows.find(r => r.id === `about:${id}`).says);
// WhatsApp's limits, also with many projects and very long words
const many = { ...world, projects: [...ours, ...Array.from({ length: 40 }, (_, i) => ({ id: `p${i}`, name: `A very long name of a project ${i} 🚀🚀🚀`, says: 'w'.repeat(200), what: '*Long* words that go on. '.repeat(60), code: 'https://github.com/a/' + 'b'.repeat(100) }))] };
many.groups = Object.fromEntries(many.projects.map(p => [p.id, G]));
const fits = a => { const m = write(a, { to: '1' }), i = m.interactive, n = s => [...s].length; if (!i) return n(m.text.body) <= 4096; if (n(i.body.text) > 1024) return false;
  if (i.type === 'button') { const b = i.action.buttons.map(x => x.reply); return b.length <= 3 && new Set(b.map(x => x.title)).size === b.length && b.every(x => n(x.title) <= 20 && n(x.id) <= 256); }
  const r = i.action.sections.flatMap(s => s.rows); return n(i.action.button) <= 20 && n(i.action.sections[0].title) <= 24 && r.length > 0 && r.length <= 10 && r.every(x => n(x.title) <= 24 && n(x.id) <= 200 && (x.description === undefined || n(x.description) <= 72)); };
is('every answer fits WhatsApp', many.projects.every(p => ['about', 'join', 'help'].every(k => fits(answer({ press: `${k}:${p.id}` }, many)))) && fits(answer({}, many)));
let seen = [], at = 0; for (let k = 0; k < 20; k++) { const rows = answer({ press: `all:${at}` }, many).list.rows; is.quiet = fits(answer({ press: `all:${at}` }, many)); if (!is.quiet) bad++; seen.push(...rows.filter(r => r.id.startsWith('about')).map(r => r.id)); const next = rows.find(r => r.id.startsWith('all')); if (!next) break; at = +next.id.split(':')[1]; }
is('the list reaches every project once', [seen.length, new Set(seen).size], [many.projects.length, many.projects.length]);
is('the next part of the list still joins', answer({ press: `all:${ours.length}:join` }, many).list.rows[0].id, 'join:p0');
is('a long page keeps its address', answer({ press: 'about:p3' }, many).text.endsWith('https://aftpeople.net/#p3'));
for (const [lang, t] of Object.entries(texts)) is(`${lang} has every text`, Object.keys(t).sort().join() === Object.keys(texts.en).sort().join() && [t.join, t.help, t.others, t.pick].every(s => [...s].length <= 20));
// the languages: found by the site's own first line, and kept from tap to tap
for (const [lang, w] of Object.entries(words)) for (const p of ours) { const a = say(w.first.replace('{name}', w[p.name] ?? p.name)); if (!ids(a).startsWith(p.id === 'hiu-sh' ? `${lang}/join:` : `${lang}/help:${p.id}`)) is(`${lang} finds ${p.id}`, ids(a), lang); }
for (const [lang, t] of Object.entries(texts)) { const at = lang === 'en' ? '' : `${lang}/`, a = press(`${at}about:hiu-sh`); is(`${lang} answers in its language`, [a.buttons[0].title, press(a.buttons[1].id).text.split('\n')[0]], [t.join, t.helping.split('\n')[0].replace('{name}', 'hiu.sh')]);
  if (lang !== 'en') is(`${lang}: all its words are there`, ours.filter(p => !words[lang][p.what] || !words[lang][p.says]).map(p => p.id), []);
  is(`${lang} fits WhatsApp`, ours.every(p => ['about', 'join', 'help'].every(k => fits(answer({ press: `${at}${k}:${p.id}` }, many)))) && fits(answer({ press: `${at}all:0` }, many))); }
is('by the letters and by the words', ['אפשר להצטרף ל hiu.sh', 'quiero ayudar', 'olá', 'comment aider', '我想加入 hiu.sh', 'xyz'].map(t => language(t)), ['he', 'es', 'pt', 'fr', 'zh', 'en']);
// what comes in
const now = Date.now() / 1000, hook = (m, phone = '7') => ({ entry: [{ changes: [{ field: 'messages', value: { metadata: { phone_number_id: phone }, messages: [{ id: 'w1', from: '155', timestamp: String(now | 0), ...m }] } }] }] });
is('a text', read(hook({ type: 'text', text: { body: 'hi' } }), '7'), [{ id: 'w1', who: { to: '155' }, what: { text: 'hi' } }]);
is('a tap in the list', read(hook({ type: 'interactive', interactive: { type: 'list_reply', list_reply: { id: 'about:hiu-sh' } } }), '7')[0].what, { press: 'about:hiu-sh' });
is('someone with a username and no number', read(hook({ from: undefined, from_user_id: 'US.1', type: 'text', text: { body: 'hi' } }), '7')[0].who, { recipient: 'US.1' });
is('a picture', read(hook({ type: 'image', image: {} }), '7')[0].what, {});
is('left out: another number, old, in a group, a reaction, notes', [read(hook({ type: 'text' }, '8'), '7'), read(hook({ type: 'text', timestamp: '1' }), '7'), read(hook({ type: 'text', group_id: 'g' }), '7'), read(hook({ type: 'reaction' }), '7'), read({ entry: [{ changes: [{ field: 'messages', value: { metadata: { phone_number_id: '7' }, statuses: [{}] } }] }] }, '7'), read(null, '7'), read({}, '7')].flat().length, 0);
console.log(bad ? `${bad} BAD` : 'all good'); process.exit(bad ? 1 : 0);
