// The spots that are about to be free, for one block of the map. They live in the memory of this program and nowhere else: nothing is written to a disk, and a spot is gone when its time is over.
// This file knows nothing of Cloudflare, so the tests and the preview page run the same rules.
import { box } from './thanx.js'
const MIN = 60e3, HOUR = 60 * MIN
export const MOST = {
  ahead: 2 * HOUR,        // a spot can be told this long before it's free
  lasts: 15 * MIN,        // and it stands this long after that
  spots: 5000,            // in one block
  shown: 60,              // in one answer
  cells: 9,               // squares in one question
  coming: 5,              // people on their way to one spot
  bad: 3,                 // people who found nothing, before the spots of a connection are hidden for a day
  shared: 10              // an old-style (IPv4) connection can be many phones of one mobile network: it may do this much more
}
// what one connection can do in an hour
const HOURLY = { give: 40, look: 600, come: 40, was: 40, beat: 1200 }
export const CELL = 50                                    // squares of 1/50 degree, about 2 km

const metres = (a, b) => { const k = Math.PI / 180, x = (b.lon - a.lon) * k * Math.cos((a.lat + b.lat) / 2 * k), y = (b.lat - a.lat) * k; return Math.hypot(x, y) * 6371000 }
const whole = (n, least, most) => Number.isInteger(n) && n >= least && n <= most
const ID = /^[0-9a-f]{32}$/
export const cell = p => Math.floor((p.lat + 90) * CELL) + ',' + Math.floor((p.lon + 180) * CELL)
export const block = c => { const [a, b] = c.split(',').map(Number); return Math.floor(a / CELL) + ',' + Math.floor(b / CELL) }
export const place = p => typeof p?.lat === 'number' && typeof p?.lon === 'number' && Math.abs(p.lat) <= 85 && Math.abs(p.lon) <= 180

export class Spots {
  all = new Map(); over = new Map(); used = new Map(); bad = new Map(); hidden = new Map()

  // ---- limits ----
  often(who, what, t) {
    const k = who + what, u = this.used.get(k)
    if (!u || t - u.t > HOUR) { this.used.set(k, { t, n: 1 }); return false }
    return ++u.n > HOURLY[what] * (who[0] === '4' ? MOST.shared : 1)
  }

  // ---- from the one who leaves: the same call tells a spot, changes it and says that it still stands ----
  give(b, who, t) {
    if (!ID.test(b?.id) || !ID.test(b?.key) || !place(b) || !whole(b.from, 1, 1e14) || !whole(b.until, 1, 1e14) || typeof b.free !== 'boolean') return { error: 'no' }
    const old = this.all.get(b.id)
    if (old && old.key !== b.key) return { error: 'no' }
    if (this.often(who, old ? 'beat' : 'give', t)) return { error: 'many' }
    const from = b.free ? Math.min(b.from, t) : Math.max(b.from, t), until = Math.min(b.until, Math.max(from, t) + MOST.lasts)
    if (from > t + MOST.ahead || until <= t) return { error: 'late' }
    // a spot can't walk away: after the first word only its time can change
    const at = old || { lat: Math.round(b.lat * 1e5) / 1e5, lon: Math.round(b.lon * 1e5) / 1e5 }
    if (old && metres(old, b) > 50) return { error: 'no' }
    if (!old && this.all.size >= MOST.spots) return { error: 'full' }
    if (!old) for (const s of this.all.values()) if (metres(s, at) < 4 && s.who === who) { this.all.delete(s.id); break }
    const s = { id: b.id, key: b.key, lat: at.lat, lon: at.lon, who, told: old?.told ?? t, from, until, free: b.free, coming: old?.coming || new Map() }
    this.all.set(b.id, s)
    return { ok: true, ...this.way(s, t) }
  }
  back(b) {
    const s = this.all.get(b?.id)
    if (s && s.key === b.key) this.all.delete(b.id)
    return { ok: true }
  }
  way(s, t) {
    const all = [...s.coming.values()], next = Math.min(...all.map(c => c.at))
    return { coming: all.length, soon: all.length ? Math.max(1, Math.round((next - t) / MIN)) : null }
  }

