// The shapes that an idea can have. Each one has its own logic: a name, a headline, a few words about it, and two steps that stand in some of the pictures.
// {n} a thing, {a} with its a or an, {pl} its plural, {T} as a title, {S} its last word. {does}, {bad}, {at} and {wish} are what the stock knows about it. A 2 after any of them means the second thing.
// A list inside a list is a choice: the Generator picks one of them.
globalThis.SHAPES = (() => {
  const forms = {
    gym: { sign: 'barbell', scene: 'shop', name: ['{T}fit', 'The {T} Gym', 'Iron {S}', 'Heavy {S}'],
      head: ['A gym for {pl}', 'Finally, a gym where {pl} can be themselves'],
      lead: ["{A} {does}, and that's its whole workout. At our gym, {pl} get to work on themselves for a change.", "Everybody talks about wellness, and nobody has ever asked {a}. We did. It said nothing, so we signed it up."],
      steps: ['Drop it off', 'It trains'] },

    dating: { sign: 'heart', scene: 'match', two: 1, name: ['{T} Seeks {T2}', 'Two {Ts}', 'Met {aS}', '{S} & Someone'],
      head: ['A dating app for {pl}', 'Because no {n} should end up alone'],
      lead: ["You'll find it {at}, all by itself. We think there's someone out there for every {n}, and it might well be {a2}.", "{A} {does}, but who does that for {a}? Our app finds it a match. Among {pl2}, for example."],
      steps: ['One honest photo', 'A profile that says it'] },

    embassy: { sign: 'flag-banner', scene: 'shop', name: ['The {T} Embassy', 'Consulate of {Ts}', 'Permanent Mission of {Ts}'],
      head: ['An embassy for {pl}', 'The first country that takes {pl} seriously'],
      lead: ["When {a} gets into trouble abroad, there's nobody to call. {Bad}, and no government has ever said a word about it. Ours will."],
      steps: ['It gets a passport', 'It gets protection'] },

    retirement: { sign: 'armchair', scene: 'shop', name: ['{T} Meadows', 'Sunset {Ts}', 'The Old {T} Home', 'Quiet {Ts}'],
      head: ['A retirement home for {pl}', 'Where {pl} go when they’ve done enough'],
      lead: ["{A} {does} for years, and what does it get? A place {at}. We think it has earned a chair by the window.", "Most of them end up {at}. Ours get a garden, a card game and soup at five."],
      steps: ['The day starts late', 'There’s a program'] },

    agency: { sign: 'star', scene: 'stage', name: ['{T} Talent', '{S} & Partners', 'The {T} Agency'],
      head: ['A talent agency for {pl}', 'Your {n} could be famous by now'],
      lead: ["{A} {does}. That's a talent, and it's being wasted {at}. We find {pl} the parts they deserve.", "In every movie there's {a} somewhere in the back. Someone has to get it that job, and take ten percent."],
      steps: ['The audition', 'The headshots'] },

    hotel: { sign: 'bed', scene: 'shop', name: ['Hotel {T}', 'The Grand {T}', '{S} & Breakfast', 'The {T} Inn'],
      head: ['A hotel for {pl}', 'You go on vacation. Your {n} should too'],
      lead: ["Every summer you go away, and your {n} stays behind, {at}. We have a room for it, with a view of the pool.", "{A} {does}, all year long. Two weeks of doing nothing would change its life."],
      steps: ['Check-in', 'Full service'] },

    therapy: { sign: 'couch', scene: 'talk', name: ['{Ts} Anonymous', 'The {T} Circle', 'Talk to Your {S}', 'Dear {S}'],
      head: ['A support group for {pl}', 'It’s all right to be {a}'],
      lead: ["{Bad}. Everybody complains about that, and nobody asks how that feels for the {n}. We put the chairs in a circle, and we ask.", "On Tuesdays at seven, twelve {pl} sit in a circle. Nobody says anything. It's the most honest hour of the week."],
      steps: ['It says who it is', 'It shares'] },

    school: { sign: 'graduation-cap', scene: 'shop', two: 1, name: ['{T} Academy', 'Night School for {Ts}', 'The {T} Institute'],
      head: ['Night school for {pl}', 'What if your {n} could learn something else?'],
      lead: ["{A} {does}, and that's all it has ever learned. In our evening course it learns a second trade, from {a2}.", "One job for life is over, for {pl} too. After twelve weeks with us, it's also a certified {n2}. On paper."],
      steps: ['Weeks 1 to 4: theory', 'Weeks 5 to 11: practice'] },

    union: { sign: 'megaphone', scene: 'stage', name: ['{Ts} United', 'The {T} Union', 'Local 12, {Ts}'],
      head: ['A union for {pl}', '{Pl} of the world, sit down for a minute'],
      lead: ["{A} {does}, every day, without a contract, a lunch break or a card on its birthday. That's over now.", "Nobody pays {a}. Nobody has ever paid {a}. We've put that on a sign, in red."],
      steps: ['We write down the demands', 'We talk'] },

    travel: { sign: 'map-trifold', scene: 'poster', name: ['{T} Tours', 'Far From {S}', '{S} Without Borders', 'Send Your {S}'],
      head: ['Trips for {pl}', 'See the world. Or let your {n} do it'],
      lead: ["You've been to Italy. Your {n} has been {at}. We take it along, take a photo in front of everything, and bring it back.", "Travel makes you wiser, they say. It never worked for people, so we're trying it with {pl}."],
      steps: ['Mail it to us', 'It sees everything'] },

    orchestra: { sign: 'music-notes', scene: 'stage', name: ['The {T} Philharmonic', '{Ts} in Concert', 'Symphony for {S}'],
      head: ['An orchestra made only of {pl}', 'Eighty {pl}, and one man with a stick'],
      lead: ["Everyone knows what a violin sounds like. But nobody has ever heard eighty {pl} together, and after the first concert we understood why.", "{A} {does}. If eighty of them do that at the same moment, it's called music, and you can sell tickets."],
      steps: ['The instruments tune', 'The concert'] },

    court: { sign: 'scales', scene: 'talk', name: ['{T} v. Everyone', 'Small Claims for {Ts}', '{S} & Order'],
      head: ['A court for you and your {n}', 'You against your {n}. Someone has to decide'],
      lead: ["{Bad}. You've told your friends, your neighbor and the {n} itself. Now you can tell a judge.", "For years {pl} have got away with it. {Bad}, and not one of them has ever stood in front of a judge."],
      steps: ['You file a complaint', 'Both sides are heard'] },

    birthday: { sign: 'cake', scene: 'poster', name: ['Happy Birthday, {S}', '{S} Turns Five', 'Party for {TA}'],
      head: ['Birthday parties for {pl}', 'When’s your {n}’s birthday? Exactly'],
      lead: ["Your {n} {does}, year after year, and nobody has ever sung for it. You don't even know how old it is. We find out, and we bring a cake.", "You remember the birthday of a man you met once, because your phone tells you. Your {n} lives with you, and nothing."],
      steps: ['We find the date', 'We send people'] },

    awards: { sign: 'trophy', scene: 'stage', name: ['The Silver {T}', '{T} of the Year', 'The {S} Awards'],
      head: ['The awards night for {pl}', 'And the winner is {a}. They all are'],
      lead: ["{A} {does}. It does that every day, without a prize, a speech or a carpet. Once a year we roll one out.", "There are prizes for movies, for books and for the best sausage of the region. For {pl} there's nothing. We've ordered a cup."],
      steps: ['You nominate yours', 'The evening'] },

    subscription: { sign: 'calendar-dots', scene: 'box', no: 'z', name: ['{T} Monthly', '{S} Every Tuesday', 'Another {T}', '{S} Club'],
      head: ['{A}, every month, forever', 'The subscription that sends you {pl}'],
      lead: ["You own {a}. Next month you'll own two. By spring it's a room, and that's when you get the member card.", "{Bad}. Then the next one comes, on the first of the month, whether you like it or not."],
      steps: ['Sign up in one click', 'Get your {n}'] },

    rent: { sign: 'timer', scene: 'receipt', name: ['{S} by the Minute', 'Quick {S}', '{T} To Go', 'Grab {aS}'],
      head: ['Rent {a} by the minute', '{Pl} on every corner, by the minute'],
      lead: ["You don't need {a} all day. You need it for four minutes, and then you never want to see it again. So we put them on the sidewalk.", "Why own {a}, if it's {at} most of the time? Rent one, use it, and leave it in the middle of the street for others to enjoy."],
      steps: ['Scan the code', 'Use it'] },

    museum: { sign: 'bank', scene: 'frames', name: ['The {T} Museum', 'Museum of Modern {Ts}', '{S}, a Retrospective'],
      head: ['A museum about {pl}', 'Three floors, and nothing but {pl}'],
      lead: ["Everyone has seen {a}, but nobody has ever stood in front of one for twenty minutes with their hands behind their back.", "It {does}. It's been doing that for ages, and there's still no building with columns about it."],
      steps: ['Ground floor: the early years', 'First floor: the difficult period'] },

    insurance: { sign: 'umbrella', scene: 'receipt', name: ['{T} Mutual', 'Safe {S}', '{S} & Sorry', 'First {T} Insurance'],
      head: ['Insurance against your {n}', '{Bad}. Are you covered?'],
      lead: ["It always goes the same way: {bad}. You can't stop that. But you can fill in a form about it, and later you get eleven dollars.", "You insure your home, your car and your teeth. And then, one day, {bad}. Who pays for that? So far, you."],
      steps: ['It happens', 'You report it'] },

    hotline: { sign: 'headset', scene: 'talk', name: ['{T} Hotline', 'Call the {S}', '1-800-{S}', '{S} After Midnight'],
      head: ['A 24-hour hotline about {pl}', 'It’s 3 a.m., and it’s about your {n}. We’re awake'],
      lead: ["{Bad}. It's the middle of the night, and you can't call your mother about that again. Call us.", "There are things you can't ask anyone. Whether your {n} likes you, for example. Our people will answer, calmly, at any hour."],
      steps: ['You call', 'We listen'] },

    tasting: { sign: 'wine', scene: 'poster', no: 'zd', name: ['Chez {S}', 'The {T} Room', '{S}, 9 Courses', 'Le {S}'],
      head: ['A nine-course evening with {pl}', 'You’ve never really paid attention to {a}'],
      lead: ["Nine {pl}, served one after the other, on very large plates. Our host tells you where each one's from and what it went through.", "People do it with wine, with coffee and with salt. We asked ourselves why nobody has ever closed their eyes for {a}."],
      steps: ['The welcome', 'Courses two to eight'] },

    budget: { sign: 'airplane-takeoff', scene: 'receipt', no: 'z', name: ['Easy{S}', 'Budget {S}', '{S} From $9', '{T} Basic'],
      head: ['{Pl} from $9*', 'We sell {pl} the way others sell flights'],
      lead: ["{A} for $9. That's the whole price, if you don't want to choose a color, touch it or take it home.", "Good {pl} are expensive because everything's included. We took it all out again. You can buy it back, piece by piece, at two in the morning."],
      steps: ['Pick your {n}', 'Say no nine times'] },

    smart: { sign: 'device-mobile', scene: 'phone', name: ['{S} 2.0', '{S} Connect', '{T} Pro Max', '{S}OS'],
      head: ['The first {n} with an app', 'Your {n}, now with updates'],
      lead: ["It {does}. That works without electricity, and nobody has ever needed a password for it. We've fixed that.", "It {does}, and until today you couldn't see that as a graph. Now you can, in blue or, with Premium, in a darker blue."],
      steps: ['Connect it', 'Get told about it'] },

    escape: { sign: 'lock-key', scene: 'poster', name: ['Locked in With {TA}', 'The {T} Room', 'Escape From {S}'],
      head: ['An escape room with just {a} in it', '60 minutes, one door, one {n}'],
      lead: ["The door closes behind you. In the room there's {a}, and nothing else. Is that a clue? Everything's a clue.", "Six friends, one hour and {a}. Those who only see that it {does} will be in there for a long time."],
      steps: ['The story', 'The puzzles'] },

    league: { sign: 'medal', scene: 'stage', name: ['The {T} League', 'World {T} Series', '{S} Cup', 'Extreme {S}'],
      head: ['{Pl}, but as a sport', 'The world championship for {pl}'],
      lead: ["It {does}. Now imagine that against the clock, in front of 60,000 people, with a knee injury.", "People watch others drive in circles, throw a stone over ice and hit a small ball for five days. We looked at {a} and thought: why not?"],
      steps: ['The qualifiers', 'The final'] },

    licence: { sign: 'identification-card', scene: 'card', name: ['Licensed to {S}', 'The {T} Test', '{T} School'],
      head: ['A license to own {a}', 'Anyone can just buy {a}. That has to stop'],
      lead: ["{Bad}. In nine out of ten cases it's the owner's fault. We test people before they're allowed near one.", "You need a license for a car, a dog in some cities, and to fish. But {a}? They'll sell that to anyone who walks in."],
      steps: ['The theory', 'The driving part'] },

    sitter: { sign: 'house-line', scene: 'phone', name: ['Mind My {S}', '{S} Sitters', 'While You’re Out, {S}'],
      head: ['A sitter for your {n}', 'You’re out. Who’s with the {n}?'],
      lead: ["You're having a nice evening, and at home there's {a}, all alone. You know what happens then: {bad}.", "Dogs get walked, cats get fed and plants get water. Your {n} gets a light left on, if it's lucky."],
      steps: ['Someone comes by', 'She sends you a photo'] },

    forecast: { sign: 'cloud-sun', scene: 'forecast', name: ['The {T} Report', '{S} Tonight', '{S} With a Chance of Rain'],
      head: ['The daily forecast for {pl}', 'Will it happen today? The {n} forecast knows'],
      lead: ["{Bad}. You never see it coming. Our people do, on a big map with little {pl} on it.", "Every evening after the news they tell you about wind you won't notice. Nobody warns you about your {n}."],
      steps: ['We measure', 'We predict'] },

    retreat: { sign: 'flower-lotus', scene: 'poster', name: ['Slow {S}', 'Just {S}', 'Breathe, {S}', 'The {T} Retreat'],
      head: ['A silent weekend with {a}', 'Three days. No phone. Only {a}'],
      lead: ["When did you last really look at {a}? Not used it. Looked at it. We go to a farm, sit down in front of it, and stay there until Sunday.", "It {does}, and it's never in a hurry about it. We believe that people can learn something from that, for $700."],
      steps: ['Friday: arrive', 'Saturday: be {a}'] },

    translator: { sign: 'translate', scene: 'talk', name: ['What the {S} Said', '{S} to English', 'Speak {S}'],
      head: ['An app that translates your {n}', 'What’s your {n} trying to tell you?'],
      lead: ["Your {n} has been talking to you for years, in its own way. You just thought that it does that because it's {a}. Our app listens and puts it into words.", "{Bad}. You think it's being difficult. It's been trying to tell you something, and you don't speak its language."],
      steps: ['Hold your phone close', 'Wait for it'] },

    bank: { sign: 'vault', scene: 'shop', no: 'z', name: ['{T} Savings', 'First National {S}', 'The {S} Exchange', '{T} Trust'],
      head: ['A bank for {pl}', 'Put in three {pl}, get four next year'],
      lead: ["At home your {pl} are {at}, and there they do nothing for you. With us they work, at three percent.", "Banks have never understood what people really own. It isn't money. It's {pl}."],
      steps: ['Open an account', 'Watch it grow'] },

    library: { sign: 'books', scene: 'shop', name: ['The {T} Library', 'Borrow {aS}', 'Public {T}'],
      head: ['A library that lends out {pl}', 'Why buy {a}? Borrow one for three weeks'],
      lead: ["Nobody needs their own {n}. You need one for an afternoon, and after that it's {at}. Ours come back, mostly.", "We have 1,200 {pl}, sorted by last name. Please whisper. They've had a long day."],
      steps: ['Find one', 'Take it home']} };

  // Two things in one object
  const both = { sign: 'intersect', scene: 'plan', name: ['The {S}{s2}', '{S} & {S2}', '{T}, Also {aS2}', 'Two in One: {S}'],
    head: ['{A} that’s also {a2}', 'Half {n}, half {n2}. All one object'],
    lead: ["{A} {does}. {A2} {does2}. So far you needed two hands for that, two shelves and two receipts. We glued.", "Why do you own {a} and {a2}, and not one thing that's a bit of both? We asked, and nobody had an answer.", "It started as an accident in the workshop: {a}, {a2} and a lot of heat. We looked at it for a while, and then we said that it was on purpose."],
    steps: ['Press once', 'Press twice'] };

  // One thing gets the job of another
  const swap = { sign: 'swap', scene: 'plan', name: ['Let the {S} Do It', '{S} for {S2}', 'Hire {TA}'],
    head: ['We gave the {n2}’s job to {a}', 'Fire your {n2}. Hire {a}'],
    lead: ["{A2} {does2}, but {bad2}. Nobody has ever said that about {a}. So we gave it the job.", "Everyone keeps trying to build a better {n2}. We asked who else is around, and there was {a}.", "The job of {a2} was open, and forty applied. Thirty-nine of them were {pl2}. The last one was {a}, and it had something."],
    steps: ['The interview', 'The first week'] };

  // A gadget that only solves the problem that it makes
  const loops = {
    finder: { sign: 'magnifying-glass', scene: 'plan', no: 'zd', name: ['Find My {S}', 'The {S} Finder Finder', 'Where’s the {S}?'],
      head: ['A little beeper that finds your {n}', 'You’ll never lose your {n} again. Now you’ll lose this'],
      lead: ["Your {n} is {at}. You didn't know that, and with our beeper you would. It's the size of a coin, so please don't lose it."],
      steps: ['Stick it on', 'Press the button'] },
    cover: { sign: 'shield-check', scene: 'plan', no: 'zd', name: ['{S} Cover Cover', 'Cover {S}', 'Safe in {aS}'],
      head: ['A cover for the cover of your {n}', 'It protects the thing that protects your {n}'],
      lead: ["You bought a nice cover for your {n}, and now you're worried about the cover. Of course you are, it's a nice cover. Here's one for that."],
      steps: ['Put the cover on', 'Put the cover on the cover'] },
    remind: { sign: 'bell-ringing', scene: 'phone', name: ['Don’t Forget the {S}', '{S} Reminder', 'Remember {S}?'],
      head: ['An app that reminds you of your {n}', 'It tells you about your {n}. All day long'],
      lead: ["You forgot your {n} again. It's {at}. Our app reminds you every ten minutes, and it also reminds you to open the app."],
      steps: ['Tell it once', 'It reminds you'] },
    manual: { sign: 'book-open-text', scene: 'shelf', name: ['{S}: The Manual', 'How to {S}', '{S} for Beginners'],
      head: ['A manual for {a}, in 11 volumes', 'It took us nine years to explain {a}'],
      lead: ["It {does}. You'd think that says it all. Volume one is about what you're holding it by right now, and why that's wrong.", "Everyone just starts using {a}, without reading anything. {Bad}, and people act surprised."],
      steps: ['Volumes 1 to 4: safety', 'Volumes 5 to 10: other languages']} };

  // A small trouble meets a helper that's far too big for it. {f} what it's for, {p} what happens, {when} the moment, {now} what people do today, {after} how it ends, {folk} who has it.
  // {h} the helper, {ah} with its a or an, {comes}, {acts}, {cost}, {since} what changes for good, {crew} who to look for.
  const rescue = { scene: 'visit', name: ['{H} at Your Door', 'Send the {H}', 'The House {H}', 'Dial {aH}', '{H} on Call', 'Emergency {H}', '{H} & Sons', 'Your Own {H}'],
    head: ['{Ah} for {f}', 'Now there’s {ah} for {f}', '{F}? There’s {ah} for that', '{F}: we’re sending {ah}'],
    lead: ['{p}. So far, people have tried {now}. We send {ah}.', '{p}. Everybody knows what to do about that: {now}. It has never worked. So now there’s {ah}.', '{p}. You could go on with {now}. Or you could call us, and there’ll be {ah} within the hour.', '{p}. We looked at every possible solution, from {now} to doing nothing, and then somebody in the back said "{h}".'],
    steps: ['You call', 'It starts'] };

  // An old trade for a new crowd. {o} the old thing, {was} what it did, {now} what it does, {good} why it's better, {cost}, {gone} why it went away. {c} the crowd, {pain}, {where}, {sign} how you know that it worked.
  const revival = { scene: 'visit', name: ['{O}, Again', 'The New {O}', '{O} Reloaded', 'Rent {aO}', 'Back to {O}', '{O} 1.0', 'Not Without My {O}'],
    head: ['{Ao} for {c}', 'The {o} is back, and it’s for {c}', 'What {c} really need is {ao}'],
    lead: ['In the old days, {ao} {was}. {gone}. And now look at {c}: {pain}. We thought that these two should meet.', '{C} have a problem: {pain}. The answer has been there all along. In the old days, {ao} {was}.', 'Everyone’s building something new for {c}. But {pain}, and that calls for something old: {ao}.'],
    steps: ['You order one', 'It gets to work'] };

  const states = ['Not started. A machine had the idea and then went back to being a machine.', 'Nobody’s working on it. That could be you, if you’re not careful.', 'An idea, about four seconds old.', 'Nothing has been built, and nobody has been warned.'];
  return { forms, both, swap, loops, rescue, revival, states };
})();
