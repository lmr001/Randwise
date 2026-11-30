import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterPurchases, getSpending } from '../src/domain/spending.ts';
import { periods, purchases } from '../src/data/sample.ts';

const sum = (items) => items.reduce((total, item) => total + item.cents, 0);

test('October total reconciles to the ledger, weeks and category amounts', () => {
  const spending = getSpending(purchases, periods[0], periods);
  assert.equal(spending.ledger.length, 24);
  assert.equal(spending.cents, 1030839);
  assert.equal(spending.cents, sum(spending.ledger));
  assert.equal(spending.cents, sum(spending.weeks));
  for (const week of spending.weeks) {
    assert.equal(week.cents, [...week.categoryCents.values()].reduce((total, cents) => total + cents, 0));
  }
  assert.equal(spending.weeks[0].categoryCents.get('Groceries'), 113620);
  assert.equal(spending.cents, sum(spending.categories));
  assert.equal(spending.categories[0].label, 'Groceries');
  assert.ok(Math.abs(spending.categories.reduce((total, item) => total + item.share, 0) - 1) < 1e-12);
  assert.equal(spending.ledger[0].date, '2026-10-30');
  assert.equal(spending.ledger.at(-1).date, '2026-10-01');
});

test('comparison uses the adjacent calendar month even when selectable months are unordered', () => {
  const september = getSpending(purchases, periods[1], [periods[2], periods[0], periods[1]]);
  assert.deepEqual(september.comparison, {
    kind: 'percentage',
    periodLabel: 'August 2026',
    fraction: (1003410 - 896000) / 896000,
  });
  const octoberWithGap = getSpending(purchases, periods[0], [periods[0], periods[2]]);
  assert.deepEqual(octoberWithGap.comparison, { kind: 'unavailable' });
});

test('comparison distinguishes an empty baseline, two empty months and a missing month', () => {
  const octoberOnly = purchases.filter(purchase => purchase.date >= periods[0].start);
  assert.deepEqual(getSpending(octoberOnly, periods[0], periods).comparison, {
    kind: 'zero-baseline',
    periodLabel: 'September 2026',
  });
  assert.deepEqual(getSpending([], periods[0], periods).comparison, {
    kind: 'both-zero',
    periodLabel: 'September 2026',
  });
  assert.deepEqual(getSpending([], periods[0], [periods[0]]).comparison, { kind: 'unavailable' });
});

test('January compares with December of the previous year', () => {
  const january = { id: '2027-01', label: 'January 2027', start: '2027-01-01', end: '2027-01-31' };
  const december = { id: '2026-12', label: 'December 2026', start: '2026-12-01', end: '2026-12-31' };
  const row = { id: '1', date: december.end, cents: 250, category: 'Groceries', merchant: 'Store' };
  assert.deepEqual(getSpending([row], january, [january, december]).comparison, {
    kind: 'percentage',
    periodLabel: 'December 2026',
    fraction: -1,
  });
});

test('inclusive date boundaries populate the proper weekly bucket', () => {
  const october = periods[0];
  const rows = ['2026-09-30', '2026-10-01', '2026-10-07', '2026-10-08', '2026-10-31', '2026-11-01']
    .map((date) => ({ id: date, date, cents: 100, category: 'Groceries', merchant: 'Store' }));
  const spending = getSpending(rows, october);
  assert.deepEqual(spending.weeks.map(({ cents }) => cents), [200, 100, 0, 0, 100]);
  assert.equal(spending.weeks.at(-1).endDay, 31);
  assert.equal(spending.cents, 400);
});

test('merchant and category filters intersect and tolerate casing and spaces', () => {
  const { ledger } = getSpending(purchases, periods[0]);
  assert.equal(filterPurchases(ledger, ' checkERS ', 'Groceries').length, 3);
  assert.deepEqual(filterPurchases(ledger, 'checkers', 'Transport'), []);
  assert.deepEqual(filterPurchases(ledger, '', ''), ledger);
});

test('week filters include both endpoints and intersect with merchant and category', () => {
  const { ledger, weeks } = getSpending(purchases, periods[0]);
  const finalWeek = weeks.at(-1);
  assert.equal(finalWeek.start, '2026-10-29');
  assert.equal(finalWeek.end, '2026-10-31');
  const week = weeks[0];
  const matches = filterPurchases(ledger, '', '', week);
  assert.equal(sum(matches), week.cents);
  assert.equal(matches[0].date, week.end);
  assert.equal(matches.at(-1).date, week.start);
  assert.deepEqual(filterPurchases(ledger, 'checkers', 'Groceries', week).map(({ date }) => date), ['2026-10-05']);
});
