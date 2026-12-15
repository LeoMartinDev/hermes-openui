import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { REQUIRED_MESSAGE } from "../form/form-logic";
import { InputView } from "./input";

test("renders a native input with label, placeholder and theme styling", () => {
  const html = renderToStaticMarkup(
    <InputView
      name="destination"
      label="Destination"
      placeholder="Lyon, Lisbonne…"
      required
      value="Lisbonne"
    />,
  );
  expect(html).toContain("<input");
  expect(html).toContain('type="text"');
  expect(html).toContain("Destination");
  expect(html).toContain("Lyon, Lisbonne…");
  expect(html).toContain('value="Lisbonne"');
  expect(html).toContain('aria-required="true"');
  expect(html).toContain("var(--ui-stroke-secondary)");
  expect(html).toContain("var(--houi-radius, 10px)");
  expect(html).toContain("var(--ui-text-primary)");
  expect(html).toContain("font-family:inherit");
  expect(html).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
});

test("shows an inline required error", () => {
  const html = renderToStaticMarkup(
    <InputView label="Destination" error={REQUIRED_MESSAGE} />,
  );
  expect(html).toContain('role="alert"');
  expect(html).toContain(REQUIRED_MESSAGE);
  expect(html).toContain("var(--ui-red)");
});

test("read-only mode shows the value as text", () => {
  const html = renderToStaticMarkup(
    <InputView label="Destination" value="Lisbonne" readOnly />,
  );
  expect(html).not.toContain("<input");
  expect(html).toContain("Lisbonne");
});
