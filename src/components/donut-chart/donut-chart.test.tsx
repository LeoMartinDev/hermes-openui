import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { DonutChartView, shares } from "./donut-chart";

const plain = (value: string) => value.replace(/[\u00a0\u202f]/g, " ");

test("shares are fractions of the positive total", () => {
  expect(shares([1, 3])).toEqual([0.25, 0.75]);
  expect(shares([-1, 2, 2])).toEqual([0, 0.5, 0.5]);
  expect(shares([0, 0])).toEqual([0, 0]);
  expect(shares([Number.NaN])).toEqual([0]);
});

test("the legend shows each share and the center text", () => {
  const html = renderToStaticMarkup(
    <DonutChartView
      items={[
        { label: "Abonnements", value: 75 },
        { label: "Prestations", value: 25 },
      ]}
      center="100 €"
    />,
  );
  const text = plain(html);
  expect(text).toContain("75 %");
  expect(text).toContain("25 %");
  expect(text).toContain("100 €");
  expect(html).toContain("var(--houi-accent, var(--ui-accent))");
  expect(html).toContain("var(--ui-green)");
  expect(html).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
});

test("the ring is an image with a summary", () => {
  const html = renderToStaticMarkup(
    <DonutChartView items={[{ label: "Abonnements", value: 100 }]} />,
  );
  expect(html).toContain('role="img"');
  expect(plain(html)).toContain('aria-label="Anneau : Abonnements 100 %.');
});

test("empty or zero data shows a muted placeholder", () => {
  expect(renderToStaticMarkup(<DonutChartView items={[]} />)).toContain(
    "Pas de données",
  );
  expect(
    renderToStaticMarkup(
      <DonutChartView items={[{ label: "Rien", value: 0 }]} />,
    ),
  ).toContain("Pas de données");
});
