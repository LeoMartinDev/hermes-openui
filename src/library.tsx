import { createLibrary } from "@openuidev/react-lang";
import { Badge } from "./components/badge/badge";
import { Heading } from "./components/heading/heading";
import { MailCard } from "./components/mail-card/mail-card";
import { Stack } from "./components/stack/stack";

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
