const test = require('node:test');
const assert = require('node:assert/strict');
const { splitBill } = require('../../src/split');

test('splits evenly when the total divides exactly', () => {
  assert.deepEqual(splitBill({ total: 90, people: 3 }).sharesCents, [3000, 3000, 3000]);
});

test('leftover cents go to the first people and the sum stays exact', () => {
  const result = splitBill({ total: 100, people: 3 });
  assert.deepEqual(result.sharesCents, [3334, 3333, 3333]);
  assert.equal(result.sharesCents.reduce((a, b) => a + b, 0), result.grandTotalCents);
});

test('applies the tip before splitting', () => {
  const result = splitBill({ total: 100, people: 2, tipPercent: 10 });
  assert.equal(result.tipCents, 1000);
  assert.deepEqual(result.sharesCents, [5500, 5500]);
});

test('no tip by default', () => {
  assert.equal(splitBill({ total: 20, people: 1 }).tipCents, 0);
});

test('rejects a zero or negative total', () => {
  assert.throws(() => splitBill({ total: 0, people: 2 }), RangeError);
  assert.throws(() => splitBill({ total: -5, people: 2 }), RangeError);
});

test('rejects a people count that is not a whole number of at least 1', () => {
  assert.throws(() => splitBill({ total: 10, people: 0 }), RangeError);
  assert.throws(() => splitBill({ total: 10, people: 2.5 }), RangeError);
});

test('rejects a negative tip', () => {
  assert.throws(() => splitBill({ total: 10, people: 2, tipPercent: -1 }), RangeError);
});

test('large group: 1000 people share 1001 cents with the remainder spread over the first ones', () => {
  const result = splitBill({ total: 10.01, people: 1000 });
  assert.equal(result.sharesCents.length, 1000);
  assert.equal(result.sharesCents[0], 2);
  assert.equal(result.sharesCents[999], 1);
  assert.equal(result.sharesCents.reduce((a, b) => a + b, 0), 1001);
});
