import { defineComponent } from "@openuidev/react-lang";
import type { ReactNode } from "react";
import { z } from "zod/v4";
import { Children } from "../block";
import { TONE_COLOR, type Tone, toneSchema } from "../tone";

export function CardView({
  tone = "neutral",
  children,
}: {
  tone?: Tone;
  children: ReactNode;
}) {
  return (
    <section
      style={{
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        gap: "var(--houi-gap-inner, 8px)",
        minWidth: 0,
        padding: "var(--houi-pad, 14px 16px)",
        borderRadius: "var(--houi-radius, 12px)",
        border: "var(--houi-card-border, 1px solid var(--ui-stroke-tertiary))",
        background: "var(--houi-card-bg, var(--ui-bg-card))",
        boxShadow: "var(--houi-card-shadow, none)",
      }}
    >
      {tone !== "neutral" && (
        // Stripe inside the card, clipped by its radius: no thicker left border to misalign.
        <span
          aria-hidden
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 3,
            background: TONE_COLOR[tone],
          }}
        />
      )}
      {children}
    </section>
  );
}

export const Card = defineComponent({
  name: "Card",
  description:
    "Framed group of blocks (one item: a mail, an event, a device…). A tone other than neutral adds a colored stripe on the left.",
  props: z.object({ children: Children, tone: toneSchema.optional() }),
  component: ({ props, renderNode }) => (
    <CardView tone={props.tone}>{renderNode(props.children)}</CardView>
  ),
});
