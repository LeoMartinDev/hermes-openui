import { expect, test } from "bun:test";
import { stringsFor } from "../src/i18n";

test("English unless the app runs in French", () => {
  expect(stringsFor("en-US").noData).toBe("No data");
  expect(stringsFor(undefined).submit).toBe("Send");
  expect(stringsFor("fr-CA").noData).toBe("Pas de données");
  expect(stringsFor("en-GB").barList(2, "20")).toBe(
    "Horizontal bars: 2 items, maximum 20.",
  );
});
