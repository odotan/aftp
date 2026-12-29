# Lost and Found: what real use needs

None of this is built. The try-out has the rules and the screens; it has no server and no real day.

## Matching, without anyone learning someone's day
The phone never asks "was something found here?", because that question alone would tell where someone was. It works the other way round:
1. A find is public, and small: the kind, the color, a square of 100 m, a quarter of an hour and which question is asked. About 100 bytes, with no name and no account number.
2. Each phone fetches all finds of its whole region, for everyone the same file. With 10,000 finds in 14 days that's about 1 MB, and after that only the new ones.
3. The phone compares by itself. The server only learns which region someone fetches, like any website that sees an internet address.

What it doesn't hide: someone can read all finds and see that a wallet was found in a square. That's why the place is rounded, and why the question has to be answered.

## Proof
- The finder's phone keeps the answer. It never goes to the server, not even scrambled: a short answer could be guessed from that.
- The question comes from a fixed list, so nobody can write something else into it, and everyone reads it in their own language.
- The one who lost it sends an answer, locked with a key that comes with the find. Only the finder's phone can open it, and a person compares.
- Two answers for each find, and a few finds a day. Without an account a new phone gets new tries, so this needs the site's passkeys or something like them.
- A thing with a name in it (a wallet, a passport) is better handed in at a counter or with the police. In many countries that's the law for things of value. To be looked up for each country.

## In touch
- A box on the server with a random number as its name. What's in it is locked from phone to phone, so the server can't read it.
- The app shows neither side the other’s name, number or place. It says to meet where others are, and never to send money first.
- Either side can end it with one press.

## Unwanted reports
- Nothing public is free text, and there are no pictures. So there's nothing rude or private to show to others.
- Five finds a day from one person. A find that several people report as false is hidden until somebody has looked.
- "Something's wrong" in every conversation closes it at once for both.
- Made-up finds to lure someone somewhere are the worst case. So the app never sends anyone to a home, and asks to meet at a counter or a busy place.

## Deleting
- The day: by itself after 14 days, one place or a whole day with a press, and everything with the app.
- A find: when it's back, when the finder takes it back, or after 30 days.
- A conversation: when it's back or ended, otherwise 14 days after the last message.
- The day is behind the phone's own lock, and stays out of its backups, because whoever holds the phone could read it.

## What the phones allow
A website can't follow anyone in the background, so this needs a real app on both.

| | iPhone | Android |
|---|---|---|
| Without the app open | Apple has "visits": the phone tells an app when someone arrives at a place and leaves it, and starts the app again for that. Meant for places where someone stays longer or comes often. | An app in the background gets the place "a few times each hour". |
| What that misses | The way between two places, such as a bus or a street. Significant changes of place fill some of it in, at a cost in battery. | Short stops. Updates can come in one batch, or more often with a notification that always shows. |
| What someone has to allow | Location, always | Location, all the time, on a settings page |
| The store | Apple reviews the reason | A form, a video of about 30 seconds and a notice in the app. Google lists safety and health as good reasons, and convenience as a weak one. So a yes isn't sure. |

How well a day is caught, and what it costs in battery, can only be measured on phones.

Read: developer.apple.com (Energy Efficiency Guide, location), developer.android.com (background location limits), support.google.com/googleplay/android-developer/answer/9799150.

## Already there
Lost & Found and Found Here, both for the iPhone, are lists that people search, with pictures and a chat. Neither page speaks of comparing with where someone was, and Found Here says that it ties the place to the person. AirTags and tags like them find the thing itself, but only one that had a tag before.

The hard part isn't the code: someone who finds keys has to have the app too. Ways to begin small: one campus, one bus line or one event, or finds that can be reported from a web page without the app.

## Open choices
1. Whether real finds come next, and where to begin.
2. A web page for finders first (small, no store needed), or the app for both sides.
3. A server for finds and messages, on the site's own Cloudflare or elsewhere.
4. Something for the finder, such as a thanx.
5. A name.
