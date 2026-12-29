# Get Shawarma

A page that finds the shawarma places around you and sorts them by distance, price, quality and reviews. No account, nothing to install.

It's online at https://aftpeople.net/shawarma/. This folder is the whole app and works on any web server with https (phones give the location to https pages only).

- `core.js` knows and decides, with no screen and no network. `sources.js` is the only file that asks anyone for anything. `screens.js` draws. `style.css` holds every color and shape.
- `lang/`: `lang.js` and `lang.css` are the site's own shared part, copied from `../lang/` (a test says when they differ), and beside them the app's ten translations.
- `tests/`: `node --test tests/core.test.cjs`, `node tools/lang.mjs` (every sentence in every language) and `python3 tests/play.py` (plays the app in WebKit, with `stub.js` answering in place of the services). `tests/read.html` sends a photo to the live server and shows what was read, as it comes.
- A new version: the number stands in `screens.js` (VERSION) and after `?v=` in `index.html`, with an entry in `CHANGELOG.md`.
- `FINDINGS.md`: where places, prices and reviews can come from, with the pages it was read on.

## Where things come from
- **Places:** OpenStreetMap, through Overpass at private.coffee. An answer is kept on the phone for a week.
- **Towns while someone types:** GeoNames, CC BY 4.0, in `towns/`: one list for each script, made by `tools/towns.py`. A list is fetched when its first letter is typed, and nothing that's typed is sent. A street, or a town that isn't in a list, is asked at OpenStreetMap's search, and only when someone presses the button.
- **Made-up prices:** where nobody has added a price, the app shows one to try it with. Each is marked as not real, stands below all real ones, and is never kept, sent or shared. `TESTS` in `screens.js` takes them all away.
- **Reviews:** Open Reviews (Mangrove). Only reviews whose signature fits their words are shown.
- **Prices and marks:** what people add on their own phone. "Send my prices" puts them into a link; whoever opens it gets them. The newest price counts, and one over 60 days old is red.
- **Quality** is the average of your own marks and those of friends who sent you theirs. **Reviews** is the average of the open reviews.

- **Prices that everyone sees**: `../server/prices.js`, a part of the site's own server. Kept there: place, dish, form, price, currency and day. A place counts only if the map has it as a shawarma place, or if it was added and confirmed.
- **New places**: `../server/spots.js`. Someone adds a place, the site's administrator gets an e-mail with every one that waits, and the page behind its link has Approve and Decline for each. Nobody else sees a place before that, and the same page takes it off again later. Three a day for one person, none within 30 metres of one that is there, and gone after 30 days without an answer.
- **Prices from a place's own website** stand in `sites.js`, each with its page and the day it was seen. They're read by hand, and only where the page itself says the price. Delivery, review and directory sites aren't used.
- **A photo of a menu** is read by an open model, Gemma 4, that Cloudflare runs. When it can't, a second one is asked, Mistral Small 3.1. The free share for a day is counted, and reading stops before it's used up, so it costs nothing.

Which shared price counts: everyone who said the same one counts together, and a word loses half its weight in 60 days. Three people who say a price is wrong hide it. One that is four times higher or lower than what's usual around there waits for a second person.

## What leaves the phone
A spot rounded to about 100 m and a distance, to private.coffee and Open Reviews. A typed town, to OpenStreetMap's search. The page's own Content-Security-Policy allows no other address, and a test holds the two lists together. Prices leave in a link that someone sends, and to the site's server when someone shares them, with the place and the day. That server hears only which squares of about 25 km someone looks at. A place that someone adds for everyone goes there too, with its name and spot. The photo goes to Cloudflare to be read. It's drawn again before that, smaller, so what the camera wrote into the file, like the spot, stays behind. To count, the server tells people apart for one day by a scrambled form of their internet address, with a key that's thrown away the next day.

## Not in it yet
Writing an open review, a name.
