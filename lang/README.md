# A site in the visitor's language

Two files that any website can take in: `lang.js` and `lang.css`. Copy them as they are, and put the site's own words beside them. There's nothing to install, and they ask nobody anything: no service, no key, no cookie.

    <link rel="stylesheet" href="lang/lang.css">
    <script src="lang/lang.js"></script>       in the head, before other scripts
    <div data-lang-menu></div>                 where the menu goes, once or more
    <div data-lang-menu="small"></div>         the same, as a small globe only
    <script>LANG.page();</script>              at the end of the body, before the scripts that use the page

- The language: a link with `?lang=xx` for this visit, then what was picked here before, then the browser's own languages in their order, then English.
- `lang/xx.js` holds the words: `LANG.words({ "English sentence": "the same in xx" })`. Without the file, or without the sentence, it stays English.
- `LANG('Hello {name}', { name })` in scripts. `LANG.nodes` puts links into a sentence, `LANG.many(n, '{n} file', '{n} files')` counts, `LANG.date` and `LANG.number` write them the local way, `LANG.rtl` says whether the page runs from right to left.
- `LANG.watch()` is for a page whose scripts write their own words and can't be changed to ask for them. It looks up every word that comes in, sentences with `{places}` too. `LANG.page()` isn't needed then.
- `data-also="data-name data-line"` on the script names more attributes that hold words. `translate="no"` on an element leaves it as it is.
- `LANG.change = code => ...` replaces what happens when someone picks another language. Otherwise it's kept, and the page loads again.
- The menu takes the site's colors from `--lang-ink`, `--lang-paper` and `--lang-line`, and its form from `--lang-height` and `--lang-round`.
- On aftpeople.net, a short link like https://aftpeople.net/he/shawarma does the same as `?lang=he`, and apps show its preview in that language (`tools/links.mjs`).
- A link to another of our sites, or to another page of this one, takes the language of the visit along as `?lang=xx`. `OURS` in `lang.js` lists the sites. A link that already says a language is left alone.
- `LANG.missing` holds the sentences that had no words in this language.

A new language: add it to `ALL` in `lang.js`, and to `RIGHT` if it runs from right to left, and write its file.
