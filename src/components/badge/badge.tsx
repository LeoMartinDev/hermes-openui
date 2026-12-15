import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { TONE_COLOR, type Tone } from "../tone";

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
        color,
        background: `color-mix(in srgb, ${color} 14%, transparent)`,
      }}
    >
      {label}
    </span>
  );
}

export const Badge = defineComponent({
  name: "Badge",
  description:
    "Short colored label. tone: high = urgent, medium = to handle, low = informational, neutral = plain tag.",
  props: z.object({
    label: z.string(),
    tone: z.enum(["high", "medium", "low", "neutral"]).optional(),
  }),
  component: ({ props }) => <Pill {...props} />,
});
