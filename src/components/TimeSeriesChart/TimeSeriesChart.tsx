import { useMemo, useState } from 'react';
import {
  Area,
  ComposedChart,
  Customized,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CategoricalChartState } from 'recharts/types/chart/types';
import type { ChartDataRow } from '../../types';
import { chartData as defaultData, mergeSeriesToRows } from '../../data/sampleSeries';
import type { ChartSeries } from '../../types';
import {
  conversionsDomain,
  CostActiveDot,
  CpaTicksLayer,
  paddedDomain,
  RoiActiveDot,
  SquareActiveDot,
  SquareDot,
} from './chartParts';
import { ChartTooltip } from './ChartTooltip';
import './TimeSeriesChart.css';

const SPLINE = 'natural' as const;

type YBadge =
  | { labels: [string, string]; filled: true; stacked: true }
  | { label: string; filled: boolean };

const Y_BADGES: YBadge[] = [
  { labels: ['Tdy', '0%'], filled: true, stacked: true },
  { label: '$0', filled: false },
  { label: '$0', filled: true },
  { label: '0', filled: false },
  { label: '0', filled: true },
];

interface TimeSeriesChartProps {
  series?: ChartSeries[];
  data?: ChartDataRow[];
}

export function TimeSeriesChart({ series, data }: TimeSeriesChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [tooltipAnchor, setTooltipAnchor] = useState<{ x: number; y: number } | null>(null);

  const rows = useMemo(() => {
    if (data) return data;
    if (series) return mergeSeriesToRows(series);
    return defaultData;
  }, [data, series]);

  const roiDomain = useMemo(
    () => paddedDomain(rows.map((row) => row.roi)),
    [rows],
  );

  const conversionsDomainValues = useMemo(
    () => conversionsDomain(rows.map((row) => row.conversions)),
    [rows],
  );

  const handleMouseMove = (state: CategoricalChartState) => {
    if (typeof state?.chartX === 'number' && typeof state?.chartY === 'number') {
      setTooltipAnchor({ x: state.chartX, y: state.chartY });
    } else {
      setTooltipAnchor(null);
    }

    const nextIndex =
      typeof state?.activeTooltipIndex === 'number'
        ? state.activeTooltipIndex
        : typeof state?.activeIndex === 'number'
          ? state.activeIndex
          : typeof state?.activeTooltipIndex === 'string'
            ? Number(state.activeTooltipIndex)
            : null;

    if (nextIndex != null && Number.isFinite(nextIndex)) {
      setActiveIndex(nextIndex);
      return;
    }
    setActiveIndex(null);
  };

  const handleMouseLeave = () => {
    setActiveIndex(null);
    setTooltipAnchor(null);
  };

  return (
    <div className="chart-widget">
      <div className="chart-widget__body">
        <div className="chart-widget__y-labels" aria-hidden="true">
          {Y_BADGES.map((badge, index) => {
            const filled = badge.filled;
            const stacked = 'stacked' in badge && badge.stacked;

            return (
              <span
                key={index}
                className={`chart-widget__y-badge ${
                  filled ? 'chart-widget__y-badge--filled' : 'chart-widget__y-badge--plain'
                }${stacked ? ' chart-widget__y-badge--stacked' : ''}`}
              >
                {stacked ? (
                  <>
                    <span>{badge.labels[0]}</span>
                    <span>{badge.labels[1]}</span>
                  </>
                ) : (
                  'label' in badge ? badge.label : null
                )}
              </span>
            );
          })}
        </div>

        <div className="chart-widget__plot-area">
          <button type="button" className="chart-widget__edit" aria-label="Edit chart">
            <svg
              className="chart-widget__edit-icon"
              width="17"
              height="17"
              viewBox="0 0 17 17"
              fill="none"
              aria-hidden="true"
            >
              <g transform="rotate(-45 8.5 8.5)">
                <rect x="5.75" y="2.25" width="5.5" height="1.75" rx="0.4" fill="currentColor" />
                <rect
                  x="5.75"
                  y="4"
                  width="5.5"
                  height="7.75"
                  stroke="currentColor"
                  strokeWidth="1"
                  fill="#fff"
                />
                <line x1="7.15" y1="5.1" x2="7.15" y2="11.1" stroke="currentColor" strokeWidth="0.8" />
                <line x1="8.5" y1="5.1" x2="8.5" y2="11.1" stroke="currentColor" strokeWidth="0.8" />
                <line x1="9.85" y1="5.1" x2="9.85" y2="11.1" stroke="currentColor" strokeWidth="0.8" />
                <path d="M5.75 11.75h5.5l-2.75 2.5-2.75-2.5z" fill="currentColor" />
              </g>
            </svg>
            <span className="chart-widget__edit-caret" aria-hidden="true" />
          </button>

          <div className="chart-widget__plot">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={rows}
              margin={{ top: 14, right: 18, left: 14, bottom: 0 }}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              <XAxis
                dataKey="label"
                type="category"
                scale="point"
                padding={{ left: 0, right: 0 }}
                hide
                height={0}
              />

              <YAxis yAxisId="cost" domain={['dataMin', 'dataMax']} hide />
              <YAxis yAxisId="roi" domain={roiDomain} hide />
              <YAxis yAxisId="conversions" domain={conversionsDomainValues} hide />

              <Tooltip
                content={<ChartTooltip anchor={tooltipAnchor} />}
                cursor={false}
                isAnimationActive={false}
                wrapperStyle={{ outline: 'none', zIndex: 10, pointerEvents: 'none' }}
              />

              <Area
                yAxisId="cost"
                type={SPLINE}
                dataKey="cost"
                stroke="none"
                fill="#F7E7A3"
                fillOpacity={1}
                isAnimationActive={false}
                activeDot={<CostActiveDot />}
                dot={false}
              />

              <Line
                yAxisId="roi"
                type="monotone"
                dataKey="roi"
                stroke="#5CB85C"
                strokeWidth={2.5}
                isAnimationActive={false}
                dot={false}
                activeDot={<RoiActiveDot />}
              />

              <Customized
                component={
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  (props: any) => (
                    <CpaTicksLayer {...props} data={rows} activeIndex={activeIndex} />
                  )
                }
              />

              <Line
                yAxisId="conversions"
                type="linear"
                dataKey="conversions"
                stroke="#8E6CC1"
                strokeWidth={2}
                isAnimationActive={false}
                dot={<SquareDot />}
                activeDot={<SquareActiveDot />}
              />
            </ComposedChart>
          </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
