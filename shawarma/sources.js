// The only file that asks anyone for anything. Every address the app can reach stands here and in the page's Content-Security-Policy.
const SOURCES = (() => {
  const PLACES = 'https://overpass.private.coffee/api/interpreter', REVIEWS = 'https://api.mangrove.reviews/reviews', TOWNS = 'https://nominatim.openstreetmap.org/search'
  const get = async (url, more = {}) => { const r = await fetch(url, { ...more, signal: AbortSignal.timeout(30e3), credentials: 'omit' }); const text = await r.text(); try { if (r.ok) return JSON.parse(text) } catch {} throw Object.assign(new Error(r.status), { text }) }

  const position = () => new Promise((yes, no) => navigator.geolocation
    ? navigator.geolocation.getCurrentPosition(p => yes({ lat: p.coords.latitude, lon: p.coords.longitude }), e => no(new Error(e.code === 1 ? 'refused' : 'unknown')), { enableHighAccuracy: true, timeout: 20e3, maximumAge: 60e3 })
    : no(new Error('unknown')))

  const places = async (here, r) => CORE.places(await get(PLACES, { method: 'POST', body: new URLSearchParams({ data: CORE.query(here, r) }) }))

  // A review is signed by whoever wrote it. One whose signature doesn't fit its words isn't shown.
  const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), read = s => JSON.parse(new TextDecoder().decode(bytes(s)))
  async function signed(jwt) {
    try {
      const [head, body, sign] = jwt.split('.'), key = await crypto.subtle.importKey('spki', bytes(read(head).kid.replace(/-----[A-Z ]+-----|\s/g, '')), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify'])
      return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, bytes(sign), new TextEncoder().encode(head + '.' + body)) ? read(body) : null
    } catch { return null }
  }
  async function reviews(here, r) {
    const { lat, lon } = CORE.round(here), { reviews: list = [] } = await get(`${REVIEWS}?${new URLSearchParams({ sub: `geo:${lat},${lon}?u=${Math.round(r)}`, limit: 1000 })}`)
    return (await Promise.all(list.map(x => signed(x.jwt)))).filter(Boolean)
  }

  // Asked only when someone presses Search, never while they type.
  const town = async text => { const [t] = await get(`${TOWNS}?${new URLSearchParams({ q: text, format: 'jsonv2', limit: 1, addressdetails: 1, 'accept-language': LANG.now })}`); return t ? { lat: +t.lat, lon: +t.lon, name: String(t.name || text).slice(0, 60), country: /^[a-z]{2}$/.test(t.address?.country_code) ? t.address.country_code.toUpperCase() : null } : null }

  return { position, places, reviews, signed, town }
})()
