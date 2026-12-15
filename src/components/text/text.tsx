import { defineComponent } from "@openuidev/react-lang";
import type { CSSProperties } from "react";
import { z } from "zod/v4";

const VARIANTS = ["body", "title", "strong", "muted", "small"] as const;
type Variant = (typeof VARIANTS)[number];

const STYLE: Record<Variant, CSSProperties> = {
  body: { fontSize: "0.875rem", color: "var(--ui-text-secondary)" },
  title: {
    fontSize: "0.9375rem",
    fontWeight: 600,
    color: "var(--ui-text-primary)",
  },
  strong: {
    fontSize: "0.875rem",
    fontWeight: 600,
    color: "var(--ui-text-primary)",
  },
  muted: { fontSize: "0.8125rem", color: "var(--ui-text-tertiary)" },
  small: { fontSize: "0.75rem", color: "var(--ui-text-tertiary)" },
};

export const Text = defineComponent({
  name: "Text",
  description:
    "Plain text (no markdown). variant: body (default) | title (item title) | strong (names) | muted (dates, metadata) | small.",
  props: z.object({ text: z.string(), variant: z.enum(VARIANTS).optional() }),
  component: ({ props }) => (
    <div
      style={{
        ...STYLE[props.variant ?? "body"],
        whiteSpace: "pre-wrap",
        overflowWrap: "anywhere",
      }}
    >
      {props.text}
    </div>
  ),
});
