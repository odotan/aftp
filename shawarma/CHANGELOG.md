# Change log

## 0.1.15 (2026-12-29)
The first real prices, from the places' own websites.
- Three places show what a shawarma costs there, with a link to the page it was read on and the day. The made-up ones are gone from them.
- A price that someone gives on that day or later takes its place, and after half a year it's no longer shown.

## 0.1.14 (2026-12-29)
A place that someone adds can be there for everyone.
- "Everyone sees it, once it's confirmed" stands above "Add it", and can be switched off. The name and the spot then go to the site's server, and the administrator gets an e-mail with them. Until they say yes, the place is on that phone only, as "Waiting to be confirmed".
- Once it's confirmed, everyone sees it within about a minute, and it takes prices like any other. The phone that sent it in says so.
- A place can't be added for everyone within 30 metres of one that is there already. The app names that one and opens it.
- It can be taken back while it waits. One that nobody decides on is gone from the server after 30 days.

## 0.1.13 (2026-12-29)
Adding a place: the phone's answer no longer comes back at the wrong moment.
- When the spot from the phone or from an address arrives after another way was picked, it's left aside. Before, it moved the pin, or said on the map that it didn't work.
- "Update price" is upright beside the made-up prices as well.

## 0.1.12 (2026-12-29)
Missing places and wrong prices can be put right.
- "Add a place" stands under the name of the town, next to the search, and also where nothing was found. The spot comes from the phone, from an address, or from a map that's moved under a pin, and a photo of the menu can go along. A new place is on that phone only for now.
- Every price has "Update price": type the new one, photograph the menu, or say that it's still right. A new price for a dish from a menu replaces the old one once more people say the same, or at once if nobody else had confirmed the old one.
- A price says how many times it was confirmed and when last.
- "Who can change a price" shows how trust is meant to work. It's marked as coming, and its example as not real.
- A link that sends your prices to a friend shows its preview in your language.

## 0.1.11 (2026-12-28)
The round map is easier to read.
- The distance on the inner circle stands where no place is.
- Two places close together move apart a little, so every number can be read and pressed.

## 0.1.10 (2026-12-28)
The app can be a part of the page around it.
- Opened with ?part, it has no background, no headline and no scroller of its own, and it tells the page around it how tall it is. The site shows it that way, further down in its tab.
- A link with your prices always opens the app by itself, wherever you sent it from.

## 0.1.9 (2026-12-28)
A town that nobody looked at before shows up more often at the first try.
- The map refuses a question that comes right after another one. The site's server now waits a few seconds and asks again, up to three times, and rests for minutes after that, not for an hour.
- When the server takes longer than eight seconds, the phone asks the map as well, and the first answer counts.
- The screen says that only the first search for a town is slow. The privacy text says once, not twice, what the server hears.

## 0.1.8 (2026-12-28)
Prices that everyone sees, and prices from a photo of the menu, are there for everyone. The first screen says that the people who eat it keep the prices up to date, and My prices says what leaves the phone now.
- The places come from the site's own server, which keeps what the map told it for everyone. So a search is quick, a busy map stops nobody, and the map hears of fewer people. The map itself is asked only when the server has no answer.
- A town stays in its box, "Look there" always answers and says for which town, and after a busy answer the page asks again by itself. Another town can be looked up from the list of places too.
- On a computer everything stands in a column of a comfortable width.

## 0.1.7 (2026-12-28)
The app has a name, Get Shawarma.
- Towns to pick from while someone types, in every language's letters: a list that comes with the app, so what's typed stays on the phone. Towns in the phone's own country go first.
- Where nobody has added a price, a made-up one stands there to try the app with. Each is marked as not real, it stands below every real one, and a real one takes its place at once. One switch takes them away.
- Inside a tab of the site, the app leaves out what the site already shows: its name, the language and the home screen tip.

## 0.1.6 (2026-12-28)
Prices that everyone sees, and prices from a photo of the menu. Both are written and tested, and stay behind a switch (`?menu` in the address) until the reading was tried on real menus.
- A photo of the menu is made smaller on the phone, read by an open model, and dropped. Whoever took it checks the list, and then it can be shared.
- Each price shows its day and how many people said so, with "Still right" and "It's wrong" under it.

## 0.1.5 (2026-12-28)
A price starts in the money that fits. Hebrew, Japanese and Hindi start with their own currency. The other languages belong to many countries, so there it's the currency of the town that was typed, or of the country that the phone's clock is set to, then of the phone's region. US dollars come last.
- A currency that someone picks holds for that language in that country. One that was only filled in is never kept, so an old US dollar doesn't stick.
- Sorting by price compares in the money that most of the prices around are in.
- About 40 more countries have their currency, and Bulgaria has the euro.

## 0.1.4 (2026-12-28)
The language of the visit goes along with a link to another page of ours, from the shared language part.

## 0.1.3 (2026-12-28)
New colors, warm bread: brown, dark brown and cream in place of red and yellow. Each color has the name of what it's for, in one line of style.css, so a change there reaches every screen and drawing. Places marked as döner or kebab are circles with an outline, on the plate and in the list.

## 0.1.2 (2026-12-28)
When the map doesn't answer, the app waits before it asks again: 1, 5, 20, then 60 minutes, or as long as the map's own answer says. It shows when it can be asked, and what it found before in the meantime. The map's owners shut out an address for hours when it asks again right after a busy answer.

## 0.1.1 (2026-12-28)
The page is ready for its own address, /shawarma/ on aftpeople.net: its files carry the version, so that a phone fetches the new ones, and My prices leads back to the project's page.

## 0.1.0 (2026-12-28)
First version. Finds places around the phone or a typed town, within 1, 3 or 10 km; shows them on a plate and in a list by distance, price, quality or reviews. A price for a pita, a roll or a plate, with its day; a mark from 1 to 5; places that the map lacks. Sends prices and marks to a friend inside a link. Eleven languages.
