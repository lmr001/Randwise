import { useEffect, useRef } from 'react';
import { init, use, type EChartsType } from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';
import type { getSpending, Period } from '../domain/spending.ts';
import { dayAndMonth, rand } from './format.ts';

use([BarChart, GridComponent, TooltipComponent, SVGRenderer]);

interface TrendProps {
  weeks: ReturnType<typeof getSpending>['weeks'];
  period: Period;
  selected?: number;
  onSelect: (index?: number) => void;
}

function weekLabel(week: TrendProps['weeks'][number]) {
  return `${week.start.slice(-2).replace(/^0/, '')}–${dayAndMonth(week.end)}`;
}

function compactRand(cents: number) {
  return cents >= 100_000 ? `R${cents / 100_000}k` : `R${cents / 100}`;
}

export default function Trend({ weeks, period, selected, onSelect }: TrendProps) {
  const container = useRef<HTMLDivElement>(null);
  const chart = useRef<EChartsType>(null);
  const totals = useRef<HTMLElement>(null);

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
    const accent = colors.getPropertyValue('--accent').trim();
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
      series: [{
        type: 'bar',
        name: 'Spend',
        barMaxWidth: 60,
        emphasis: { itemStyle: { color: accent } },
        data: weeks.map((week, index) => ({
          name: weekLabel(week),
          value: week.cents,
          itemStyle: {
            color: selected === index ? accent : colors.getPropertyValue('--chart-blue').trim(),
            borderRadius: [5, 5, 0, 0],
          },
        })),
      }],
    });
    const onBarClick = ({ dataIndex }: { dataIndex: number }) => {
      onSelect(selected === dataIndex ? undefined : dataIndex);
    };
    instance.on('click', 'series.bar', onBarClick);
    return () => { instance.off('click', onBarClick); };
  }, [weeks, selected, onSelect]);

  return (
    <section className="panel trend-panel" aria-labelledby="trend-title">
      <div className="panel-heading">
        <div>
          <h2 id="trend-title">Spending over time</h2>
          <p>Select a week in {period.label} to filter transactions.</p>
        </div>
      </div>
      {selected !== undefined && (
        <button className="btn btn-sm week-filter" type="button" aria-controls="transactions"
          aria-label={`Clear week filter for ${weekLabel(weeks[selected])}`}
          onClick={() => { totals.current?.focus(); onSelect(undefined); }}>
          {weekLabel(weeks[selected])} <span aria-hidden="true">×</span>
        </button>
      )}
      <div className="weekly-chart" ref={container} aria-hidden="true" />
      <details className="weekly-details">
        <summary ref={totals}>View weekly totals</summary>
        <dl>{weeks.map((week, index) => (
          <div key={week.start}>
            <dt>
              <button className="btn btn-ghost week-option" type="button"
                aria-controls="transactions" aria-pressed={selected === index}
                onClick={() => onSelect(selected === index ? undefined : index)}>
                {weekLabel(week)}
              </button>
            </dt>
            <dd>{rand(week.cents)}</dd>
          </div>
        ))}</dl>
      </details>
    </section>
  );
}
