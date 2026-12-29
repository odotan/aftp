# Automatic for the People

The website of Automatic for the People, a place to bring ideas to life together: https://aftpeople.net

It's a first draft. Its pages take no money and make no coins. Jonemo, Cards, ANY OS and the hiu.sh game run from their own addresses, inside their tabs.

## How it's put together

Plain HTML, CSS and JavaScript. There's nothing to install or build: open `index.html`, or let GitHub Pages serve this folder as it is. Eight things come from other places: the projects that people posted from api.aftpeople.net (see Posting projects), and, each when its card is opened, Jonemo from jonemo.com, Cards from cards.aftpeople.net, the hiu.sh game from hiu.sh, ANY OS from any.network, new things from Wikipedia for the Generator, the work on a project from GitHub when its card is opened, and offered changes from GitHub and jsDelivr on the page for trying them.

- `index.html`: every page. They’re cards in one deck, all the same size.
- `lang/`: the site in eleven languages, and the menu to pick one. See Languages.
- `css/tabs.css`: colors, type, the tabs and the cards. `css/inside.css`: what's on the cards.
- `js/tabs.js`: opening, swiping and the arrow keys, the address of every card, and the language globe in its corner. `js/inside.js`: finding a project and the examples. `js/drawings.js`: every drawing.
- `js/app.js`: a project's app, at work inside its own card, between a short description and the rest of the page. The empty box with class `whole` stands where it belongs, and says where its site is and what it may ask for. An app that says how high it is (`postMessage`: `height`, `to`, `top`) has class `tall`: then it's a part of the page, see-through, with no scroller of its own, and one of this site takes the card's font. When it needs a whole screen (`screen`), as ANY OS does once it's open, it stands as the others do. One with class `round` is as big as the room under the words. Every other one is a bit lower than the card, and its sign makes it fill the card. Browsers keep what such a frame saves apart from the site's own address, so ANY OS brings its login over by itself (ODOTAN/ANY.network, `os/js/bring.js`). `js/carry.js`: Jonemo's circle outside its frame, when it falls in and when it floats.
- `js/posted.js`: how a posted project's page is made, and a visitor's own draft too. The words go in as plain text, never as code. The newest list is kept in the browser (`aftp-posted`), so that tabs are there at once.
- `js/aside.js`: a visitor's own projects that nobody else can see, because they were taken down or never taken. They have no tab, and wait in a small part of the last card (`aftp-aside`), to change, post again or delete.
- `js/draft.js`: a visitor's own idea. The form on the last card makes a page with a tab, `#my-idea`, that only this browser shows (`aftp-idea`) until it's posted.
- `js/account.js`: signing up and in, posting, and what's new. Every question to the server is in this file. It keeps in the browser that someone is signed in (`aftp-visit`) and how their projects stood last time (`aftp-seen`).
- `js/build.js`: the button Build it with your AI on every project. It copies what the page says, with a few lines on how to begin, for people to paste into an AI of their own. This site asks no AI anything. A project with open code also has Offer a change, a short guide that folds open: copy it on GitHub, change the copy, try it, send it in as a pull request.
- `js/talk.js`: Talk on WhatsApp, a button on every project. It opens the visitor's own WhatsApp with the site's bot. The number stands in this one file, and while it's empty nothing shows. `talk/` is a page of its own that any app can link to: `/talk/#PROJECT`. It opens the same chat, so an app never has to know the number. The bot is in `whatsapp/`, see its own README.
- `js/work.js`: the work on a project with open code, on its page: what's asked for (open issues), what's being worked on (issues given to someone, and pull requests) and what went in last (commits). It asks GitHub's open data, with no key, when the card is opened, and keeps the answer for ten minutes. A title only shows when the project's own people wrote it or gave it to someone; the rest is only counted. Without an answer the page simply doesn't have it.
- `try/`: a page of its own, to try such a change before the yes. `/try/#WHO/WHAT` lists a project's open pull requests, and `/try/#WHO/WHAT/7` shows the page with number 7 in it, and as it is now. It reads GitHub's open data with no key, and the files from cdn.jsdelivr.net at that one commit. Anybody can offer a change, so the page runs in a sandboxed frame with no address of its own: it can't reach what the site keeps in the browser or the pages around it, and a content policy lets it load only its own files and send nothing. It shows web pages, not a server or a device's software, and says when a change touches those. How it looks says nothing about how safe its code is. Only the open code that the site's projects link to can be opened here. The answer is given on GitHub.
- `js/likes.js`: how many people like each project and how many added its tab, and the like button at the foot of a project. One like for each account. A pin counts under Most added when someone who is signed in presses it. The numbers are also kept in the browser (`aftp-counts`, `aftp-liked`).
- `js/rules.js`: what a project may hold (see Posting projects), and the list of the site's own projects that can be liked.
- `js/looks.js`: a project that came from the Generator keeps the idea's code, and with it its logo and picture, drawn in colors that go with its card. The words are always the ones that were posted.
- `js/dress.js` and `css/dress.css`: the panel that changes a page's look: its font, a ready color scheme, or its colors one by one. Reset puts the look back to how it started, and Undo goes back one step at a time. A made-up idea starts with a font and a scheme of its own. A look is one short text, checked by `RULES.worn` in `js/rules.js`, on the page and again on the server: only fonts from its list, only real colors, and never words that are hard to read.
- `js/alone.js`: an app without this site around it. Every project with an app has the button at its foot. Its menu opens the app in a new tab of the browser, or shares its short link, like `aftpeople.net/he/shawarma-app`, which shows a preview in that language.
- `js/generator.js` and `css/generator.css`: the Generator, a page that invents a project. It has no tab: a button on the last card, or on the first one, leads to it (`data-loose` in `index.html`). The sign on its button makes the next one; a reload keeps the same one. An idea is a short code, so `/?idea=CODE#generator` opens the same idea for anyone. The rest is fetched when the tab is first opened: `generator-things.js` and `generator-shapes.js` are the stock of words, `generator-ideas.js` makes the text, `generator-art.js` draws, `generator-icons.js` and `generator-colors.js` hold the icons and color schemes. Its page is made like every other project's, with one background. Each idea brings its own color scheme, and while the card is open its tab has those colors too (`TABS.wear`); otherwise the tab is azure. It asks English Wikipedia for new things, with no key and nothing about the visitor. What comes back goes in as plain text, after a filter. Without it the Generator uses its own stock.
- `licenses/`: the Generator's icons are from [phosphor-icons/core](https://github.com/phosphor-icons/core) at commit `2b75f3a` (MIT) and [Templarian/MaterialDesign](https://github.com/Templarian/MaterialDesign) at commit `2424e74` (Apache 2.0). Its color schemes are top palettes of ColourLovers.com, by way of [mattdesl/nice-color-palettes](https://github.com/mattdesl/nice-color-palettes) at commit `f4e70f2` (MIT).
- `js/update.js`: the page refreshes itself when a newer version is online, after a countdown that can be cancelled, and never over something that would be lost. An app in a tab tells it with `{ holds: true }` or `{ holds: false }`.
- `css/fonts.css` and `js/font.js`: the fonts, and the box that changes them.
- `js/shade.js`: the shading of the cards, the tabs and the background, and the box that changes it.
- `shawarma/`: Get Shawarma, an app and a page of its own at `/shawarma/`, with its own words in eleven languages. It asks OpenStreetMap (at private.coffee) and Open Reviews for places and reviews, and keeps your own prices on the phone. Prices that everyone shares, typed or read from a photo of the menu, are in `server/prices.js`. See its own README.
- `parking/`: Parking, a try-out of the app inside its tab and at `/parking/`, with its own words in eleven languages. The trip, the spots and the people in it are made up; it asks for nothing and sends nothing. See its own README.
- `lost-and-found/`: Lost and Found, a try-out of the app inside its tab and at `/lost-and-found/`, with its own words in eleven languages. The day, the finds and the people in it are made up; it asks for nothing and sends nothing. See its own README.
- `cards/`: Cards, an app that turns a phrase into a wallet, with a card for each coin. It’s served at an address of its own, cards.aftpeople.net, by the program in `server/`, so that nothing on this site can read what it keeps in a browser. `aftpeople.net/cards/` leads to its tab. See its own README.
- `open/`: a small page of its own, for the People and Apps widget on the iPhone, which can only open web links. `/open/#mail=ADDRESS` goes on to Mail and `/open/#tel=NUMBER` to Phone. What stands after the # never leaves the browser, and the page saves nothing.
- `fonts/`: Nunito, Familjen Grotesk, Inter, Outfit, Space Grotesk and Fraunces, from [google/fonts](https://github.com/google/fonts) at commit `d50d12f162efc7bde4ce60f64b03949c56c9f317`, cut down to Latin letters and packed as woff2. Each one's license, the SIL Open Font License, is beside it.
- The other fonts in `fonts/` are the ones that a project can wear. They're the unchanged Latin files of [Fontsource](https://github.com/fontsource/fontsource), version 6.0, which come from Google Fonts. Each one's license, the SIL Open Font License, is beside it. A browser only fetches the ones that a page wears.
- `song/`: Human Shazam (a working name), an app and a page of its own at `/song/`, with its own words in eleven languages. It names a hummed tune on the phone itself and sends nothing. Its own README says how.
- `he/`, `es/` and the other nine languages: short links that open a project in that language, like aftpeople.net/he/shawarma, with a preview in it too. `node tools/links.mjs` writes them from `index.html` and `lang/`; nothing in them is changed by hand. Their pictures are `pictures/link*.png`.
- `link-preview.png`: the picture that shows when someone sends the link. When it changes, change the version after it in `index.html` too, so that apps fetch the new one.
- `CNAME`: the domain that GitHub Pages serves the site on.

## Posting projects (`server/`)

A small program that lets people post projects. It runs as a Cloudflare Worker at api.aftpeople.net.

- `server/worker.js`: what can be asked, and the one place that sends an e-mail. It can only go to the address in the secret `MAIL_TO`, which is typed into Cloudflare and never stands here. Nobody who posts is asked for an e-mail address.
- `server/store.js`: where the projects are kept, a small SQLite database in one Durable Object. It's the only file that knows how, so they can move somewhere else later, such as to a place with no company in the middle.
- `server/passkey.js`: signing up and in with a passkey, checked with the built-in crypto and no library.
- `server/look.html`: the page behind the e-mail's link, with Approve and Decline. Opening it changes nothing. A yes only counts for the words that were on it.
- `server/prices.js`: the shared prices of Get Shawarma, in a database of its own, and the reading of a photographed menu by an open model on Cloudflare. It keeps no photo and no person. It counts what it uses of the free share for each day and stops before the end. When the models can't be reached, only the reading stops.
- `server/spots.js`: the places that people add to Get Shawarma. They wait until the administrator approves them, on the same page as the projects. The first new one sends an e-mail at once, and those that come within the hour after it go together in the next.
- `server/cards.js`: hands out the files in `cards/`, at cards.aftpeople.net only. It keeps nothing.
- `js/rules.js`: what a project may hold. The page and the server both check with this one file, and both stop a wallet's words and private keys. A project can also name its open code: only an address on GitHub is taken, and it's kept in one form, `https://github.com/WHO/WHAT`.
- `server/wrangler.jsonc`: the settings. `npx wrangler dev -c server/wrangler.jsonc` runs it on your own computer, once the line `"ai"` is taken out: Cloudflare's models only run at Cloudflare. Its only tool is Cloudflare's own wrangler, at one exact version, with a checksum for every package in `package-lock.json`.

## Languages

`lang/lang.js` picks the visitor's language from their browser, shows the site in it and has the menu to change it. What someone picks is kept in their browser (`lang`), and a link with `?lang=es` opens in that language for one visit. Hebrew and Arabic run from right to left, and the whole deck is then a mirror image.

- The English sentence itself is the key. In the page nothing is needed: `LANG.page()` goes through it once. In a script it's `LANG('Pin {name}', { name })`.
- `lang/es.js` and the others hold every sentence in one language. `node tools/lang.mjs` reads the pages and scripts, and says which sentences are missing or not used any more. A sentence that isn't there stays English. `node tools/lang.mjs --list` writes them all.
- What people post stays in the words they wrote, in its own direction. The Generator makes up its ideas in English, and says so.
- `lang.js` and `lang.css` are made for more than one site, so nothing in them is about this one: `lang/README.md`.

## Adding a project

Add a `<section class="sheet project COLOR" id="..." data-name="..." data-mark="..." data-line="..." data-state="...">` to `index.html`, after the ones that are there and before Your idea. It's then in the list of all projects, and can be found and opened. `data-state` says in a few words how far it is. `COLOR` is one of the pairs under Colors, and projects next to each other should get different ones. A project that gets a new name can keep its old `id` in `data-was`, so that old links still open it and a search still finds it. Add its `id` to `ours` in `js/rules.js` too, so that people can like it.

## Tabs

A pinned project has a tab, on every visit. Pinning and unpinning works at once, on the project's own page and in the list of all projects. A project that isn't pinned has a tab only while it's open. Pins are kept in the visitor's own browser (`aftp-pins`).

Every tab but the first and the last can be moved: with a mouse by dragging it, with a finger by holding it for a moment first, and with Shift and an arrow key when it has the keyboard. The order stays in that browser (`aftp-order` says that it's someone's own). The page with all projects has a way back to the usual order. Someone who hasn't pinned anything yet sees the projects with `data-start`.

The platform's tab is the first one, in the top left corner, and Your idea, the plus, is the last section, so its tab always fills the top right corner. The open card's tab is wide, with its mark and name on its left. The ones before it are small on its left, the ones after it small on its right, and they show only their mark. The platform's tab keeps its name while another one is open, where there's room. A tab never gets narrower than `--strip`: when they don't all fit, the row scrolls sideways, and goes dark under an arrow where there's more.

A section with `data-loose` has no tab of its own. It belongs to the platform's, like the list of all projects (`#projects`), What this is (`#vision`), Your account (`#you`) and the house rules (`#rules`).

## Colors

Each project's card (`--sheet`) and the background around the deck when it's in front (`--desk`) are a pair from Sanzo Wada's *A Dictionary of Color Combinations* (Japan, 1933-34). The values are from Matt DesLauriers' and Dain M. Blodorn Kim's [open data](https://github.com/mattdesl/dictionary-of-colour-combinations), version 1.0.2.

| Card | Color | Background | Combination |
| --- | --- | --- | --- |
| Your idea (`violet`) | Blue Violet `#6450A1` | Cameo Pink `#E0B3B6` | 116 |
| Jonemo and Cards (`jonemo`) | Base light blue `#C8D3EA` | Base blue `#1C2840` | Jonemo's own two blues |
| Posted projects (`blue`) | Blue `#006EB8` | `#CDB380` | none |
| Generator (`azure`) | Azure `#00B4FC` | `#17F9FF` | see `css/tabs.css` |
| Posted projects (`yellow`) | Yellow `#FFF200` | `#F9C1CE` | see `css/tabs.css` |
| ANY network (`forest`) | `#005236` | Ivory Buff `#EBD3A2` | 94, its green a little greener |
| hiu.sh (`raspberry`) | Pomegranate Purple `#B71F57` | Cobalt Green `#96D1AA` | 271 |
| ANY OS (`os`) | `#17BEBB` | `#FFCA7A` | Peachy Aquarium |
| Posted projects (`madder`) | Madder Brown `#762C19` | Cinnamon Buff `#FDC57E` | 323 |
| thanx (`petrol`) | `#1F3C44` | `#3BB2B8` | Terracotta Surf |
| Lost and Found (`plum`) | `#36082E` | Turquoise Green `#B5DECC` | none |
| Prezzo (`olive`) | `#4C5C00` | Light Pinkish Cinnamon `#FCC79B` | none |
| Parking (`orange`) | `#FF8A2B` | `#2E282A` | none |
| Get Shawarma (`bread`) | `#806044` | `#3A2B21` | Rustic Parchment |

Rustic Parchment is one of [Media.io's beige and brown palettes](https://www.media.io/color-palette/beige-brown-color-palette.html), and Get Shawarma uses the same five colors. Terracotta Surf is a ready-made scheme from [Media.io's color palettes](https://www.media.io/color-palette/orange-turquoise-color-palette.html). Peachy Aquarium is on the same page. ANY OS writes on its turquoise in `--black`, on the card and in the app until somebody is logged in. Parking's background is the dark gray of the same scheme, like a road. On thanx's card the logo is `#3BB2B8` and `#F28F3B`, the lines and marks are those same two, and the words are `#F2EFE9`. Yellow `#FFF200` on Hermosa Pink `#F9C1CE` (`yellow`) is free for a new project. The Generator's azure `#00B4FC` on `#17F9FF`, with `#001449` for its mark, is a scheme from ColourLovers.com.

Lost and Found, Prezzo and Parking aren't pairs from the book. No pair in it stays clear of all the others any more, so they're chosen by measuring. All but Parking's background are colors from the book.

The first page is white on black. The rule for every card: no two tabs look alike, and no background looks like any tab, because every tab can show in front of every background. Projects that belong together may share a color, like Jonemo and Cards. Then another tab stands between them.

To add a pair, put the card's color and its background in `css/tabs.css`, beside the others, and run `node tools/colors.mjs`. It measures every tab and every background against all the tabs, and says which ones are too close.

### Shading

Every card, tab and background is lighter at its top left and darker at its bottom right. The `--shade-` lines in `css/tabs.css` say how much, at 1× and at 5×, and `js/shade.js` works out what's between. Light and dark colors have their own numbers, so a new pair of colors gets its shading by itself. `node tools/colors.mjs` checks it at 5×.

## Versions

Every change gets a new version and an entry in `CHANGELOG.md`. The page itself doesn’t show it: it stands hidden at the end of `index.html`, where `js/update.js` reads it. The same number goes after `?v=` on the style sheets and scripts in `index.html`, so that browsers fetch the new ones.
