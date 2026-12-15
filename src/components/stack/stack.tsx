import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { Children } from "../block";

const GAP = { s: "6px", m: "var(--houi-gap, 10px)", l: "18px" } as const;

export const Stack = defineComponent({
  name: "Stack",
  description:
    "Vertical column of blocks. The root of every answer; also groups blocks.",
  props: z.object({
    children: Children,
    gap: z.enum(["s", "m", "l"]).optional(),
  }),
  component: ({ props, renderNode }) => (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: GAP[props.gap ?? "m"],
        minWidth: 0,
      }}
    >
      {renderNode(props.children)}
    </div>
  ),
});
