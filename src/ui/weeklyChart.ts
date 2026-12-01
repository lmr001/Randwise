import type { getSpending } from '../domain/spending.ts';
import { dayAndMonth } from './format.ts';

const categoryColors: ReadonlyMap<string, string> = new Map([
  ['Groceries', '#2563eb'],
  ['Transport', '#0891b2'],
  ['Shopping', '#7c3aed'],
  ['Dining', '#d97706'],
  ['Entertainment', '#64748b'],
]);

export const colorFor = (category: string) => categoryColors.get(category) ?? '#64748b';

export interface TrendProps {
  weeks: ReturnType<typeof getSpending>['weeks'];
  categories: ReturnType<typeof getSpending>['categories'];
  selected?: number;
  onSelect: (index?: number) => void;
}

export function weekLabel(week: TrendProps['weeks'][number]) {
  return `${week.start.slice(-2).replace(/^0/, '')}–${dayAndMonth(week.end).replace(/^0/, '')}`;
}

export type WeeklyChartProps = Omit<TrendProps, 'categories'> & { seriesLabels: readonly string[] };
