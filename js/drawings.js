// Every drawing on the page: the marks on the tabs, the rocket, Jonemo, the hexagons.
const DRAW = (() => {
  const svg = (box, inner) => `<svg viewBox="${box}" aria-hidden="true">${inner}</svg>`;
  const ink = { night: '#110D1C', white: '#FFFFFF', sky: '#26B9FC', aqua: '#00F6FF', green: '#1CC580', amber: '#F8BF4C', coral: '#FF6162', pink: '#FF64FE', violet: '#6E4CD4', deep: '#184667' };

  // Jonemo's two eyes. "pupil" moves when the pointer does.
  const eyes = (x, y, r, light, dark) => [-1, 1].map(s => `<g transform="translate(${x + s * 1.18 * r} ${y}) scale(${r})"><g class="eye"><circle r="1" fill="${light}"/><g class="pupil"><circle cx=".12" cy="-.06" r=".52" fill="${dark}"/><circle cx=".31" cy="-.27" r=".14" fill="${light}"/></g></g></g>`).join('');

  // the platform's mark: many different rings making one round thing
  const rings = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${c}" stroke-width="2.6"><ellipse cx="-3" cy="-8" rx="5" ry="3.4" transform="rotate(-35 -3 -8)"/><circle cx="7.5" cy="-3.5" r="4"/><ellipse cx="-9" cy="2.5" rx="2.8" ry="4.4"/><circle cx="-.6" cy="1.6" r="2.4"/><ellipse cx="0" cy="10" rx="4.4" ry="3" transform="rotate(30 0 10)"/><circle cx="9" cy="7.5" r="3.2"/></g>`;
  const hexPath = 'M0 76V31.2C0 28.1 1.7 25.2 4.3 23.6L42.2 1.2C44.9-.4 48.2-.4 50.9 1.2L88.8 23.6C91.5 25.2 93.1 28.1 93.1 31.2V76C93.1 79.2 91.5 82.1 88.8 83.7L50.9 106.1C48.2 107.7 44.9 107.7 42.2 106.1L4.3 83.7C1.7 82.1 0 79.2 0 76Z';

  const mark = {
    dice: svg('0 0 256 256', '<path fill="currentColor" d="M192,32H64A32,32,0,0,0,32,64V192a32,32,0,0,0,32,32H192a32,32,0,0,0,32-32V64A32,32,0,0,0,192,32ZM92,176a12,12,0,1,1,12-12A12,12,0,0,1,92,176Zm0-72a12,12,0,1,1,12-12A12,12,0,0,1,92,104Zm36,36a12,12,0,1,1,12-12A12,12,0,0,1,128,140Zm36,36a12,12,0,1,1,12-12A12,12,0,0,1,164,176Zm0-72a12,12,0,1,1,12-12A12,12,0,0,1,164,104Z"/>'),
    platform: svg('0 0 32 32', rings(16, 16, 1.12, 'currentColor')),
    jonemo: svg('0 0 32 32', `<circle cx="16" cy="16" r="15.5" fill="none"/>` + eyes(16, 16, 7, ink.white, '#1C2840').replace(/<circle r="1"/g, '<circle r=".93" stroke="#1C2840" stroke-width=".17"')),
    any: svg('0 0 24 24', '<path fill="currentColor" d="M15.39,3.5Q15.85,4.3 15.39,5.1L14.39,6.83Q13.93,7.63 13,7.63L11,7.63Q10.08,7.63 9.61,6.83L8.61,5.1Q8.15,4.3 8.61,3.5L9.61,1.77Q10.07,0.97 11,0.97L13,0.97Q13.93,0.97 14.39,1.77zM22.06,7.35Q22.52,8.15 22.06,8.95L21.06,10.68Q20.59,11.48 19.67,11.48L17.67,11.48Q16.74,11.48 16.28,10.68L15.28,8.95Q14.82,8.15 15.28,7.35L16.28,5.62Q16.74,4.82 17.67,4.82L19.67,4.82Q20.59,4.82 21.06,5.62zM22.06,15.05Q22.52,15.85 22.06,16.65L21.06,18.38Q20.59,19.18 19.67,19.18L17.67,19.18Q16.74,19.18 16.28,18.38L15.28,16.65Q14.82,15.85 15.28,15.05L16.28,13.32Q16.74,12.52 17.67,12.52L19.67,12.52Q20.59,12.52 21.06,13.32zM15.39,18.9Q15.85,19.7 15.39,20.5L14.39,22.23Q13.93,23.03 13,23.03L11,23.03Q10.08,23.03 9.61,22.23L8.61,20.5Q8.15,19.7 8.61,18.9L9.61,17.17Q10.07,16.37 11,16.37L13,16.37Q13.93,16.37 14.39,17.17zM8.72,15.05Q9.18,15.85 8.72,16.65L7.72,18.38Q7.26,19.18 6.33,19.18L4.33,19.18Q3.41,19.18 2.94,18.38L1.94,16.65Q1.48,15.85 1.94,15.05L2.94,13.32Q3.41,12.52 4.33,12.52L6.33,12.52Q7.26,12.52 7.72,13.32zM8.72,7.35Q9.18,8.15 8.72,8.95L7.72,10.68Q7.26,11.48 6.33,11.48L4.33,11.48Q3.41,11.48 2.94,10.68L1.94,8.95Q1.48,8.15 1.94,7.35L2.94,5.62Q3.41,4.82 4.33,4.82L6.33,4.82Q7.26,4.82 7.72,5.62zM15.39,11.2Q15.85,12 15.39,12.8L14.39,14.53Q13.93,15.33 13,15.33L11,15.33Q10.08,15.33 9.61,14.53L8.61,12.8Q8.15,12 8.61,11.2L9.61,9.47Q10.07,8.67 11,8.67L13,8.67Q13.93,8.67 14.39,9.47z"/>'),      // ANY OS's own sign
    hi: svg('-7 -3 107 113', `<path fill="currentColor" fill-rule="evenodd" d="${hexPath}M22 28H32V47C35 44 38 43 42 43C53 43 58 49 58 59V79H48V60C48 54 45 51.500 40.500 51.500C35 51.500 32 55 32 61V79H22ZM66 44H76V79H66ZM71 25.500A6 6 0 1 0 71 37.500A6 6 0 1 0 71 25.500Z"/>`),
    os: svg('-7 -3 107 113', `<path d="${hexPath}" fill="none" stroke="currentColor" stroke-width="9"/>`),
    // two ribbons wound on a cylinder that lies on its side, seen from the front, where they cross as an X. The one behind stops just short of the one in front.
    thanx: svg('0 0 24 24', '<path fill="#3BB2B8" d="M1.50 2.30C2.35 1.79 3.21 1.51 4.06 1.50C4.91 1.49 5.77 1.73 6.62 2.22C7.47 2.71 8.32 3.44 9.18 4.36C10.03 5.28 10.88 6.39 11.74 7.60C10.86 8.85 9.99 10.21 9.11 11.59C8.48 10.59 7.84 9.60 7.21 8.66C6.57 7.71 5.94 6.81 5.31 6.00C4.67 5.18 4.04 4.44 3.40 3.82C2.77 3.19 2.13 2.68 1.50 2.30ZM22.50 21.70C21.65 22.21 20.79 22.49 19.94 22.50C19.09 22.51 18.23 22.27 17.38 21.78C16.53 21.29 15.68 20.56 14.82 19.64C13.97 18.72 13.12 17.61 12.26 16.40C13.14 15.15 14.01 13.79 14.89 12.41C15.52 13.41 16.16 14.40 16.79 15.34C17.43 16.29 18.06 17.19 18.69 18.00C19.33 18.82 19.96 19.56 20.60 20.18C21.23 20.81 21.87 21.32 22.50 21.70Z"/><path fill="#F28F3B" d="M1.50 21.70C3.25 20.65 5.00 18.56 6.75 16.02C8.50 13.48 10.25 10.52 12.00 7.98C13.75 5.44 15.50 3.35 17.25 2.30C19.00 1.25 20.75 1.25 22.50 2.30L22.50 2.30C20.75 3.35 19.00 5.44 17.25 7.98C15.50 10.52 13.75 13.48 12.00 16.02C10.25 18.56 8.50 20.65 6.75 21.70C5.00 22.75 3.25 22.75 1.50 21.70Z"/>'),
    key: svg('0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.800" cy="16.200" r="4.700"/><path d="M11.200 12.800L20.500 3.500M16.300 7.700L19.600 11"/></g>'),
    plate: svg('0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3V8A2.800 2.800 0 0 0 9.600 8V3M6.800 3V21M17 21V14M17 14C14 14 13.500 11 13.700 8.500C13.900 5.500 15.300 3 17 3Z"/></g>'),
    parking: svg('0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2.500" y="2.500" width="19" height="19" rx="5.500"/><path d="M9.500 17V7H12.700A3.200 3.200 0 0 1 12.700 13.400H9.500"/></g>'),
    spit: svg('0 0 24 24', '<path d="M12 1.500V22.500M8.500 22.500H15.500" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path fill="currentColor" d="M4.500 5.600Q12 1.800 19.500 5.600L18.900 8Q12 11 5.100 8ZM5.600 9.900Q12 12.700 18.400 9.900L17.700 12.700Q12 15 6.300 12.700ZM6.800 14.600Q12 16.700 17.200 14.600L16.500 17.400Q12 19.900 7.500 17.400Z"/>'),
    idea: svg('0 0 32 32', '<path d="M16 5V27M5 16H27" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'),
  };

  // Jonemo, in his own colors, until the real one has loaded: name, color, ink, place and size of each circle, in parts of his radius
  const marbles = [['Create|a wallet', '#EAC8CF', '#411A23', -.6, .35, .3], ['I have a|wallet', '#411A23', '#EAC8CF', .6, .35, .3]];
  const jonemo = () => svg('0 0 400 400', `<circle cx="200" cy="200" r="196" fill="#1C2840"/>` + eyes(200, 190, 28, ink.white, '#1C2840') + '<path d="M172 246Q200 266 228 246" fill="none" stroke="#C8D3EA" stroke-width="7" stroke-linecap="round"/>'
    + marbles.map(([t, c, i, x, y, r]) => { const X = 200 + x * 196, Y = 200 + y * 196, R = r * 196, l = t.split('|');
      return `<circle cx="${X}" cy="${Y}" r="${R}" fill="${c}"/>` + l.map((q, n) => `<text x="${X}" y="${Y + 5.500 + (n - .5) * 19}" text-anchor="middle" font-size="16.500" font-weight="700" fill="${i}">${q}</text>`).join(''); }).join(''));

  const hex = `<svg class="hex" viewBox="-3 -3 99 113.3" aria-hidden="true"><path d="${hexPath}"/></svg>`;
  const icon = {
    tag: '<path d="M4 20h4L19 9a2.800 2.800 0 0 0-4-4L4 16v4ZM13.500 6.500l4 4"/>',
    pin: '<path d="M8.5 3.5h7l-1 7 3.500 3.500v1.500H6V14l3.500-3.500-1-7ZM12 15.500V21"/>',
    call: '<path d="M6 3.5h4l2 5-2.6 1.8a12 12 0 0 0 5.3 5.3L16.5 13l5 2v4a2 2 0 0 1-2.2 2A17 17 0 0 1 4 5.7 2 2 0 0 1 6 3.500Z"/>',
    mail: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    chat: '<path d="M4 4.500h16a1.5 1.5 0 0 1 1.5 1.500v9a1.5 1.5 0 0 1-1.5 1.500h-8.500L7 20.500v-4H4A1.5 1.5 0 0 1 2.5 15V6A1.5 1.5 0 0 1 4 4.500Z"/>',
    video: '<rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="m15.5 10.5 6-3.500v10l-6-3.5"/>',
    photos: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="9.5" r="1.8"/><path d="m4 18 5.5-5 3.5 3 3-2.5 4.5 4"/>',
    bulb: '<path d="M9 17.500h6M10 21h4M8.500 14.500A6.500 6.500 0 1 1 15.500 14.500c-.6.6-.9 1.600-.9 3h-5.200c0-1.400-.3-2.400-.9-3Z"/>',
    hand: '<path d="M14.500 4.500a4.500 4.500 0 0 0-5 6L3.500 16.500a2.500 2.500 0 0 0 4 4L13.500 14.500a4.500 4.500 0 0 0 6-5l-3 2.500-3-1-1-3Z"/>',
    people: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 2.600-6.500 6.500-6.500s6.500 2.500 6.500 6.500M15.500 4.800a3.500 3.500 0 0 1 0 6.400M17.500 14c2.500.7 4 2.900 4 6"/>',
    code: '<path d="M8.500 7L3.500 12L8.500 17M15.500 7L20.500 12L15.500 17M13.500 5L10.500 19"/>',
    heart: '<path d="M12 20S3.500 15 3.500 9.200A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 8.500 2.700C20.500 15 12 20 12 20Z"/>',
    meet: '<path d="M12 21.500s7-6.2 7-11.500a7 7 0 0 0-14 0c0 5.3 7 11.5 7 11.500Z"/><circle cx="12" cy="10" r="2.5"/>',
  };

  // ---- people and an AI who make something together, each one adding a piece ----
  const limb = (d, k, w = 19) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const hairs = {
    bun: '<path d="M-29 4A29 29 0 0 1 29 4C16 -12 -8 -14 -29 4Z"/><circle cx="0" cy="-33" r="12"/>',
    curls: '<circle cx="-21" cy="-13" r="13"/><circle cx="-7" cy="-24" r="14"/><circle cx="10" cy="-24" r="14"/><circle cx="23" cy="-12" r="12"/>',
    cap: '<path d="M-29 -3A29 29 0 0 1 29 -3Z"/><rect x="6" y="-11" width="40" height="9" rx="4.5"/>',
    long: '<path d="M-29 34V-2A29 29 0 0 1 29 -2C10 -4 -4 -12 -10 -18C-10 -4 -16 6 -20 34Z"/>',
  };
  // x, y: where the feet stand. look: 1 to the right, -1 to the left. arms and legs: paths from the shoulders and hips, in the same measure as the picture.
  const person = ({ x, y, look, skin, hair, top, bottom, style, legs, back, front }) => {
    const face = `<g transform="translate(${x} ${y - 172}) scale(${look} 1)"><circle r="28" fill="${skin}"/><g fill="${hair}">${hairs[style]}</g><circle cx="7" cy="1" r="3.6" fill="${ink.night}"/><circle cx="20" cy="1" r="3.6" fill="${ink.night}"/><path d="M6 11Q14 19 21 10" fill="none" stroke="${ink.night}" stroke-width="3.4" stroke-linecap="round"/></g>`;
    return (back ? limb(back, skin, 17) : '') + limb(legs || `M${x - 12} ${y - 70}V${y - 8}M${x + 12} ${y - 70}V${y - 8}`, bottom, 22) + `<rect x="${x - 31}" y="${y - 141}" width="62" height="82" rx="25" fill="${top}"/>` + face + (front ? limb(front, skin, 17) : '');
  };
  const robot = (x, y) => `<rect x="${x - 34}" y="${y + 36}" width="68" height="58" rx="20" fill="${ink.night}"/><circle cx="${x}" cy="${y + 64}" r="9" fill="${ink.green}"/><path d="M${x} ${y - 30}V${y - 46}" stroke="${ink.night}" stroke-width="6"/><circle cx="${x}" cy="${y - 50}" r="8" fill="${ink.pink}"/><rect x="${x - 42}" y="${y - 30}" width="84" height="60" rx="22" fill="${ink.night}"/><rect class="blink" x="${x - 24}" y="${y - 12}" width="12" height="20" rx="6" fill="${ink.green}"/><rect class="blink" x="${x + 6}" y="${y - 12}" width="12" height="20" rx="6" fill="${ink.green}"/>`;
  const skins = ['#F6C29A', '#8D5636', '#D9935F'];

  // the first page's picture, a rocket: one paints it, one brings its window, one brings a fin, and the AI flies up with the tip
  const rocket = () => svg('0 0 600 600', `<path d="M20 588H580" stroke="${ink.night}" stroke-width="6" stroke-linecap="round"/>`
    + `<path d="M262 520H338L352 556H248Z" fill="${ink.night}"/><path d="M262 556V586M338 556V586" stroke="${ink.night}" stroke-width="12"/><path d="M238 400C196 424 178 470 180 530L244 500Z" fill="${ink.coral}"/>`
    + `<path d="M243 190H357C376 250 384 320 380 392Q378 460 356 524H244Q222 460 220 392C216 320 224 250 243 190Z" fill="${ink.sky}"/><path d="M227 448H373Q369 470 364 490H236Q231 470 227 448Z" fill="${ink.violet}"/><path d="M219 366H274A8 8 0 0 1 274 382H262A7 7 0 0 1 262 396H282A8 8 0 0 1 282 412H221Q218 390 219 366Z" fill="${ink.amber}"/>`
    + `<circle cx="300" cy="288" r="42" fill="${ink.deep}"/>`
    + `<g class="tip"><path d="M246 172C256 120 276 74 300 44C324 74 344 120 354 172Z" fill="${ink.coral}"/>` + limb('M424 170Q376 176 346 108M430 190Q388 208 356 160', ink.night, 13) + robot(448, 116) + `<path class="puff" d="M432 216L424 244M448 218V252M464 216L472 244" stroke="${ink.amber}" stroke-width="8" stroke-linecap="round"/></g>`
    + limb('M118 586L196 236M168 586L232 244', ink.deep, 9) + limb('M129 536H177M140 486H186M151 436H195M162 386H204M173 336H213M184 286H222', ink.deep, 8)
    + person({ x: 150, y: 452, look: 1, skin: skins[1], hair: ink.night, style: 'curls', top: ink.green, bottom: ink.deep, legs: 'M138 380L142 428M162 380L176 402L172 428', back: null, front: 'M168 330Q200 344 236 374' }) + limb('M226 364L262 398', ink.night, 8) + `<rect x="254" y="384" width="34" height="26" rx="6" fill="${ink.white}" stroke="${ink.night}" stroke-width="5" transform="rotate(45 271 397)"/>`
    + person({ x: 62, y: 584, look: 1, skin: skins[0], hair: ink.coral, style: 'long', top: ink.amber, bottom: ink.violet, front: 'M44 466Q20 420 40 366M82 466Q108 420 88 366' }) + `<circle cx="64" cy="336" r="40" fill="${ink.amber}"/><circle cx="64" cy="336" r="27" fill="#BFF3FF"/><path d="M50 338Q52 322 66 320" fill="none" stroke="${ink.white}" stroke-width="6" stroke-linecap="round"/>`
    + `<g class="fin">` + person({ x: 508, y: 584, look: -1, skin: skins[2], hair: ink.night, style: 'bun', top: ink.pink, bottom: ink.deep }) + `<path d="M396 400C438 424 456 470 454 530L390 500Z" fill="${ink.coral}"/>` + limb('M490 464Q470 500 440 482M526 466Q520 530 446 512', skins[2], 17) + `</g>`);
  // a map of someone's day: their way through town, and a key that was found beside it
  const map = () => svg('0 0 400 400', `<rect width="400" height="400" rx="34" fill="#F4EDE2"/><path d="M-10 268C90 244 130 330 230 306S360 250 410 262V410H-10Z" fill="#8FD8F2"/><path d="M232 26H372V128H232Z" fill="#A9DDB4"/>`
    + `<path d="M0 84H400M0 200H400M96 0V252M212 0V288M316 0V262" stroke="#FFFFFF" stroke-width="17"/>`
    + `<path d="M52 46V84H212V200H316V152" fill="none" stroke="${ink.night}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 15"/><circle cx="52" cy="44" r="13" fill="${ink.sky}" stroke="${ink.night}" stroke-width="6"/><circle cx="316" cy="148" r="13" fill="${ink.sky}" stroke="${ink.night}" stroke-width="6"/>`
    + `<path d="M172 262C126 214 116 192 116 170A56 56 0 0 1 228 170C228 192 218 214 172 262Z" fill="${ink.coral}" stroke="${ink.night}" stroke-width="7" stroke-linejoin="round"/><g fill="none" stroke="${ink.night}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><circle cx="157" cy="184" r="15"/><path d="M168 173L198 143M184 157L195 168"/></g>`);

  // a street from above: the spots are full, one of them says when it will be free, and a car is already on its way there
  const car = (x, y, turn, body) => `<g transform="translate(${x} ${y}) rotate(${turn})"><rect x="-23" y="-42" width="46" height="84" rx="15" fill="${body}" stroke="${ink.night}" stroke-width="5"/><path d="M-14 -16Q0 -25 14 -16L11 -3H-11ZM-12 26Q0 32 12 26L10 16H-10Z" fill="${ink.night}"/></g>`;
  const street = () => svg('0 0 400 400', `<rect width="400" height="400" rx="34" fill="#F4EDE2"/><path d="M24 24H376V74H24ZM24 346H376V376H24Z" fill="#A9DDB4"/><path d="M0 216H400V320H0Z" fill="#8B8794"/><path d="M20 106H380V216H20Z" fill="#8B8794"/>`
    + `<path d="M20 108V212M92 108V212M164 108V212M236 108V212M308 108V212M380 108V212" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>`
    + car(56, 160, 0, ink.sky) + car(128, 160, 180, ink.amber) + car(200, 160, 0, ink.coral) + car(272, 160, 180, '#FFFFFF') + car(344, 160, 0, ink.green)
    + `<path d="M108 268H190Q200 268 200 256V222" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 15"/>` + car(56, 268, 90, ink.pink)
    + `<path d="M112 22H288Q304 22 304 38V74Q304 90 288 90H214L200 108L186 90H112Q96 90 96 74V38Q96 22 112 22Z" fill="${ink.night}"/><text x="200" y="65" text-anchor="middle" font-size="${LANG.now === 'en' ? 26 : 24}" font-weight="700" fill="#FFFFFF">${LANG('Free in 10 min')}</text>`);

  // a plate as the map, as in the app itself: the spit in the middle is you
  const spit = () => svg('0 0 300 300', '<circle cx="150" cy="150" r="148" fill="#F4F1DE"/><circle cx="150" cy="150" r="138" fill="#F4E04D"/><circle cx="150" cy="150" r="82" fill="none" stroke="#6D071A" stroke-width="2" stroke-dasharray=".1 8" stroke-linecap="round"/>'
    + '<g transform="translate(-37.500 -37.500) scale(1.25)"><path d="M150 119V181M141 182H159" stroke="#3D405B" stroke-width="5" stroke-linecap="round"/><path d="M134 130Q150 121 166 130L159 168Q150 174 141 168Z" fill="#B81D13"/><path d="M135 137Q150 144 165 137M137 147Q150 154 163 147M139 157Q150 163 161 157" fill="none" stroke="#6D071A" stroke-width="3.500" stroke-linecap="round"/></g>'
    + [[202, 104], [84, 122], [196, 214], [92, 214], [244, 152], [140, 44], [56, 172]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="17" fill="#B81D13" stroke="#6D071A" stroke-width="2.500"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="800" fill="#F4F1DE">${i + 1}</text>`).join(''));

  // four dishes, seen from above
  const plateOf = inner => svg('0 0 120 120', `<circle cx="60" cy="60" r="54" fill="#FFFFFF" stroke="#D9D6CC" stroke-width="3"/>${inner}`);
  const dish = {
    noodles: plateOf(`<circle cx="60" cy="60" r="42" fill="${ink.amber}"/><path d="M30 52Q45 38 60 52T90 52M28 66Q44 52 60 66T92 66M34 80Q47 68 60 80T86 80" fill="none" stroke="#FFF3CE" stroke-width="6" stroke-linecap="round"/><circle cx="72" cy="42" r="10" fill="#FFFFFF"/><circle cx="72" cy="42" r="5" fill="#F28C28"/><path d="M36 38L52 30M40 45L54 38" stroke="${ink.green}" stroke-width="5" stroke-linecap="round"/>`),
    pizza: plateOf(`<circle cx="60" cy="60" r="43" fill="#C9803A"/><circle cx="60" cy="60" r="36" fill="#FFD66B"/><g fill="#D8433B"><circle cx="46" cy="46" r="8"/><circle cx="74" cy="48" r="8"/><circle cx="60" cy="68" r="8"/><circle cx="40" cy="72" r="6"/><circle cx="80" cy="74" r="7"/></g><path d="M60 17V103M23 39L97 81M23 81L97 39" stroke="#C9803A" stroke-width="2.500"/>`),
    salad: plateOf(`<circle cx="60" cy="60" r="42" fill="#5DB64B"/><path d="M34 54Q46 34 60 50Q74 32 88 54Q80 76 60 70Q40 78 34 54Z" fill="#8EDC6D"/><g fill="${ink.coral}"><circle cx="44" cy="72" r="9"/><circle cx="78" cy="68" r="9"/><circle cx="60" cy="42" r="8"/></g><circle cx="60" cy="84" r="7" fill="#FFFFFF"/>`),
    cake: plateOf(`<path d="M28 74L78 32Q96 44 94 72Z" fill="#FFE3EC"/><path d="M28 74H94V90Q60 100 28 90Z" fill="#B5673A"/><path d="M28 74H94V80H28Z" fill="#FFFFFF"/><circle cx="72" cy="50" r="8" fill="#D8433B"/>`),
  };
  // the mark of a project that has no drawing: the first letter of its name
  const letter = name => { const c = ([...name.trim()][0] || '?').toUpperCase().replace(/[&<>"']/g, k => `&#${k.charCodeAt(0)};`); return svg('0 0 32 32', `<text x="16" y="25.500" text-anchor="middle" font-size="28" font-weight="700" fill="currentColor">${c}</text>`); };
  return { letter, mark, jonemo, hex, icon, rocket, map, street, spit, dish };
})();
