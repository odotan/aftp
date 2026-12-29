# How a web page can name a song

Read on 2026-12-28 and 2026-12-29.

| Way | Songs of today | Humming | Cost | What it needs |
| --- | --- | --- | --- | --- |
| AudD | yes, also through noise and a phone's microphone | not mentioned | 300 requests to try, then from $5 a month with 1,000 requests, and $5 for each 1,000 more | an account, a key, and a server that keeps the key |
| ACRCloud | yes | yes, more than 1 million songs | no public price; free for 14 days | an account, a key, a server |
| ShazamKit (Apple) | yes | not mentioned | part of Apple's paid developer account; no other fee is named | an app for iPhone or Android; there's no kit for web pages |
| AcoustID | only whole, clean files | no | free for open source apps | a key |
| Panako and others like it | only songs that you put in yourself | no | free, open source | a server and the recordings themselves |
| This app's own | no | yes, 79 old tunes | free | nothing |

- AcoustID says itself that it's made for whole audio files, that short pieces aren't supported, and that it isn't for recordings with background noise from a phone.
- Open source can do the recognizing. What it lacks is the list: nobody gives away the fingerprints of all of today's songs.
- Open models for humming exist in research, and do well on small collections (more than 9 of 10 right among a few thousand tunes). They need a collection of melodies too, and the newest one's models weren't out yet when this was read.
- AudD's page takes up to 12 seconds of sound for each request.

Pages: audd.io, docs.audd.io, acrcloud.com/humming-recognition, acrcloud.com/llms.txt, developer.apple.com/shazamkit, acoustid.org/faq, github.com/JorenSix/Panako, arxiv.org/abs/2610.25371.

## ShazamKit: what Apple asks
Read on Apple's own pages on 2026-12-29.

- **Allowed:** an app may use it, and so may its versions on other systems (the agreement's "Corresponding Products").
- **Account:** the paid one, 99 US dollars a year.
- **iPhone:** an App ID of its own, with ShazamKit ticked under App Services. No key.
- **Android:** a media identifier, a private key and a pass signed with it. Only the Account Holder or an Admin can make the key.
- **Limits:** the documentation names none. Apple's staff wrote in 2021 that the limits are still being revised, and to write in when one is reached.
- **Link:** a song that Shazam names has to lead to that song in Apple Music, when it's there. The words "Apple Music" are never translated.
- **Not allowed:** using or comparing Shazam's answers to make or improve another way of recognizing music. So the app's own tunes never learn from them. Also not allowed: counting plays for royalties, and copying Shazam's content beyond what the agreement permits.
- **Name:** Shazam is Apple's trademark and can't be part of an app's name.
- **Privacy:** the phone makes a fingerprint and sends that, never the recording.
- **Sound:** a fingerprint covers 3 to 12 seconds.
- **Still open:** Apple doesn't say how long a found title may be kept. The app keeps it only in the person's own list on their phone. For Android, a question on Apple's forum about the terms had no answer.

Pages: developer.apple.com/support/terms/apple-developer-program-license-agreement (ShazamKit), developer.apple.com/help/account/configure-app-services/shazamkit, developer.apple.com/help/account/capabilities/create-a-media-identifier-and-private-key, developer.apple.com/shazamkit/android, developer.apple.com/forums/thread/694291, /728326, /779071 and /860174, developer.apple.com/design/human-interface-guidelines/shazamkit, marketing.services.apple/apple-music-identity-guidelines, apple.com/legal/intellectual-property/guidelinesfor3rdparties.html, apple.com/legal/intellectual-property/trademark/appletmlist.html, apple.com/legal/privacy/data/en/music-recognition.

## How well the app's own way did
Each of the 79 tunes, hummed once by a computer in a random key and speed, with notes a bit off, slides, a shaking voice and noise:

| How long, how messy | Named right | Named wrong | Asked people instead |
| --- | --- | --- | --- |
| 9 seconds, light | 77 | 0 | 2 |
| 9 seconds, medium | 75 | 0 | 4 |
| 6 seconds, medium | 73 | 0 | 6 |
| 12 seconds, strong | 70 | 0 | 9 |
| 9 seconds, a tune it doesn't know | | 4 | 75 |

Of 120 made-up lines, half like speech and half like melodies, none got a name.
