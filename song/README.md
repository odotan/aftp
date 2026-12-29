# Human Shazam (a working name)

You hum a song, or say what you remember of it. The app tries to name it by itself. When it can't, people do.

This is a first version to try out: there's no server yet, so the people who answer are made up and say so. This folder is the whole app and works on any web server with https (browsers give the microphone to https pages only). There's nothing to install or build. The apps for iPhone and Android show the same pages. The page's own rules (`connect-src 'none'` in `index.html`) keep it from sending anything anywhere.

- `tunes.js`: the 79 tunes it knows, as notes. Folk songs and pieces from before 1929, so they're free for everyone. No words, no recordings.
- `core.js`: from sound to a line of pitches (YIN), and from that line to a tune. It lays the line along every tune, from every note and at many speeds, moves both to the same height, and compares the best ones with dynamic time warping. No screen, no network.
- `phone.js`: the one place where the pages meet the phone's own app. In a browser it does nothing.
- `sound.js`: the microphone, playing, and recordings kept in the browser's own database.
- `screens.js`: everything that's shown. The working name stands there once, in `index.html` and in `manifest.webmanifest`. `style.css` holds every color and shape: Garage Grunge, a palette on Media.io.
- `lang/`: `lang.js` and `lang.css` are the site's own shared part, copied from `../lang/`, and beside them the app's ten translations.
- With `?part` the app is a part of the page around it, like its tab on aftpeople.net.
- A new version: the number stands in `screens.js` (VERSION) and after `?v=` in `index.html`, with an entry in `CHANGELOG.md`.

## Tests
- `node --test tests/core.test.cjs`: pitch, notes, naming hummed tunes, typed answers.
- `node tools/lang.mjs`: every sentence in every language.
- `python3 tests/play.py`: plays the app in WebKit, with `stub.js` in place of the microphone.

## What it can't do yet
- It doesn't know today's songs, and it can't follow a whole band: it needs one voice or one instrument. The apps ask Shazam for that; `FINDINGS.md` says why a page can't.
- The humming it was tested with was made by a computer. Real voices will be harder.
