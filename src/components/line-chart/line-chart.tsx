import { defineComponent } from "@openuidev/react-lang";
import { useState } from "react";
import { z } from "zod/v4";
import { ChartEmpty } from "../chart/empty";
import { formatCompact, formatNumber } from "../chart/format";
import { SeriesLegend } from "../chart/legend";
import { seriesColor } from "../chart/palette";
import { areaPath, linePath, type Point } from "../chart/path";
import { labelStride, linearScale, niceScale } from "../chart/scale";
import { ChartTooltip, type TooltipState } from "../chart/tooltip";
import { tint } from "../tone";

interface Series {
  name: string;
  values: number[];
}

const WIDTH = 520;
const HEIGHT = 220;
const PLOT = { left: 46, right: 12, top: 12, bottom: 28 };
const plotWidth = WIDTH - PLOT.left - PLOT.right;
const plotHeight = HEIGHT - PLOT.top - PLOT.bottom;

export function LineChartView({
  labels,
  series,
  area = false,
}: {
  labels: string[];
  series: Series[];
  area?: boolean;
}) {
  const [tip, setTip] = useState<TooltipState | null>(null);

  const visible = series.filter((item) =>
    item.values.slice(0, labels.length).some((value) => Number.isFinite(value)),
  );
  if (labels.length === 0 || visible.length === 0) return <ChartEmpty />;

  const values = visible
    .flatMap((item) => item.values.slice(0, labels.length))
    .filter((value) => Number.isFinite(value));
  const scale = niceScale(Math.min(...values), Math.max(...values), 4);
  const y = linearScale(scale.min, scale.max, PLOT.top + plotHeight, PLOT.top);
  const x = (index: number) =>
    labels.length === 1
      ? PLOT.left + plotWidth / 2
      : PLOT.left + (index * plotWidth) / (labels.length - 1);
  const baseline = PLOT.top + plotHeight;
  const stride = labelStride(labels.length);
  const names = visible.map((item) => item.name).join(", ");
  const description = `Graphique en lignes : ${names} sur ${labels.length} point${labels.length > 1 ? "s" : ""}.`;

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
                  stroke="var(--ui-stroke-secondary)"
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
                x={x(index)}
                y={HEIGHT - 8}
                textAnchor={
                  labels.length === 1
                    ? "middle"
                    : index === 0
                      ? "start"
                      : index === labels.length - 1
                        ? "end"
                        : "middle"
                }
                fontSize={10}
                fill="var(--ui-text-tertiary)"
              >
                {label}
              </text>
            ) : null,
          )}

          {visible.map((item, seriesIndex) => {
            const color = seriesColor(seriesIndex);
            const points: Array<Point | null> = item.values
              .slice(0, labels.length)
              .map((value, index) =>
                Number.isFinite(value) ? { x: x(index), y: y(value) } : null,
              );
            return (
              <g key={item.name}>
                {area && (
                  <path d={areaPath(points, baseline)} fill={tint(color)} />
                )}
                <path
                  d={linePath(points)}
                  fill="none"
                  stroke={color}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {points.map((point, index) => {
                  const value = item.values[index];
                  if (!point || value === undefined) return null;
                  return (
                    <g key={labels[index]}>
                      <circle cx={point.x} cy={point.y} r={2.5} fill={color} />
                      <circle
                        cx={point.x}
                        cy={point.y}
                        r={10}
                        fill="transparent"
                        onMouseEnter={() =>
                          hover(
                            point.x,
                            point.y,
                            `${labels[index] ?? ""} · ${item.name}`,
                            value,
                          )
                        }
                        onMouseLeave={() => setTip(null)}
                      />
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
        <ChartTooltip tip={tip} />
      </div>
      <SeriesLegend names={visible.map((item) => item.name)} />
    </div>
  );
}

export const LineChart = defineComponent({
  name: "LineChart",
  description:
    "One or more lines over shared x labels (months, days). Values are plain numbers: put the unit in the Heading or the series name. area fills under the lines.",
  props: z.object({
    labels: z.array(z.string()),
    series: z.array(
      z.object({ name: z.string(), values: z.array(z.number()) }),
    ),
    area: z.boolean().optional(),
  }),
  component: ({ props }) => <LineChartView {...props} />,
});
