import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { TONE_COLOR, tint, toneSchema } from "../tone";

export const Callout = defineComponent({
  name: "Callout",
  description: "Highlighted message: a warning, a tip, a conclusion.",
  props: z.object({
    tone: toneSchema,
    title: z.string(),
    text: z.string().optional(),
  }),
  component: ({ props }) => {
    const color = TONE_COLOR[props.tone];
    return (
      <div
        role="note"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          padding: "10px 12px",
          borderRadius: "var(--houi-radius, 10px)",
          borderLeft: `3px solid ${color}`,
          background: tint(color, 10),
        }}
      >
        <div
          style={{
            fontSize: "0.875rem",
            fontWeight: 600,
            color: "var(--ui-text-primary)",
          }}
        >
          {props.title}
        </div>
        {props.text && (
          <div
            style={{ fontSize: "0.8125rem", color: "var(--ui-text-secondary)" }}
          >
            {props.text}
          </div>
        )}
      </div>
    );
  },
});
