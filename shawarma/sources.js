// The only file that asks anyone for anything. Every address the app can reach stands here and in the page's Content-Security-Policy.
const SOURCES = (() => {
  const PLACES = 'https://overpass.private.coffee/api/interpreter', REVIEWS = 'https://api.mangrove.reviews/reviews', TOWNS = 'https://nominatim.openstreetmap.org/search', SHARED = 'https://api.aftpeople.net/shawarma/'
  const get = async (url, more = {}, wait = 30e3) => { const r = await fetch(url, { ...more, signal: AbortSignal.timeout(wait), credentials: 'omit' }); const text = await r.text(); try { if (r.ok) return JSON.parse(text) } catch {} throw Object.assign(new Error(r.status), { text }) }

  const position = () => new Promise((yes, no) => navigator.geolocation
    ? navigator.geolocation.getCurrentPosition(p => yes({ lat: p.coords.latitude, lon: p.coords.longitude }), e => no(new Error(e.code === 1 ? 'refused' : 'unknown')), { enableHighAccuracy: true, timeout: 20e3, maximumAge: 60e3 })
    : no(new Error('unknown')))

  // The site's own server keeps what the map told it, and hears only which squares are looked at. The map itself is asked when the server has no answer.
  const places = async (here, r) => { const { places: list } = await get(`${SHARED}places?${new URLSearchParams({ at: CORE.cells(here, r).sort().join(';') })}`, {}, 45e3); if (!Array.isArray(list)) throw new Error('no answer'); return list.filter(p => CORE.metres(here, p) <= r) }
  const map = async (here, r) => CORE.places(await get(PLACES, { method: 'POST', body: new URLSearchParams({ data: CORE.query(here, r) }) }))

  // A review is signed by whoever wrote it. One whose signature doesn't fit its words isn't shown.
  const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), words = s => JSON.parse(new TextDecoder().decode(bytes(s)))
  async function signed(jwt) {
    try {
      const [head, body, sign] = jwt.split('.'), key = await crypto.subtle.importKey('spki', bytes(words(head).kid.replace(/-----[A-Z ]+-----|\s/g, '')), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify'])
      return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, bytes(sign), new TextEncoder().encode(head + '.' + body)) ? words(body) : null
    } catch { return null }
  }
  async function reviews(here, r) {
    const { lat, lon } = CORE.round(here), { reviews: list = [] } = await get(`${REVIEWS}?${new URLSearchParams({ sub: `geo:${lat},${lon}?u=${Math.round(r)}`, limit: 1000 })}`)
    return (await Promise.all(list.map(x => signed(x.jwt)))).filter(Boolean)
  }

  // One picture of the map, 256 points a side. Asked only when someone opens the map to pick a spot, and only for what's in view.
  const tile = (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`

  // Asked only when someone presses Search, never while they type.
  const town = async text => { const [t] = await get(`${TOWNS}?${new URLSearchParams({ q: text, format: 'jsonv2', limit: 1, addressdetails: 1, 'accept-language': LANG.now })}`); return t ? { lat: +t.lat, lon: +t.lon, name: String(t.name || text).slice(0, 60), country: /^[a-z]{2}$/.test(t.address?.country_code) ? t.address.country_code.toUpperCase() : null } : null }

  // Towns to pick from while someone types stand in towns/, one list for each script. Nothing is sent for them, and a list is fetched when its first letter is typed.
  const lists = {}, coming = {}
  const list = (script, text) => { lists[script] = CORE.towns(text) }
  const towns = async text => {
    const s = CORE.script(text); if (!s) return []
    if (!lists[s]) await (coming[s] ||= new Promise((yes, no) => document.head.append(Object.assign(document.createElement('script'), { src: `towns/${s}.js`, onload: yes, onerror: () => { coming[s] = null; no(new Error('towns')) } }))))
    return lists[s] || []
  }

  // Prices that everyone shares, on the site's own server (server/prices.js). A refusal comes back as { error: 'one word' }.
  const shared = (here, r) => get(`${SHARED}prices?${new URLSearchParams({ at: CORE.cells(here, r).sort().join(';') })}`)
  // How the places stand that this phone sent in: id → waits, on, no, or the id of one that stands for it.
  const spots = ids => get(`${SHARED}spots?${new URLSearchParams({ ids: ids.join(';') })}`)
  const tell = async (what, body, wait = 30e3) => { const r = await fetch(SHARED + what, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(wait) }); return await r.json() }
  // The photo is drawn again, smaller, so nothing that the camera wrote into the file goes along, like the spot where it was taken.
  async function read(file) {
    const image = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(image.width, image.height)), page = Object.assign(document.createElement('canvas'), { width: Math.round(image.width * k), height: Math.round(image.height * k) })
    page.getContext('2d').drawImage(image, 0, 0, page.width, page.height); let photo = page.toDataURL('image/jpeg', .85); if (photo.length > 1.5e6) photo = page.toDataURL('image/jpeg', .6)
    return { photo, got: await tell('read', { photo }, 90e3) }
  }

  return { tile, position, places, map, reviews, signed, town, towns, list, shared, spots, tell, read }
})()
