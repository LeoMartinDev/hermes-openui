import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ChecklistView } from "./checklist";

test("done items are ticked and struck through, notes are shown", () => {
  const html = renderToStaticMarkup(
    <ChecklistView
      items={[
        { label: "Passerelle Zigbee", done: true, note: "35 €" },
        { label: "Capteur de porte", note: "18 €" },
      ]}
    />,
  );
  expect(html).toContain('aria-label="fait"');
  expect(html).toContain('aria-label="à faire"');
  expect(html).toContain("line-through");
  expect(html).toContain("35 €");
});
