// The shading of the cards, the tabs and the background: lighter at the top left, darker at the bottom right.
// css/tabs.css holds how light and how dark. This is the box that says where it shows and how strong it is.
const SHADE = (() => {
  const places = { off: LANG('Off'), back: LANG('Background'), cards: LANG('Cards and tabs'), both: LANG('Both') }, KEY = 'aftp-shade', LEAST = 1, MOST = 5;
  let now = { where: 'both', times: 5 };
  try {
    const kept = JSON.parse(localStorage.getItem(KEY));
    if (Object.hasOwn(places, kept?.where) && kept.times >= LEAST && kept.times <= MOST) now = { where: kept.where, times: kept.times };
  } catch {}

  const known = {};                          // the numbers that were read before

  // how much white and how much black there is at the two corners of a color (red, green, blue). place: 'card' (tabs too) or 'desk', the background
  function on(place, [r, g, b]) {
    if (now.where !== 'both' && now.where !== (place === 'card' ? 'cards' : 'back')) return [0, 0];
    const kind = .3 * r + .59 * g + .11 * b > 128 ? 'light' : 'dark';
    const name = `--shade-${kind}-${place}`;
    known[name] ??= getComputedStyle(document.documentElement).getPropertyValue(name).match(/[\d.]+/g).map(Number);
    const [lit, dim, mostLit, mostDim] = known[name];
    const far = (now.times - LEAST) / (MOST - LEAST);
    return [lit + (mostLit - lit) * far, dim + (mostDim - dim) * far];
  }

  // the shading itself, from corner to corner: white that fades out just past the middle, then black that comes in
  const stops = ([lit, dim]) => [[0, 255, lit], [.55, 255, 0], [.55, 0, 0], [1, 0, dim]];
  const css = much => `linear-gradient(${LANG.rtl ? 225 : 135}deg, ${stops(much).map(([at, ink, a]) => `rgba(${ink}, ${ink}, ${ink}, ${a}) ${at * 100}%`).join(', ')})`;
  // the same for a drawing, in the box l, t, r, b
  function svg(id, much, { l, t, r, b }) {
    const x = (l + r) / 2, y = (t + b) / 2, half = (r - l + b - t) / 4;
    return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x - half}" y1="${y - half}" x2="${x + half}" y2="${y + half}">`
      + stops(much).map(([at, ink, a]) => `<stop offset="${at}" stop-color="rgb(${ink}, ${ink}, ${ink})" stop-opacity="${a}"/>`).join('') + '</linearGradient>';
  }

  // the box: a list for where it shows, and a slider with its number for how strong it is
  function box(select, slider, says) {
    select.replaceChildren(...Object.entries(places).map(([value, name]) => new Option(name, value)));
    Object.assign(slider, { min: LEAST, max: MOST, step: .5 });
    const tell = () => {
      select.value = now.where; slider.value = now.times; slider.disabled = now.where === 'off';
      says.textContent = slider.ariaValueText = now.times + '×'; slider.style.setProperty('--far', (now.times - LEAST) / (MOST - LEAST));
    };
    const change = () => {
      now = { where: select.value, times: +slider.value }; tell();
      try { localStorage.setItem(KEY, JSON.stringify(now)); } catch {}
      dispatchEvent(new Event('shade'));      // js/tabs.js paints again
    };
    select.addEventListener('change', change); slider.addEventListener('input', change); tell();
  }
  return { on, css, svg, box };
})();
