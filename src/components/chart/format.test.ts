import { expect, test } from "bun:test";
import {
  formatCompact,
  formatNumber,
  formatShare,
  formatTicks,
} from "./format";

// fr-FR uses narrow no-break spaces; compare on plain spaces.
const plain = (value: string) => value.replace(/[\u00a0\u202f]/g, " ");

test("numbers use the French format", () => {
  expect(plain(formatNumber(1250))).toBe("1 250");
  expect(plain(formatNumber(-1234.5))).toBe("-1 234,5");
  expect(formatNumber(Number.NaN)).toBe("–");
});

test("compact labels keep small values exact and shorten large ones", () => {
  expect(plain(formatCompact(1250))).toBe("1 250");
  expect(plain(formatCompact(12_000))).toBe("12 k");
  expect(plain(formatCompact(1_200_000))).toBe("1,2 M");
  expect(plain(formatCompact(-12_500))).toBe("-12,5 k");
  expect(formatCompact(Number.POSITIVE_INFINITY)).toBe("–");
});

test("shares are percentages of the total", () => {
  expect(plain(formatShare(25, 100))).toBe("25 %");
  expect(plain(formatShare(1, 3))).toBe("33,3 %");
  expect(plain(formatShare(1, 0))).toBe("0 %");
  expect(plain(formatShare(-5, 100))).toBe("0 %");
});

test("an axis uses one format for all its ticks", () => {
  expect(formatTicks([0, 5000, 10_000, 15_000]).map(plain)).toEqual([
    "0",
    "5 k",
    "10 k",
    "15 k",
  ]);
  expect(formatTicks([0, 500, 1000]).map(plain)).toEqual(["0", "500", "1 000"]);
});
