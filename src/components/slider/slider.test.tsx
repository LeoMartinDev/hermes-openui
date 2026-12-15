import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { formatFrenchNumber, formatWithUnit } from "../../format";
import { SliderView } from "./slider";

test("formats numbers the French way", () => {
  expect(formatFrenchNumber(1500)).toBe("1 500");
  expect(formatFrenchNumber(1234.5)).toBe("1 234,5");
  expect(formatFrenchNumber(-1000)).toBe("-1 000");
  expect(formatFrenchNumber(0)).toBe("0");
  expect(formatWithUnit(1500, "€")).toBe("1 500 €");
  expect(formatWithUnit(20, "%")).toBe("20 %");
});

test("renders a range input with the current value and unit", () => {
  const html = renderToStaticMarkup(
    <SliderView
      name="budget"
      label="Budget"
      min={200}
      max={3000}
      step={100}
      unit="€"
      value={1500}
    />,
  );
  expect(html).toContain('type="range"');
  expect(html).toContain("Budget");
  expect(html).toContain("1 500 €");
  expect(html).toContain('min="200"');
  expect(html).toContain('max="3000"');
  expect(html).toContain('step="100"');
  expect(html).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
});

test("read-only mode shows the formatted value", () => {
  const html = renderToStaticMarkup(
    <SliderView
      label="Budget"
      min={200}
      max={3000}
      step={100}
      unit="€"
      value={1600}
      readOnly
    />,
  );
  expect(html).not.toContain("<input");
  expect(html).toContain("1 600 €");
});
