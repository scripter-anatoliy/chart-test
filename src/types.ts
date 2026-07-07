export type SeriesType = 'area' | 'spline' | 'line' | 'bar';

export interface TimeSeriesPoint {
  timestamp: number;
  value: number;
}

export interface ChartSeries {
  id: string;
  name: string;
  type: SeriesType;
  color: string;
  fillColor?: string;
  data: TimeSeriesPoint[];
}

export interface ChartDataRow {
  timestamp: number;
  label: string;
  cost: number;
  cpa: number;
  roi: number;
  conversions: number;
  cpaTick?: number;
}

export interface SeriesMeta {
  key: keyof Pick<ChartDataRow, 'cost' | 'cpa' | 'roi' | 'conversions'>;
  name: string;
  color: string;
  fillColor?: string;
  type: SeriesType;
  yAxisId: string;
  formatValue: (value: number) => string;
}
