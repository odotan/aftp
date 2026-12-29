// New places for Get Shawarma. Someone adds one, the administrator gets an e-mail with it, and everyone sees it once they said yes.
// Kept: its name, its spot and the day, and who added it only as a key that nobody can work back from after that day.
import '../js/rules.js';
import CORE from '../shawarma/core.js';
import { random, hash } from './passkey.js';

const DAY = 864e5, HOUR = 36e5, ID = /^x[a-z0-9]{8,16}$/;
export const FEW = { addsADay: 3, allAddsADay: 40, waiting: 200, inAMail: 20, apart: 30, days: 30 };

export const TABLES = [
  // same: the place that stands for this one, when several people added it
  'spots (id TEXT PRIMARY KEY, name TEXT NOT NULL, lat REAL NOT NULL, lon REAL NOT NULL, cell TEXT NOT NULL, who TEXT NOT NULL, made INTEGER NOT NULL, mailed INTEGER NOT NULL, same TEXT)',
  // Everyone who says that a place is there (yes: 1) or isn't (0), one line each. Only the administrator's line decides for now.
  'confirms (spot TEXT NOT NULL, who TEXT NOT NULL, yes INTEGER NOT NULL, day INTEGER NOT NULL, PRIMARY KEY (spot, who))',
  // which places an e-mail's link opens. Only the scrambled form of its key is kept.
  'opens (hash TEXT NOT NULL, spot TEXT NOT NULL, PRIMARY KEY (hash, spot))',
];
const ADMIN = 'administrator';
const ALL = `SELECT s.*, c.yes, c.day AS decided FROM spots s LEFT JOIN confirms c ON c.spot = s.id AND c.who = '${ADMIN}'`;
const stands = s => s.same || (s.yes === 1 ? 'on' : s.yes === 0 ? 'no' : 'waits');

