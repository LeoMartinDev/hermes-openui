import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { Children } from "../block";

export const Grid = defineComponent({
  name: "Grid",
  description:
    "Tiles of equal width, 1 to 4 columns (default 2). Typically a Card per tile.",
  props: z.object({
    children: Children,
    columns: z.number().int().min(1).max(4).optional(),
  }),
  component: ({ props, renderNode }) => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${props.columns ?? 2}, minmax(0, 1fr))`,
        gap: "var(--houi-gap, 10px)",
      }}
    >
      {renderNode(props.children)}
    </div>
  ),
});
