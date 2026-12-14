import { createLibrary, defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { HeadingView, MailCardView, Pill, StackView } from "./views";

const Badge = defineComponent({
  name: "Badge",
  description:
    "Short colored label. tone: high = urgent, medium = to handle, low = informational, neutral = plain tag.",
  props: z.object({
    label: z.string(),
    tone: z.enum(["high", "medium", "low", "neutral"]).optional(),
  }),
  component: ({ props }) => <Pill {...props} />,
});

const Heading = defineComponent({
  name: "Heading",
  description:
    "Section title with an optional one-line subtitle (a count, a date range).",
  props: z.object({ title: z.string(), subtitle: z.string().optional() }),
  component: ({ props }) => <HeadingView {...props} />,
});

const MailCard = defineComponent({
  name: "MailCard",
  description:
    "One email: sender, subject, one-sentence summary of what the user must do, date as the user would say it, priority (high|medium|low), optional short tags.",
  props: z.object({
    sender: z.string(),
    subject: z.string(),
    summary: z.string(),
    date: z.string(),
    priority: z.enum(["high", "medium", "low"]),
    tags: z.array(z.string()).optional(),
  }),
  component: ({ props }) => <MailCardView {...props} />,
});

const Stack = defineComponent({
  name: "Stack",
  description: "Vertical list of blocks. The root of every answer.",
  props: z.object({
    children: z.array(z.union([Heading.ref, MailCard.ref, Badge.ref])),
  }),
  component: ({ props, renderNode }) => (
    <StackView>{renderNode(props.children)}</StackView>
  ),
});

export const library = createLibrary({
  root: "Stack",
  components: [Stack, Heading, MailCard, Badge],
  componentGroups: [
    {
      name: "Layout",
      components: ["Stack", "Heading"],
      notes: ["- Start with one Heading, then one block per item."],
    },
    {
      name: "Mail",
      components: ["MailCard", "Badge"],
      notes: [
        "- One MailCard per email, most urgent first.",
        "- summary: one sentence saying what the user must do.",
      ],
    },
  ],
});

export const EXAMPLE = `root = Stack([title, m1, m2])
title = Heading("Mails importants", "2 mails, 1 à traiter")
m1 = MailCard("Impots.gouv", "Avis de taxe foncière", "Payer 812 € avant le 15 décembre.", "12 déc.", "high", ["Facture"])
m2 = MailCard("SNCF Connect", "Votre billet Lyon → Paris", "Billet du 20 décembre, rien à faire.", "11 déc.", "low")`;
