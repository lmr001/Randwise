const paths = {
  home: 'm3 10 9-7 9 7v10h-6v-6H9v6H3V10Z',
  overview: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  ledger: 'M6 3h12a1 1 0 0 1 1 1v17l-3-2-4 2-4-2-3 2V4a1 1 0 0 1 1-1ZM9 8h6m-6 4h6m-6 4h3',
  wallet: 'M19 8V6a2 2 0 0 0-2-2H6a3 3 0 0 0 0 6h13M4 7v11a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1v-3m0-6v2m-3 0h4v4h-4a2 2 0 0 1 0-4Z',
  category: 'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z',
  down: 'M4 7l6 6 4-4 6 6m-5 0h5v-5',
  up: 'M4 17l6-6 4 4 6-6m-5 0h5v5',
  neutral: 'M4 12h16',
  calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2-2v4m10-4v4M3 10h18',
  search: 'M20 20l-4.5-4.5m2-4.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z',
  chevron: 'm6 9 6 6 6-6',
  check: 'm5 12 4 4L19 6',
  thumbsUp: 'M7 10v10H3V10h4Zm0 9h11a2 2 0 0 0 2-1.6l1.3-6A2 2 0 0 0 19.4 9H15V5a2 2 0 0 0-2-2l-6 7',
  profile: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-14a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  restart: 'M4 4v6h6M4.8 10a8 8 0 1 1 .8 7',
  groceries: 'M3 9h18l-2 11H5L3 9Zm4 0 3-5m7 5-3-5M9 13v3m6-3v3',
  shopping: 'M5 7h14l2 14H3L5 7Zm4 2V6a3 3 0 0 1 6 0v3',
  transport: 'M4 17h16v-5l-2-6H6l-2 6v5Zm2 0v3m12-3v3M4 12h16M7 14.5h1m8 0h1',
  dining: 'M4 3v6a3 3 0 0 0 6 0V3M7 3v18m12 0V3c-3 1-4 4-4 8h4',
  entertainment: 'M4 5h16v5a2 2 0 1 0 0 4v5H4v-5a2 2 0 1 0 0-4V5Zm9 3v1m0 3v1m0 3v1',
} as const;

export function Icon({ name, size = 19 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

const categoryIcons = {
  Groceries: 'groceries',
  Shopping: 'shopping',
  Transport: 'transport',
  Dining: 'dining',
  Entertainment: 'entertainment',
} as const;

export function CategoryIcon({ category }: { category: string }) {
  const name = categoryIcons[category as keyof typeof categoryIcons] ?? 'category';
  return <span className="category-icon" data-category={name}><Icon name={name} size={17} /></span>;
}
