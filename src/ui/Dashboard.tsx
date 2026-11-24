import { lazy, Suspense, useMemo, useState } from 'react';
import type { Period, Purchase } from '../domain/spending.ts';
import { filterPurchases, getSpending } from '../domain/spending.ts';
import { Layout } from './Layout.tsx';
import { Summary, Categories } from './Insights.tsx';
import { Ledger } from './Ledger.tsx';
import { Icon } from './Icon.tsx';

const Trend = lazy(() => import('./Trend.tsx'));

interface DashboardProps {
  readonly purchases: readonly Purchase[];
  readonly periods: readonly [Period, ...Period[]];
}

export function Dashboard({ purchases, periods }: DashboardProps) {
  const [periodIndex, setPeriodIndex] = useState(0);
  const [weekIndex, setWeekIndex] = useState<number>();
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const period = periods[periodIndex];
  const previous = periods[periodIndex + 1];
  const spending = useMemo(() => getSpending(purchases, period, previous), [purchases, period, previous]);
  const results = filterPurchases(spending.ledger, search, category, weekIndex === undefined ? undefined : spending.weeks[weekIndex]);

  function selectPeriod(index: number) {
    setPeriodIndex(index);
    setWeekIndex(undefined);
    setCategory('');
  }

  function clearFilters() {
    setWeekIndex(undefined);
    setCategory('');
    setSearch('');
  }

  return (
    <Layout>
      <section aria-labelledby="overview-title" id="overview" tabIndex={-1}>
        <div className="page-heading">
          <div>
            <h1 id="overview-title">Spending overview</h1>
            <p>{Number(period.start.slice(-2))}–{Number(period.end.slice(-2))} {period.label}</p>
          </div>
          <div className="period-select">
            <label htmlFor="period" className="sr-only">Period</label>
            <Icon name="calendar" />
            <select id="period" className="select" value={periodIndex}
              onChange={(event) => selectPeriod(Number(event.target.value))}>
              {periods.map((option, index) => <option key={option.id} value={index}>{option.label}</option>)}
            </select>
          </div>
        </div>
        <Summary spending={spending} previous={previous} />
        <div className="insights-grid">
          <Suspense fallback={<section className="panel" aria-labelledby="trend-loading-title">
            <div className="panel-heading">
              <div>
                <h2 id="trend-loading-title">Spending over time</h2>
                <p>Select a week in {period.label} to filter transactions.</p>
              </div>
            </div>
            <div className="weekly-chart"><p role="status" className="muted">Loading weekly spending…</p></div>
            <div className="weekly-details weekly-details-placeholder" aria-hidden="true" />
          </section>}>
            <Trend weeks={spending.weeks} period={period} selected={weekIndex} onSelect={setWeekIndex} />
          </Suspense>
          <Categories categories={spending.categories} selected={category}
            onSelect={(value) => setCategory(category === value ? '' : value)} />
        </div>
      </section>
      <Ledger filterKey={JSON.stringify([period.id, weekIndex, category, search])} results={results} total={spending.ledger.length} categories={spending.categories.map(({ label }) => label)}
        category={category} search={search} hasWeekFilter={weekIndex !== undefined} onCategory={setCategory} onSearch={setSearch} onClear={clearFilters} />
    </Layout>
  );
}
