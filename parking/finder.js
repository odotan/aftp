/* For the one who looks for a spot: asks the server about the squares around, and says who's coming. */
const FINDER = (() => {
  const MIN = 60e3, EVERY = 20e3, KEY = 'parking.coming', CELL = 50, MOST = 1500
  const now = { here: null, state: 'idle', spots: [], at: 0, picked: null, coming: null, note: null, late: false, next: null }
  let draw = () => {}, timer = null, asking = false
  const keep = () => { if (PHONE.tryout) return; try { now.coming ? localStorage.setItem(KEY, JSON.stringify(now.coming)) : localStorage.removeItem(KEY) } catch {} }
  if (!PHONE.tryout) try { const old = JSON.parse(localStorage.getItem(KEY)); if (old && old.until > PHONE.time()) now.coming = old } catch {}

  const cells = p => { const a = Math.floor((p.lat + 90) * CELL), b = Math.floor((p.lon + 180) * CELL), all = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) all.push(`${a + i},${b + j}`); return all }
  const far = s => BRAIN.metres(now.here, s)
  /* by car, through streets */
  const minutes = s => Math.min(60, Math.max(1, Math.round(far(s) * 1.4 / 6 / 60)))

  async function look() {
    if (!now.here || asking) return
    asking = true
    try {
      const r = await PHONE.net('look', { cells: cells(now.here) })
      if (r.error) throw r
      const shift = PHONE.time() - r.t
      now.spots = r.spots.map(s => ({ ...s, from: s.from + shift, until: s.until + shift })).filter(s => far(s) <= MOST)
      now.late = THANX.count === 0; now.next = null
      if (now.late) { const shows = s => s.told + shift + THANX.LATE, all = now.spots; now.spots = all.filter(s => shows(s) <= PHONE.time() || s.id === now.coming?.id); const rest = all.filter(s => !now.spots.includes(s) && s.until > shows(s)).map(shows); if (rest.length) now.next = Math.min(...rest) }
      now.state = 'ready'; now.at = PHONE.time()
      if (now.coming) { const s = r.spots.find(x => x.id === now.coming.id); if (s) Object.assign(now.coming, { from: s.from + shift, until: s.until + shift, free: s.free, gone: false }); else now.coming.gone = true; keep() }
      if (now.picked && !now.spots.some(s => s.id === now.picked)) now.picked = null
    } catch { now.state = now.at && PHONE.time() - now.at < 2 * MIN ? 'ready' : 'offline' }
    asking = false; draw()
    landed()
  }
  /* The car stands on the spot: then it was there, whether or not someone says so. */
  const landed = () => { const c = now.coming, car = PHONE.seen.state.car; if (c && car && car.t > c.at && BRAIN.metres(car, c) < 35) was(true) }
  const open = () => { now.note = null; if (!now.here) now.state = 'where'; PHONE.locate(); look(); clearInterval(timer); timer = setInterval(() => { if (document.hidden) return; PHONE.locate(); look() }, EVERY) }
  const close = () => { clearInterval(timer); timer = null }
  const moved = place => { if (!place || now.here?.t === place.t) return; const first = !now.here; now.here = place; if (first && timer) look() }

  const random = () => [...crypto.getRandomValues(new Uint8Array(16))].map(n => n.toString(16).padStart(2, '0')).join('')
  async function come(s) {
    const mine = random()
    const r = await PHONE.net('come', { id: s.id, lat: s.lat, lon: s.lon, mine, in: minutes(s) }).catch(() => ({ error: 'offline' }))
    if (r.error) { now.note = r.error; if (r.error === 'over') look(); return draw() }
    now.note = null; now.coming = { id: s.id, lat: s.lat, lon: s.lon, mine, at: PHONE.time(), from: s.from, until: s.until, free: s.free, gone: false }; keep(); draw()
  }
  async function end(what) {
    const c = now.coming; if (!c) return
    await PHONE.net(what, { id: c.id, lat: c.lat, lon: c.lon, mine: c.mine }).catch(() => {})
    now.coming = null; now.picked = null; now.note = null; keep(); draw(); look()
  }
  async function was(free) {
    const c = now.coming, one = free ? THANX.next() : null; if (!c || c.busy) return
    c.busy = true
    const r = await PHONE.net('was', { id: c.id, lat: c.lat, lon: c.lon, mine: c.mine, free, ...(one ? { thanx: one } : {}) }).catch(() => ({ error: 'offline' }))
    c.busy = false
    if (r.error) { now.note = r.error; return draw() }
    if (r.thanx === 'gone' || r.thanx === 'bad') THANX.done(one)
    now.coming = null; now.picked = null; now.note = r.thanx === 'gone' ? 'gave' : 'thanks'; keep(); draw(); look()
  }
  return { now, open, close, look, moved, far, minutes, come, stop: () => end('stop'), was, pick(id) { now.picked = now.picked === id ? null : id; now.note = null; draw() }, onchange(f) { draw = f } }
})()
