import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { TONE_COLOR, type Tone, tint, toneSchema } from "../tone";

export function Pill({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: Tone;
}) {
  const color = TONE_COLOR[tone];
  return (
    <span
      style={{
        padding: "1px 8px",
        borderRadius: 999,
        fontSize: "0.75rem",
        fontWeight: 500,
        whiteSpace: "nowrap",
        color,
        background: tint(color),
      }}
    >
      {label}
    </span>
  );
}

export const Badge = defineComponent({
  name: "Badge",
  description: "Short colored label (status, category). Put several in a Row.",
  props: z.object({ label: z.string(), tone: toneSchema.optional() }),
  component: ({ props }) => <Pill {...props} />,
});
