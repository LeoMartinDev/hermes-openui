import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { TONE_COLOR, type Tone } from "../tone";

// The sign of `change` decides arrow and color, so the agent cannot mismatch them.
export function trend(change?: string): Tone {
  const value = change?.trim();
  if (!value) return "neutral";
  if (/^[-−]/.test(value)) return "danger";
  if (/^\+?0+([.,]0+)?\s*%?$/.test(value)) return "neutral";
  return "success";
}

const ARROW: Partial<Record<Tone, string>> = { success: "▲", danger: "▼" };

export function StatView({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change?: string;
}) {
  const tone = trend(change);
  return (
    <div
      style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}
    >
      <div style={{ fontSize: "0.8125rem", color: "var(--ui-text-tertiary)" }}>
        {label}
      </div>
      <div
        style={{
          fontSize: "1.375rem",
          fontWeight: 600,
          color: "var(--ui-text-primary)",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </div>
      {change && (
        <div
          style={{
            fontSize: "0.8125rem",
            fontWeight: 500,
            color: TONE_COLOR[tone],
          }}
        >
          {ARROW[tone] ?? "–"} {change}
        </div>
      )}
    </div>
  );
}

export const Stat = defineComponent({
  name: "Stat",
  description:
    'Key figure: label, value with its unit ("61 250 €"), optional signed change ("+2,4 % sur 24 h"). Arrow and color follow the sign.',
  props: z.object({
    label: z.string(),
    value: z.string(),
    change: z.string().optional(),
  }),
  component: ({ props }) => <StatView {...props} />,
});
