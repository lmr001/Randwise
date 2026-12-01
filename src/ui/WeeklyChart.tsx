import { useEffect, useRef, useState } from 'react';
import { init, use, type EChartsType } from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';
import { rand } from './format.ts';
import { colorFor, weekLabel, type WeeklyChartProps } from './weeklyChart.ts';

use([BarChart, GridComponent, TooltipComponent, SVGRenderer]);

function compactRand(cents: number) {
  return cents >= 100_000 ? `R${cents / 100_000}k` : `R${cents / 100}`;
}

export default function WeeklyChart({ weeks, seriesLabels, selected, onSelect }: WeeklyChartProps) {
  const container = useRef<HTMLDivElement>(null);
  const chart = useRef<EChartsType>(null);
  const [resizeError, setResizeError] = useState<Error>();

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
        try {
          instance.resize({ width: contentRect.width, height: contentRect.height });
        } catch (error) {
          setResizeError(error instanceof Error ? error : new Error('Chart resize failed'));
        }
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

  if (resizeError) throw resizeError;
  return <div className="weekly-chart" ref={container} aria-hidden="true" />;
}
