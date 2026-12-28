// Checks the server program in Cloudflare's own runner, with a made-up WhatsApp and a made-up list of posted projects. About 20 seconds.
//   node tools/server.mjs      needs wrangler: run npm ci in server/ first, or name a folder that has it in WRANGLER_AT
import http from 'http'; import { spawn } from 'child_process'; import { createHmac } from 'crypto'; import { cpSync, rmSync, mkdirSync } from 'fs'; import { tmpdir } from 'os';
const from = new URL('..', import.meta.url).pathname, AT = process.env.WRANGLER_AT ?? from + 'server', run = `${tmpdir()}/bot-run`, wait = ms => new Promise(r => setTimeout(r, ms));
rmSync(run, { recursive: true, force: true }); mkdirSync(run); for (const d of ['bot', 'server']) cpSync(from + d, `${run}/${d}`, { recursive: true });
const sent = []; let down = false;
const fake = http.createServer((q, a) => { let b = ''; q.on('data', d => { b += d; }); q.on('end', () => { if (q.url === '/projects') { a.statusCode = down ? 500 : 200; return a.end(JSON.stringify({ projects: [{ id: 'p77', name: 'Quiet *mower*', what: 'It makes no noise. Really.' }] })); } sent.push({ url: q.url, key: q.headers.authorization, body: JSON.parse(b) }); a.end('{}'); }); }).listen(8911);
const vars = { WHATSAPP_TOKEN: 'tok', WHATSAPP_SECRET: 'sec', WHATSAPP_CHECK: 'chk', WHATSAPP_PHONE: '7', PERSON: 'https://example.test/', API: 'http://127.0.0.1:8911', PROJECTS: 'http://127.0.0.1:8911/projects', GROUPS: JSON.stringify({ 'hiu-sh': 'https://chat.whatsapp.com/AbCdEfGhIjKlMnOp', prezzo: 'https://evil.test/x' }) };
const env = { ...process.env, WRANGLER_SEND_METRICS: 'false', WRANGLER_HIDE_BANNER: 'true' }; for (const k of Object.keys(env)) if (/^(https?|all)_proxy$/i.test(k)) delete env[k];
const dev = spawn(`${AT}/node_modules/.bin/wrangler`, ['dev', '-c', `${run}/server/wrangler.jsonc`, '--port', '8912', ...Object.entries(vars).flatMap(([k, v]) => ['--var', `${k}:${v}`])], { env, cwd: run, detached: true }); let log = ''; for (const s of [dev.stdout, dev.stderr]) s.on('data', d => { log += d; });
let bad = 0; const is = (what, got, want = true) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) bad++; console.log(ok ? 'ok ' : 'BAD', what, ok ? '' : JSON.stringify({ got, want })); };
const here = 'http://127.0.0.1:8912'; let n = 0;
const hook = (m, who = '155') => JSON.stringify({ entry: [{ changes: [{ field: 'messages', value: { metadata: { phone_number_id: '7' }, messages: [{ id: `w${++n}`, from: who, timestamp: String(Date.now() / 1000 | 0), ...m }] } }] }] });
const post = (raw, key = 'sec') => fetch(`${here}/whatsapp`, { method: 'POST', body: raw, headers: key ? { 'X-Hub-Signature-256': 'sha256=' + createHmac('sha256', key).update(raw).digest('hex') } : {} }).then(r => r.status);
const after = async (raw, key) => { const k = sent.length, status = await post(raw, key); for (let i = 0; i < 20 && sent.length === k; i++) await wait(50); return [status, sent.slice(k)]; };
try {
  for (let i = 0; i < 80; i++) { try { await fetch(here); break; } catch { await wait(250); } }
  const get = q => fetch(`${here}/whatsapp?${q}`).then(async r => [r.status, await r.text()]);
  is('Meta checks the address', await get('hub.mode=subscribe&hub.verify_token=chk&hub.challenge=42'), [200, '42']); is('with the wrong word', await get('hub.mode=subscribe&hub.verify_token=x&hub.challenge=42'), [403, '']);
  is('any other page', (await fetch(here + '/')).status, 404);
  const text = b => ({ type: 'text', text: { body: b } });
  is('not signed', await after(hook(text('hi')), ''), [401, []]); is('signed by someone else', await after(hook(text('hi')), 'other'), [401, []]);
  let [status, [m]] = await after(hook(text('join hiu.sh')));
  is('an answer goes out', [status, m?.url, m?.key, m?.body.to, m?.body.interactive.body.text.includes('https://chat.whatsapp.com/AbCdEfGhIjKlMnOp')], [200, '/7/messages', 'Bearer tok', '155', true]);
  [, [m]] = await after(hook(text('join Prezzo'))); is('a link that isn\'t a group is never sent', m.body.interactive.body.text.includes('no group yet'));
  [, [m]] = await after(hook(text('tell me about quiet mower'))); is('a posted project', m?.body.interactive.body.text.startsWith('*Quiet mower*\nIt makes no noise'));
  const twice = hook(text('hello')); await after(twice); is('the same message twice', await after(twice), [200, []]);
  is('not JSON', await after('{'), [400, []]);
  await Promise.all(Array.from({ length: 16 }, () => post(hook(text('hi'), '999')))); await wait(1200); const many = sent.filter(s => s.body.to === '999').length; is('one person can\'t use up the free answers', many <= 10 && many > 0);
} catch (e) { bad++; console.log('BAD', e, log.slice(-1500)); }
process.kill(-dev.pid); fake.close(); rmSync(run, { recursive: true, force: true }); console.log(bad ? `${bad} BAD\n${log.slice(-1500)}` : 'all good'); process.exit(bad ? 1 : 0);
