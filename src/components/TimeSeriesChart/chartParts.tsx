import type { DotProps } from "recharts";
import type { SeriesMeta } from "../../types";

export const SERIES_META: SeriesMeta[] = [
  {
    key: "cost",
    name: "Cost",
    color: "#F7E7A3",
    fillColor: "#F7E7A3",
    type: "area",
    yAxisId: "cost",
    formatValue: (value) => value.toFixed(2),
  },
  {
    key: "cpa",
    name: "CPA",
    color: "#1E90FF",
    type: "bar",
    yAxisId: "cpa",
    formatValue: (value) => value.toFixed(2),
  },
  {
    key: "roi",
    name: "ROI confirmed",
    color: "#5CB85C",
    type: "spline",
    yAxisId: "roi",
    formatValue: (value) => value.toFixed(2),
  },
  {
    key: "conversions",
    name: "Conversions",
    color: "#8E6CC1",
    type: "line",
    yAxisId: "conversions",
    formatValue: (value) => String(Math.round(value)),
  },
];

export const CPA_PILL_WIDTH = 22;
export const CPA_PILL_HEIGHT = 5;

const CONVERSIONS_DOT_SIZE = 7;

export function SquareDot(props: DotProps) {
  const { cx, cy } = props;
  if (cx == null || cy == null) return null;

  return (
    <rect
      x={cx - CONVERSIONS_DOT_SIZE / 2}
      y={cy - CONVERSIONS_DOT_SIZE / 2}
      width={CONVERSIONS_DOT_SIZE}
      height={CONVERSIONS_DOT_SIZE}
      fill="#8E6CC1"
      stroke="#FFFFFF"
      strokeWidth={1}
    />
  );
}

function Halo({ cx, cy, color }: { cx: number; cy: number; color: string }) {
  return <circle cx={cx} cy={cy} r={16} fill={color} fillOpacity={0.22} />;
}

/** Жёлтый: круг с ореолом */
export function CostActiveDot(props: DotProps) {
  const { cx, cy } = props;
  if (cx == null || cy == null) return null;

  return (
    <g>
      <Halo cx={cx} cy={cy} color="#F7E7A3" />
      <circle
        cx={cx}
        cy={cy}
        r={5}
        fill="#F7E7A3"
        stroke="#FFFFFF"
        strokeWidth={2}
      />
    </g>
  );
}

/** Зелёный: ромб с ореолом */
export function RoiActiveDot(props: DotProps) {
  const { cx, cy } = props;
  if (cx == null || cy == null) return null;

  return (
    <g>
      <Halo cx={cx} cy={cy} color="#5CB85C" />
      <polygon
        points={`${cx},${cy - 5} ${cx + 5},${cy} ${cx},${cy + 5} ${cx - 5},${cy}`}
        fill="#5CB85C"
        stroke="#FFFFFF"
        strokeWidth={1.5}
      />
    </g>
  );
}

/** Фиолетовый: квадрат с ореолом */
export function SquareActiveDot(props: DotProps) {
  const { cx, cy } = props;
  if (cx == null || cy == null) return null;

  const size = 8;
  const y = cy - size / 2;

  return (
    <g>
      <Halo cx={cx} cy={cy} color="#8E6CC1" />
      <rect
        x={cx - size / 2}
        y={y}
        width={size}
        height={size}
        fill="#8E6CC1"
        stroke="#FFFFFF"
        strokeWidth={1.5}
      />
    </g>
  );
}

/** Короткий синий тик на нижней рамке графика */
export function CpaTicksLayer({
  xAxisMap,
  offset,
  height: svgHeight,
  margin,
  data,
  activeIndex,
}: {
  xAxisMap?: Record<string, { scale: (value: string) => number }>;
  offset?: { top: number; left: number; width: number; height: number };
  height?: number;
  margin?: { top: number; right: number; bottom: number; left: number };
  data?: { label: string }[];
  activeIndex: number | null;
}) {
  if (!xAxisMap || !offset || !data?.length) return null;

  const xAxis = Object.values(xAxisMap)[0];
  const pillHeight = CPA_PILL_HEIGHT;
  const pillWidth = CPA_PILL_WIDTH;
  const frameBottom =
    svgHeight ?? offset.top + offset.height + (margin?.bottom ?? 0);

  return (
    <g>
      {data.map((row, index) => {
        const x = xAxis.scale(row.label);
        const isActive = activeIndex === index;

        return (
          <rect
            key={row.label}
            x={x - pillWidth / 2}
            y={frameBottom - pillHeight}
            width={pillWidth}
            height={pillHeight}
            rx={1.5}
            ry={1.5}
            fill="#1E90FF"
            fillOpacity={isActive ? 1 : 0.95}
            stroke="#FFFFFF"
            strokeWidth={1}
          />
        );
      })}
    </g>
  );
}

function paddedDomain(
  values: number[],
  bottomRatio = 0.14,
  topRatio = 0.04,
): [number, number] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  return [min - range * bottomRatio, max + range * topRatio];
}

/** Домен conversions: минимум садится на верх синего тика */
function conversionsDomain(values: number[]): [number, number] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const topRatio = 0.03;
  const bottomRatio = 0.033;
  return [min - range * bottomRatio, max + range * topRatio];
}

export { conversionsDomain, paddedDomain };
