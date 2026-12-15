import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Pill } from "./badge";

test("Pill uses theme variables only", () => {
  const html = renderToStaticMarkup(<Pill label="À traiter" tone="warning" />);
  expect(html).toContain("À traiter");
  expect(html).toContain("var(--ui-yellow)");
  expect(html).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
});
