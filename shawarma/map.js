// A small map to pick a spot on: it's moved under a pin that stays in the middle. Only the pictures that are in view are asked for.
function MAP(at, moved) {
  const SIZE = 256, box = document.createElement('div'), layer = document.createElement('div'), seen = new Map(); box.className = 'map'; layer.className = 'layer'; box.tabIndex = 0; box.dir = 'ltr'
  box.setAttribute('role', 'application'); box.setAttribute('aria-label', LANG('The map: move it until the pin stands on the spot'))
  box.innerHTML = '<svg class="needle" viewBox="0 0 32 44" aria-hidden="true"><path d="M16 42C11 32 3 26 3 16a13 13 0 0 1 26 0c0 10-8 16-13 26z" stroke-width="2.500" stroke-linejoin="round"/><circle cx="16" cy="16" r="5"/></svg>'
  let z = at.z || 17, { x, y } = CORE.flat(at, z), from = null
  const button = (sign, label, by) => { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: sign, onclick: () => zoom(by) }); b.setAttribute('aria-label', label); return b }
  const sides = document.createElement('div'); sides.className = 'zoom'; sides.append(button('+', LANG('Closer'), 1), button('−', LANG('Further away'), -1))
  const credit = Object.assign(document.createElement('a'), { className: 'from', href: 'https://www.openstreetmap.org/copyright', target: '_blank', rel: 'noopener', textContent: '© OpenStreetMap' })
  box.prepend(layer); box.append(sides, credit)
  function draw() {
    const w = box.clientWidth, h = box.clientHeight, all = 2 ** z, wanted = new Set(); if (!w) return
    y = Math.max(0, Math.min(SIZE * all, y))
    for (let a = Math.floor((x - w / 2) / SIZE); a * SIZE < x + w / 2; a++) for (let b = Math.max(0, Math.floor((y - h / 2) / SIZE)); b < all && b * SIZE < y + h / 2; b++) {
      const key = `${z}/${a}/${b}`; wanted.add(key); let img = seen.get(key)
      if (!img) { img = Object.assign(new Image(SIZE, SIZE), { alt: '', draggable: false, src: SOURCES.tile(z, (a % all + all) % all, b) }); seen.set(key, img); layer.append(img) }
      img.style.transform = `translate(${Math.round(a * SIZE - x + w / 2)}px,${Math.round(b * SIZE - y + h / 2)}px)`
    }
    for (const [key, img] of seen) if (!wanted.has(key)) { img.remove(); seen.delete(key) }
  }
  const tell = () => moved({ ...CORE.round5(CORE.globe({ x, y }, z)), z }), zoom = by => { const to = Math.max(3, Math.min(19, z + by)); x *= 2 ** (to - z); y *= 2 ** (to - z); z = to; draw(); tell() }
  layer.onpointerdown = e => { if (e.button) return; from = { x: x + e.clientX, y: y + e.clientY, id: e.pointerId }; layer.setPointerCapture(e.pointerId) }
  layer.onpointermove = e => { if (from?.id !== e.pointerId) return; x = from.x - e.clientX; y = from.y - e.clientY; draw() }
  layer.onpointerup = layer.onpointercancel = e => { if (from?.id === e.pointerId) { from = null; tell() } }
  box.onkeydown = e => { const to = { ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, -40], ArrowDown: [0, 40] }[e.key]; if (to) { x += to[0]; y += to[1]; draw(); tell() } else if (e.key === '+' || e.key === '-') zoom(e.key === '+' ? 1 : -1); else return; e.preventDefault() }
  new ResizeObserver(draw).observe(box)
  return box
}
