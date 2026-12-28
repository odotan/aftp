# Shawarma near you

A page that finds the shawarma places around you and sorts them by distance, price, quality and reviews. No account, no server of its own, nothing to install.

It's online at https://aftpeople.net/shawarma/. This folder is the whole app and works on any web server with https (phones give the location to https pages only).

- `core.js` knows and decides, with no screen and no network. `sources.js` is the only file that asks anyone for anything. `screens.js` draws. `style.css` holds every color and shape.
- `lang/`: `lang.js` and `lang.css` are the site's own shared part, copied from `../lang/` (a test says when they differ), and beside them the app's ten translations.
- `tests/`: `node --test tests/core.test.cjs`, `node tools/lang.mjs` (every sentence in every language) and `python3 tests/play.py` (plays the app in WebKit, with `stub.js` answering in place of the services).
- A new version: the number stands in `screens.js` (VERSION) and after `?v=` in `index.html`, with an entry in `CHANGELOG.md`.
- `FINDINGS.md`: where places, prices and reviews can come from, with the pages it was read on.

## Where things come from
- **Places:** OpenStreetMap, through Overpass at private.coffee. An answer is kept on the phone for a week.
- **Reviews:** Open Reviews (Mangrove). Only reviews whose signature fits their words are shown.
- **Prices and marks:** what people add on their own phone. "Send my prices" puts them into a link; whoever opens it gets them. The newest price counts, and one over 60 days old is red.
- **Quality** is the average of your own marks and those of friends who sent you theirs. **Reviews** is the average of the open reviews.

## What leaves the phone
A spot rounded to about 100 m and a distance, to private.coffee and Open Reviews. A typed town, to OpenStreetMap's search. The page's own Content-Security-Policy allows no other address, and a test holds the two lists together. Prices leave only in a link that someone sends.

## Not in it yet
Prices that reach everyone by themselves, photos of the menu, writing an open review, a name.
