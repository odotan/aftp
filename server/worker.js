// Lets people post projects on aftpeople.net. Nothing shows there before it was looked at and approved.
// It can send an e-mail to one address only: the one in MAIL_TO, which is kept in Cloudflare and never here. It knows no e-mail address of anyone who posts.
import '../js/rules.js';
import { made, used } from './passkey.js';
import LOOK from './look.html';
import { shawarma, hourly, spots } from './prices.js';
import { cards } from './cards.js';
export { Store } from './store.js';
export { Prices } from './prices.js';

const RULES = globalThis.RULES;
const store = env => env.STORE.get(env.STORE.idFromName('all'));

// ---- the e-mail: this is the only place that sends one, and nothing that a visitor sends can say where it goes ----
async function send(env, subject, text, at) {
  if (!env.MAIL_TO) throw new Error('MAIL_TO is missing');
  await env.EMAIL.send({ to: env.MAIL_TO, from: env.FROM, subject, text: `${text}\n${`https://api.${new URL(env.SITE).hostname}/look#${at}`}\n\nOpening it changes nothing. The link is only for you, so don’t pass it on.` });
}
async function mail(env, { id, key, no }, name, why) {
  const one = name.replace(/\s+/g, ' ');
  const [subject, first] = { new: [`New project: ${one}`, `Someone posted “${one}”. Nobody sees it before you approve it.`], change: [`Changed: ${one}`, `Someone changed “${one}”. Everyone sees the old words until you approve the new ones.`], report: [`Reported: ${one}`, `Someone says that something is wrong with “${one}”.`] }[why];
  await send(env, subject, `${first}\n\nOpen it to read it and decide:`, `${id}.${key}`);
  if (no) await store(env).mailed(id, no);
}
// new places in the Shawarma app, all that wait in one e-mail
async function mailSpots(env, clock) {
  const { key, places } = await spots.mail(env, clock) || {}; if (!key) return;
  const fresh = places.filter(p => p.fresh).length, older = places.length - fresh, one = places.length === 1;
  await send(env, fresh === 1 ? `New shawarma place: ${places[0].name}` : `${fresh} new shawarma places`, `${one ? 'Someone added a place to Get Shawarma. Nobody else sees it before you approve it.' : `${fresh === 1 ? 'A new place was' : `${fresh} new places were`} added to Get Shawarma${older ? `, and ${older} from before still wait${older === 1 ? 's' : ''}` : ''}. Nobody else sees them before you approve them.`}\n\n${places.map(p => `${p.name}\nhttps://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=19/${p.lat}/${p.lon}`).join('\n\n')}\n\nApprove or decline here. The same page takes a place off again later:`, `places.${key}`);
  await spots.mailed(env, places.map(p => p.id));
}

// ---- what the site can ask for ----
const open = {
  start: async (s) => { const challenge = await s.challenge(); return challenge ? { challenge } : { error: 'Too many people are signing in right now. Try again in ten minutes.' }; },
  up: async (s, b, env) => {
    const name = RULES.clean(b.name, RULES.person.most, false); if (!name) return { error: 'Pick a name first.' };
    if (RULES.secret(name)) return { error: 'That looks like a private key. Pick another name.' };
    const m = await made(b, env.SITE); return s.signUp(name, m.challenge, m.passkey);
  },
  in: async (s, b, env) => { const k = await s.passkey(b.id); if (!k) return { error: 'There’s no account with this passkey.' }; return s.signIn(b.id, await used(b, k, env.SITE)); },
  paper: (s, b) => s.signInWithPaper(b.code),
  report: async (s, b, env, later) => { const r = await s.report(b.id); if (r.key) { const l = await s.look(b.id, r.key); if (!l.error) later(mail(env, { id: l.id, key: r.key }, l.live.name, 'report')); } return r.error ? { error: r.error } : { ok: true }; },
};
// these need someone who is signed in
const own = {
  me: (s, who) => s.mine(who),
  key: async (s, who, b, env) => { const m = await made(b, env.SITE); return s.addPasskey(who, m.challenge, m.passkey); },
  post: async (s, who, b, env, later) => {
    const { project, error } = RULES.project(b.project); if (error) return { error };
    const r = await s.put(who, project, b.id); if (r.error) return r;
    const before = await s.look(r.id, r.key); later(mail(env, r, project.name, before.online ? 'change' : 'new'));
    return { id: r.id, no: r.no };
  },
  remove: (s, who, b) => s.remove(who, b.id),
  mark: (s, who, b) => /^(like|add)$/.test(b.what) ? s.mark(who, String(b.id), b.what, b.on === true) : { error: 'No.' },
  out: (s, who, b, env, later, token) => s.signOut(token),
  leave: (s, who) => s.leave(who),
};
// the page behind the e-mail's link
const looking = { read: (s, b, env) => b.id === 'places' ? spots.read(env, b) : s.look(b.id, b.key), decide: (s, b, env) => b.id === 'places' ? spots.decide(env, b) : s.decide(b.id, b.key, b.no, b.what) };

const SAFE = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex' };
const json = (what, status = 200, more = {}) => new Response(JSON.stringify(what), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...SAFE, ...more } });

export default {
  async fetch(request, env, ctx) {
    if (new URL(request.url).hostname === `cards.${new URL(env.SITE).hostname}`) return cards(request, env);
    const url = new URL(request.url), from = request.headers.get('Origin'), s = store(env), here = url.origin;
    const cors = from === env.SITE ? { 'Access-Control-Allow-Origin': env.SITE, Vary: 'Origin' } : { Vary: 'Origin' };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400' } });
    // the Shawarma app's prices are kept apart from all this
    if (url.pathname.startsWith('/shawarma/') && /^(GET|POST)$/.test(request.method)) {
      const reply = (what, status = 200) => json(what, status, cors);
      if (request.method === 'POST' && from !== env.SITE) return reply({ error: 'no' }, 403);
      return shawarma(url.pathname.slice(10), request, env, ctx, reply, () => mailSpots(env).catch(() => {})).catch(() => reply({ error: 'busy' }, 500));
    }
    if (request.method === 'GET' || request.method === 'HEAD') {
      if (url.pathname === '/look') { const nonce = crypto.randomUUID(); return new Response(LOOK.replaceAll('NONCE', nonce), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Security-Policy': `default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`, ...SAFE } }); }
      if (url.pathname !== '/projects') return json({ error: 'There’s nothing here.' }, 404);
      // everyone gets the same list, and it's read again once a minute
      const kept = await caches.default.match(url.origin + '/projects'), list = kept ? await kept.text() : JSON.stringify({ projects: await s.shown(), counts: await s.counts() });
      if (!kept) ctx.waitUntil(caches.default.put(url.origin + '/projects', new Response(list, { headers: { 'Cache-Control': 'max-age=60' } })));
      return new Response(list, { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=60', ...SAFE, ...cors } });
    }
    if (request.method !== 'POST') return json({ error: 'No.' }, 405, cors);
    const [, first, what] = url.pathname.split('/'), look = first === 'look';
    // only the site itself may ask, and only this program's own page may decide
    if (from !== (look ? here : env.SITE)) return json({ error: 'No.' }, 403, cors);
    const raw = await request.text(); if (raw.length > 12000) return json({ error: 'That’s too long.' }, 413, cors);
    let b; try { b = JSON.parse(raw || '{}'); } catch { b = null; } if (!b || typeof b !== 'object') return json({ error: 'No.' }, 400, cors);
    const later = job => ctx.waitUntil(job.catch(() => {}));      // an e-mail that fails is sent again by the clock below
    const answer = r => json(r, r.error ? 400 : 200, cors);
    try {
      if (look) return Object.hasOwn(looking, what) ? answer(await looking[what](s, b, env)) : json({ error: 'There’s nothing here.' }, 404);
      if (Object.hasOwn(open, first)) return answer(await open[first](s, b, env, later));
      if (!Object.hasOwn(own, first)) return json({ error: 'There’s nothing here.' }, 404, cors);
      const token = (request.headers.get('Authorization') || '').replace(/^Bearer /, ''), who = token && await s.who(token);
      if (!who) return json({ error: 'Sign in again first.', out: true }, 401, cors);
      return answer(await own[first](s, who, b, env, later, token));
    } catch { return json({ error: 'That didn’t work. Try once more.' }, 400, cors); }
  },
  async scheduled(event, env, ctx) { ctx.waitUntil(hourly(env)); ctx.waitUntil(mailSpots(env, true)); const s = store(env); for (const r of await s.unsent()) { const l = await s.look(r.id, r.key); if (!l.error) await mail(env, r, l.words.name, l.online ? 'change' : 'new'); } },
};
