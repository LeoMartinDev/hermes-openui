import { defineComponent } from "@openuidev/react-lang";
import { useState } from "react";
import { z } from "zod/v4";
import { ChartEmpty } from "../chart/empty";
import { formatNumber } from "../chart/format";
import { linePath, type Point } from "../chart/path";
import { ChartTooltip, type TooltipState } from "../chart/tooltip";
import { TONE_COLOR, type Tone, toneSchema } from "../tone";
import { t } from "../../i18n";

export function sparklineTone(values: number[]): Tone {
  const finite = values.filter((value) => Number.isFinite(value));
  if (finite.length === 0) return "neutral";
  const first = finite[0] ?? 0;
  const last = finite[finite.length - 1] ?? 0;
  if (last > first) return "success";
  if (last < first) return "danger";
  return "neutral";
}

const WIDTH = 100;
const HEIGHT = 24;
const PAD = 2;

export function SparklineView({
  values,
  tone,
}: {
  values: number[];
  tone?: Tone;
}) {
  const [tip, setTip] = useState<TooltipState | null>(null);

  const finite = values.filter((value) => Number.isFinite(value));
  if (finite.length === 0) return <ChartEmpty />;

  const resolvedTone = tone ?? sparklineTone(values);
  const color = TONE_COLOR[resolvedTone];
  const min = Math.min(...finite);
  const max = Math.max(...finite);
  const y = (value: number) =>
    max === min
      ? HEIGHT / 2
      : PAD + (1 - (value - min) / (max - min)) * (HEIGHT - PAD * 2);
  const x = (index: number) =>
    values.length <= 1 ? 0 : (index / (values.length - 1)) * WIDTH;
  const points: Array<Point | null> = values.map((value, index) =>
    Number.isFinite(value) ? { x: x(index), y: y(value) } : null,
  );
  const singleY = y(finite[0] ?? 0);
  const path =
    finite.length === 1
      ? linePath([
          { x: 0, y: singleY },
          { x: WIDTH, y: singleY },
        ])
      : linePath(points);
  const first = finite[0] ?? 0;
  const last = finite[finite.length - 1] ?? 0;
  const description =
    finite.length > 1
      ? t.trend(formatNumber(first), formatNumber(last))
      : t.trend(formatNumber(first), formatNumber(first));
  const slot = WIDTH / values.length;

  return (
    <div style={{ position: "relative", minWidth: 0 }}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width="100%"
        height={24}
        preserveAspectRatio="none"
        role="img"
        aria-label={description}
        style={{ display: "block", fontFamily: "inherit" }}
      >
        <path
          d={path}
          fill="none"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        {values.map((value, index) =>
          Number.isFinite(value) ? (
            <rect
              key={`${index}-${value}`}
              x={index * slot}
              y={0}
              width={slot}
              height={HEIGHT}
              fill="transparent"
              onMouseEnter={() =>
                setTip({
                  left: `${Math.min(92, Math.max(8, ((index + 0.5) / values.length) * 100))}%`,
                  top: `${(y(value) / HEIGHT) * 100}%`,
                  label: `Point ${index + 1}`,
                  value: formatNumber(value),
                })
              }
              onMouseLeave={() => setTip(null)}
            />
          ) : null,
        )}
      </svg>
      <ChartTooltip tip={tip} />
    </div>
  );
}

export const Sparkline = defineComponent({
  name: "Sparkline",
  description:
    "Tiny line (about 24 px high, full width) for a trend inside a Card under a Stat. Default color follows the trend: up success, down danger, flat neutral.",
  props: z.object({
    values: z.array(z.number()),
    tone: toneSchema.optional(),
  }),
  component: ({ props }) => <SparklineView {...props} />,
});
