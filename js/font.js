// The font of every card. It loads first, so a font chosen on an earlier visit is there from the start.
const FONT = (() => {
  const all = ['Nunito', 'Familjen Grotesk', 'Inter', 'Outfit', 'Space Grotesk', 'Fraunces'], KEY = 'aftp-font';      // the first one is the site's own
  const set = name => document.documentElement.style.setProperty('--font', `"${name}"`);
  let now = all[0];
  try { const kept = localStorage.getItem(KEY); if (all.includes(kept)) now = kept; } catch {}
  if (now !== all[0]) set(now);

  // fills a select with the fonts, and changes every card when one is chosen
  function box(select) {
    select.replaceChildren(...all.map(name => new Option(name, name)));
    select.value = now;
    select.addEventListener('change', async () => {
      const name = now = select.value;
      try { localStorage.setItem(KEY, name); } catch {}
      try { await Promise.all([400, 700].map(w => document.fonts.load(`${w} 20px "${name}"`))); } catch {}
      if (now !== name) return;                                 // another one was chosen meanwhile
      set(name); dispatchEvent(new Event('resize')); dispatchEvent(new Event('font'));      // the tabs measure their names again, and an app inside its card takes the font too (js/app.js)
    });
  }
  return { box };
})();
