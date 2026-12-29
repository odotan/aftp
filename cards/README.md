# Cards

Turns a phrase into a wallet, with a card for each coin: its address, its QR code, and what you need to receive and send. It's online at https://cards.aftpeople.net, and in its tab at https://aftpeople.net/#cards.

Everything is worked out in the page. The phrase never leaves the browser and is kept nowhere. Write it down on paper.

This is the look that Jonemo had before it became round, version 1.0.317 of [ODOTAN/cards](https://github.com/ODOTAN/cards), with the safety fixes that were made since. The same phrase gives the same wallet in both.

## From a phrase to a wallet

1. The phrase is cleaned up: small letters, no punctuation, one space between words.
2. PBKDF2-SHA256, 200,000 rounds, turns it into random-looking bits.
3. Those become 12 or 24 words of the usual kind (BIP39), and the words become keys (BIP32), as in any other wallet.

`Verify it yourself`, at the foot of the page, says how to check each step with other tools.

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | The page, its version (PAGE_VERSION), and the list of files it loads |
| `js/page.js` | From phrase to words, the stories, the coins and addresses |
| `js/wallet.js`, `js/wallet-ui.js` | Payments, signing, balances, the watch key and the pop-ups |
| `js/sound.js` | Plays a payment as sound for a Jonemo that's offline |
| `js/tab.js`, `css/tab.css` | How the page stands inside its tab: as tall as what's in it, with the tab's own background |
| `js/update.js` | Loads a newer version when nothing is in progress |
| `js/libraries.js`, `external/` | The outside libraries, exact copies, with their sources and hashes |
| `shared/story.js` | The story's sentences and words, the same file as Jonemo's. They play no part in turning a phrase into a wallet |
| `js/story.js` | Makes a story out of them, the same file as Jonemo's |

## An address of its own

The files are handed out by `../server/cards.js`. A browser keeps what a page saves apart for each address, so neither the site around the tab nor Jonemo can read what this app saves, and it can't read theirs. It saves the palette, the coins you show and, if you turn it on, the watch key, which can see addresses but can't spend. It never saves the phrase or the words.

The page's own rules (its Content-Security-Policy) let it reach only its own files and four block explorers: mempool.space, litecoinspace.org, api.blockcypher.com and ethereum-rpc.publicnode.com. They hear the addresses whose balance is looked up, and a payment that you send. It can only be framed by aftpeople.net.

## A new version

Change PAGE_VERSION in `index.html`, add an entry to `CHANGELOG.md`, and run `node cards/tools/release.mjs`. It writes the hashes of the page's scripts into its rules, and the hash of every file into `RELEASE.sha256`. Check them with `sha256sum -c RELEASE.sha256` in this folder.
