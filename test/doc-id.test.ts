import { expect, test } from "bun:test";
import { isValidDocId } from "../src/doc-id";

test("accepts lowercase ids with digits and dashes", () => {
  for (const id of ["spike", "mails-2026-12-14-1930", "0a"])
    expect(isValidDocId(id)).toBe(true);
});

test("rejects everything else", () => {
  for (const id of [
    "",
    "Bad",
    "-x",
    "a_b",
    "a/b",
    "a".repeat(65),
    undefined,
    42,
  ])
    expect(isValidDocId(id)).toBe(false);
});
