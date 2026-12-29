# Where places, reviews and prices can come from
Read 2026-12-28. "Saved copy" marks a page read as stored a little earlier.

## In short
Places: free. Reviews: free ones are few; Google's cost money and stay Google's. Prices: many shops and delivery apps show their own, but no free list of them may be reused, so people have to add them.

## Places
| Source | What it allows | Cost | Has prices or reviews |
|---|---|---|---|
| OpenStreetMap | any use, with "OpenStreetMap contributors" and the ODbL named and linked | free | no; at most a link to the menu |
| Overture Maps places (about 88 million) | permissive licenses, mostly CDLA 2.0 | free, but a big download: needs a server or a cut-out per city | no |
| Foursquare Open Source Places | Apache 2.0 | free download | no |

How to ask OpenStreetMap from a phone:
- overpass-api.de is not meant as the backend of an app ("Setting up an app for more than just OSM mappers and relying on the public instances as backend" is on its list of problems).
- overpass.private.coffee: "Feel free to use our service in any project, there is no rate limit in place", with word in advance for a large scale project. So this one is used. If many people come: tell them first, or make our own cut-out.
- Overpass sends the header that lets a web page ask it (its author's own answer).
- Nominatim (a typed town): at most 1 request a second for all users together, no search while typing, results kept, credit shown. Fits a search on pressing a button; not many users.
- So the suggestions while someone types come from a list in the app, made from GeoNames (CC BY 4.0): towns from 15,000 people everywhere and smaller ones in some countries, in seven scripts.
- The map for picking a spot comes from tile.openstreetmap.org. Its rules allow pages where people look at the map themselves, with the credit in view, and nothing asked for ahead of time. So only the pictures in view are asked for, and only once someone opens that map.
- Shawarma places aren't written one way on the map: `cuisine=shawarma` isn't in the wiki, which points to kebab. So the app looks in the name and in the cuisine, in several scripts. A shawarma place whose entry says neither is missed.

## Reviews and stars
- Google Places: stars and reviews come at 40 USD per 1,000 searches after 1,000 free ones a month (Nearby Search, Enterprise + Atmosphere). They may not be stored (only the place's id), and on a map only a Google map. Credit to Google and to each author. Needs a key and a payment method.
- Open Reviews (Mangrove): free, open, signed by the writer. A count from January 2023 had 660 reviews in all, 18 of them written on a food map, mostly around Switzerland and Flanders; in March 2024 25 to 75 more came each month. So most places have none.

## Prices
- OpenStreetMap stores no menu prices; `website:menu` is only a link.
- Delivery apps show prices, but Wolt's terms, for one, call scraping "strictly forbidden", and delivery prices can differ from those at the counter.
- Wolt, in its terms for one of its countries, also forbids to "collect, use, copy, or transfer any information obtained from the Wolt Service" without its consent. A large restaurant guide there forbids copying and robots. Two more delivery apps' terms couldn't be opened, so nothing is taken from them either.
- Google Places has no prices of dishes, and Google's terms forbid collecting and keeping what its maps show.
- A place's own website often has its menu with prices, meant to be seen by anyone. That's the one free source, one place at a time.
- Open Prices (Open Food Facts) collects prices with a photo as proof, but for products in shops; nothing on its page covers restaurant dishes.
- So: people write what they paid. In 0.1.0 it stays on the phone and travels to friends in a link.

## Reading a photo of a menu
- On the phone itself: Tesseract 5 found almost nothing on a photographed French kebab menu. On a made-up Hebrew one it got the dishes, and most prices wrong (42 became 2), so it isn't used.
- Models that Cloudflare runs: 10,000 neurons a day are free. On the free plan more is refused; on a paid plan it costs $0.011 for each 1,000. So the server counts for itself and stops at 9,000. A menu takes at most about 95 with Gemma 4 26B (Apache 2.0), which leaves room for about 95 a day.
- Cloudflare says it doesn't train on what's sent to the models, and doesn't keep it.

## On an iPhone
Safari clears what a page keeps after seven days of use without a visit, except for a page on the home screen (WebKit). A page on the home screen has its own store, apart from Safari's, so prices should be added there from the start, and a friend's link is pasted there.

## Pages
- https://developers.cloudflare.com/workers-ai/platform/pricing/, https://developers.cloudflare.com/workers-ai/platform/errors/ and https://developers.cloudflare.com/workers-ai/platform/data-usage/
- https://wiki.openstreetmap.org/wiki/Overpass_API (saved copy)
- https://dev.overpass-api.de/overpass-doc/en/preface/commons.html
- https://help.openstreetmap.org/questions/15990/api-js-cross-domain-problem/
- https://operations.osmfoundation.org/policies/nominatim/
- https://osmfoundation.org/wiki/Attribution
- https://wiki.openstreetmap.org/wiki/Key:cuisine and https://wiki.openstreetmap.org/wiki/Tag:cuisine=kebab
- https://wiki.openstreetmap.org/wiki/Key:website:menu
- https://docs.overturemaps.org/guides/places
- https://docs.foursquare.com/data-products/docs/places-os-data-schema
- https://developers.google.com/maps/billing-and-pricing/pricing
- https://developers.google.com/maps/documentation/places/web-service/policies (saved copy, October)
- https://wiki.openstreetmap.org/wiki/Open_Reviews_Association
- https://source.mapcomplete.org/elgaard/MapComplete/raw/branch/develop/Docs/Reasonings/ReviewAnalysis.md
- https://explore.wolt.com/en/srb/terms
- https://openfoodfacts.github.io/open-prices/add-a-price
- https://bugs.webkit.org/show_bug.cgi?id=209501 (found in a search, not opened)

## Who says what is true: later
For now one administrator confirms new places. The plan is that people do it: whoever is there says that a place or a price is right, and the more who say so, the more prominent it gets, a bit like testing two versions against each other to see which one holds.
- `server/spots.js` is ready for that: everyone who says that a place is there, or isn't, has a line of their own in `confirms`, and the administrator's is one of them. Two people who add the same place count as two lines already.
- Prices have it in part: `current()` in `server/prices.js` weighs how many said the same and how long ago.
- What's missing: a button on the place itself, how many lines make a place show, and what someone's earlier right answers are worth. The server tells people apart for one day only, so the last one needs an account or a key on the phone.

## Prices on the places' own websites (2026-12-29)
In the first region, 12 places name a website of their own on the map, fewer than one in ten. Three of those show shawarma prices as text, and they are in `sites.js`.
- No prices on the page: yoni71.co.il, dabush.co.il (says that the price in the restaurant counts), viennahotel.ps.
- No shawarma in a pita, rolled up or on a plate: m25meat.co.il, rubenisrael.co.il, lazaward.ps (a salad only).
- Couldn't be reached: shemesh-rg.co.il, tabon.co.il, zinc.ps.
- Left out, as they are ordering or directory sites: order.plweb.online, moshiko.rest.co.il, karmieli.co.il, israelbusinessguide.com. Prices for delivery can be higher than at the counter.
- Prices, but no place on the map yet: menu.tafryt.co.il/cca109, laffa.co.il/menu, shawarmahatzelaadom.com/menu-prices.
So websites give few prices. Photos of the menu, taken by people who eat there, reach every place.
