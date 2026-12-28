// Where posted projects are kept: people, their passkeys and their projects, in one small database (SQLite, in a Durable Object).
// This file is the only one that knows how. To keep them somewhere else, write these same functions for the other place.
import { DurableObject } from 'cloudflare:workers';
import '../js/rules.js';
import { random, hash } from './passkey.js';

const MINUTE = 60e3, DAY = 864e5;
// so that nobody can fill it up
export const MOST = { waiting: 3, postsADay: 6, allPostsADay: 40, peopleADay: 100, reportsADay: 10, marksADay: 300, asked: 2000, shown: 300 };
const TOO_MANY = 'That’s a lot for one day. Your words are still in this browser. Try again tomorrow.';
const LETTERS = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';      // none that look alike on paper

export class Store extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = (q, ...v) => ctx.storage.sql.exec(q, ...v).toArray();
    this.all = f => ctx.storage.transactionSync(f);
    for (const t of [
      'people (id TEXT PRIMARY KEY, name TEXT NOT NULL, paper TEXT NOT NULL UNIQUE, made INTEGER NOT NULL)',
      'passkeys (id TEXT PRIMARY KEY, person TEXT NOT NULL, key TEXT NOT NULL, alg INTEGER NOT NULL)',
      'visits (hash TEXT PRIMARY KEY, person TEXT NOT NULL, until INTEGER NOT NULL)',
      'asked (challenge TEXT PRIMARY KEY, until INTEGER NOT NULL)',
      // words: the newest ones. live: the ones that everyone sees. no: goes up with every change, so that a yes is only ever for the words that were looked at.
      'projects (id TEXT PRIMARY KEY, person TEXT NOT NULL, words TEXT NOT NULL, live TEXT, no INTEGER NOT NULL, waits INTEGER NOT NULL, said TEXT NOT NULL, mailed INTEGER NOT NULL, reports INTEGER NOT NULL, made INTEGER NOT NULL, shown INTEGER)',
      'looks (hash TEXT PRIMARY KEY, project TEXT NOT NULL)',
      // what: like or add. counts: how many of each a project has, so that nobody has to count them for every visitor.
      'marks (person TEXT NOT NULL, what TEXT NOT NULL, project TEXT NOT NULL, PRIMARY KEY (person, what, project))',
      'counts (project TEXT PRIMARY KEY, likes INTEGER NOT NULL, adds INTEGER NOT NULL)',
      'days (day INTEGER, what TEXT, n INTEGER NOT NULL, PRIMARY KEY (day, what))',
    ]) this.sql(`CREATE TABLE IF NOT EXISTS ${t}`);
  }
  // counts one more of something today. False: that was too many.
  count(what, most) {
    const day = Math.floor(Date.now() / DAY), n = this.sql('SELECT n FROM days WHERE day = ? AND what = ?', day, what)[0]?.n ?? 0;
    if (n >= most) return false;
    this.sql('DELETE FROM days WHERE day < ?', day); this.sql('INSERT INTO days VALUES (?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1', day, what);
    return true;
  }

  // ---- signing up and in ----
  challenge() {
    const now = Date.now(), c = random(32);
    this.sql('DELETE FROM asked WHERE until < ?', now);
    if (this.sql('SELECT count(*) AS n FROM asked')[0].n >= MOST.asked) return null;
    this.sql('INSERT INTO asked VALUES (?, ?)', c, now + 10 * MINUTE);
    return c;
  }
  spend(challenge) { return this.sql('DELETE FROM asked WHERE challenge = ? AND until >= ? RETURNING 1', String(challenge), Date.now()).length === 1; }      // each one works once
  async visit(person) { const token = random(32); this.sql('DELETE FROM visits WHERE until < ?', Date.now()); this.sql('INSERT INTO visits VALUES (?, ?, ?)', await hash(token), person, Date.now() + 90 * DAY); return token; }
  // the code for the paper: 20 letters and numbers. Only its scrambled form is kept.
  async paper() { const b = crypto.getRandomValues(new Uint8Array(400)), code = [...b].filter(n => n < 240).slice(0, 20).map(n => LETTERS[n % 30]).join(''); return { code: code.match(/.{5}/g).join('-'), hash: await hash(code) }; }
  async signUp(name, challenge, passkey) {
    const paper = await this.paper(), id = random(12);
    if (!this.spend(challenge)) return { error: 'That took too long. Try once more.' };
    if (this.sql('SELECT 1 FROM passkeys WHERE id = ?', passkey.id).length) return { error: 'This passkey already has an account. Sign in with it.' };
    if (!this.count('people', MOST.peopleADay)) return { error: 'Too many people signed up today. Try again tomorrow.' };
    this.all(() => { this.sql('INSERT INTO people VALUES (?, ?, ?, ?)', id, name, paper.hash, Date.now()); this.sql('INSERT INTO passkeys VALUES (?, ?, ?, ?)', passkey.id, id, passkey.key, passkey.alg); });
    return { token: await this.visit(id), paper: paper.code };
  }
  passkey(id) { return this.sql('SELECT key, alg FROM passkeys WHERE id = ?', String(id))[0] ?? null; }
  async signIn(id, challenge) {
    if (!this.spend(challenge)) return { error: 'That took too long. Try once more.' };
    const k = this.sql('SELECT person FROM passkeys WHERE id = ?', id)[0];
    return k ? { token: await this.visit(k.person) } : { error: 'There’s no account with this passkey.' };
  }
  // the code from the paper lets someone in once, and they get a new one to write down
  async signInWithPaper(code) {
    const old = await hash(String(code).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 40)), paper = await this.paper();
    const p = this.sql('UPDATE people SET paper = ? WHERE paper = ? RETURNING id', paper.hash, old)[0];
    return p ? { token: await this.visit(p.id), paper: paper.code } : { error: 'That code doesn’t fit. Look at every letter again.' };
  }
  async who(token) { return this.sql('SELECT person FROM visits WHERE hash = ? AND until >= ?', await hash(String(token)), Date.now())[0]?.person ?? null; }
  addPasskey(person, challenge, passkey) {
    if (!this.spend(challenge)) return { error: 'That took too long. Try once more.' };
    if (this.sql('SELECT count(*) AS n FROM passkeys WHERE person = ?', person)[0].n >= 10) return { error: 'This account has ten passkeys already.' };
    this.sql('INSERT INTO passkeys VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING', passkey.id, person, passkey.key, passkey.alg); return { ok: true };
  }
  async signOut(token) { this.sql('DELETE FROM visits WHERE hash = ?', await hash(String(token))); return { ok: true }; }

  // ---- what someone sees of their own ----
  // state: waiting, online, declined (everyone still sees the words from before, if there were any) or down
  mine(person) {
    const p = this.sql('SELECT name FROM people WHERE id = ?', person)[0]; if (!p) return { error: 'There’s no such account.' };
    return { name: p.name, likes: this.sql("SELECT project FROM marks WHERE person = ? AND what = 'like'", person).map(r => r.project), counts: this.counts(), projects: this.sql('SELECT * FROM projects WHERE person = ? ORDER BY made DESC', person).map(r => ({ id: r.id, no: r.no, ...JSON.parse(r.words), online: r.live !== null, state: r.waits ? 'waiting' : r.said })) };
  }
  // a new project, or new words for one of theirs. Either way it waits for a look.
  async put(person, words, id) {
    const key = random(24), keyHash = await hash(key), text = JSON.stringify(words), now = Date.now();
    return this.all(() => {
      const old = id ? this.sql('SELECT * FROM projects WHERE id = ? AND person = ?', String(id), person)[0] : null;
      if (id && !old) return { error: 'This project isn’t there any more.', gone: true };
      if (!old?.waits && this.sql('SELECT count(*) AS n FROM projects WHERE person = ? AND waits = 1', person)[0].n >= MOST.waiting) return { error: `${MOST.waiting} of yours are waiting for a look. Post the next one after that.` };
      if (!this.count('posts ' + person, MOST.postsADay) || !this.count('posts', MOST.allPostsADay)) return { error: TOO_MANY };
      if (old) this.sql("UPDATE projects SET words = ?, no = no + 1, waits = 1, mailed = 0 WHERE id = ?", text, old.id);
      else { id = this.address(words.name); this.sql("INSERT INTO projects VALUES (?, ?, ?, NULL, 1, 1, '', 0, 0, ?, NULL)", id, person, text, now); }
      this.sql('INSERT INTO looks VALUES (?, ?)', keyHash, id);
      return { id, no: (old?.no ?? 0) + 1, key };
    });
  }
  // its address: the name's letters, and four more so that it can't be taken for a project that is already here
  address(name) {
    const word = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'project';
    for (;;) { const end = [...crypto.getRandomValues(new Uint8Array(4))].map(n => LETTERS[n % 30].toLowerCase()).join(''), id = `${word.slice(0, 40)}-${end}`; if (!this.sql('SELECT 1 FROM projects WHERE id = ?', id).length) return id; }
  }
  remove(person, id) {
    return this.all(() => { const gone = this.sql('DELETE FROM projects WHERE id = ? AND person = ? RETURNING id', String(id), person); for (const g of gone) this.forget(g.id); return gone.length ? { ok: true } : { error: 'This project isn’t there any more.' }; });
  }
  leave(person) {
    this.all(() => {
      for (const r of this.sql('DELETE FROM marks WHERE person = ? RETURNING what, project', person)) this.tally(r.project, r.what, -1);
      for (const r of this.sql('DELETE FROM projects WHERE person = ? RETURNING id', person)) this.forget(r.id);
      this.sql('DELETE FROM passkeys WHERE person = ?', person); this.sql('DELETE FROM visits WHERE person = ?', person); this.sql('DELETE FROM people WHERE id = ?', person); this.sql('DELETE FROM days WHERE what IN (?, ?)', 'posts ' + person, 'marks ' + person);
    });
    return { ok: true };
  }

  // what else is kept about a project that's gone
  forget(id) { this.sql('DELETE FROM looks WHERE project = ?', id); this.sql('DELETE FROM marks WHERE project = ?', id); this.sql('DELETE FROM counts WHERE project = ?', id); }

  // ---- likes, and tabs that people added: one of each for a person and a project ----
  tally(id, what, by) { this.sql('INSERT INTO counts VALUES (?, ?, ?) ON CONFLICT DO UPDATE SET likes = likes + excluded.likes, adds = adds + excluded.adds', id, what === 'like' ? by : 0, what === 'add' ? by : 0); }
  mark(person, id, what, on) {
    return this.all(() => {
      if (!RULES.ours.includes(id) && !this.sql('SELECT 1 FROM projects WHERE id = ? AND live IS NOT NULL', id).length) return { error: 'This project isn’t there any more.' };
      if (!this.count('marks ' + person, MOST.marksADay)) return { error: 'That’s a lot for one day. Try again tomorrow.' };
      const changed = on ? this.sql('INSERT INTO marks VALUES (?, ?, ?) ON CONFLICT DO NOTHING RETURNING 1', person, what, id) : this.sql('DELETE FROM marks WHERE person = ? AND what = ? AND project = ? RETURNING 1', person, what, id);
      if (changed.length) this.tally(id, what, on ? 1 : -1);
      const n = this.sql('SELECT likes, adds FROM counts WHERE project = ?', id)[0]; return { likes: n?.likes ?? 0, adds: n?.adds ?? 0, on };
    });
  }
  // id → [likes, adds], for the projects that everyone sees
  counts() { return Object.fromEntries(this.sql('SELECT c.*, p.live IS NOT NULL AS live FROM counts c LEFT JOIN projects p ON p.id = c.project WHERE c.likes > 0 OR c.adds > 0').filter(r => r.live || RULES.ours.includes(r.project)).map(r => [r.project, [r.likes, r.adds]])); }

  // ---- what everyone sees ----
  shown() { return this.sql('SELECT p.id, p.live, p.shown, o.name FROM projects p JOIN people o ON o.id = p.person WHERE p.live IS NOT NULL ORDER BY p.shown DESC, p.id LIMIT ?', MOST.shown).map(r => ({ id: r.id, ...JSON.parse(r.live), by: r.name, since: r.shown })); }

  // ---- the look before that ----
  // a key opens one project and nothing else. Answers what the page behind the e-mail's link shows.
  async look(id, key) {
    const r = this.sql('SELECT p.*, o.name AS person_name FROM projects p JOIN looks l ON l.project = p.id JOIN people o ON o.id = p.person WHERE p.id = ? AND l.hash = ?', String(id), await hash(String(key)))[0];
    return r ? { id: r.id, no: r.no, waits: !!r.waits, online: r.live !== null, reports: r.reports, by: r.person_name, words: JSON.parse(r.words), live: r.live && JSON.parse(r.live) } : { error: 'This project isn’t there any more, or the link isn’t whole.' };
  }
  // yes: everyone sees these words. no: they don't, and what they saw before stays. down: nobody sees it any more.
  async decide(id, key, no, what) {
    const r = await this.look(id, key); if (r.error) return r;
    if (r.no !== no) return { error: 'It was changed since you opened this page. Open it again to see the new words.' };
    if (what === 'yes' && r.waits) this.sql("UPDATE projects SET live = words, waits = 0, said = 'online', reports = 0, shown = coalesce(shown, ?) WHERE id = ?", Date.now(), r.id);
    else if (what === 'no' && r.waits) this.sql("UPDATE projects SET waits = 0, said = 'declined' WHERE id = ?", r.id);
    else if (what === 'down' && r.online) this.sql("UPDATE projects SET live = NULL, waits = 0, said = 'down', shown = NULL WHERE id = ?", r.id);
    else if (what === 'fine' && r.online) this.sql('UPDATE projects SET reports = 0 WHERE id = ?', r.id);
    else return { error: 'That was decided already.' };
    return this.look(id, key);
  }
  // someone says that something is wrong with it. The first one since the last look sends an e-mail.
  async report(id) {
    const key = random(24), h = await hash(key), r = this.sql('SELECT id, reports FROM projects WHERE id = ? AND live IS NOT NULL', String(id))[0];
    if (!r) return { error: 'This project isn’t there any more.' };
    this.sql('UPDATE projects SET reports = reports + 1 WHERE id = ?', r.id);
    if (r.reports || !this.count('reports', MOST.reportsADay)) return { ok: true };
    this.sql('INSERT INTO looks VALUES (?, ?)', h, r.id); return { ok: true, key };
  }

  // ---- e-mails that didn't go out are tried again every hour ----
  mailed(id, no) { this.sql('UPDATE projects SET mailed = 1 WHERE id = ? AND no = ?', id, no); }
  async unsent() {
    const out = [];
    for (const r of this.sql('SELECT id, no FROM projects WHERE waits = 1 AND mailed = 0 AND made < ? LIMIT 20', Date.now() - 5 * MINUTE)) { const key = random(24); this.sql('INSERT INTO looks VALUES (?, ?)', await hash(key), r.id); out.push({ ...r, key }); }
    return out;
  }
}
