# Talk on WhatsApp

A small bot for Automatic for the People. Someone taps Talk on WhatsApp on a project's page or in an app, and the bot tells them about the project and shows them to its group. The group is an ordinary WhatsApp group with only people in it.

It uses no AI, keeps nothing and writes only to someone who has just written to it.

- `bot/bot.js`: one message in, one answer out. `bot/texts.js`: every word it says or listens for, one block for each language. `bot/projects.js` and `bot/words.js`: the site's own projects, in English and in the site's other languages, made from the site's page and its `lang/` by `tools/projects.mjs`. The ones that people posted come from the site's open list.
- `bot/whatsapp.js`: between WhatsApp's form and the bot's.
- `server/`: the program that WhatsApp calls, a Cloudflare Worker at whatsapp.aftpeople.net/whatsapp. It checks that a message really comes from WhatsApp, answers one person ten times a minute at most, and answers the same message once.
- `tools/check.mjs` checks the bot, `tools/server.mjs` the server in Cloudflare's own runner with a made-up WhatsApp.

## Languages

It answers in the language that someone writes in, as long as `bot/texts.js` has it. It knows it from the line that the site's button writes, from the letters, or from the words that it listens for. A button carries its language with it, so nothing has to be kept. What people posted stays in their own words.

## In an app

One link is all it takes, with the project's address on the site after the #:

    <a href="https://aftpeople.net/talk/#hiu-sh">Talk on WhatsApp</a>

The app needs no key and no number.

## Typed into Cloudflare, never kept here

- `WHATSAPP_PHONE`: the id that Meta gives the phone number. It isn't the number itself.
- `WHATSAPP_TOKEN`: Meta's key for writing from that number.
- `WHATSAPP_SECRET`: the app secret, which shows that a message comes from Meta.
- `WHATSAPP_CHECK`: any long word. The same one is typed at Meta, which asks for it once.
- `GROUPS`: the invite links, such as `{"hiu-sh":"https://chat.whatsapp.com/..."}`. They don't stand on a public page, because anyone with a link can ask to come in.
- `PERSON`: where a person can be reached, an address of a page or an e-mail. Without it the bot doesn't answer, because WhatsApp asks every bot to have a way to a person.

## WhatsApp's rules that shaped it

- What someone writes to the bot may not be passed on to someone else. So people talk in a group, and the bot isn't in it.
- Its official way for a bot to be in a group stops at 8 people. An ordinary group takes 1,024.
- 1,000 answers a month are free. With no payment method at Meta, the answers stop there and nothing is charged. So the bot gives one answer for each message.
- It may write to someone for 24 hours after they wrote. Anything later costs money, so it sends no news.
- Nothing may promote virtual currency. For Jonemo and thanx the bot only says where the page and the group are.
- Programs that use WhatsApp without its official way are against its terms, and the number can be blocked.
