// Money is kept in integer cents everywhere, so nothing drifts from float rounding.
// Every split adds up exactly: leftover cents are handed out by largest remainder.

const MAX_PEOPLE = 50;
const MAX_ITEMS = 200;

// Splits totalCents across weights, proportionally. The result always sums to totalCents.
function allocate(totalCents, weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  const shares = weights.map((w) => Math.floor((totalCents * w) / sum));
  let left = totalCents - shares.reduce((a, b) => a + b, 0);
  const order = weights
    .map((w, i) => ({ i, rest: (totalCents * w) % sum }))
    .sort((a, b) => b.rest - a.rest || a.i - b.i);
  for (const { i } of order) {
    if (left === 0) break;
    shares[i] += 1;
    left -= 1;
  }
  return shares;
}

const percentOf = (cents, percent) => Math.round((cents * percent) / 100);

function checkPercent(value, name) {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be a number >= 0`);
}

// Equal split of one total among a number of people, with an optional tip.
function splitBill({ total, people, tipPercent = 0 }) {
  if (!Number.isFinite(total) || total <= 0) throw new RangeError('total must be a positive number');
  if (!Number.isInteger(people) || people < 1) throw new RangeError('people must be an integer >= 1');
  checkPercent(tipPercent, 'tip');

  const totalCents = Math.round(total * 100);
  const tipCents = percentOf(totalCents, tipPercent);
  const grandTotalCents = totalCents + tipCents;

  return { grandTotalCents, tipCents, sharesCents: allocate(grandTotalCents, Array(people).fill(1)) };
}

// Who pays whom, with as few payments as possible. balances[i] > 0 means person i is owed money.
function settle(names, balances) {
  const debtors = [];
  const creditors = [];
  balances.forEach((cents, i) => {
    if (cents < 0) debtors.push({ i, cents: -cents });
    if (cents > 0) creditors.push({ i, cents });
  });

  const transfers = [];
  let d = 0;
  let c = 0;
  while (d < debtors.length && c < creditors.length) {
    const amount = Math.min(debtors[d].cents, creditors[c].cents);
    transfers.push({ from: names[debtors[d].i], to: names[creditors[c].i], cents: amount });
    debtors[d].cents -= amount;
    creditors[c].cents -= amount;
    if (debtors[d].cents === 0) d += 1;
    if (creditors[c].cents === 0) c += 1;
  }
  return transfers;
}

// A real bill: priced items, each shared by some people, paid by one person, plus tax and tip.
// Tax and tip are spread over each person's share of the items, in proportion to what they ate.
function splitGroupBill({ people, items, taxPercent = 0, tipPercent = 0, extrasPaidBy }) {
  if (!Array.isArray(people) || people.length < 1 || people.length > MAX_PEOPLE) {
    throw new RangeError(`people must be a list of 1 to ${MAX_PEOPLE} names`);
  }
  if (people.some((p) => typeof p !== 'string' || !p.trim()) || new Set(people).size !== people.length) {
    throw new RangeError('people names must be unique, non-empty text');
  }
  if (!Array.isArray(items) || items.length < 1 || items.length > MAX_ITEMS) {
    throw new RangeError(`items must be a list of 1 to ${MAX_ITEMS} items`);
  }
  checkPercent(taxPercent, 'tax');
  checkPercent(tipPercent, 'tip');

  const index = new Map(people.map((name, i) => [name, i]));
  const subtotals = people.map(() => 0);
  const paid = people.map(() => 0);
  let subtotalCents = 0;

  for (const item of items) {
    const label = item.name ?? 'item';
    if (!Number.isFinite(item.price) || item.price <= 0) throw new RangeError(`${label}: price must be a positive number`);
    const priceCents = Math.round(item.price * 100);
    if (priceCents < 1) throw new RangeError(`${label}: price is below one cent`);

    const sharers = item.sharedBy ?? people;
    if (!Array.isArray(sharers) || sharers.length < 1 || sharers.some((n) => !index.has(n))) {
      throw new RangeError(`${label}: sharedBy must name people from the list`);
    }
    const payer = item.paidBy ?? people[0];
    if (!index.has(payer)) throw new RangeError(`${label}: paidBy must name a person from the list`);

    const parts = allocate(priceCents, sharers.map(() => 1));
    sharers.forEach((name, k) => {
      subtotals[index.get(name)] += parts[k];
    });
    paid[index.get(payer)] += priceCents;
    subtotalCents += priceCents;
  }

  const taxCents = percentOf(subtotalCents, taxPercent);
  const tipCents = percentOf(subtotalCents, tipPercent);
  const extrasPayer = extrasPaidBy ?? people[0];
  if (!index.has(extrasPayer)) throw new RangeError('extrasPaidBy must name a person from the list');
  paid[index.get(extrasPayer)] += taxCents + tipCents;
  const taxShares = allocate(taxCents, subtotals);
  const tipShares = allocate(tipCents, subtotals);

  const shares = people.map((name, i) => {
    const totalCents = subtotals[i] + taxShares[i] + tipShares[i];
    return { name, subtotalCents: subtotals[i], taxCents: taxShares[i], tipCents: tipShares[i], totalCents, paidCents: paid[i] };
  });

  return {
    subtotalCents,
    taxCents,
    tipCents,
    totalCents: subtotalCents + taxCents + tipCents,
    people: shares,
    transfers: settle(people, shares.map((s) => s.paidCents - s.totalCents)),
  };
}

module.exports = { splitBill, splitGroupBill, allocate };
