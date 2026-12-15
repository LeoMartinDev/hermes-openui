import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BarChartView, stackSegments } from "./bar-chart";

test("positives stack up and negatives stack down from zero", () => {
  expect(stackSegments([10, 5, -3, -2])).toEqual([
    { seriesIndex: 0, start: 0, end: 10, value: 10 },
    { seriesIndex: 1, start: 10, end: 15, value: 5 },
    { seriesIndex: 2, start: 0, end: -3, value: -3 },
    { seriesIndex: 3, start: -3, end: -5, value: -2 },
  ]);
});

test("invalid values stack as zero", () => {
  expect(stackSegments([Number.NaN, 4])[0]).toEqual({
    seriesIndex: 0,
    start: 0,
    end: 0,
    value: 0,
  });
});

test("grouped bars render as an image with a legend", () => {
  const html = renderToStaticMarkup(
    <BarChartView
      labels={["janv.", "févr."]}
      series={[
        { name: "Entrées", values: [12, 18] },
        { name: "Sorties", values: [-3, -5] },
      ]}
    />,
  );
  expect(html).toContain(
    'aria-label="Graphique en barres groupées : Entrées, Sorties sur 2 catégories."',
  );
  expect(html).toContain("var(--ui-green)");
  expect(html).toContain("Entrées");
  expect(html).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
});

test("stacked bars say so and render every segment", () => {
  const html = renderToStaticMarkup(
    <BarChartView
      labels={["2026"]}
      series={[
        { name: "Abonnements", values: [10] },
        { name: "Prestations", values: [-3] },
      ]}
      stacked
    />,
  );
  expect(html).toContain("barres empilées");
  expect(html).toContain("var(--houi-accent, var(--ui-accent))");
  expect(html).toContain("var(--ui-green)");
});

test("empty or invalid data shows a muted placeholder", () => {
  expect(
    renderToStaticMarkup(<BarChartView labels={[]} series={[]} />),
  ).toContain("Pas de données");
});
