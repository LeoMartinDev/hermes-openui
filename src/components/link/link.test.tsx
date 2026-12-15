import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { LinkView, safeUrl } from "./link";

test("only http(s) URLs are allowed", () => {
  expect(safeUrl("https://www.aqara.com/fr")).toBe("https://www.aqara.com/fr");
  expect(safeUrl("javascript:alert(1)")).toBeNull();
  expect(safeUrl("file:///etc/passwd")).toBeNull();
  expect(safeUrl("pas une url")).toBeNull();
});

test("an unsafe link renders as plain text", () => {
  const html = renderToStaticMarkup(
    <LinkView label="Clique" url="javascript:alert(1)" />,
  );
  expect(html).not.toContain("<a");
  expect(html).toContain("Clique");
});
