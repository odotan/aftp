# Lost and Found, a try-out

An app that someone has before they lose something. It knows where they were during the day. When something is gone, it compares that day with what others found, on the phone itself. The day, the finds and the people in this try-out are made up. It asks for no permission, has no server, saves nothing and sends nothing (`connect-src 'none'` in `index.html`).

Plain HTML, CSS and JavaScript, with nothing to install or build.

- `core.js`: the rules. What a find shows to others (a square of 100 m, a quarter of an hour, the kind, the color and the question), and which finds fit a day: only those found after someone came by, close to where they were. No screen, no network.
- `day.js`: the made-up day and finds, and the questions that a finder can pick from.
- `screens.js`: everything that's shown. Whoever tries it plays both phones: the one who lost something and the one who found it.
- `style.css`: every color and shape. Plum Wine and Gold, a palette on Media.io (2B0F1D 5B1F3B 8C2F5A D2A24C F6E6C8).
- `lang/`: `lang.js` and `lang.css` are the site's own shared part, copied from `../lang/`, and beside them the app's ten translations.
- With `?part` the app is a part of the page around it, like its tab on aftpeople.net. It tells that page `height`, `top` and `holds`.
- `PLAN.md`: what real use needs. None of it is built.
- A new version: the number stands in `screens.js` (VERSION) and after `?v=` in `index.html`, with an entry in `CHANGELOG.md`.

## Tests
- `node --test tests/core.test.cjs`: what others see, and what fits.
- `node tools/lang.mjs`: every sentence in every language.
