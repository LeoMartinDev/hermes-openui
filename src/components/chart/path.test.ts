import { expect, test } from "bun:test";
import { areaPath, linePath } from "./path";

test("a missing value splits the line instead of bridging it", () => {
  expect(linePath([{ x: 0, y: 0 }, { x: 1, y: 2 }, null, { x: 3, y: 4 }])).toBe(
    "M0,0 L1,2 M3,4",
  );
});

test("the area closes each run on the baseline", () => {
  expect(
    areaPath([{ x: 0, y: 2 }, { x: 2, y: 4 }, null, { x: 4, y: 6 }], 10),
  ).toBe("M0,10 L0,2 L2,4 L2,10 Z");
});
