import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { Children } from "../block";

const JUSTIFY = {
  start: "flex-start",
  between: "space-between",
  end: "flex-end",
} as const;

export const Row = defineComponent({
  name: "Row",
  description:
    "Horizontal line of blocks, wraps on narrow screens. justify: start (default) | between (first left, last right) | end.",
  props: z.object({
    children: Children,
    justify: z.enum(["start", "between", "end"]).optional(),
  }),
  component: ({ props, renderNode }) => (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: JUSTIFY[props.justify ?? "start"],
        gap: "6px 10px",
        minWidth: 0,
      }}
    >
      {renderNode(props.children)}
    </div>
  ),
});
