# Automatic for the People

The website of Automatic for the People, a place to bring ideas to life together: https://aftpeople.net

It's a first draft. Nothing on it takes money, makes coins, signs anyone up or sends anything.

## How it's put together

Plain HTML, CSS and JavaScript. There's nothing to install or build, and nothing is loaded from other sites: open `index.html`, or let GitHub Pages serve this folder as it is.

- `index.html`: every page. They're cards in one deck, all the same size.
- `css/tabs.css`: colors, type, the tabs and the cards. `css/inside.css`: what's on the cards.
- `js/tabs.js`: opening, swiping and the arrow keys. `js/inside.js`: finding a project and the examples. `js/drawings.js`: every drawing.
- `fonts/`: [Familjen Grotesk](https://github.com/googlefonts/Familjen-Grotesk), at commit `de7dfe09f6014e43bfad3724ac4a07b95972763c`, packed as woff2. Its license is in `fonts/OFL.txt`.
- `CNAME`: the domain that GitHub Pages serves the site on.

## Adding a project

Add a `<section class="sheet project COLOR" id="..." data-name="..." data-mark="..." data-line="...">` to `index.html`, after the ones that are there. It can then be found, swiped to and opened. `COLOR` is the page's own background: deep, night, violet, green, amber, coral or sky. Projects next to each other should get different ones. The other projects show as S-shaped edges on the bar, before and after the open one, as many as fit. Your idea, the plus, is the first section: its tab always stands at the left end, and in the list it comes last.

## Versions

Every change gets a new version, shown at the foot of the first page, and an entry in `CHANGELOG.md`. The same number goes after `?v=` on the style sheets and scripts in `index.html`, so that browsers fetch the new ones.
