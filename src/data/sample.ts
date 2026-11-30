import type { Period, Purchase } from '../domain/spending.ts';

export const sampleCustomer = { firstName: 'Nandi' } as const;

export const periods = [
  { id: '2026-10', label: 'October 2026', start: '2026-10-01', end: '2026-10-31' },
  { id: '2026-09', label: 'September 2026', start: '2026-09-01', end: '2026-09-30' },
  { id: '2026-08', label: 'August 2026', start: '2026-08-01', end: '2026-08-31' },
] as const satisfies readonly Period[];

type SampleRow = [merchant: string, category: string, day: number, cents: number];

function makePurchases(month: string, rows: SampleRow[]): Purchase[] {
  return rows.map(([merchant, category, day, cents], index) => ({
    id: `${month}-${index}`,
    merchant,
    category,
    date: `${month}-${String(day).padStart(2, '0')}`,
    cents,
  }));
}

export const purchases: readonly Purchase[] = [
  ...makePurchases('2026-10', [
    ['Checkers', 'Groceries', 30, 68450],
    ['Uber', 'Transport', 29, 11200],
    ['Bootlegger Coffee', 'Dining', 28, 9800],
    ['Woolworths', 'Groceries', 26, 43590],
    ['Takealot', 'Shopping', 24, 74900],
    ['Shell', 'Transport', 23, 78000],
    ['Nando’s', 'Dining', 21, 28500],
    ['Pick n Pay', 'Groceries', 20, 82950],
    ['The Bioscope', 'Entertainment', 18, 24000],
    ['Cape Union Mart', 'Shopping', 17, 64000],
    ['Checkers', 'Groceries', 15, 72290],
    ['Netflix', 'Entertainment', 14, 16900],
    ['Gautrain', 'Transport', 13, 19500],
    ['Seattle Coffee Co.', 'Dining', 12, 8500],
    ['Woolworths', 'Groceries', 10, 96540],
    ['Woolworths Café', 'Dining', 9, 23600],
    ['Shell', 'Transport', 8, 67000],
    ['Takealot', 'Shopping', 7, 38900],
    ['Checkers', 'Groceries', 5, 54880],
    ['Uber', 'Transport', 5, 13400],
    ['Ster-Kinekor', 'Entertainment', 4, 35200],
    ['Nando’s', 'Dining', 3, 32500],
    ['Pick n Pay', 'Groceries', 2, 58740],
    ['Spotify', 'Entertainment', 1, 7499],
  ]),
  ...makePurchases('2026-09', [
    ['Checkers', 'Groceries', 30, 96200],
    ['Shell', 'Transport', 28, 77500],
    ['Woolworths', 'Groceries', 25, 110790],
    ['Uber', 'Transport', 23, 15400],
    ['Takealot', 'Shopping', 20, 189900],
    ['Ster-Kinekor', 'Entertainment', 18, 34900],
    ['Gautrain', 'Transport', 14, 57500],
    ['Pick n Pay', 'Groceries', 12, 116420],
    ['Nando’s', 'Dining', 10, 48000],
    ['Woolworths', 'Groceries', 7, 138500],
    ['Shell', 'Transport', 5, 82000],
    ['The Bioscope', 'Entertainment', 3, 18000],
    ['Bootlegger Coffee', 'Dining', 2, 18300],
  ]),
  ...makePurchases('2026-08', [
    ['Checkers', 'Groceries', 27, 116200],
    ['Shell', 'Transport', 26, 85900],
    ['Gautrain', 'Transport', 24, 40200],
    ['Pick n Pay', 'Groceries', 20, 84300],
    ['Nando’s', 'Dining', 18, 38600],
    ['Cape Union Mart', 'Shopping', 14, 140900],
    ['Woolworths', 'Groceries', 12, 98600],
    ['Uber', 'Transport', 9, 13200],
    ['The Bioscope', 'Entertainment', 6, 25000],
    ['Checkers', 'Groceries', 5, 117400],
    ['Takealot', 'Shopping', 2, 135700],
  ]),
];
