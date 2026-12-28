// Answers in the shape of the three services, so that the real sources.js is played from end to end without them.
{
  const HERE = { latitude: 52.0907, longitude: 5.1214 }, far = (x, y) => ({ lat: 52.0907 + y / 111195, lon: 5.1214 + x / 68320 }), asked = window.asked = []
  const T = [['node', 1, 150, 90, { name: 'Test Shawarma A', cuisine: 'shawarma' }], ['way', 2, -500, 300, { name: 'Test Shoarma B', 'website:menu': 'https://b.example/menu', phone: '+31 30 0000000', opening_hours: 'Mo-Su 12:00-22:00' }], ['node', 3, 900, -700, { name: 'Test Döner C' }], ['node', 4, 2000, 100, { cuisine: 'shawarma' }]]
  Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition: (yes, no) => window.refuse ? no({ code: 1 }) : setTimeout(() => yes({ coords: HERE }), 20) } })
  window.fetch = async (url, o = {}) => {
    asked.push(String(url) + ' ' + (o.body || '')); if (window.broken) return { ok: false, status: 504, text: async () => 'busy' }
    const json = /overpass/.test(url) ? { elements: T.map(([type, id, x, y, tags]) => ({ type, id, tags: { amenity: 'fast_food', ...tags }, ...(type === 'node' ? far(x, y) : { center: far(x, y) }) })) } : /mangrove/.test(url) ? { reviews: [{ jwt: 'not.signed.x' }] } : [{ lat: '48.2', lon: '16.37', name: 'Vienna', address: { country_code: 'at' } }]
    return { ok: true, text: async () => JSON.stringify(json) }
  }
}
