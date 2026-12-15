import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { SparklineView, sparklineTone } from "./sparkline";

test("the default tone follows the trend", () => {
  expect(sparklineTone([1, 2, 3])).toBe("success");
  expect(sparklineTone([3, 2, 1])).toBe("danger");
  expect(sparklineTone([2, 1, 2])).toBe("neutral");
  expect(sparklineTone([])).toBe("neutral");
  expect(sparklineTone([Number.NaN])).toBe("neutral");
});

test("a rising trend is green by default", () => {
  const html = renderToStaticMarkup(<SparklineView values={[1, 2, 3]} />);
  expect(html).toContain('role="img"');
  expect(html).toContain('height="24"');
  expect(html).toContain("var(--ui-green)");
  expect(html).toContain("M0,22 L50,12 L100,2");
  expect(html).toContain("Tendance : de 1 à 3.");
  expect(html).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
});

test("an explicit tone wins over the trend", () => {
  const html = renderToStaticMarkup(
    <SparklineView values={[1, 2, 3]} tone="info" />,
  );
  expect(html).toContain("var(--ui-blue)");
  expect(html).not.toContain("var(--ui-green)");
});

test("flat data is neutral", () => {
  const html = renderToStaticMarkup(<SparklineView values={[5, 5, 5]} />);
  expect(html).toContain("var(--ui-text-tertiary)");
});

test("empty data shows a muted placeholder", () => {
  expect(renderToStaticMarkup(<SparklineView values={[]} />)).toContain(
    "Pas de données",
  );
});
