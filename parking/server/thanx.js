// Counts thanx: thank-yous that go from hand to hand. Three to start, and after that they are only passed on, never made. No money, no coin, no account.
// This part knows nothing of parking. Another app needs only these four calls: about, start, pass, take.
//
// A thanx is a random number with this server's mark on it. The mark is put on blindly (RFC 9497, the mode with a proof): the server never sees the number it marks,
// so when the number comes back, it can tell that the mark is real and can't tell whom it once marked it for.
import { oprf, sha512 } from './oprf.js'
const NAME = 'thanx 1', DAY = 86400e3
export const RULES = { start: 3, keep: 60, starts: { 4: 40, 6: 4 } }      // thanx to start with; days that one waits to be picked up; new starts a day for a shared and for an own connection
const P = oprf(NAME), HEX = n => new RegExp(`^[0-9a-f]{${2 * n}}$`)
export const hex = a => [...a].map(n => n.toString(16).padStart(2, '0')).join(''), bytes = h => Uint8Array.from(h.match(/../g), x => parseInt(x, 16))
/* A box is where a thanx waits for someone. Its name is made from a secret that only they have. */
export const box = secret => hex(sha512(new TextEncoder().encode('box ' + secret)).slice(0, 32))

export class Thanx {
  // store: get(kind, name), put(kind, name, value, day), clean(kind, day). Whatever it is, it has to last.
  constructor(store) {
    this.store = store; this.new = new Map()
    let key = store.get('key', NAME)
    if (!key) { const k = P.generateKeyPair(); key = hex(k.secretKey) + hex(k.publicKey); store.put('key', NAME, key, 0) }
    this.secret = bytes(key.slice(0, 64)); this.key = key.slice(64)
  }
  about() { return { key: this.key } }
  sign(list) { const r = P.blindEvaluateBatch(this.secret, list.map(bytes)); return { key: this.key, signed: r.evaluated.map(hex), proof: hex(r.proof) } }

  start(b, who, t) {
    if (!Array.isArray(b?.blind) || b.blind.length !== RULES.start || !b.blind.every(x => typeof x === 'string' && HEX(32).test(x))) return { error: 'no' }
    for (const [k, u] of this.new) if (t - u.t > DAY) this.new.delete(k)
    const u = this.new.get(who) || { t, n: 0 }
    if (u.n >= (RULES.starts[who[0]] ?? RULES.starts[6])) return { error: 'many' }
    try { const r = this.sign(b.blind); u.n++; this.new.set(who, u); return r } catch { return { error: 'no' } }
  }
  // From the one who gives. The same one to the same box again is the same giving: an answer can get lost on its way.
  pass(b, t) {
    if (!HEX(16).test(b?.n) || !HEX(64).test(b?.mark) || !HEX(32).test(b?.box)) return { error: 'no' }
    const good = hex(P.evaluate(this.secret, bytes(b.n)))
    let off = 0; for (let i = 0; i < good.length; i++) off |= good.charCodeAt(i) ^ b.mark.charCodeAt(i)
    if (off) return { error: 'bad' }
    const gone = this.store.get('spent', b.n)
    if (gone) return gone === b.box ? { ok: true } : { error: 'bad' }
    if (this.store.get('box', b.box) != null) return { error: 'full' }
    this.store.put('spent', b.n, b.box, 0); this.store.put('box', b.box, '', Math.floor(t / DAY)); this.store.clean('box', Math.floor(t / DAY) - RULES.keep)
    return { ok: true }
  }
  // From the one it waits for: a fresh number to mark, in place of the one that came in.
  take(b) {
    if (typeof b?.secret !== 'string' || b.secret.length < 32 || b.secret.length > 200 || typeof b.blind !== 'string' || !HEX(32).test(b.blind)) return { error: 'no' }
    const name = box(b.secret), had = this.store.get('box', name)
    if (had == null) return { none: true }
    if (had && had !== b.blind) return { error: 'taken' }
    try { const r = this.sign([b.blind]); if (!had) this.store.put('box', name, b.blind, null); return r } catch { return { error: 'no' } }
  }
}

/* A store that lasts as long as the page, for tests and the preview. */
export const memory = () => { const all = new Map(); return { get: (k, n) => all.get(k + n)?.v ?? null, put: (k, n, v, day) => all.set(k + n, { k, v, day: day ?? all.get(k + n)?.day }), clean: (k, day) => { for (const [n, x] of all) if (x.k === k && x.day < day) all.delete(n) } } }
