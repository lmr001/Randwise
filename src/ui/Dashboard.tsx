import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import type { Period, Purchase } from '../domain/spending.ts';
import { filterPurchases, getSpending } from '../domain/spending.ts';
import { Layout } from './Layout.tsx';
import { Summary, Categories } from './Insights.tsx';
import { Ledger } from './Ledger.tsx';
import { Icon } from './Icon.tsx';
import { dayAndMonth, rand } from './format.ts';
import { readPreferences, savePreferences } from './preferences.ts';

const Trend = lazy(() => import('./Trend.tsx'));

interface DashboardProps {
  readonly onRestart: () => void;
  readonly customer: { readonly firstName: string };
  readonly purchases: readonly Purchase[];
  readonly spendingEvent: { readonly label: string; readonly date: string };
  readonly periods: readonly [Period, ...Period[]];
}

export function Dashboard({ customer, purchases, periods, spendingEvent, onRestart }: DashboardProps) {
  const [saved] = useState(readPreferences);
  const [periodIndex, setPeriodIndex] = useState(() => Math.max(0, periods.findIndex(period => period.id === saved.period)));
  const [weekStart, setWeekStart] = useState(saved.week);
  const [eventDate, setEventDate] = useState(saved.eventDate);
  const [requestedCategory, setCategory] = useState(saved.category ?? '');
  const [search, setSearch] = useState(saved.search ?? '');
  const period = periods[periodIndex];
  const spending = useMemo(() => getSpending(purchases, period, periods), [purchases, period, periods]);
  const weekIndex = spending.weeks.findIndex(({ start }) => start === weekStart);
  const week = spending.weeks[weekIndex];
  const category = spending.categories.some(({ label }) => label === requestedCategory) ? requestedCategory : '';
  const { date: featuredDate, label: eventLabel } = spendingEvent;
  const eventInPeriod = featuredDate >= period.start && featuredDate <= period.end;
  const eventRange = { start: featuredDate, end: featuredDate };
  const eventPurchases = eventInPeriod ? filterPurchases(spending.ledger, '', '', eventRange) : [];
  const eventTotal = eventPurchases.reduce((total, purchase) => total + purchase.cents, 0);
  const selectedEvent = eventInPeriod && eventDate === featuredDate;
  const results = filterPurchases(spending.ledger, search, category, selectedEvent ? eventRange : week);
  const rangeLabel = selectedEvent ? `${eventLabel} · ${dayAndMonth(featuredDate)}`
    : week && `Week: ${dayAndMonth(week.start)} – ${dayAndMonth(week.end)}`;

  useEffect(() => {
    savePreferences({ period: period.id, week: week?.start, eventDate: selectedEvent ? featuredDate : undefined, category, search });
  }, [period.id, week, selectedEvent, featuredDate, category, search]);

  function selectPeriod(index: number) {
    setPeriodIndex(index);
    setWeekStart(undefined);
    setEventDate(undefined);
    setCategory('');
  }

  function clearFilters() {
    setWeekStart(undefined);
    setEventDate(undefined);
    setCategory('');
    setSearch('');
  }

  function selectWeek(index?: number) {
    setEventDate(undefined);
    setWeekStart(index === undefined ? undefined : spending.weeks[index]?.start);
  }

  function showEventPurchases() {
    clearFilters();
    setEventDate(featuredDate);
  }

  return (
    <Layout onRestart={onRestart}>
      <div className="page-heading">
        <div>
          <h1>
            <span className="overview-title welcome-title">Welcome back, {customer.firstName}</span>
            <span className="transactions-title">Transactions</span>
          </h1>
          <p><span className="overview-title">Spending for </span>{Number(period.start.slice(-2))}–{Number(period.end.slice(-2))} {period.label}</p>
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
      <section aria-label="Spending overview" id="overview" tabIndex={-1}>
        <Summary spending={spending} />
        {eventInPeriod && (
          <section className="spending-event" aria-labelledby="spending-event-title">
            <span className="event-icon"><Icon name="shopping" size={21} /></span>
            <div className="event-heading">
              <h2 id="spending-event-title">{eventLabel} spending</h2>
              <p>{dayAndMonth(featuredDate)} · {eventPurchases.length} {eventPurchases.length === 1 ? 'purchase' : 'purchases'}</p>
            </div>
            <strong className="event-total">{rand(eventTotal)}</strong>
            <a className="btn event-link" href="#transactions" onClick={showEventPurchases}>View {eventLabel} purchases</a>
          </section>
        )}
        <div className="insights-grid">
          <Suspense fallback={<section className="panel" aria-labelledby="trend-loading-title">
            <div className="panel-heading">
              <div>
                <h2 id="trend-loading-title">Spending over time</h2>
                <p>Weekly spending by category. Select a week to filter transactions.</p>
              </div>
            </div>
            <div className="weekly-chart"><p role="status" className="muted">Loading weekly spending…</p></div>
            <div className="weekly-details weekly-details-placeholder" aria-hidden="true" />
          </section>}>
            <Trend weeks={spending.weeks} categories={spending.categories} selected={week ? weekIndex : undefined}
              onSelect={selectWeek} />
          </Suspense>
          <Categories categories={spending.categories} selected={category}
            onSelect={(value) => setCategory(category === value ? '' : value)} />
        </div>
        <a className="btn overview-ledger-link" href="#transactions">
          {rangeLabel || category ? `View filtered transactions (${results.length})` : 'View transactions'}
        </a>
      </section>
      <Ledger filterKey={JSON.stringify([period.id, rangeLabel, category, search])} results={results} total={spending.ledger.length} categories={spending.categories.map(({ label }) => label)}
        category={category} search={search} rangeLabel={rangeLabel} onCategory={setCategory} onSearch={setSearch} onClear={clearFilters} />
    </Layout>
  );
}
