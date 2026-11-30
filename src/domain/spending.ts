export interface Purchase {
  readonly id: string;
  readonly merchant: string;
  readonly category: string;
  readonly date: string;
  readonly cents: number;
}

export interface Period {
  readonly id: string;
  readonly label: string;
  readonly start: string;
  readonly end: string;
}

/** Calendar dates are ISO YYYY-MM-DD. Available periods represent complete months. */
const dayMs = 86_400_000;

type Comparison =
  | { kind: 'unavailable' }
  | { kind: 'zero-baseline' | 'both-zero'; periodLabel: string }
  | { kind: 'percentage'; periodLabel: string; fraction: number };

function compareWithPreviousMonth(
  purchases: readonly Purchase[],
  monthStart: number,
  availableMonths: readonly Period[],
  currentCents: number,
): Comparison {
  const priorEnd = new Date(monthStart - dayMs).toISOString().slice(0, 10);
  const priorStart = priorEnd.slice(0, 8) + '01';
  const previous = availableMonths.find(month => month.start === priorStart && month.end === priorEnd);
  if (!previous) return { kind: 'unavailable' };

  const periodLabel = previous.label;
  const baseline = purchases.reduce((sum, { date, cents }) =>
    date >= priorStart && date <= priorEnd ? sum + cents : sum, 0);

  if (baseline === 0) {
    return { kind: currentCents === 0 ? 'both-zero' : 'zero-baseline', periodLabel };
  }
  return { kind: 'percentage', periodLabel, fraction: (currentCents - baseline) / baseline };
}

export function getSpending(
  purchases: readonly Purchase[],
  period: Period,
  availableMonths: readonly Period[] = [],
) {
  const ledger = purchases
    .filter(({ date }) => date >= period.start && date <= period.end)
    .sort((left, right) => right.date.localeCompare(left.date) || left.id.localeCompare(right.id));

  const startTime = Date.parse(period.start);
  const endTime = Date.parse(period.end);
  const numberOfDays = Math.round((endTime - startTime) / dayMs) + 1;
  const weeks = Array.from({ length: Math.ceil(numberOfDays / 7) }, (_, index) => ({
    startDay: index * 7 + 1,
    endDay: Math.min(numberOfDays, (index + 1) * 7),
    start: new Date(startTime + index * 7 * dayMs).toISOString().slice(0, 10),
    end: new Date(Math.min(startTime + (index * 7 + 6) * dayMs, endTime)).toISOString().slice(0, 10),
    cents: 0,
    categoryCents: new Map<string, number>(),
  }));
  const categoryTotals = new Map<string, number>();

  let cents = 0;
  for (const purchase of ledger) {
    cents += purchase.cents;
    categoryTotals.set(purchase.category, (categoryTotals.get(purchase.category) ?? 0) + purchase.cents);
    const week = Math.floor((Date.parse(purchase.date) - startTime) / (dayMs * 7));
    const bucket = weeks[week];
    bucket.cents += purchase.cents;
    bucket.categoryCents.set(purchase.category, (bucket.categoryCents.get(purchase.category) ?? 0) + purchase.cents);
  }

  const categories = Array.from(categoryTotals, ([label, amount]) => ({
    label,
    cents: amount,
    share: cents === 0 ? 0 : amount / cents,
  })).sort((left, right) => right.cents - left.cents || left.label.localeCompare(right.label));

  return {
    ledger,
    cents,
    weeks,
    categories,
    comparison: compareWithPreviousMonth(purchases, startTime, availableMonths, cents),
  };
}

export function filterPurchases(purchases: readonly Purchase[], search: string, category: string, range?: Pick<Period, 'start' | 'end'>) {
  const query = search.trim().toLocaleLowerCase('en-ZA');
  return purchases.filter((purchase) =>
    (!range || (purchase.date >= range.start && purchase.date <= range.end)) &&
    (!category || purchase.category === category) &&
    purchase.merchant.toLocaleLowerCase('en-ZA').includes(query));
}
