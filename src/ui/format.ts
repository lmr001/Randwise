const number = new Intl.NumberFormat('en-ZA', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const percent = new Intl.NumberFormat('en-ZA', { style: 'percent', maximumFractionDigits: 1 });
const shortDate = new Intl.DateTimeFormat('en-ZA', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

export const rand = (cents: number) => `R ${number.format(cents / 100)}`;
export const ratio = (fraction: number) => percent.format(fraction);
export const dayAndMonth = (iso: string) => shortDate.format(new Date(iso));
