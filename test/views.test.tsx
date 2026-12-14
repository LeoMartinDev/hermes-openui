import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { type MailCardProps, MailCardView, Pill } from "../src/views";

const HARDCODED_COLOR = /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i;

const mail: MailCardProps = {
  sender: "Impots.gouv",
  subject: "Avis de taxe foncière",
  summary: "Payer 812 € avant le 15 décembre.",
  date: "12 déc.",
  priority: "high",
  tags: ["Facture"],
};

test("MailCard shows every field and the priority label", () => {
  const html = renderToStaticMarkup(<MailCardView {...mail} />);
  for (const text of [
    "Impots.gouv",
    "Avis de taxe foncière",
    "Payer 812 €",
    "12 déc.",
    "Urgent",
    "Facture",
  ]) {
    expect(html).toContain(text);
  }
  expect(html).not.toMatch(HARDCODED_COLOR);
});

test("Pill uses theme variables only", () => {
  const html = renderToStaticMarkup(<Pill label="À traiter" tone="medium" />);
  expect(html).toContain("var(--ui-yellow)");
  expect(html).not.toMatch(HARDCODED_COLOR);
});
