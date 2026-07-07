import type { ChartDataRow, ChartSeries } from '../types';

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}.${month}.${year}`;
}

/** 5 точек: 10.06.2026 — 14.06.2026. Кривые строятся spline-интерполяцией между ними. */
const ANCHORS = [
  { day: 10, cost: 2.04, cpa: 0.68, roi: 610.78, conversions: 3 },
  { day: 11, cost: 25.85, cpa: 0.86, roi: 180.5, conversions: 30 },
  { day: 12, cost: 44.36, cpa: 1.23, roi: 161.47, conversions: 36 },
  { day: 13, cost: 55.65, cpa: 0.79, roi: 56.33, conversions: 70 },
  { day: 14, cost: 63.75, cpa: 0.71, roi: 357.25, conversions: 90 },
];

function buildRows(anchors: typeof ANCHORS): ChartDataRow[] {
  return anchors.map(({ day, cost, cpa, roi, conversions }) => {
    const timestamp = Date.UTC(2026, 5, day);
    return {
      timestamp,
      label: formatDate(timestamp),
      cost,
      cpa,
      roi,
      conversions,
      cpaTick: 1,
    };
  });
}

export const chartData = buildRows(ANCHORS);

export const chartSeries: ChartSeries[] = [
  {
    id: 'cost',
    name: 'Cost',
    type: 'area',
    color: '#F7E7A3',
    fillColor: '#F7E7A3',
    data: chartData.map((row) => ({ timestamp: row.timestamp, value: row.cost })),
  },
  {
    id: 'cpa',
    name: 'CPA',
    type: 'bar',
    color: '#1E90FF',
    data: chartData.map((row) => ({ timestamp: row.timestamp, value: row.cpa })),
  },
  {
    id: 'roi',
    name: 'ROI confirmed',
    type: 'spline',
    color: '#5CB85C',
    data: chartData.map((row) => ({ timestamp: row.timestamp, value: row.roi })),
  },
  {
    id: 'conversions',
    name: 'Conversions',
    type: 'line',
    color: '#8E6CC1',
    data: chartData.map((row) => ({ timestamp: row.timestamp, value: row.conversions })),
  },
];

export function mergeSeriesToRows(series: ChartSeries[]): ChartDataRow[] {
  if (series.length === 0) return [];

  const length = series[0].data.length;
  const byId = Object.fromEntries(series.map((item) => [item.id, item]));

  return Array.from({ length }, (_, index) => {
    const timestamp = byId.cost?.data[index]?.timestamp ?? series[0].data[index].timestamp;
    return {
      timestamp,
      label: formatDate(timestamp),
      cost: byId.cost?.data[index]?.value ?? 0,
      cpa: byId.cpa?.data[index]?.value ?? 0,
      roi: byId.roi?.data[index]?.value ?? 0,
      conversions: byId.conversions?.data[index]?.value ?? 0,
      cpaTick: 1,
    };
  });
}
