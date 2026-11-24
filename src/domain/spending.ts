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

const dayMs = 86_400_000;

export function getSpending(
  purchases: readonly Purchase[],
  period: Period,
  previousPeriod?: Period,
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
  }));
  const categoryTotals = new Map<string, number>();

  let cents = 0;
  for (const purchase of ledger) {
    cents += purchase.cents;
    categoryTotals.set(purchase.category, (categoryTotals.get(purchase.category) ?? 0) + purchase.cents);
    const week = Math.floor((Date.parse(purchase.date) - startTime) / (dayMs * 7));
    weeks[week].cents += purchase.cents;
  }

  const categories = Array.from(categoryTotals, ([label, amount]) => ({
    label,
    cents: amount,
    share: cents === 0 ? 0 : amount / cents,
  })).sort((left, right) => right.cents - left.cents || left.label.localeCompare(right.label));

  const previousCents = previousPeriod
    ? purchases.reduce((sum, purchase) => {
      const inPeriod = purchase.date >= previousPeriod.start && purchase.date <= previousPeriod.end;
      return inPeriod ? sum + purchase.cents : sum;
    }, 0)
    : null;

  return {
    ledger,
    cents,
    weeks,
    categories,
    change: previousCents ? (cents - previousCents) / previousCents : null,
  };
}

export function filterPurchases(purchases: readonly Purchase[], search: string, category: string, range?: Pick<Period, 'start' | 'end'>) {
  const query = search.trim().toLocaleLowerCase('en-ZA');
  return purchases.filter((purchase) =>
    (!range || (purchase.date >= range.start && purchase.date <= range.end)) &&
    (!category || purchase.category === category) &&
    purchase.merchant.toLocaleLowerCase('en-ZA').includes(query));
}
