/* The one place where the pages meet the phone. Both shells answer the same few calls.
   Down: event, allow, locate, directions, ready. Up: PHONE.now({ state, allowed }). */
const PHONE = (() => {
  const ios = window.webkit?.messageHandlers?.phone, android = window.AndroidPhone, real = !!(ios || android), tryout = !real && document.documentElement.hasAttribute('data-tryout')
  const down = message => { const text = JSON.stringify(message); if (ios) ios.postMessage(text); else if (android) android.call(text); else if (tryout) (window.TRYOUT ||= []).push(message); else parent.postMessage({ parking: message }, '*') }
  const seen = { state: BRAIN.fresh(), allowed: {}, sharing: !!BRAIN.server, clock: null }
  let draw = () => {}, calls = 0
  const waiting = {}
  /* Without a phone, someone else plays it: the preview page around this one, or web/try.js in the same page. */
  addEventListener('message', e => {
    if (real || tryout) return
    if (e.data?.phone) up(e.data.phone)
    if (e.data?.answer) { waiting[e.data.answer.n]?.(e.data.answer.body); delete waiting[e.data.answer.n] }
  })
  const up = news => { Object.assign(seen, typeof news === 'string' ? JSON.parse(news) : news); draw() }
  /* What the pages ask the server themselves: only while someone looks for a spot. */
  const net = async (path, body) => {
    if (!real) return new Promise(yes => { waiting[++calls] = yes; down({ net: { n: calls, path, body } }) })
    const r = await fetch(BRAIN.server + path, { method: 'POST', credentials: 'omit', body: JSON.stringify(body), signal: AbortSignal.timeout(15e3) })
    return r.json()
  }
  return {
    seen, now: up, net, tryout,
    answer(n, body) { waiting[n]?.(body); delete waiting[n] },
    time: () => seen.clock || Date.now(),
    onchange(f) { draw = f },
    event: e => down({ event: { ...e, t: seen.clock || Date.now() } }),
    allow: what => down({ allow: what }),
    locate: () => down({ locate: true }),
    directions: place => down({ directions: { lat: place.lat, lon: place.lon, car: !!place.car } }),
    ready: () => down({ ready: true })
  }
})()
