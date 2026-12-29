// The made-up day, the made-up finds and what their finders kept back. In the real app the phone writes the day itself.
const DAY = (() => {
  const h = (a, b = 0) => a * 60 + b, NOW = h(19, 40);
  const PLACES = { home: LANG('Home'), bus: LANG('Bus'), work: LANG('Work'), bakery: LANG('Bakery'), park: LANG('Park'), library: LANG('Library'), market: LANG('Supermarket') };
  // in metres on a town of 1,800 by 1,400
  const AT = { home: [300, 180], bus: [850, 400], work: [1625, 400], bakery: [1425, 850], park: [1140, 710], library: [850, 1225], market: [300, 1225] };
  const day = () => [['home', h(7), h(8, 20)], ['bus', h(8, 25), h(8, 45), [300, 400, 1425, 400]], ['work', h(8, 50), h(13)], ['bakery', h(13, 10), h(13, 30)], ['park', h(13, 35), h(14, 20)], ['library', h(14, 30), h(16, 40)], ['market', h(16, 50), h(17, 15)], ['home', h(17, 30), NOW]]
    .map(([place, from, to, ride]) => { const [x, y, x2, y2] = ride || AT[place]; return { place, x, y, x2, y2, from, to, out: false }; });
  const WAY = [[300, 180], [300, 400], [1625, 400], [1425, 400], [1425, 850], [1140, 850], [1140, 710], [1140, 850], [850, 850], [850, 1225], [300, 1225], [300, 180]];

  // What a finder can ask. It's a fixed list, so nobody can write something else into it, and everyone reads it in their own language.
  const ASK = {
    ring: LANG('What hangs on the ring besides the keys?'), many: LANG('How many keys are on it?'), coins: LANG('What’s in the pocket for coins?'), inside: LANG('What does it look like inside?'), case: LANG('What does the case look like?'), screen: LANG('What’s the picture on the lock screen?'),
    zip: LANG('What hangs on the zip?'), thing: LANG('Name one thing that’s in it.'), pocket: LANG('What’s in a pocket?'), label: LANG('What’s written on the label?'), handle: LANG('What does the handle look like?'), mark: LANG('Is there a mark on it, and where?'),
  };
  const KINDS = { keys: [LANG('Keys'), 'ring', 'many'], wallet: [LANG('Wallet'), 'coins', 'inside'], phone: [LANG('Phone'), 'case', 'screen'], bag: [LANG('Bag'), 'zip', 'thing'], glasses: [LANG('Glasses'), 'case', 'mark'], earphones: [LANG('Earphones'), 'case', 'mark'], jacket: [LANG('Jacket'), 'pocket', 'label'], umbrella: [LANG('Umbrella'), 'handle', 'mark'], other: [LANG('Something else'), 'mark'] };
  const COLORS = { black: [LANG('Black'), '#141014'], white: [LANG('White'), '#FFFFFF'], gray: [LANG('Gray or silver'), '#A9A9B2'], brown: [LANG('Brown'), '#8A5A33'], red: [LANG('Red'), '#D8322F'], yellow: [LANG('Yellow or gold'), '#F2C230'], green: [LANG('Green'), '#2F9E55'], blue: [LANG('Blue'), '#2F6FD8'] };

  const KEPT = { keys: LANG('A small wooden boat'), wallet: LANG('A ticket for the zoo'), phone: LANG('It has stripes, and one corner is broken'), bag: LANG('A little bell'), glasses: LANG('It’s green and closes with a button'), earphones: LANG('Someone drew a star on it'), jacket: LANG('A blue button'), umbrella: LANG('Like the head of a duck'), other: LANG('A scratch on the back') };
  const find = (kind, color, at, t, where, more) => ({ id: `${kind}-${t}`, kind, color, x: at[0], y: at[1], t, where, ask: KINDS[kind][1], kept: KEPT[kind], ...more });
  const STATION = [1625, 1250];
  const finds = () => [
    find('keys', '', AT.park, h(15, 5), 'me'), find('keys', '', [1400, 400], h(9, 30), 'desk', { ask: 'many', kept: LANG('Four') }), find('keys', '', AT.park, h(10, 50), 'me'), find('keys', '', STATION, h(16, 10), 'desk'),
    find('wallet', 'black', AT.bakery, h(13, 50), 'desk'), find('wallet', 'brown', AT.library, h(18, 20), 'me'), find('wallet', '', STATION, h(12), 'desk'),
    find('phone', '', AT.market, h(17, 20), 'desk'), find('bag', 'blue', AT.library, h(17, 10), 'desk'), find('bag', 'black', [700, 400], h(8, 5), 'me'), find('glasses', '', AT.library, h(16, 55), 'desk'),
    find('earphones', 'white', AT.park, h(18), 'me'), find('jacket', 'green', [1420, 400], h(8, 55), 'desk'), find('jacket', '', AT.park, h(14, 40), 'there'), find('umbrella', 'black', AT.market, h(17, 40), 'desk'), find('umbrella', 'red', [900, 400], h(12, 30), 'desk'),
  ];
  // Someone finds it after all, at the last place that is still in question
  const later = (lost, day) => { const s = day.filter(s => !s.out && s.to > (lost.since ?? -1)).at(-1); return s && find(lost.kind, lost.color, s.x2 == null ? [s.x, s.y] : [s.x2, s.y2], NOW, 'me'); };
  return { NOW, PLACES, AT, WAY, ASK, KINDS, COLORS, day, finds, later, SIZE: [1800, 1400] };
})();
