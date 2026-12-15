import { defineComponent } from "@openuidev/react-lang";
import { useState } from "react";
import { z } from "zod/v4";
import { ChartEmpty } from "../chart/empty";
import { formatNumber } from "../chart/format";
import { seriesColor } from "../chart/palette";
import { ChartTooltip, type TooltipState } from "../chart/tooltip";

interface Item {
  label: string;
  value: number;
  note?: string;
}

// Bar length relative to the largest value, clamped to [0, 1].
export function barShare(value: number, max: number): number {
  if (
    !Number.isFinite(value) ||
    !Number.isFinite(max) ||
    max <= 0 ||
    value <= 0
  ) {
    return 0;
  }
  return Math.min(1, value / max);
}

const WIDTH = 520;
const ROW = 30;
const PAD = 4;
const TRACK_X = 250;
const TRACK_WIDTH = 190;
const BAR_HEIGHT = 8;

export function BarListView({ items }: { items: Item[] }) {
  const [tip, setTip] = useState<TooltipState | null>(null);

  const valid = items.filter((item) => Number.isFinite(item.value));
  if (items.length === 0 || valid.length === 0) return <ChartEmpty />;

  const max = valid.reduce((best, item) => Math.max(best, item.value), 0);
  const height = items.length * ROW + PAD * 2;
  const description = `Barres horizontales : ${items.length} élément${items.length > 1 ? "s" : ""}, maximum ${formatNumber(max)}.`;

  return (
    <div style={{ position: "relative", minWidth: 0 }}>
      <svg
        viewBox={`0 0 ${WIDTH} ${height}`}
        width="100%"
        role="img"
        aria-label={description}
        style={{ display: "block", height: "auto", fontFamily: "inherit" }}
      >
        {items.map((item, index) => {
          const top = PAD + index * ROW;
          const center = top + ROW / 2;
          const share = barShare(item.value, max);
          return (
            <g key={item.label}>
              <text
                x={0}
                y={center + 4}
                fontSize={12}
                fill="var(--ui-text-primary)"
              >
                {item.label}
              </text>
              <rect
                x={TRACK_X}
                y={center - BAR_HEIGHT / 2}
                width={TRACK_WIDTH}
                height={BAR_HEIGHT}
                rx={BAR_HEIGHT / 2}
                fill="var(--ui-stroke-secondary)"
                opacity={0.4}
              />
              {share > 0 && (
                <rect
                  x={TRACK_X}
                  y={center - BAR_HEIGHT / 2}
                  width={Math.max(1, TRACK_WIDTH * share)}
                  height={BAR_HEIGHT}
                  rx={BAR_HEIGHT / 2}
                  fill={seriesColor(0)}
                />
              )}
              <text
                x={WIDTH}
                y={center + 4}
                textAnchor="end"
                fontSize={11}
                fill="var(--ui-text-tertiary)"
              >
                {item.note ?? formatNumber(item.value)}
              </text>
              <rect
                x={0}
                y={top}
                width={WIDTH}
                height={ROW}
                fill="transparent"
                onMouseEnter={() =>
                  setTip({
                    left: `${((TRACK_X + TRACK_WIDTH / 2) / WIDTH) * 100}%`,
                    top: `${((top + 6) / height) * 100}%`,
                    label: item.label,
                    value: formatNumber(item.value),
                  })
                }
                onMouseLeave={() => setTip(null)}
              />
            </g>
          );
        })}
      </svg>
      <ChartTooltip tip={tip} />
    </div>
  );
}

export const BarList = defineComponent({
  name: "BarList",
  description:
    "Ranked horizontal bars: label left, value (or note) right, bar length proportional to the largest value. Keeps the order as given.",
  props: z.object({
    items: z.array(
      z.object({
        label: z.string(),
        value: z.number(),
        note: z.string().optional(),
      }),
    ),
  }),
  component: ({ props }) => <BarListView {...props} />,
});
