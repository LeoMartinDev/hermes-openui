import { expect, test } from "bun:test";
import { labelStride, linearScale, niceScale } from "./scale";

test("nice ticks stay between 3 and 5 and cover the data", () => {
  const ranges: Array<[number, number]> = [
    [0, 0],
    [9200, 12480],
    [-500, 300],
    [100, 101],
    [0.12, 0.98],
  ];
  for (const [min, max] of ranges) {
    const scale = niceScale(min, max, 4);
    expect(scale.ticks.length).toBeGreaterThanOrEqual(3);
    expect(scale.ticks.length).toBeLessThanOrEqual(5);
    expect(scale.min).toBeLessThanOrEqual(Math.min(min, max));
    expect(scale.max).toBeGreaterThanOrEqual(Math.max(min, max));
  }
});

test("nice ticks use round steps", () => {
  expect(niceScale(0, 100).ticks).toEqual([0, 50, 100]);
  expect(niceScale(0, 1000).ticks).toEqual([0, 500, 1000]);
  expect(niceScale(9200, 12480).ticks).toEqual([8000, 10000, 12000, 14000]);
});

test("invalid domains fall back to 0..1", () => {
  expect(niceScale(Number.NaN, 10).ticks).toEqual([0, 0.5, 1]);
});

test("a linear scale maps the domain onto the range", () => {
  const y = linearScale(10, 20, 100, 0);
  expect(y(10)).toBe(100);
  expect(y(20)).toBe(0);
  expect(y(15)).toBe(50);
  expect(linearScale(5, 5, 0, 100)(5)).toBe(50);
});

test("x labels keep the first label and thin the rest", () => {
  expect(labelStride(6)).toBe(1);
  expect(labelStride(12)).toBe(2);
  expect(labelStride(24)).toBe(4);
});
