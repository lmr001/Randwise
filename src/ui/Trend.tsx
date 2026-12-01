import { lazy, Suspense, useMemo, useRef } from 'react';
import { ChartBoundary } from './ChartBoundary.tsx';
import { rand } from './format.ts';
import { Icon } from './Icon.tsx';
import { colorFor, weekLabel, type TrendProps } from './weeklyChart.ts';

const WeeklyChart = lazy(() => import('./WeeklyChart.tsx'));

export function Trend({ weeks, categories, selected, onSelect }: TrendProps) {
  const totals = useRef<HTMLElement>(null);
  const seriesLabels = useMemo(() => categories.map(({ label }) => label).sort(), [categories]);
  const selectedWeek = selected === undefined ? undefined : weeks[selected];

  return (
    <section className="panel trend-panel" aria-labelledby="trend-title">
      <div className="panel-heading">
        <div>
          <h2 id="trend-title">Spending over time</h2>
          <p>Weekly spending by category. Select a week to filter transactions.</p>
        </div>
      </div>
      {selectedWeek && (
        <button className="btn btn-sm week-filter" type="button" aria-controls="transactions"
          aria-label={`Clear week filter for ${weekLabel(selectedWeek)}`}
          onClick={() => { totals.current?.focus(); onSelect(undefined); }}>
          {weekLabel(selectedWeek)} <span aria-hidden="true">×</span>
        </button>
      )}
      <ChartBoundary>
        <Suspense fallback={<div className="weekly-chart"><p role="status" className="muted">Loading weekly chart…</p></div>}>
          <WeeklyChart weeks={weeks} seriesLabels={seriesLabels} selected={selected} onSelect={onSelect} />
        </Suspense>
      </ChartBoundary>
      <ul className="chart-key" aria-label="Chart categories">
        {seriesLabels.map(label => <li key={label}><i style={{ backgroundColor: colorFor(label) }} />{label}</li>)}
      </ul>
      <div aria-live="polite">
        {selectedWeek && (
          <section className="week-breakdown" aria-label="Weekly spending breakdown">
            <h3>{weekLabel(selectedWeek)} breakdown</h3>
            <dl>
              {seriesLabels.filter(label => selectedWeek.categoryCents.has(label)).map(label => (
                <div key={label}>
                  <dt><i style={{ backgroundColor: colorFor(label) }} />{label}</dt>
                  <dd>{rand(selectedWeek.categoryCents.get(label) ?? 0)}</dd>
                </div>
              ))}
              <div className="week-breakdown-total"><dt>Total</dt><dd>{rand(selectedWeek.cents)}</dd></div>
            </dl>
          </section>
        )}
      </div>
      <details className="weekly-details">
        <summary ref={totals}>
          <span>View weekly totals</span>
          <Icon name="chevron" size={16} />
        </summary>
        <ul className="week-list">
          {weeks.map((week, index) => (
            <li key={week.start}>
              <button className="btn btn-ghost week-option" type="button"
                aria-controls="transactions" aria-pressed={selected === index}
                onClick={() => onSelect(selected === index ? undefined : index)}>
                <span>{weekLabel(week)}</span>
                <span className="week-amount">{rand(week.cents)}</span>
                <Icon name={selected === index ? 'check' : 'chevron'} size={16} />
              </button>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
