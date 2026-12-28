// The bot itself: one message in, one answer out. It keeps nothing, knows nobody and asks no AI.
// The same file runs in the server and on the trial page, so what you try is what people get.
import { texts } from './texts.js';
import { words } from './words.js';

const ROWS = 9, BODY = 1024;
const cut = (t, most) => { const s = [...t]; return s.length <= most ? t : s.slice(0, most - 1).join('').replace(/\s+\S*$/, '') + '…'; };
const fill = (t, more) => t.replace(/\{(\w+)\}/g, (_, k) => more[k] ?? '');
const flat = t => ` ${t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').normalize('NFKC').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').replace(/(?<=[\u3040-\u30ff\u4e00-\u9fff])(?=[a-z\d])|(?<=[a-z\d])(?=[\u3040-\u30ff\u4e00-\u9fff])/g, ' ').trim()} `;      // é is the same as e, and a Latin name between Chinese or Japanese letters stands on its own
const has = (heard, w) => /[\u3040-\u30ff\u4e00-\u9fff]/.test(w) ? heard.includes(flat(w).trim()) : heard.includes(flat(w));      // Chinese and Japanese have no spaces between words
const unmarked = t => t.replace(/[*_~`]/g, '');          // WhatsApp's signs for bold and the like

// The language that someone writes in: by the site's own first line, then by the letters, then by the words that the bot listens for.
const LETTERS = [['ja', /[\u3040-\u30ff]/], ['zh', /[\u4e00-\u9fff]/], ['he', /[\u0590-\u05ff]/], ['ar', /[\u0600-\u06ff]/], ['hi', /[\u0900-\u097f]/], ['ru', /[\u0400-\u04ff]/]];
export function language(text) {
  const heard = flat(text), first = l => { const [a, b] = words[l].first.split('{name}').map(t => flat(t).trim()), t = heard.trim(); return t.length > a.length + b.length && t.startsWith(a) && t.endsWith(b); };
  return Object.keys(words).find(first) ?? LETTERS.find(([, is]) => is.test(text))?.[0] ?? Object.keys(texts).find(l => Object.values(texts[l].hears).flat().some(w => has(heard, w))) ?? 'en';
}

// what: { text } someone wrote, { press } the id of a button, or {} for a picture, a voice message and the rest.
// world: { projects, groups: { id: link }, person: where a person can be reached, site }
// A tap says its language itself: he/about:hiu-sh. Nothing about anybody has to be kept for it.
// Answers { text, buttons: [{ id, title }] } or { text, list: { title, rows: [{ id, title, says }] } }.
export function answer(what, world) {
  const [, tongue, press] = /^(?:([a-z]{2})\/)?(.*)$/s.exec(what.press ?? ''), lang = what.press ? tongue in texts ? tongue : 'en' : typeof what.text === 'string' ? language(what.text) : 'en', mine = id => lang === 'en' ? id : `${lang}/${id}`;
  const say = texts[lang], own = words[lang] ?? {}, { groups = {} } = world, projects = world.projects.map(p => ({ ...p, name: own[p.name] ?? p.name, says: own[p.says] ?? p.says, what: own[p.what] ?? p.what, also: [p.name, ...(p.also ?? [])] }));
  const page = p => `${world.site}/#${p.id}`, button = (id, title) => ({ id: mine(id), title });
  const others = button('all:0', say.others);

  const list = (text, act = 'about', from = 0) => {
    const at = from > 0 && from < projects.length ? from : 0, rest = projects.length - at, some = projects.slice(at, at + (rest > ROWS + 1 ? ROWS : ROWS + 1));
    const rows = some.map(p => ({ id: mine(`${act}:${p.id}`), title: cut(p.name, 24), says: p.quiet ? '' : cut(p.says, 72) }));
    if (rest > some.length) rows.push({ id: mine(`all:${at + some.length}:${act}`), title: say.more, says: '' });
    return { text, list: { title: say.pick, rows } };
  };
  const about = p => ({
    text: p.quiet ? fill(say.short, { name: p.name, page: page(p) }) : fits(say.about, { name: unmarked(p.name), says: unmarked(p.says), page: page(p) }, 'what', unmarked(p.what)),
    buttons: [groups[p.id] && button(`join:${p.id}`, say.join), button(`help:${p.id}`, say.help), others].filter(Boolean),
  });
  const join = p => groups[p.id]
    ? { text: fill(say.group, { name: unmarked(p.name), group: groups[p.id] }), buttons: [button(`help:${p.id}`, say.help), others] }
    : { text: fill(say.noGroup, { name: unmarked(p.name), page: page(p) }), buttons: [button(`help:${p.id}`, say.help), others] };
  const help = p => ({
    text: [fill(say.helping, { name: unmarked(p.name), page: page(p) }), p.code && fill(say.code, { code: p.code })].filter(Boolean).join('\n\n'),
    buttons: [groups[p.id] && button(`join:${p.id}`, say.join), others].filter(Boolean),
  });
  const person = () => ({ text: fill(say.person, { person: world.person }), buttons: [others] });

  if (what.press) {
    const [, act, id] = /^(\w+):(.*)$/.exec(press) ?? [], p = projects.find(q => q.id === id);
    if (act === 'all') { const [, from, next] = /^(\d+)(?::(about|join|help))?$/.exec(id) ?? []; return list(next && next !== 'about' ? say.which : say.hello, next, Number(from) || 0); }
    if (p && act === 'about') return about(p);
    if (p && act === 'join') return join(p);
    if (p && act === 'help') return help(p);
    return list(say.hello);
  }
  if (typeof what.text !== 'string') return list(say.unread);
  const heard = flat(what.text), hears = Object.fromEntries(Object.entries(say.hears).map(([k, words]) => [k, words.some(w => has(heard, w))]));
  const p = named(heard, projects);
  if (hears.stop && !p) return { text: say.stop };
  if (p) return hears.join ? join(p) : hears.help ? help(p) : about(p);
  if (hears.person) return person();
  if (hears.join || hears.help) return list(say.which, hears.join ? 'join' : 'help');
  return list(hears.hello ? say.hello : say.lost);
}

// The words that fit: a long description is cut, and the page's address after it never is.
function fits(t, more, key, long) {
  const room = BODY - [...fill(t, { ...more, [key]: '' })].length;
  return fill(t, { ...more, [key]: cut(long, room) });
}

// the project that someone names, by the longest name that stands in the message
function named(heard, projects) {
  let best, most = 0;
  for (const p of projects) for (const name of [p.name, p.id, ...(p.also ?? [])]) { const n = flat(name); if (n.length > most && n.length > 2 && has(heard, name)) { best = p; most = n.length; } }
  return best;
}
