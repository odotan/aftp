# What it uses from others
No libraries.
- `lang/lang.js`, `lang/lang.css`: the site's own shared language part, from `../lang/`.
- `nunito.woff2`: Nunito, github.com/googlefonts/nunito, SIL Open Font License 1.1 (`nunito.OFL.txt`); Latin letters only, other scripts use the phone's own.
- `towns/`: names and places of towns from GeoNames, geonames.org, CC BY 4.0, by way of geonamescache 3.0.2 (MIT, github.com/yaph/geonamescache), whose checksum stands in `tools/towns.py`. Names were sorted out by script, and small towns left out.
- Colors: Rustic Parchment, F5ECDD E1D2B8 C2A67E 806044 3A2B21, https://www.media.io/color-palette/beige-brown-color-palette.html
- The way open reviews are asked for and signed follows mangrove-reviews 0.17.1 (Apache-2.0, gitlab.com/open-reviews/mangrove); no code taken.
- Services: overpass.private.coffee, api.mangrove.reviews, nominatim.openstreetmap.org. Terms: FINDINGS.md.
