import { defineComponent } from "@openuidev/react-lang";
import { Fragment } from "react";
import { z } from "zod/v4";

export const KeyValue = defineComponent({
  name: "KeyValue",
  description: "Facts as label/value pairs (a device, a product, a token).",
  props: z.object({
    pairs: z.array(
      z.object({ label: z.string(), value: z.union([z.string(), z.number()]) }),
    ),
  }),
  component: ({ props }) => (
    <dl
      style={{
        display: "grid",
        gridTemplateColumns: "max-content 1fr",
        gap: "4px 16px",
        margin: 0,
        fontSize: "0.875rem",
      }}
    >
      {props.pairs.map((pair) => (
        <Fragment key={pair.label}>
          <dt style={{ color: "var(--ui-text-tertiary)" }}>{pair.label}</dt>
          <dd
            style={{
              margin: 0,
              color: "var(--ui-text-primary)",
              overflowWrap: "anywhere",
            }}
          >
            {pair.value}
          </dd>
        </Fragment>
      ))}
    </dl>
  ),
});
