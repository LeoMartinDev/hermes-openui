import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { Badge } from "../badge/badge";
import { Heading } from "../heading/heading";
import { MailCard } from "../mail-card/mail-card";

export const Stack = defineComponent({
  name: "Stack",
  description: "Vertical list of blocks. The root of every answer.",
  props: z.object({
    // Every block the agent may put in an answer: add new components here.
    children: z.array(z.union([Heading.ref, MailCard.ref, Badge.ref])),
  }),
  component: ({ props, renderNode }) => (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "var(--houi-gap, 10px)",
        margin: "8px 0",
      }}
    >
      {renderNode(props.children)}
    </div>
  ),
});
