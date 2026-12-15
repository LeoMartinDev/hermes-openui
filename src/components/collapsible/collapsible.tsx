import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { Children } from "../block";

export const Collapsible = defineComponent({
  name: "Collapsible",
  description:
    "Section the user can fold/unfold, for details that would make the answer long. Closed unless open is true.",
  props: z.object({
    title: z.string(),
    children: Children,
    open: z.boolean().optional(),
  }),
  component: ({ props, renderNode }) => (
    <details open={props.open ?? false}>
      <summary
        style={{
          cursor: "pointer",
          fontSize: "0.875rem",
          fontWeight: 500,
          color: "var(--ui-text-primary)",
        }}
      >
        {props.title}
      </summary>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "var(--houi-gap, 10px)",
          marginTop: 8,
        }}
      >
        {renderNode(props.children)}
      </div>
    </details>
  ),
});
