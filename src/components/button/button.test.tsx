import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ButtonView } from "./button";

test("renders an action button with its label", () => {
  const html = renderToStaticMarkup(<ButtonView label="Archiver tout" />);
  expect(html).toContain("<button");
  expect(html).toContain("Archiver tout");
  expect(html).toContain('type="button"');
  expect(html).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
});

test("tones use the shared theme colors", () => {
  const html = renderToStaticMarkup(
    <ButtonView label="Supprimer" tone="danger" />,
  );
  expect(html).toContain("var(--ui-red)");
  expect(html).toContain("color-mix(");
});

test("disabled and failed states are visible", () => {
  const html = renderToStaticMarkup(
    <ButtonView label="Envoyer" disabled failed />,
  );
  expect(html).toContain('disabled=""');
  expect(html).toContain("ouvre ce chat puis réessaie.");
});
