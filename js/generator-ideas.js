// Makes the ideas. An idea is a short code, like gym.sock.k3f9: its shape, what it's about, and a number that decides every choice in it. The same code always gives the same page.
// A thing with a ~ in front, like ~aquarium-hood, comes from Wikipedia. Only its name is in the code: what it is gets looked up again, and checked again.
globalThis.IDEAS = (() => {
  const { things, troubles, helpers, olds, crowds } = STOCK, { forms, both, swap, loops, rescue, revival, nobody, states } = SHAPES;
  const byKey = list => new Map(list.map(x => [x[0], x]));
  const T = byKey(things), P = byKey(troubles), H = byKey(helpers), O = byKey(olds), C = byKey(crowds);

  // ---- chance: always the same for the same number ----
  const chance = seed => { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const one = (r, list) => list[Math.floor(r() * list.length)];
  const some = (r, list, n) => { const l = [...list], out = []; while (l.length && out.length < n) out.push(l.splice(Math.floor(r() * l.length), 1)[0]); return out; };

  // ---- words ----
  const up = s => s.replace(/^(["“]?)(.)/u, (_, q, c) => q + c.toUpperCase());
  const title = s => s.split(' ').map(w => /^(of|the|a|an|and|for|in|on)$/.test(w) ? w : w[0].toUpperCase() + w.slice(1)).join(' ');
  const an = n => (/^(hour|honest)/i.test(n) || /^[aeiou]/i.test(n) && !/^(uni|eu|use|one)/i.test(n) ? 'an ' : 'a ') + n;
  const aN = n => an(title(n));               // with its a or an, in a name
  const plural = n => n.replace(/\S+$/, w => /(s|x|z|ch|sh)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /(kni|li|wi)fe$/.test(w) ? w.slice(0, -2) + 'ves' : /(shel|scar|loa|lea|hal)f$/.test(w) ? w.slice(0, -1) + 'ves' : w + 's');
  const last = n => n.split(' ').pop();
  const quotes = s => s.replace(/(^|[\s(“])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s(“])'/g, '$1‘').replace(/'/g, '’');
  const fill = (s, w) => quotes(s.replace(/\{(\w+)\}/g, (all, k) => { if (!(k in w)) throw Error('no word for ' + all); return w[k]; }).replace(/([.!?])\.(?=\s|$|["”])/g, '$1'));
  function wordsOf(t, two = '') {
    const w = { n: t.n, a: an(t.n), pl: t.pl, Pl: up(t.pl), A: up(an(t.n)), T: title(t.n), Ts: title(t.pl), S: title(t.short), aS: aN(t.short), s: t.short, TA: title(an(t.n)).replace(/^./, c => c.toUpperCase()), Wish: up(t.wish), does: t.does, bad: t.bad, Bad: up(t.bad), at: t.at, At: up(t.at), wish: t.wish };
    return Object.fromEntries(Object.entries(w).map(([k, v]) => [k + two, v]));
  }

  // ---- a thing: from the stock, or from Wikipedia ----
  const OFTEN = {      // what's true of almost anything that someone owns
    bad: ["it's never there when you need it", 'nobody has ever read its manual', "you only notice it when it's gone", "there's always one too many of them, or one too few", 'it worked in the store', 'the one next door is nicer', 'nobody remembers who bought it', "it's either too big or somewhere else", 'it has one screw that never stops turning', "it was supposed to change your life, and it hasn't", 'you lent it to somebody, and you both know it', "it looked better in the photo", 'it makes a sound now, and only when you are alone', 'everyone holds it the wrong way'],
    at: ['in the drawer with the dead batteries', 'at the back of the garage', 'in a box marked \'various\'', 'behind the thing that you were really looking for', 'at a yard sale, for two dollars', 'on the top shelf, where only guests can reach it', 'under the sink', "at your sister's place, since the move", 'next to the thing that it was supposed to replace', 'in the trunk of the car, since the summer', 'on the balcony, under a tarp'],
    wish: ['to be noticed', 'a proper introduction', 'an evening off', 'to be the reason why somebody stayed', 'to hear what the others say about it', 'a small round of applause', 'to be used for something that it was never meant for', 'to be asked how its day was', 'a window seat', 'to be in a museum one day', 'its own drawer'],
  };
  const SHORT = { alarm: 'alarm', remote: 'remote', vacuum: 'vacuum', washer: 'washer', light: 'traffic light', bike: 'exercise bike', robot: 'robot', tape: 'tape', voice: 'voice message', snowman: 'snowman' };
  const known = t => { const [key, n, pl, icon, wiki, does, bad, at, wish, kind = ''] = t; return { key, n, pl, icon, wiki, does, bad, at, wish, kind, short: SHORT[key] || last(n) }; };
  const base = v => /(s|x|z|ch|sh|o)$/.test(v) ? v + 'es' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : v + 's';
  // What Wikipedia says in a few words, as something it does: "Tool used to eject SIM cards" becomes "ejects SIM cards"
  function does(says) {
    const s = says[0].toLowerCase() + says.slice(1); let m;
    if (m = /\b(?:used|designed|intended|made|meant) to (\w+)(?: and (\w+))?( .+)$/.exec(s)) return base(m[1]) + (m[2] && /^(hold|protect|store|serve|keep|move|cut|clean|carry|open|close|heat|cool|dry|mix|press|shape|lift|turn|pull|push)$/.test(m[2]) ? ' and ' + base(m[2]) : m[2] ? ' and ' + m[2] : '') + m[3];
    if (m = /\b(?:that|which) ((?!is |are |was |were |has |have |can )\w+s .+)$/.exec(s)) return m[1];
    if ((m = /^(.*\S) to ((?!a |an |the )\w+ .+)$/.exec(s)) && OBJECT.test(m[1].split(' ').pop())) return base(m[2].split(' ')[0]) + ' ' + m[2].split(' ').slice(1).join(' ');
    if (m = /\b(?:used|designed|made|intended) (for|in|by) (.+)$/.exec(s)) return `is ${/designed/.test(s) ? 'designed' : 'used'} ${m[1]} ${m[2]}`;
    if (m = /\bfor (\w+ing .+)$/.exec(s)) return 'is for ' + m[1];
    return 'is, officially, ' + (/^(an? |the )/.test(s) ? s : /^(type|kind|form|piece|style|set|part|variety) of|^\S+ (?!of|for|in|on|with|to)/.test(s) || !/s$/.test(s.split(' ')[0]) ? an(s) : s);
  }
  // Names of people, brands, places and nations are written with a capital. A page is only taken when nothing in it has one, and when it says that it's an object.
  const OBJECT = /\b(tool|device|container|box|bag|toy|furniture|appliance|utensil|instrument|machine|vessel|cover|sled|lamp|light|clock|bucket|bowl|pan|pot|cutter|holder|case|cloth|garment|chair|seat|bed|table|shelf|cabinet|rack|stand|brush|whisk|spoon|fork|plate|dish|tray|basket|jar|bottle|cup|mug|jug|glass|kettle|oven|stove|grill|heater|cooler|fan|pump|valve|hook|clip|pin|clasp|fastener|button|zipper|rope|string|kite|puzzle|game|ball|doll|puppet|balloon|hat|cap|shoe|boot|slipper|glove|umbrella|mirror|frame|board|pen|pencil|marker|ruler|eraser|stapler|folder|notebook|calendar|envelope|stamp|label|sign|bell|whistle|alarm|timer|meter|scale|gauge|sensor|robot|gadget|accessory|ornament|decoration|equipment|object|item|structure|bench|swing|slide|tent|hammock|ladder|cart|trolley|wagon|bicycle|scooter|vehicle|boat|raft|mat|rug|blanket|pillow|cushion|towel|curtain|sponge|broom|mop|vacuum|peeler|grater|sieve|strainer|funnel|opener|press|mill|grinder|mixer|blender|toaster|refrigerator|freezer|dispenser|canopy|stick|scoop|tongs|candle|lantern|torch|key|lock|wheel|kit|\w*ware|\w+wear|cake|bread|sandwich|snack|soup|pastry|dessert|candy)s?\b/i;
  const NEVER = /\b(?:weapon|gun|rifle|pistol|sword|dagger|spear|bomb|explosi|ammun|militar|army|navy|soldier|war\b|warfare|combat|police|prison|tortur|execut|kill|murder|death|dead|funer|burial|coffin|corpse|cremat|slaughter|slave|crim|thie|theft|drug|narcot|opium|cannabis|tobacco|cigar|smok|hookah|alcohol|liquor|medic|surg|clinic|hospital|patient|disease|disab|mechanical respirat|respirat|syringe|needle|inject|blood|urin|fec|feces|menstru|toilet|enema|diaper|incontin|sex|erot|condom|contracept|genital|breast|nud|fetish|penis|vagin|relig|ritual|sacred|holy|church|mosque|templ|synag|prayer|worship|liturg|altar|idol|god|devil|demon|occult|politic|election|electoral|vot|flag|protest|racis|ethnic|tribal|indigenous|aborig|national|tradition|people|persons?\b|man\b|men\b|wom[ae]n|child|company|brand|manufactur|corporat|book\b|novel\b|film|song|album|series|list|history|timeline|genre|species|trap|whip|cage|chastity|punish|veil|turban|hijab|scarf|headscar|headdress|baby|infant|razor|noose|gallows|guillotine|poison|pesticid|asbestos)|\w*(?:scarf|knife)\b/i;
  function fresh(page) {
    const name = page?.title || '', says = (page?.description || '').trim(), n = name.toLowerCase();
    if (!/^[A-Z][a-z]{2,}(?:[ -][a-z]{2,}){0,2}$/.test(name) || name.length > 24 || !/^[A-Za-z][^A-Z\d]{5,90}$/.test(says)) return null;
    if (/(s|ing|ware|ment|ry|ture)$/.test(n) && !/(ss|ring|swing|string|clothing iron|case)$/.test(n) || says.split(' ').length < 2 || /^(topics|topic|any|various|restrictions|process|act|practice|method|technique|collection)\b/i.test(says) || !OBJECT.test(says) || NEVER.test(`${name} ${says}`) || /^\w+(?:ese|[^d]ish|ean|ian|ican) /i.test(name)) return null;
    if (things.some(t => t[1] === n)) return null;
    const r = chance(n), viewed = Object.entries(page.pageviews || {}).filter(([, v]) => v).pop();
    return { key: '~' + n.replace(/ /g, '-'), n, pl: plural(n), short: n.length > 13 ? last(n) : n, icon: null, wiki: name.replace(/ /g, '_'), does: does(says), says, bad: one(r, OFTEN.bad), at: one(r, OFTEN.at), wish: one(r, OFTEN.wish), kind: '', live: true, newest: !!page.newest, viewed: viewed ? { day: viewed[0], times: viewed[1] } : null };
  }

  // ---- from a code to a page ----
  const live = new Map();                    // the ones that were looked up, by key
  const thing = key => key[0] === '~' ? live.get(key) || null : T.has(key) ? known(T.get(key)) : null;
  const shapeOf = k => forms[k] || loops[k] || { both, swap, rescue, revival }[k];
  const CODE = /^([a-z]+)\.([a-z]+|~[a-z]+(?:-[a-z]+){0,2})(?:\.([a-z]+|~[a-z]+(?:-[a-z]+){0,2}))?\.([a-z0-9]{4})$/;
  function read(code) {
    const m = CODE.exec(code || ''); if (!m) return null;
    const [, shape, a, b, seed] = m, s = shapeOf(shape); if (!s) return null;
    if (shape === 'rescue') return P.has(a) && H.has(b) ? { shape, a, b, seed } : null;
    if (shape === 'revival') return O.has(a) && C.has(b) ? { shape, a, b, seed } : null;
    const pair = shape === 'both' || shape === 'swap' || s.two; if (!!pair !== !!b || a === b) return null;
    return [a, b].filter(Boolean).every(k => k[0] === '~' || T.has(k)) ? { shape, a, b, seed } : null;
  }
  // the names in a code that still have to be looked up
  const missing = code => { const c = read(code); return c ? [c.a, c.b].filter(k => k?.[0] === '~' && !live.has(k)).map(k => up(k.slice(1).replace(/-/g, ' '))) : []; };

  function make(code) {
    const c = read(code); if (!c || missing(code).length) return null;
    const s = shapeOf(c.shape), r = chance(code); let w, icons, about = [];
    if (c.shape === 'rescue') {
      const [, icon, f, p, when, now, after, folk] = P.get(c.a), [, face, h, comes, acts, cost, since, crew, tool] = H.get(c.b);
      w = { f, F: up(f), p, when, now, after, folk, Folk: up(folk), h, ah: an(h), Ah: up(an(h)), H: title(h), aH: aN(h), comes, acts, cost, Cost: up(cost), since, crew, Crew: up(crew) }; icons = [face, icon, tool];
    } else if (c.shape === 'revival') {
      const [, icon, o, was, now, good, cost, gone] = O.get(c.a), [, face, crowd, pain, where, sign] = C.get(c.b);
      w = { o, ao: an(o), Ao: up(an(o)), O: title(o), aO: aN(o), was, now, good, cost, Cost: up(cost), gone, c: crowd, C: up(crowd), pain, where, sign }; icons = [icon, face, icon];
    } else {
      const a = thing(c.a), b = c.b && thing(c.b); if (!a || c.b && !b) return null;
      w = { ...wordsOf(a), ...(b ? wordsOf(b, '2') : {}) }; about = [a, b].filter(Boolean); icons = [...about.map(t => t.icon || 'cloth:' + t.n), s.sign];
    }
    const say = x => { const t = Array.isArray(x) ? one(r, x) : x; return up(fill(t, w)); };
    const names = some(r, s.name, s.name.length).map(x => fill(x, w)).filter(n => n.length <= 34);
    const step = ([dt, dd]) => [say(dt), say(dd)], pick = x => Array.isArray(x[0]) ? one(r, x) : x;
    const page = { code, shape: c.shape, scene: s.scene, sign: s.sign, icons, about, name: names[0] || w.S || w.H || w.O, head: say(s.head), lead: say(s.lead), how: s.how.map(step), who: say(s.who), pay: say(s.pay), ask: pick(s.ask).map(say), risk: say(s.risk), need: say(s.need), state: say(states) };
    const by = some(r, nobody, 2); page.reviews = some(r, s.rev, 2).map((x, i) => [say(x), by[i], 1 + Math.floor(r() * 5)]);
    page.look = Math.floor(r() * 1e9);
    return page;
  }

  // An idea for its drawings only, under the name that somebody gave it. It needs no look at Wikipedia: a drawing takes no more than a thing's name.
  function picture(code, name) {
    const c = read(code); if (!c) return null;
    const unknown = [c.a, c.b].filter(k => k?.[0] === '~' && !live.has(k));
    for (const k of unknown) { const n = k.slice(1).replace(/-/g, ' '); live.set(k, { key: k, n, pl: plural(n), short: n.length > 13 ? last(n) : n, icon: null, wiki: '', does: '', bad: '', at: '', wish: '', kind: '' }); }
    try { const p = make(code); return p && { ...p, name }; } finally { unknown.forEach(k => live.delete(k)); }
  }

  // ---- what the internet has to say about it, today ----
  // titles: the newest projects that people showed on Hacker News
  const TALK = [
    [/\bAI\b|\bLLMs?\b|\bGPT\b/i, 'AI', 'Ours is too, in a way. It has already asked for Fridays off.'],
    [/\bagents?\b/i, 'agents', 'We have one as well. It’s sitting in the corner, and it has already booked a flight.'],
    [/\bbrowser\b/i, 'browsers', 'Ours works in any browser, and also in the hallway.'],
    [/\bRust\b/, 'Rust', 'Ours has rust too, but only at the bottom.'],
    [/open[- ]source|\bOSS\b/i, 'open source', 'Ours is open as well, weekdays from nine to five.'],
    [/\bgames?\b/i, 'games', 'This one only feels like a game.'],
    [/self[- ]hosted|\blocal\b|offline/i, 'things that run at home', 'Ours is so local that it’s in the kitchen.'],
    [/\b3D\b/i, '3D', 'Ours has been in 3D from the start.'],
    [/\bfree\b/i, 'free things', 'Ours would be free too, if it weren’t for the price.'],
    [/\bCLI\b|terminal|command[- ]line/i, 'the command line', 'You can give ours commands as well. It doesn’t listen, but you can.'],
  ];
  function today(page, { titles = [], views = null } = {}) {
    const r = chance(page.code + 'now'), out = [], t = page.about[0], n = v => v.toLocaleString('en-US');
    if (t?.says) out.push({ text: `${t.newest ? 'Wikipedia got a new page not long ago' : 'There’s a page on Wikipedia'}: “${up(t.n)}”. What it says at the top is “${quotes(t.says.replace(/\.$/, ''))}”. ` + one(r, ['We think that there’s more to it.', 'And that’s where they stopped. We didn’t.', 'Not a word about its feelings.', 'We read that and couldn’t sleep.']), wiki: t.wiki });
    const v = t && (views || t.viewed);
    if (v?.times) { const c = Math.floor(v.times / 100); out.push({ text: `${n(v.times)} ${v.times === 1 ? 'person' : 'people'} looked up ${t.pl} on Wikipedia ${v.day ? 'on ' + new Date(v.day + 'T00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }) : 'yesterday'}. ` + (c > 1 ? `If one in a hundred buys this, that’s ${n(c)} customers a day.` : v.times > 1 ? 'We’ll be able to thank every customer by name.' : 'We’d like to talk to that person.'), wiki: t.wiki }); }
    if (titles.length > 20) {
      const word = t ? new RegExp(`\\b${last(t.n)}`, 'i') : null, about = word ? titles.filter(x => word.test(x)).length : 0;
      const hits = TALK.map(([re, name, joke]) => [titles.filter(x => re.test(x)).length, name, joke]).filter(([k]) => k > 2);
      if (hits.length) { const [k, name, joke] = one(r, hits); out.push({ text: `Of the last ${titles.length} projects that people showed on Hacker News, ${k} are about ${name}` + (t && !about ? `, and not one is about ${t.pl}. ` : '. ') + joke, news: true }); }
    }
    return out;
  }

  // ---- a new one ----
  // Every shape gets its turn. was: the codes of the last ideas, the newest first, so that nothing comes back soon.
  const SHARES = [['form', 58], ['rescue', 20], ['revival', 11], ['swap', 6], ['both', 5]];
  function invent(was = [], pool = [], r = Math.random) {
    pool.forEach(t => live.set(t.key, t));
    const old = was.map(read).filter(Boolean), used = n => new Set(old.slice(0, n).flatMap(c => [c.a, c.b])), kinds = new Set(old.slice(0, 14).map(c => c.shape));
    const seed = () => Array.from({ length: 4 }, () => '0123456789abcdefghijklmnopqrstuvwxyz'[Math.floor(r() * 36)]).join('');
    const free = (list, n) => { const u = used(n), l = list.filter(x => !u.has(x.key ?? x[0])); return l.length ? l : list; };
    let kind, roll = r() * 100; for (const [k, share] of SHARES) { kind = k; if ((roll -= share) < 0) break; }
    if (kind === 'rescue') return `rescue.${one(r, free(troubles, 16))[0]}.${one(r, free(helpers, 16))[0]}.${seed()}`;
    if (kind === 'revival') return `revival.${one(r, free(olds, 24))[0]}.${one(r, free(crowds, 24))[0]}.${seed()}`;
    const mine = things.map(known);
    // half of the things come from Wikipedia, when it answers
    const take = no => { const from = r() < .5 ? free(pool, 60) : []; return one(r, (from.length ? from : free(mine, 30)).filter(t => ![...no].some(k => t.kind.includes(k)))) || one(r, mine); };
    if (kind === 'swap' || kind === 'both') { const a = take(kind === 'both' ? 'zd' : ''); let b; do b = one(r, free(mine, 30).filter(t => kind !== 'both' || !t.kind)); while (b.key === a.key); return `${kind}.${a.key}.${b.key}.${seed()}`; }
    const all = { ...forms, ...loops }, left = Object.keys(all).filter(k => !kinds.has(k)), shape = one(r, left.length ? left : Object.keys(all)), a = take(all[shape].no || '');
    if (!all[shape].two) return `${shape}.${a.key}.${seed()}`;
    let b; do b = one(r, mine); while (b.key === a.key); return `${shape}.${a.key}.${b.key}.${seed()}`;
  }
  return { make, picture, read, missing, invent, today, fresh, chance, some, one, keep: t => live.set(t.key, t) };
})();