export const Spots = Base => class extends Base {
  spot(id) { return ID.test(id) ? this.sql(`${ALL} WHERE s.id = ?`, id)[0] : null; }
  spotsIn(cells) { return cells.flatMap(cell => this.sql(`${ALL} WHERE s.cell = ? AND c.yes = 1 AND s.same IS NULL LIMIT 500`, cell)).map(({ id, name, lat, lon }) => ({ id, name, lat, lon, kind: 'shawarma' })); }
  addSpot(who, b) {
    const id = String(b.id), at = CORE.round5({ lat: Number(b.lat), lon: Number(b.lon) }), name = CORE.title(globalThis.RULES.clean(b.name, 60, false));
    if (!ID.test(id) || !(Math.abs(at.lat) <= 85) || !(Math.abs(at.lon) <= 180)) return { error: 'no' }; if (!name) return { error: 'name' };
    const old = this.spot(id); if (old) return { ok: true, state: stands(old) };
    const cells = CORE.cells(at, FEW.apart), known = [...this.held([...new Set(cells.map(CORE.block))]).values()].flatMap(x => JSON.parse(x.list)); if ([...known, ...this.spotsIn(cells)].some(p => CORE.metres(p, at) < FEW.apart)) return { error: 'near' };
    if (this.sql('SELECT count(*) AS n FROM spots s WHERE NOT EXISTS (SELECT 1 FROM confirms WHERE spot = s.id)')[0].n >= FEW.waiting || !this.count('spots ' + who, FEW.addsADay) || !this.count('spots', FEW.allAddsADay)) return { error: 'many' };
    this.sql('INSERT INTO spots VALUES (?, ?, ?, ?, ?, ?, ?, 0, NULL)', id, name, at.lat, at.lon, CORE.cell(at), who, Date.now()); return { ok: true, state: 'waits' };
  }
  // Whoever added it can take it back while it waits: until then only their phone knows its id.
  dropSpot(id) { const s = this.spot(String(id)); if (s && stands(s) === 'waits') this.forget([s.id]); return { ok: true }; }
  // id → waits, on, no, or the id of the place that stands for it. One that isn't here any more is left out.
  howSpots(ids) { return Object.fromEntries(ids.map(id => this.spot(id)).filter(Boolean).map(s => [s.id, stands(s)])); }
  forget(ids) { for (const id of ids) { this.sql('DELETE FROM spots WHERE id = ? OR same = ?', id, id); this.sql('DELETE FROM confirms WHERE spot = ?', id); this.sql('DELETE FROM opens WHERE spot = ?', id); } }
  oldSpots() { const old = Date.now() - FEW.days * DAY; this.forget(this.sql(`${ALL} WHERE (c.yes IS NULL AND s.made < ?) OR (c.yes = 0 AND c.day < ?)`, old, Math.floor(old / DAY)).map(s => s.id)); }

  // ---- the e-mail ----
  // The first new place goes out at once. Those that come within an hour of it go together, with the clock. Each e-mail holds everything that still waits, the new ones first.
  async spotMail(clock) {
    const key = random(24), h = await hash(key), sent = this.sql("SELECT v FROM notes WHERE k = 'spotmail'")[0]?.v ?? 0; if (!clock && Date.now() - sent < HOUR) return null;
    const list = this.sql(`${ALL} WHERE c.yes IS NULL AND s.same IS NULL ORDER BY s.mailed, s.made LIMIT ?`, FEW.inAMail); if (!list.some(s => !s.mailed)) return null;
    this.all(() => { this.sql("INSERT INTO notes VALUES ('spotmail', ?) ON CONFLICT DO UPDATE SET v = excluded.v", String(Date.now())); for (const s of list) this.sql('INSERT INTO opens VALUES (?, ?)', h, s.id); });
    return { key, places: list.map(({ id, name, lat, lon, mailed }) => ({ id, name, lat, lon, fresh: !mailed })) };
  }
  spotsMailed(ids) { for (const id of ids) this.sql('UPDATE spots SET mailed = 1 WHERE id = ?', id); }

  // ---- the page behind its link ----
  async lookSpots(key) {
    const list = this.sql(`${ALL} JOIN opens o ON o.spot = s.id WHERE o.hash = ? ORDER BY s.made`, await hash(String(key)));
    return list.length ? { places: list.map(s => ({ id: s.id, name: s.name, lat: s.lat, lon: s.lon, day: new Date(s.made).toISOString().slice(0, 10), state: s.same ? 'same' : stands(s) })) } : { error: 'These places aren’t there any more, or the link isn’t whole.' };
  }
  async decideSpot(key, id, yes) {
    if (typeof yes !== 'boolean' || !this.sql('SELECT 1 FROM opens WHERE hash = ? AND spot = ?', await hash(String(key)), String(id)).length) return { error: 'This place isn’t there any more, or the link isn’t whole.' };
    const s = this.spot(String(id)), day = Math.floor(Date.now() / DAY), put = (spot, who, yes) => this.sql('INSERT INTO confirms VALUES (?, ?, ?, ?) ON CONFLICT DO UPDATE SET yes = excluded.yes, day = excluded.day', spot, who, yes, day);
    if (s.same) return { error: 'Another one stands for this place.' };
    this.all(() => {
      put(id, ADMIN, +yes);
      if (!yes) { for (const t of ['prices', 'wrong']) this.sql(`DELETE FROM ${t} WHERE place = ?`, id); this.sql('DELETE FROM places WHERE id = ?', id); return; }
      // Others who added the same place, and still wait, have confirmed it with that.
      for (const o of this.sql(`${ALL} WHERE c.yes IS NULL AND s.same IS NULL AND s.id != ?`, id)) if (CORE.metres(o, s) < FEW.apart && CORE.plain(o.name) === CORE.plain(s.name)) { this.sql('UPDATE spots SET same = ? WHERE id = ?', id, o.id); put(id, o.who, 1); }
    });
    return this.lookSpots(key);
  }
};
