// What a posted project may hold. One place for it: the page checks it before anything is sent, and server/ checks it again.
globalThis.RULES = {
  // the questions on the form, how long an answer may be, and what it's called on the project's page
  fields: { name: { most: 40 }, what: { most: 600 }, can: { most: 400, title: 'What I can do' }, who: { most: 400, title: 'Who I’m looking for' }, pay: { most: 400, title: 'What people would pay for' } },
  colors: { blue: 'Blue', forest: 'Green', raspberry: 'Raspberry', madder: 'Brown', yellow: 'Yellow', plum: 'Plum', olive: 'Olive' },
  person: { most: 30 },
  // the site's own projects, by their address. They can be liked and added like the posted ones.
  ours: ['jonemo', 'any-network', 'hiu-sh', 'any-os', 'thanx', 'lost-and-found', 'prezzo', 'parking', 'shawarma', 'generator'],
  // the code of an idea from the Generator, for its drawings: its shape, what it's about, and a number
  look: code => typeof code === 'string' && code.length <= 90 && /^[a-z]+(\.~?[a-z]+(-[a-z]+){0,2}){1,2}\.[a-z0-9]{4}$/.test(code) ? code : undefined,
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
    p.color = Object.hasOwn(this.colors, raw?.color) ? raw.color : 'forest'; const from = this.look(raw?.from); if (from) p.from = from;
    const code = this.code(raw?.code); if (code) p.code = code;
    if (!p.name) return { error: 'Give it a name first.' };
    if (!p.what) return { error: 'Say what should exist first.' };
    if (!code && this.clean(raw?.code, 200, false)) return { error: this.noCode };
    if (this.secret(Object.values(p).join('\n'))) return { error: 'This looks like a wallet’s words or a private key. Never put those on a page. Take them out, and then post it.' };
    return { project: p };
  },
};
