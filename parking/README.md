# Parking, a try-out

The app's own pages and rules in a browser, with a made-up trip, made-up spots and made-up people. It asks for no permission, has no server and sends nothing.

- `brain.js` decides everything: where the car stands, when someone walks back to it, what to ask, and what would leave the phone after a yes.
- `screens.js`, `finder.js`, `style.css`: the pages and the map, which the app draws itself. `phone.js`: where the pages meet the phone.
- `server/`: the rules of the server that will pass spots on, and of thanx. Here they run in the page.
- `thanx.js`, `oprf.js`: the thanx someone has. `oprf.js` is a part of noble-curves 2.5.2 (MIT, github.com/paulmillr/noble-curves).
- `try.js`, `web.js`, `web.css`: the try-out itself. With `?part` the page is a part of the one around it.
- `lang/`: eleven languages. `lang.js` and `lang.css` are the shared ones.

Colors: Refreshing Summer Fun, a palette on coolors.co (8ECAE6 219EBC 023047 FFB703 FB8500). thanx has its own.
