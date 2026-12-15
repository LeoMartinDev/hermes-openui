import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { REQUIRED_MESSAGE } from "../form/form-logic";
import { SelectView } from "./select";

test("renders a native select with a placeholder and its options", () => {
  const html = renderToStaticMarkup(
    <SelectView
      name="duration"
      label="Durée"
      options={["Week-end", "1 semaine", "2 semaines"]}
      required
      value="1 semaine"
    />,
  );
  expect(html).toContain("<select");
  expect(html).toContain("Choisir…");
  expect(html).toContain("Week-end");
  expect(html).toContain("2 semaines");
  expect(html).toContain('aria-required="true"');
  expect(html).toMatch(/<option[^>]*selected=""[^>]*>1 semaine/);
  expect(html).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
});

test("shows the inline error and read-only value", () => {
  const withError = renderToStaticMarkup(
    <SelectView
      label="Durée"
      options={["Week-end"]}
      error={REQUIRED_MESSAGE}
    />,
  );
  expect(withError).toContain('role="alert"');
  expect(withError).toContain(REQUIRED_MESSAGE);

  const readOnly = renderToStaticMarkup(
    <SelectView
      label="Durée"
      options={["Week-end"]}
      value="Week-end"
      readOnly
    />,
  );
  expect(readOnly).not.toContain("<select");
  expect(readOnly).toContain("Week-end");
});
