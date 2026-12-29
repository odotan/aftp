// What a posted project may hold. One place for it: the page checks it before anything is sent, and server/ checks it again.
globalThis.RULES = {
  // the questions on the form, how long an answer may be, and what it's called on the project's page
  fields: { name: { most: 40 }, what: { most: 600 }, can: { most: 400, title: 'What I can do' }, who: { most: 400, title: 'Who I’m looking for' }, pay: { most: 400, title: 'What people would pay for' } },
  colors: { blue: 'Blue', forest: 'Green', raspberry: 'Raspberry', madder: 'Brown', yellow: 'Yellow', plum: 'Plum', olive: 'Olive' },
  person: { most: 30 },
  // the site's own projects, by their address. They can be liked and added like the posted ones.
  ours: ['jonemo', 'cards', 'any-network', 'hiu-sh', 'any-os', 'thanx', 'lost-and-found', 'prezzo', 'parking', 'shawarma', 'song'],
  // the code of an idea from the Generator, for its drawings: its shape, what it's about, and a number
  look: code => typeof code === 'string' && code.length <= 90 && /^[a-z]+(\.~?[a-z]+(-[a-z]+){0,2}){1,2}\.[a-z0-9]{4}$/.test(code) ? code : undefined,
  // The fonts that a project can wear: its name, the font for the longer words when it's only good for large ones, and how high its lines are
  fonts: {
    nunito: ['Nunito'], familjen: ['Familjen Grotesk'], inter: ['Inter'], outfit: ['Outfit'],
    space: ['Space Grotesk'], fraunces: ['Fraunces'], bungee: ['Bungee', 'outfit', 1.08], bangers: ['Bangers', 'nunito', 1.05],
    lobster: ['Lobster', 'nunito', 1.15], pacifico: ['Pacifico', 'nunito', 1.35], righteous: ['Righteous', 'outfit', 1.08], fredoka: ['Fredoka', 'fredoka', 1.05],
    pixelify: ['Pixelify Sans', 'space', 1.05], abril: ['Abril Fatface', 'fraunces', 1.08], alfa: ['Alfa Slab One', 'familjen', 1.1], audiowide: ['Audiowide', 'space', 1.1],
    patrick: ['Patrick Hand', 'patrick', 1.05], courier: ['Courier Prime', 'courier', 1.1], dmserif: ['DM Serif Display', 'inter', 1.08], bebas: ['Bebas Neue', 'inter', 1.0],
    syne: ['Syne', 'inter', 1.1], grenze: ['Grenze Gotisch', 'fraunces', 1.0], titan: ['Titan One', 'nunito', 1.1], shrikhand: ['Shrikhand', 'nunito', 1.12],
    rye: ['Rye', 'familjen', 1.12], caprasimo: ['Caprasimo', 'nunito', 1.08], comfortaa: ['Comfortaa', 'comfortaa', 1.12], bricolage: ['Bricolage Grotesque', 'bricolage', 1.05],
  },
  // how well two colors stand out from each other, from 1 to 21
  light: c => { const [r, g, b] = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; },
  contrast: (a, b) => { const x = RULES.light(a), y = RULES.light(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); },
  // A project's look is a font, and maybe six colors and another picture, with points between them. The colors: the background, the words, a lively one, two more for its drawings, and what's around the page. Words that are hard to read on their background aren't taken. The picture is a number: which drawing of the same idea it is.
  worn(text) {
    const [font, ...colors] = typeof text === 'string' && text.length < 80 ? text.split('.') : []; if (!Object.hasOwn(RULES.fonts, font)) return undefined;
    const look = { font }, picture = /^p([1-9]\d?)$/.exec(colors.at(-1)); if (picture) { look.picture = +picture[1]; colors.pop(); }
    if (colors.length === 6 && colors.every(c => /^[0-9a-f]{6}$/.test(c)) && RULES.contrast(colors[0], colors[1]) >= 4.5) look.colors = colors;
    return look;
  },
  wear(look) { const w = RULES.worn(typeof look === 'string' ? look : [look?.font].concat(look?.colors || [], look?.picture ? 'p' + look.picture : []).join('.')); return w && [w.font, ...(w.colors || []), ...(w.picture ? ['p' + w.picture] : [])].join('.'); },
  // The address of a project's open code: a public one on GitHub, written in any usual way. Answers it in one form, https://github.com/WHO/WHAT, or nothing.
  code(text) {
    const m = /^(?:https?:\/\/)?(?:www\.)?github\.com\/([a-z\d](?:[a-z\d-]{0,37}[a-z\d])?)\/([\w.-]{1,100}?)(?:\.git)?(?:[\/?#]\S*)?$/i.exec(typeof text === 'string' ? text.trim() : '');
    if (!m || /^\.+$/.test(m[2]) || /^(about|apps|collections|customer-stories|enterprise|events|explore|features|issues|join|login|logout|marketplace|new|notifications|orgs|organizations|pricing|pulls|search|security|sessions|settings|signup|site|sponsors|stars|topics|trending|users)$/i.test(m[1])) return undefined;
    return `https://github.com/${m[1]}/${m[2]}`;
  },
  noCode: 'The address of the code doesn’t look right. It’s like github.com/name/project. Leave it empty if there’s none.',
  // plain text: no unseen signs that could turn words around or hide something
  clean(text, most, lines = true) {
    let t = typeof text === 'string' ? text.normalize('NFC') : '';
    t = t.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200B\u200E\u200F\u2028-\u202E\u2060-\u206F\uFEFF]/g, ' ').replace(/ {3,}/g, '  ').replace(/\n{3,}/g, '\n\n');
    return [...(lines ? t : t.replace(/\s+/g, ' ')).trim()].slice(0, most).join('').trim();
  },
  // A wallet's words or a private key must never be posted. Twelve or more plain words in a row, with none of the little words that every sentence has, or a long key.
  secret(text) {
    const LITTLE = /^(the|and|for|are|was|were|but|not|our|your|their|his|her|its|from|they|them|who|has|had|been|which|would|could|should|into|than|then|there|these|those|when|where|people|because)$/;
    if (/(^|[^0-9a-z])(0x)?[0-9a-f]{64}([^0-9a-z]|$)/i.test(text) || /\b[xyzt]prv[1-9A-HJ-NP-Za-km-z]{50,}/.test(text) || /(^|[^1-9A-HJ-NP-Za-km-z])[5KL][1-9A-HJ-NP-Za-km-z]{50,51}([^1-9A-HJ-NP-Za-km-z]|$)/.test(text) || /-----BEGIN [A-Z ]*PRIVATE KEY/.test(text)) return true;
    let run = 0;
    for (const w of text.toLowerCase().replace(/\b\d{1,2}[.):]?(?=\s)/g, ' ').split(/[\s,]+/)) { run = /^[a-z]{3,8}$/.test(w) && !LITTLE.test(w) ? run + 1 : 0; if (run >= 12) return true; }
    return false;
  },
  // Makes a project out of what someone wrote. Answers { project }, or { error } in words for the person.
  project(raw) {
    const p = Object.fromEntries(Object.entries(this.fields).map(([k, f]) => [k, this.clean(raw?.[k], f.most, k !== 'name')]));
    p.color = Object.hasOwn(this.colors, raw?.color) ? raw.color : 'forest'; const from = this.look(raw?.from); if (from) p.from = from; const wear = this.wear(raw?.wear); if (wear) p.wear = wear;
    const code = this.code(raw?.code); if (code) p.code = code;
    if (!p.name) return { error: 'Give it a name first.' };
    if (!p.what) return { error: 'Say what should exist first.' };
    if (!code && this.clean(raw?.code, 200, false)) return { error: this.noCode };
    if (this.secret(Object.values(p).join('\n'))) return { error: 'This looks like a wallet’s words or a private key. Never put those on a page. Take them out, and then post it.' };
    return { project: p };
  },
};
