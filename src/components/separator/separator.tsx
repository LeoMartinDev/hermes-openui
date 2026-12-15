import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";

export const Separator = defineComponent({
  name: "Separator",
  description: "Thin horizontal line between two parts of a Card or a Stack.",
  props: z.object({}),
  component: () => (
    <hr
      style={{
        width: "100%",
        margin: "2px 0",
        border: "none",
        borderTop: "1px solid var(--ui-stroke-secondary)",
      }}
    />
  ),
});
