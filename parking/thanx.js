/* The thanx someone has: three to start, one goes to whoever helped, one comes from whoever was helped. It knows nothing of parking, so another app can take it as it is.
   THANX.open({ net(path, body), save(wallet) }) once, then THANX.now(wallet) whenever the kept one is read again. */
const THANX = (() => {
  const P = OPRF.oprf('thanx 1'), hex = a => [...a].map(n => n.toString(16).padStart(2, '0')).join(''), bytes = h => Uint8Array.from(h.match(/../g), x => parseInt(x, 16))
  const MARK = '<svg class="thanx" viewBox="0 0 24 24" aria-hidden="true"><path fill="#3BB2B8" d="M1.50 2.30C2.35 1.79 3.21 1.51 4.06 1.50C4.91 1.49 5.77 1.73 6.62 2.22C7.47 2.71 8.32 3.44 9.18 4.36C10.03 5.28 10.88 6.39 11.74 7.60C10.86 8.85 9.99 10.21 9.11 11.59C8.48 10.59 7.84 9.60 7.21 8.66C6.57 7.71 5.94 6.81 5.31 6.00C4.67 5.18 4.04 4.44 3.40 3.82C2.77 3.19 2.13 2.68 1.50 2.30ZM22.50 21.70C21.65 22.21 20.79 22.49 19.94 22.50C19.09 22.51 18.23 22.27 17.38 21.78C16.53 21.29 15.68 20.56 14.82 19.64C13.97 18.72 13.12 17.61 12.26 16.40C13.14 15.15 14.01 13.79 14.89 12.41C15.52 13.41 16.16 14.40 16.79 15.34C17.43 16.29 18.06 17.19 18.69 18.00C19.33 18.82 19.96 19.56 20.60 20.18C21.23 20.81 21.87 21.32 22.50 21.70Z"/><path fill="#F28F3B" d="M1.50 21.70C3.25 20.65 5.00 18.56 6.75 16.02C8.50 13.48 10.25 10.52 12.00 7.98C13.75 5.44 15.50 3.35 17.25 2.30C19.00 1.25 20.75 1.25 22.50 2.30L22.50 2.30C20.75 3.35 19.00 5.44 17.25 7.98C15.50 10.52 13.75 13.48 12.00 16.02C10.25 18.56 8.50 20.65 6.75 21.70C5.00 22.75 3.25 22.75 1.50 21.70Z"/></svg>'
  const fresh = () => ({ key: '', have: [], started: false, blind: {} })
  let w = fresh(), net = null, save = () => {}, busy = false, KEY = ''
  const keep = () => save(JSON.parse(JSON.stringify(w)))

  const key = async () => { if (!w.key) { const r = await net('about', {}); if (!/^[0-9a-f]{64}$/.test(r.key || '') || (KEY && r.key !== KEY)) throw r; w.key = r.key } return w.key }
  /* The numbers are kept before they're sent, so that a lost answer costs nothing. */
  const blinds = async (what, n) => { if (!w.blind[what]) { const k = bytes(await key()); w.blind[what] = Array.from({ length: n }, () => { const n = crypto.getRandomValues(new Uint8Array(16)), b = P.blind(n, k); return { n: hex(n), blind: hex(b.blind), blinded: hex(b.blinded), k: hex(b.tweakedKey) } }); keep() } return w.blind[what] }
  const unblind = (what, r) => {
    const list = w.blind[what]
    const marks = P.finalizeBatch(list.map((x, i) => ({ input: bytes(x.n), blind: bytes(x.blind), blinded: bytes(x.blinded), evaluated: bytes(r.signed[i]) })), bytes(r.proof), bytes(list[0].k))      // throws unless it's the same key that everyone gets
    w.have.push(...list.map((x, i) => ({ n: x.n, mark: hex(marks[i]) }))); delete w.blind[what]
  }
  const one = async f => { if (busy || !net) return false; busy = true; try { return await f() } catch { return false } finally { busy = false } }
  return {
    MARK, LATE: 5 * 60e3,
    open(o) { net = o.net; save = o.save; KEY = o.key || '' },
    now(kept) { if (!busy) w = kept ? { ...fresh(), ...JSON.parse(JSON.stringify(kept)) } : fresh() },
    get count() { return w.started ? w.have.length : null },
    start: () => one(async () => { if (w.started) return false; const b = await blinds('start', 3), r = await net('start', { blind: b.map(x => x.blinded) }); if (!r.signed) return false; unblind('start', r); w.started = true; keep(); return true }),
    /* The one to give away next. It's gone only once done(it) says so. */
    next: () => w.have[0] || null,
    done(it) { w.have = w.have.filter(x => x.n !== it.n); keep() },
    take: secret => one(async () => { const b = await blinds(secret, 1), r = await net('take', { secret, blind: b[0].blinded }); if (!r.signed) { if (r.error === 'taken') { delete w.blind[secret]; keep() } return false } unblind(secret, r); keep(); return true }),
    drop(secret) { if (w.blind[secret]) { delete w.blind[secret]; keep() } }
  }
})()
