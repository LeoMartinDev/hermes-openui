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
        display: "flex",
        flexDirection: "column",
        gap: "var(--houi-gap-inner, 6px)",
        minWidth: 0,
        padding: "var(--houi-pad, 12px 14px)",
        borderRadius: "var(--houi-radius, 10px)",
        border: "var(--houi-card-border, 1px solid var(--ui-stroke-secondary))",
        borderLeft:
          tone === "neutral" ? undefined : `3px solid ${TONE_COLOR[tone]}`,
        boxShadow: "var(--houi-card-shadow, none)",
      }}
    >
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
