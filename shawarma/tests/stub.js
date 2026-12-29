// Answers in the shape of the services, so that the real sources.js is played from end to end without them.
{
  const HERE = { latitude: 52.0907, longitude: 5.1214 }, far = (x, y) => ({ lat: 52.0907 + y / 111195, lon: 5.1214 + x / 68320 }), asked = window.asked = []
  const T = [['node', 1, 150, 90, { name: 'Test Shawarma A', cuisine: 'shawarma' }], ['way', 2, -500, 300, { name: 'Test Shoarma B', 'website:menu': 'https://b.example/menu', phone: '+31 30 0000000', opening_hours: 'Mo-Su 12:00-22:00' }], ['node', 3, 900, -700, { name: 'Test Döner C' }], ['node', 4, 2000, 100, { cuisine: 'shawarma' }]]
  const day = new Date(Date.now() - 3 * 864e5).toISOString().slice(0, 10), said = window.said = { prices: { n1: [['Shoarma pita', 'pita', 8.5, 'EUR', day, 4], ['Shoarma schotel', 'plate', 14, 'EUR', day, 2], ['Falafel', 'other', 6, 'EUR', day, 1]] }, reads: true }, menu = window.menu = { menu: 'abc', cur: 'EUR', items: [{ dish: 'Shoarma pita', form: 'pita', amount: 7.5 }, { dish: 'Dürüm shoarma', form: 'roll', amount: 9 }, { dish: 'Cola', form: 'other', amount: 2.5 }] }
  Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition: (yes, no) => window.refuse ? no({ code: 1 }) : setTimeout(() => yes({ coords: HERE }), 20) } })
  window.fetch = async (url, o = {}) => {
    asked.push(String(url) + ' ' + (o.body || '')); const ours = /api\.aftpeople\.net\/shawarma\/(\w+)/.exec(url)?.[1]; if (window.broken) return { ok: false, status: 504, text: async () => 'busy' }
    if (ours) { if (ours === 'places' && !window.held) return { ok: false, status: 503, text: async () => '{"error":"busy"}' }; const x = { places: { places: window.held }, prices: said, read: menu, add: window.no || { ok: true, shown: true }, say: { ok: true, shown: true }, spot: window.nospot || { ok: true, state: 'waits' }, unspot: { ok: true }, spots: { spots: window.how || {} } }[ours]; return { ok: true, json: async () => x, text: async () => JSON.stringify(x) } }
    const json = /overpass/.test(url) ? { elements: T.map(([type, id, x, y, tags]) => ({ type, id, tags: { amenity: 'fast_food', ...tags }, ...(type === 'node' ? far(x, y) : { center: far(x, y) }) })) } : /mangrove/.test(url) ? { reviews: [{ jwt: 'not.signed.x' }] } : [{ lat: '48.2', lon: '16.37', name: 'Vienna', address: { country_code: 'at' } }]
    return { ok: true, text: async () => JSON.stringify(json) }
  }
}
