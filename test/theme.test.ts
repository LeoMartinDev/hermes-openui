import { expect, test } from "bun:test";
import { settingsToVars } from "../src/theme";

test("defaults: filled cards, roomier spacing", () => {
  const v = settingsToVars();
  expect(v["--houi-radius"]).toBe("12px");
  expect(v["--houi-gap"]).toBe("12px");
  expect(v["--houi-accent"]).toBe("var(--ui-accent)");
});

test("compact, flat, large, green", () => {
  const v = settingsToVars({
    density: "compact",
    card: "flat",
    radius: "large",
    accent: "green",
  });
  expect(v["--houi-gap"]).toBe("6px");
  expect(v["--houi-card-border"]).toBe("none");
  expect(v["--houi-radius"]).toBe("16px");
  expect(v["--houi-accent"]).toBe("var(--ui-green)");
});

test("unknown values fall back to defaults", () => {
  const v = settingsToVars({
    radius: "constructor",
    accent: "red; background:url(x)",
  });
  expect(v["--houi-radius"]).toBe("12px");
  expect(v["--houi-accent"]).toBe("var(--ui-accent)");
});

test("no hardcoded colors", () => {
  for (const value of Object.values(settingsToVars({ card: "shadow" }))) {
    expect(value).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
  }
});
