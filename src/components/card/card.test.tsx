import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { CardView } from "./card";

test("a tone draws a colored stripe", () => {
  const html = renderToStaticMarkup(<CardView tone="danger">x</CardView>);
  expect(html).toContain("border-left:3px solid var(--ui-red)");
});

test("a neutral card has no stripe", () => {
  const html = renderToStaticMarkup(<CardView>x</CardView>);
  expect(html).not.toContain("border-left");
});
