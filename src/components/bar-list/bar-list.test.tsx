import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BarListView, barShare } from "./bar-list";

test("bar length is proportional to the max, clamped to [0, 1]", () => {
  expect(barShare(25, 100)).toBe(0.25);
  expect(barShare(100, 100)).toBe(1);
  expect(barShare(150, 100)).toBe(1);
  expect(barShare(-5, 100)).toBe(0);
  expect(barShare(5, 0)).toBe(0);
  expect(barShare(Number.NaN, 100)).toBe(0);
});

test("items keep their order and show the note instead of the value", () => {
  const html = renderToStaticMarkup(
    <BarListView
      items={[
        { label: "Zigbee", value: 20, note: "20 €" },
        { label: "Wi-Fi", value: 80 },
        { label: "Z-Wave", value: 40 },
      ]}
    />,
  );
  expect(html.indexOf("Zigbee")).toBeLessThan(html.indexOf("Wi-Fi"));
  expect(html.indexOf("Wi-Fi")).toBeLessThan(html.indexOf("Z-Wave"));
  expect(html).toContain("20 €");
  expect(html).toContain("80");
  expect(html).toContain('width="47.5"');
  expect(html).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
});

test("the list is an image with a summary", () => {
  const html = renderToStaticMarkup(
    <BarListView items={[{ label: "Zigbee", value: 20 }]} />,
  );
  expect(html).toContain('role="img"');
  expect(html).toContain(
    'aria-label="Barres horizontales : 1 élément, maximum 20."',
  );
});

test("empty data shows a muted placeholder", () => {
  expect(renderToStaticMarkup(<BarListView items={[]} />)).toContain(
    "Pas de données",
  );
});
