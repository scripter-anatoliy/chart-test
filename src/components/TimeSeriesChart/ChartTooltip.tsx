import { useLayoutEffect, useRef, useState } from "react";
import type { TooltipProps } from "recharts";
import type { ChartDataRow } from "../../types";
import { SERIES_META } from "./chartParts";

type ChartTooltipProps = TooltipProps<number, string> & {
  anchor?: { x: number; y: number } | null;
};

const PAD = 8;
const GAP = 4;
const X_BIAS = 48;
const RIGHT_OVERFLOW = 120;

function clampTooltipPosition(
  coordinate: { x: number; y: number },
  viewBox: { x?: number; y?: number; width?: number; height?: number },
  size: { width: number; height: number },
): { x: number; y: number } {
  const vbX = viewBox.x ?? 0;
  const vbY = viewBox.y ?? 0;
  const vbWidth = viewBox.width ?? 0;
  const vbHeight = viewBox.height ?? 0;
  const { width, height } = size;

  // Горизонтально: по центру над точкой, с зажимом в границах графика.
  let x = coordinate.x - width / 2 + X_BIAS;
  x = Math.max(
    vbX + PAD,
    Math.min(x, vbX + vbWidth + RIGHT_OVERFLOW - width - PAD),
  );

  // Вертикально: сначала над точкой, если не помещается - под точкой.
  let y = coordinate.y - height - GAP;
  if (y < vbY + PAD) {
    y = coordinate.y + GAP;
  }
  y = Math.max(vbY + PAD, Math.min(y, vbY + vbHeight - height - PAD));

  return { x, y };
}

export function ChartTooltip({
  active,
  payload,
  coordinate,
  viewBox,
  anchor,
}: ChartTooltipProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState({ x: 0, y: 0 });

  useLayoutEffect(() => {
    if (
      !active ||
      !ref.current ||
      !coordinate ||
      coordinate.x == null ||
      coordinate.y == null ||
      !viewBox
    ) {
      setShift({ x: 0, y: 0 });
      return;
    }

    const { width, height } = ref.current.getBoundingClientRect();
    const base = anchor ?? { x: coordinate.x, y: coordinate.y };
    const clamped = clampTooltipPosition(base, viewBox, { width, height });

    setShift({
      x: clamped.x - coordinate.x,
      y: clamped.y - coordinate.y,
    });
  }, [active, coordinate, viewBox, payload, anchor]);

  if (!active || !payload?.length) return null;

  const row = payload[0]?.payload as ChartDataRow | undefined;
  if (!row) return null;

  return (
    <div
      ref={ref}
      className="chart-tooltip"
      style={{ transform: `translate(${shift.x}px, ${shift.y}px)` }}
    >
      <div className="chart-tooltip__date">{row.label}</div>
      {SERIES_META.map((series) => {
        const value = row[series.key as keyof ChartDataRow];
        if (typeof value !== "number") return null;

        return (
          <div key={series.key} className="chart-tooltip__row">
            <span
              className="chart-tooltip__dot"
              style={{ backgroundColor: series.color }}
            />
            <span className="chart-tooltip__text">
              {series.name}: <strong>{series.formatValue(value)}</strong>
            </span>
          </div>
        );
      })}
    </div>
  );
}
