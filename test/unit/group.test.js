const test = require('node:test');
const assert = require('node:assert/strict');
const { allocate, splitGroupBill } = require('../../src/split');

const sum = (xs) => xs.reduce((a, b) => a + b, 0);

test('allocate hands out leftover cents by largest remainder, and always sums exactly', () => {
  assert.deepEqual(allocate(10, [1, 1, 1]), [4, 3, 3]);
  assert.deepEqual(allocate(10, [3, 1]), [8, 2]);
  assert.equal(sum(allocate(9999, [7, 2, 5, 1])), 9999);
});

test('shared items: each person pays only for the items they share', () => {
  const result = splitGroupBill({
    people: ['Ana', 'Ben', 'Cy'],
    items: [
      { name: 'pizza', price: 30 },
      { name: 'wine', price: 12, sharedBy: ['Ana', 'Ben'] },
    ],
  });
  const byName = Object.fromEntries(result.people.map((p) => [p.name, p]));
  assert.equal(byName.Ana.subtotalCents, 1000 + 600);
  assert.equal(byName.Ben.subtotalCents, 1000 + 600);
  assert.equal(byName.Cy.subtotalCents, 1000);
  assert.equal(result.totalCents, 4200);
});

test('tax and tip are spread in proportion to each share, and the total is exact', () => {
  const result = splitGroupBill({
    people: ['Ana', 'Ben'],
    items: [{ price: 10, sharedBy: ['Ana'] }, { price: 30, sharedBy: ['Ben'] }],
    taxPercent: 10,
    tipPercent: 15,
  });
  assert.equal(result.subtotalCents, 4000);
  assert.equal(result.taxCents, 400);
  assert.equal(result.tipCents, 600);
  const [ana, ben] = result.people;
  assert.equal(ana.taxCents, 100);
  assert.equal(ben.taxCents, 300);
  assert.equal(ana.totalCents + ben.totalCents, 5000);
});

test('who pays whom: transfers clear every balance', () => {
  const result = splitGroupBill({
    people: ['Ana', 'Ben', 'Cy'],
    items: [{ name: 'hotel', price: 90, paidBy: 'Ana' }, { name: 'taxi', price: 30, paidBy: 'Cy' }],
  });
  const balance = { Ana: 0, Ben: 0, Cy: 0 };
  for (const p of result.people) balance[p.name] += p.paidCents - p.totalCents;
  for (const t of result.transfers) {
    balance[t.from] += t.cents;
    balance[t.to] -= t.cents;
  }
  assert.deepEqual(balance, { Ana: 0, Ben: 0, Cy: 0 });
  assert.ok(result.transfers.length <= 2);
});

test('balances still clear when tax and tip are paid by someone', () => {
  const result = splitGroupBill({
    people: ['Ana', 'Ben'],
    items: [{ price: 40, paidBy: 'Ana' }],
    taxPercent: 10,
    tipPercent: 10,
    extrasPaidBy: 'Ben',
  });
  const balance = { Ana: 0, Ben: 0 };
  for (const p of result.people) balance[p.name] += p.paidCents - p.totalCents;
  assert.equal(balance.Ana + balance.Ben, 0);
  for (const t of result.transfers) {
    balance[t.from] += t.cents;
    balance[t.to] -= t.cents;
  }
  assert.deepEqual(balance, { Ana: 0, Ben: 0 });
});

test('rejects bad groups, items and names with a clear message', () => {
  const base = { people: ['Ana', 'Ben'], items: [{ price: 5 }] };
  assert.throws(() => splitGroupBill({ ...base, people: ['Ana', 'Ana'] }), /unique/);
  assert.throws(() => splitGroupBill({ ...base, people: [] }), /people/);
  assert.throws(() => splitGroupBill({ ...base, items: [] }), /items/);
  assert.throws(() => splitGroupBill({ ...base, items: [{ name: 'x', price: -1 }] }), /price/);
  assert.throws(() => splitGroupBill({ ...base, items: [{ price: 5, sharedBy: ['Zed'] }] }), /sharedBy/);
  assert.throws(() => splitGroupBill({ ...base, items: [{ price: 5, paidBy: 'Zed' }] }), /paidBy/);
  assert.throws(() => splitGroupBill({ ...base, taxPercent: -2 }), /tax/);
});
