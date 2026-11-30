import { useEffect, useMemo, useRef } from 'react';
import { init, use, type EChartsType } from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';
import type { getSpending } from '../domain/spending.ts';
import { dayAndMonth, rand } from './format.ts';
import { Icon } from './Icon.tsx';

use([BarChart, GridComponent, TooltipComponent, SVGRenderer]);

const categoryColors: ReadonlyMap<string, string> = new Map([
  ['Groceries', '#2563eb'],
  ['Transport', '#0891b2'],
  ['Shopping', '#7c3aed'],
  ['Dining', '#d97706'],
  ['Entertainment', '#64748b'],
]);

const colorFor = (category: string) => categoryColors.get(category) ?? '#64748b';

interface TrendProps {
  weeks: ReturnType<typeof getSpending>['weeks'];
  categories: ReturnType<typeof getSpending>['categories'];
  selected?: number;
  onSelect: (index?: number) => void;
}

function weekLabel(week: TrendProps['weeks'][number]) {
  return `${week.start.slice(-2).replace(/^0/, '')}–${dayAndMonth(week.end).replace(/^0/, '')}`;
}

function compactRand(cents: number) {
  return cents >= 100_000 ? `R${cents / 100_000}k` : `R${cents / 100}`;
}

export default function Trend({ weeks, categories, selected, onSelect }: TrendProps) {
  const container = useRef<HTMLDivElement>(null);
  const chart = useRef<EChartsType>(null);
  const totals = useRef<HTMLElement>(null);
  const seriesLabels = useMemo(() => categories.map(({ label }) => label).sort(), [categories]);
  const selectedWeek = selected === undefined ? undefined : weeks[selected];

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const instance = init(element, undefined, {
      renderer: 'svg',
      width: element.clientWidth || 1,
      height: element.clientHeight || 1,
    });
    chart.current = instance;
    const observer = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width && contentRect.height) {
        instance.resize({ width: contentRect.width, height: contentRect.height });
      }
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      instance.dispose();
      chart.current = null;
    };
  }, []);

  useEffect(() => {
    const instance = chart.current;
    const element = container.current;
    if (!instance || !element) return;

    const colors = getComputedStyle(element);
    const muted = colors.getPropertyValue('--muted').trim();

    instance.setOption({
      animation: false,
      grid: { left: 43, right: 7, top: 14, bottom: 28 },
      tooltip: { trigger: 'item', confine: true, renderMode: 'richText', valueFormatter: (value: unknown) => rand(Number(value)) },
      xAxis: {
        type: 'category',
        data: weeks.map((week) => `${week.startDay}–${week.endDay}`),
        axisLabel: { color: muted, interval: 0 },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        min: 0,
        minInterval: 100,
        axisLabel: { color: muted, formatter: compactRand },
        splitLine: { lineStyle: { color: colors.getPropertyValue('--line').trim() } },
      },
      series: seriesLabels.map(label => ({
        type: 'bar',
        stack: 'spending',
        name: label,
        barMaxWidth: 60,
        itemStyle: { color: colorFor(label) },
        data: weeks.map((week, index) => ({
          name: weekLabel(week),
          value: week.categoryCents.get(label) ?? 0,
          itemStyle: { opacity: selected === undefined || selected === index ? 1 : 0.48 },
        })),
      })),
    }, { replaceMerge: ['series'] });
    const onBarClick = ({ dataIndex }: { dataIndex: number }) => {
      onSelect(selected === dataIndex ? undefined : dataIndex);
    };
    instance.on('click', 'series.bar', onBarClick);
    return () => { instance.off('click', onBarClick); };
  }, [weeks, seriesLabels, selected, onSelect]);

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
      <div className="weekly-chart" ref={container} aria-hidden="true" />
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
