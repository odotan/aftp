// Answers people who write to the site's WhatsApp number. It runs as a Cloudflare Worker, keeps nothing and writes only to someone who has just written.
// Typed into Cloudflare, never kept here: WHATSAPP_TOKEN, WHATSAPP_SECRET, WHATSAPP_CHECK, WHATSAPP_PHONE, GROUPS and PERSON. README.md says what each one is.
import { answer } from '../bot/bot.js';
import { read, write } from '../bot/whatsapp.js';
import { ours } from '../bot/projects.js';

const API = 'https://graph.facebook.com/v26.0';
const no = status => new Response(null, { status });
const bytes = t => new TextEncoder().encode(t);

// Only Meta knows the secret that this mark is made with, so nobody else can make the bot write.
async function signed(request, raw, secret) {
  const hex = /^sha256=([0-9a-f]{64})$/.exec(request.headers.get('X-Hub-Signature-256') ?? '')?.[1]; if (!hex || !secret) return false;
  const key = await crypto.subtle.importKey('raw', bytes(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  return crypto.subtle.verify('HMAC', key, Uint8Array.from(hex.match(/../g), h => parseInt(h, 16)), raw);
}

// { "hiu-sh": "https://chat.whatsapp.com/..." }: only real invite links get through
function groups(text) {
  let all; try { all = JSON.parse(text || '{}'); } catch { all = {}; }
  return Object.fromEntries(Object.entries(all).filter(([, link]) => /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]{10,40}$/.test(link)));
}

// the projects that people posted, from the site's own open list. Without an answer the bot knows the site's own ones.
async function posted(env) {
  try {
    const r = await fetch(`${env.PROJECTS}`, { cf: { cacheTtl: 60 }, signal: AbortSignal.timeout(3000) }); if (!r.ok) return [];
    return (await r.json()).projects.map(p => ({ id: String(p.id), name: String(p.name), says: String(p.what).split(/[.!?]\s|\n/)[0], what: String(p.what), code: p.code }));
  } catch { return []; }
}

async function reply(env, m) {
  if (env.LIMIT && !(await env.LIMIT.limit({ key: m.who.to ?? m.who.recipient })).success) return;
  // WhatsApp can send the same message twice
  const seen = new Request(`${env.SITE}/seen/${encodeURIComponent(m.id)}`); if (await caches.default.match(seen)) return;
  await caches.default.put(seen, new Response('', { headers: { 'Cache-Control': 'max-age=900' } }));
  const a = answer(m.what, { projects: [...ours, ...await posted(env)], groups: groups(env.GROUPS), person: env.PERSON, site: env.SITE });
  const r = await fetch(`${env.API ?? API}/${env.WHATSAPP_PHONE}/messages`, { method: 'POST', headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(write(a, m.who)) });
  if (!r.ok) console.error('WhatsApp said', r.status);       // never who or what: that would be keeping it
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url); if (url.pathname !== '/whatsapp') return no(404);
    if (request.method === 'GET') {
      const q = url.searchParams;
      return env.WHATSAPP_CHECK && q.get('hub.mode') === 'subscribe' && q.get('hub.verify_token') === env.WHATSAPP_CHECK ? new Response(q.get('hub.challenge') ?? '', { headers: { 'Content-Type': 'text/plain', 'X-Content-Type-Options': 'nosniff' } }) : no(403);
    }
    if (request.method !== 'POST') return no(405);
    const raw = await request.arrayBuffer(); if (!await signed(request, raw, env.WHATSAPP_SECRET)) return no(401);
    if (!env.PERSON) return no(503);                          // Meta's rules: a bot must have a way to a person
    let body; try { body = JSON.parse(new TextDecoder().decode(raw)); } catch { return no(400); }
    const all = read(body, env.WHATSAPP_PHONE);
    ctx.waitUntil(Promise.all(all.map(m => reply(env, m).catch(e => console.error(e.name)))));
    return no(200);
  },
};
