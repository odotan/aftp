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
- Shawarma places aren't written one way on the map: `cuisine=shawarma` isn't in the wiki, which points to kebab. So the app looks in the name and in the cuisine, in several scripts. A shawarma place whose entry says neither is missed.

## Reviews and stars
- Google Places: stars and reviews come at 40 USD per 1,000 searches after 1,000 free ones a month (Nearby Search, Enterprise + Atmosphere). They may not be stored (only the place's id), and on a map only a Google map. Credit to Google and to each author. Needs a key and a payment method.
- Open Reviews (Mangrove): free, open, signed by the writer. A count from January 2023 had 660 reviews in all, 18 of them written on a food map, mostly around Switzerland and Flanders; in March 2024 25 to 75 more came each month. So most places have none.

## Prices
- OpenStreetMap stores no menu prices; `website:menu` is only a link.
- Delivery apps show prices, but Wolt's terms, for one, call scraping "strictly forbidden", and delivery prices can differ from those at the counter.
- Open Prices (Open Food Facts) collects prices with a photo as proof, but for products in shops; nothing on its page covers restaurant dishes.
- So: people write what they paid. In 0.1.0 it stays on the phone and travels to friends in a link.

## On an iPhone
Safari clears what a page keeps after seven days of use without a visit, except for a page on the home screen (WebKit). A page on the home screen has its own store, apart from Safari's, so prices should be added there from the start, and a friend's link is pasted there.

## Pages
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
