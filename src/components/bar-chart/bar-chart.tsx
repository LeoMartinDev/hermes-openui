import { defineComponent } from "@openuidev/react-lang";
import { useState } from "react";
import { z } from "zod/v4";
import { ChartEmpty } from "../chart/empty";
import { formatCompact, formatNumber } from "../chart/format";
import { SeriesLegend } from "../chart/legend";
import { seriesColor } from "../chart/palette";
import { labelStride, linearScale, niceScale } from "../chart/scale";
import { ChartTooltip, type TooltipState } from "../chart/tooltip";

interface Series {
  name: string;
  values: number[];
}

export interface StackSegment {
  seriesIndex: number;
  start: number;
  end: number;
  value: number;
}

// Positive values stack up from zero, negative values stack down from zero.
export function stackSegments(values: number[]): StackSegment[] {
  let positive = 0;
  let negative = 0;
  return values.map((raw, seriesIndex) => {
    const value = Number.isFinite(raw) ? raw : 0;
    if (value >= 0) {
      const start = positive;
      positive += value;
      return { seriesIndex, start, end: positive, value };
    }
    const start = negative;
    negative += value;
    return { seriesIndex, start, end: negative, value };
  });
}

const WIDTH = 520;
const HEIGHT = 220;
const PLOT = { left: 46, right: 12, top: 12, bottom: 28 };
const plotWidth = WIDTH - PLOT.left - PLOT.right;
const plotHeight = HEIGHT - PLOT.top - PLOT.bottom;

export function BarChartView({
  labels,
  series,
  stacked = false,
}: {
  labels: string[];
  series: Series[];
  stacked?: boolean;
}) {
  const [tip, setTip] = useState<TooltipState | null>(null);

  const visible = series.filter((item) =>
    item.values.slice(0, labels.length).some((value) => Number.isFinite(value)),
  );
  if (labels.length === 0 || visible.length === 0) return <ChartEmpty />;

  const values = visible
    .flatMap((item) => item.values.slice(0, labels.length))
    .filter((value) => Number.isFinite(value));
  const scale = niceScale(Math.min(0, ...values), Math.max(0, ...values), 4);
  const y = linearScale(scale.min, scale.max, PLOT.top + plotHeight, PLOT.top);
  const zero = y(0);
  const band = plotWidth / labels.length;
  const stride = labelStride(labels.length);
  const names = visible.map((item) => item.name).join(", ");
  const description = `Graphique en barres ${stacked ? "empilées" : "groupées"} : ${names} sur ${labels.length} catégorie${labels.length > 1 ? "s" : ""}.`;

  const groupWidth = band * 0.68;
  const gap = 2;
  const barWidth = stacked
    ? Math.max(2, band * 0.55)
    : Math.max(1, (groupWidth - (visible.length - 1) * gap) / visible.length);
  const barX = (labelIndex: number, seriesIndex: number) => {
    if (stacked) {
      return PLOT.left + labelIndex * band + (band - barWidth) / 2;
    }
    const groupX = PLOT.left + labelIndex * band + (band - groupWidth) / 2;
    return groupX + seriesIndex * (barWidth + gap);
  };

  const hover = (left: number, top: number, label: string, value: number) => {
    setTip({
      left: `${Math.min(92, Math.max(8, (left / WIDTH) * 100))}%`,
      top: `${(top / HEIGHT) * 100}%`,
      label,
      value: formatNumber(value),
    });
  };

  return (
    <div style={{ minWidth: 0 }}>
      <div style={{ position: "relative" }}>
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          width="100%"
          role="img"
          aria-label={description}
          style={{ display: "block", height: "auto", fontFamily: "inherit" }}
        >
          {scale.ticks.map((tick) => {
            const tickY = y(tick);
            return (
              <g key={tick}>
                <line
                  x1={PLOT.left}
                  x2={WIDTH - PLOT.right}
                  y1={tickY}
                  y2={tickY}
                  stroke={
                    tick === 0
                      ? "var(--ui-stroke-primary)"
                      : "var(--ui-stroke-secondary)"
                  }
                  strokeWidth={1}
                />
                <text
                  x={PLOT.left - 8}
                  y={tickY + 3.5}
                  textAnchor="end"
                  fontSize={10}
                  fill="var(--ui-text-tertiary)"
                >
                  {formatCompact(tick)}
                </text>
              </g>
            );
          })}

          {labels.map((label, index) =>
            index % stride === 0 ? (
              <text
                key={label}
                x={PLOT.left + index * band + band / 2}
                y={HEIGHT - 8}
                textAnchor="middle"
                fontSize={10}
                fill="var(--ui-text-tertiary)"
              >
                {label}
              </text>
            ) : null,
          )}

          {stacked
            ? labels.map((label, labelIndex) => {
                const segments = stackSegments(
                  visible.map((item) => item.values[labelIndex] ?? 0),
                );
                const centerX = PLOT.left + labelIndex * band + band / 2;
                return (
                  <g key={label}>
                    {segments.map((segment) => {
                      if (segment.value === 0) return null;
                      const item = visible[segment.seriesIndex];
                      if (!item) return null;
                      const y1 = y(segment.start);
                      const y2 = y(segment.end);
                      const top = Math.min(y1, y2);
                      const height = Math.max(0.5, Math.abs(y1 - y2));
                      const barLeft = barX(labelIndex, segment.seriesIndex);
                      return (
                        <rect
                          key={item.name}
                          x={barLeft}
                          y={top}
                          width={barWidth}
                          height={height}
                          rx={Math.min(2, height / 2)}
                          fill={seriesColor(segment.seriesIndex)}
                          onMouseEnter={() =>
                            hover(
                              centerX,
                              top,
                              `${label} · ${item.name}`,
                              segment.value,
                            )
                          }
                          onMouseLeave={() => setTip(null)}
                        />
                      );
                    })}
                  </g>
                );
              })
            : labels.map((label, labelIndex) => (
                <g key={label}>
                  {visible.map((item, seriesIndex) => {
                    const raw = item.values[labelIndex];
                    if (raw === undefined || !Number.isFinite(raw)) return null;
                    const valueY = y(raw);
                    const top = Math.min(valueY, zero);
                    const height = Math.abs(zero - valueY);
                    if (height === 0) return null;
                    const left = barX(labelIndex, seriesIndex);
                    return (
                      <rect
                        key={item.name}
                        x={left}
                        y={top}
                        width={barWidth}
                        height={Math.max(0.5, height)}
                        rx={Math.min(2, height / 2)}
                        fill={seriesColor(seriesIndex)}
                        onMouseEnter={() =>
                          hover(
                            left + barWidth / 2,
                            top,
                            `${label} · ${item.name}`,
                            raw,
                          )
                        }
                        onMouseLeave={() => setTip(null)}
                      />
                    );
                  })}
                </g>
              ))}
        </svg>
        <ChartTooltip tip={tip} />
      </div>
      <SeriesLegend names={visible.map((item) => item.name)} />
    </div>
  );
}

export const BarChart = defineComponent({
  name: "BarChart",
  description:
    "Vertical bars per label; grouped by default, stacked with stacked: true. Negative values go below the zero axis. Values are plain numbers.",
  props: z.object({
    labels: z.array(z.string()),
    series: z.array(
      z.object({ name: z.string(), values: z.array(z.number()) }),
    ),
    stacked: z.boolean().optional(),
  }),
  component: ({ props }) => <BarChartView {...props} />,
});
