const test = require('node:test'), is = require('node:assert'), CORE = require('../core.js');
const day = [{ place: 'a', x: 0, y: 0, from: 480, to: 540 }, { place: 'ride', x: 0, y: 0, x2: 2000, y2: 0, from: 540, to: 560 }, { place: 'b', x: 2000, y: 0, from: 560, to: 700 }];
const find = (x, t, more) => CORE.open({ id: '1', kind: 'keys', x, y: 0, t, ask: 'ring', kept: 'a boat', ...more }), one = (f, lost = {}, d = day) => CORE.fit(f, { kind: 'keys', ...lost }, d);
test('what others see holds a square, a quarter of an hour and no answer', () => { const o = find(1234, 611); is.deepEqual([o.x, o.y, o.t], [1250, 50, 600]); is.ok(!JSON.stringify(o).includes('boat')); });
test('found where someone was, after they came', () => is.equal(one(find(2000, 720)).stretch.place, 'b'));
test('found on the way of a ride', () => is.equal(one(find(1000, 600)).stretch.place, 'ride'));
test('found before they came by', () => is.equal(one(find(2000, 500)).no, 'early'));
test('found where they never were', () => is.equal(one(find(9000, 720)).no, 'far'));
test('they still had it later on', () => is.equal(one(find(0, 600), { since: 560 }).no, 'far'));
test('a place that was left out', () => is.equal(one(find(2000, 720), {}, day.map(s => ({ ...s, out: s.place !== 'a' }))).no, 'far'));
test('another kind of thing', () => is.equal(one(find(0, 600, { kind: 'bag' })), null));
test('sooner, closer and the same color come first', () => {
  const at = (x, t, color, id) => find(x, t, { color, id }), ids = (finds, lost) => CORE.look(finds, { kind: 'keys', ...lost }, day).fits.map(f => f.find.id).join('');
  is.equal(ids([at(2000, 1100, '', 'b'), at(2000, 710, '', 'a')]), 'ab'); is.equal(ids([at(2150, 710, '', 'b'), at(2000, 710, '', 'a')]), 'ab'); is.equal(ids([at(2000, 710, 'red', 'b'), at(2000, 710, 'blue', 'a')], { color: 'blue' }), 'ab');
});
