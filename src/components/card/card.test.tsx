import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { CardView } from "./card";

test("a tone draws a colored stripe inside the card", () => {
  const html = renderToStaticMarkup(<CardView tone="danger">x</CardView>);
  expect(html).toContain("position:absolute");
  expect(html).toContain("background:var(--ui-red)");
  expect(html).not.toContain("border-left");
});

test("a neutral card has no stripe and the same border on every side", () => {
  const html = renderToStaticMarkup(<CardView>x</CardView>);
  expect(html).not.toContain("position:absolute");
  expect(html).not.toContain("border-left");
});
