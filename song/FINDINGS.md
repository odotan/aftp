# How a web page can name a song

Read on 2026-12-28 and 2026-12-29.

| Way | Songs of today | Humming | Cost | What it needs |
| --- | --- | --- | --- | --- |
| AudD | yes, also through noise and a phone's microphone | not mentioned | 300 requests to try, then from $5 a month with 1,000 requests, and $5 for each 1,000 more | an account, a key, and a server that keeps the key |
| ACRCloud | yes | yes, more than 1 million songs | no public price; free for 14 days | an account, a key, a server |
| ShazamKit (Apple) | yes | not mentioned | not on the page | an app for Apple devices or Android; no kit for web pages is mentioned |
| AcoustID | only whole, clean files | no | free for open source apps | a key |
| Panako and others like it | only songs that you put in yourself | no | free, open source | a server and the recordings themselves |
| This app's own | no | yes, 79 old tunes | free | nothing |

- AcoustID says itself that it's made for whole audio files, that short pieces aren't supported, and that it isn't for recordings with background noise from a phone.
- Open source can do the recognizing. What it lacks is the list: nobody gives away the fingerprints of all of today's songs.
- Open models for humming exist in research, and do well on small collections (more than 9 of 10 right among a few thousand tunes). They need a collection of melodies too, and the newest one's models weren't out yet when this was read.
- AudD's page takes up to 12 seconds of sound for each request.

Pages: audd.io, docs.audd.io, acrcloud.com/humming-recognition, acrcloud.com/llms.txt, developer.apple.com/shazamkit, acoustid.org/faq, github.com/JorenSix/Panako, arxiv.org/abs/2610.25371.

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
