import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { LineChartView } from "./line-chart";

const html = renderToStaticMarkup(
  <LineChartView
    labels={["juin", "juil.", "août"]}
    series={[
      { name: "Abonnements", values: [9200, 11000, 12480] },
      { name: "Prestations", values: [7400, 7200, 6300] },
    ]}
    area
  />,
);

test("the chart is an image with a summary and a legend", () => {
  expect(html).toContain('role="img"');
  expect(html).toContain(
    'aria-label="Graphique en lignes : Abonnements, Prestations sur 3 points."',
  );
  expect(html).toContain("Abonnements");
  expect(html).toContain("Prestations");
  expect(html).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
});

test("series use the shared palette and area uses a tint", () => {
  expect(html).toContain("var(--houi-accent, var(--ui-accent))");
  expect(html).toContain("var(--ui-green)");
  expect(html).toContain("color-mix(in srgb");
});

test("large axis values are compacted", () => {
  expect(html).toContain("10 k");
});

test("a single series has no legend", () => {
  const single = renderToStaticMarkup(
    <LineChartView
      labels={["janv."]}
      series={[{ name: "Ventes", values: [42] }]}
    />,
  );
  expect(single.split("Ventes")).toHaveLength(2);
});

test("empty or invalid data shows a muted placeholder", () => {
  expect(
    renderToStaticMarkup(<LineChartView labels={[]} series={[]} />),
  ).toContain("Pas de données");
  expect(
    renderToStaticMarkup(
      <LineChartView
        labels={["2026"]}
        series={[{ name: "Vides", values: [Number.NaN] }]}
      />,
    ),
  ).toContain("Pas de données");
});
