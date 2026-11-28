// Splits a bill (money kept in cents to avoid float drift) among people, with an optional tip.
// Shares always add up exactly to the grand total: leftover cents go to the first people.
function splitBill({ total, people, tipPercent = 0 }) {
  if (!Number.isFinite(total) || total <= 0) throw new RangeError('total must be a positive number');
  if (!Number.isInteger(people) || people < 1) throw new RangeError('people must be an integer >= 1');
  if (!Number.isFinite(tipPercent) || tipPercent < 0) throw new RangeError('tip must be a number >= 0');

  const totalCents = Math.round(total * 100);
  const tipCents = Math.round((totalCents * tipPercent) / 100);
  const grandTotalCents = totalCents + tipCents;

  const base = Math.floor(grandTotalCents / people);
  const remainder = grandTotalCents - base * people;
  const sharesCents = Array.from({ length: people }, (_, i) => base + (i < remainder ? 1 : 0));

  return { grandTotalCents, tipCents, sharesCents };
}

module.exports = { splitBill };