  // ---- from the one who looks ----
  look(cells, who, t) {
    if (this.often(who, 'look', t)) return { error: 'many' }
    const list = []
    for (const s of this.all.values()) if (cells.includes(cell(s)) && s.until > t && !((this.hidden.get(s.who) || 0) > t)) list.push({ id: s.id, lat: s.lat, lon: s.lon, from: s.from, until: s.until, free: s.free, told: s.told, coming: s.coming.size })
    return { t, spots: list.sort((a, b) => a.from - b.from).slice(0, MOST.shown) }
  }
  come(b, who, t) {
    const s = this.all.get(b?.id)
    if (!ID.test(b?.mine) || !whole(b.in, 0, 60)) return { error: 'no' }
    if (!s || s.until <= t) return { error: 'over' }
    const known = s.coming.has(b.mine)
    if (!known && this.often(who, 'come', t)) return { error: 'many' }
    if (!known && s.coming.size >= MOST.coming) return { error: 'full' }
    s.coming.set(b.mine, { at: t + b.in * MIN, who })
    return { ok: true, from: s.from, until: s.until, free: s.free, coming: s.coming.size }
  }
  stop(b) { this.all.get(b?.id)?.coming.delete(b?.mine); return { ok: true } }

  // Only someone who said that they're coming can say how it was, and only once the spot should be free. Whoever found it can thank the one who told it: into the box that only they can open.
  was(b, who, t) {
    const s = this.all.get(b?.id), c = s?.coming.get(b?.mine)
    if (typeof b?.free !== 'boolean') return { error: 'no' }
    const before = this.over.get(b?.id)
    if (!s && b.free && before && before.mine === b.mine) return { ok: true, box: before.box }
    if (!c || this.often(who, 'was', t)) return { ok: true }
    if (!s.free && t < s.from) return { error: 'early' }
    this.all.delete(s.id)
    // Honest neighbours on a shared connection outweigh one liar: it takes three who found nothing, and more of them than who found a spot.
    if (who !== s.who) {
      const said = this.bad.get(s.who), list = said && t - said.t < 24 * HOUR ? said : { t, by: new Set(), good: new Set() }
      list[b.free ? 'good' : 'by'].add(who); this.bad.set(s.who, list)
      if (list.by.size >= MOST.bad && list.by.size > list.good.size) this.hidden.set(s.who, t + 24 * HOUR)
    }
    if (!b.free) return { ok: true }
    this.over.set(s.id, { mine: b.mine, box: box(s.id + s.key), t })
    return { ok: true, box: this.over.get(s.id).box }
  }

  // ---- what's over goes ----
  clean(t) {
    for (const [id, s] of this.all) if (s.until <= t) this.all.delete(id)
    for (const [id, s] of this.over) if (t - s.t > 15 * MIN) this.over.delete(id)
    for (const [k, u] of this.used) if (t - u.t > HOUR) this.used.delete(k)
    for (const [k, s] of this.bad) if (t - s.t > 24 * HOUR) this.bad.delete(k)
    for (const [k, u] of this.hidden) if (u <= t) this.hidden.delete(k)
    return this.all.size ? Math.min(...[...this.all.values()].map(s => s.until)) : null
  }
}

/* After "I got it": one thanx goes along, if there is one. Two people never get to give for the same spot. */
export const thank = async (r, b, pass) => {
  if (!r.box) return r
  if (!b.thanx) return { ok: true }
  const p = await pass({ n: b.thanx.n, mark: b.thanx.mark, box: r.box })
  return { ok: true, thanx: p.ok ? 'gone' : p.error === 'bad' ? 'bad' : 'kept' }
}
