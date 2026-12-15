import { defineComponent } from "@openuidev/react-lang";
import { useState } from "react";
import { z } from "zod/v4";
import { ChartEmpty } from "../chart/empty";
import { formatNumber, formatShare } from "../chart/format";
import { seriesColor } from "../chart/palette";
import { ChartTooltip, type TooltipState } from "../chart/tooltip";

interface Item {
  label: string;
  value: number;
}

// Fractions of the positive total; invalid or negative values count as zero.
export function shares(values: number[]): number[] {
  const clean = values.map((value) =>
    Number.isFinite(value) && value > 0 ? value : 0,
  );
  const total = clean.reduce((sum, value) => sum + value, 0);
  return total > 0 ? clean.map((value) => value / total) : clean.map(() => 0);
}

const RADIUS = 40;
const STROKE = 14;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function DonutChartView({
  items,
  center,
}: {
  items: Item[];
  center?: string;
}) {
  const [tip, setTip] = useState<TooltipState | null>(null);

  const total = items.reduce(
    (sum, item) =>
      sum + (Number.isFinite(item.value) && item.value > 0 ? item.value : 0),
    0,
  );
  if (items.length === 0 || total <= 0) return <ChartEmpty />;

  const fractions = shares(items.map((item) => item.value));
  let cursor = 0;
  const arcs = items.map((item, index) => {
    const fraction = fractions[index] ?? 0;
    const length = fraction * CIRCUMFERENCE;
    const arc = { fraction, length, offset: cursor };
    cursor += length;
    return arc;
  });
  const description = `Anneau : ${items
    .map((item) => `${item.label} ${formatShare(item.value, total)}`)
    .join(", ")}.`;

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 16,
        minWidth: 0,
      }}
    >
      <div style={{ position: "relative", flex: "0 1 160px", minWidth: 110 }}>
        <svg
          viewBox="0 0 100 100"
          width="100%"
          role="img"
          aria-label={description}
          style={{ display: "block", height: "auto", fontFamily: "inherit" }}
        >
          {items.map((item, index) => {
            const arc = arcs[index];
            if (!arc || arc.fraction <= 0) return null;
            const midAngle =
              -90 + (arc.offset / CIRCUMFERENCE) * 360 + arc.fraction * 180;
            const radians = (midAngle * Math.PI) / 180;
            const pointX = 50 + Math.cos(radians) * RADIUS;
            const pointY = 50 + Math.sin(radians) * RADIUS;
            return (
              <circle
                key={item.label}
                cx={50}
                cy={50}
                r={RADIUS}
                fill="none"
                stroke={seriesColor(index)}
                strokeWidth={STROKE}
                strokeDasharray={`${arc.length} ${CIRCUMFERENCE - arc.length}`}
                strokeDashoffset={-arc.offset}
                transform="rotate(-90 50 50)"
                onMouseEnter={() =>
                  setTip({
                    left: `${pointX}%`,
                    top: `${pointY}%`,
                    label: item.label,
                    value: formatNumber(item.value),
                  })
                }
                onMouseLeave={() => setTip(null)}
              />
            );
          })}
          {center && (
            <text
              x={50}
              y={50}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={9}
              fontWeight={600}
              fill="var(--ui-text-primary)"
            >
              {center}
            </text>
          )}
        </svg>
        <ChartTooltip tip={tip} />
      </div>

      <div
        style={{
          flex: "1 1 160px",
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        {items.map((item, index) => (
          <div
            key={item.label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              minWidth: 0,
              fontSize: "0.8125rem",
            }}
          >
            <span
              aria-hidden="true"
              style={{
                flex: "none",
                width: 8,
                height: 8,
                borderRadius: 2,
                background: seriesColor(index),
              }}
            />
            <span
              style={{
                flex: 1,
                minWidth: 0,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                color: "var(--ui-text-secondary)",
              }}
            >
              {item.label}
            </span>
            <span
              style={{
                flex: "none",
                fontSize: "0.75rem",
                fontVariantNumeric: "tabular-nums",
                color: "var(--ui-text-tertiary)",
              }}
            >
              {formatShare(item.value, total)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const DonutChart = defineComponent({
  name: "DonutChart",
  description:
    "Ring of shares with a legend in %. center is optional text in the hole (a total). Values are plain numbers.",
  props: z.object({
    items: z.array(z.object({ label: z.string(), value: z.number() })),
    center: z.string().optional(),
  }),
  component: ({ props }) => <DonutChartView {...props} />,
});
