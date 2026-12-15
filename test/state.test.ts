import { expect, test } from "bun:test";
import type { PluginContext } from "@hermes/plugin-sdk";
import { fetchState, updateState } from "../src/state";

test("updateState serializes writes per document and merges keys", async () => {
  let stored: Record<string, unknown> = { existing: 1 };
  const rest = (async (
    path: string,
    opts?: { method?: string; body?: unknown },
  ) => {
    expect(path).toBe("/state/demo-1");
    if (opts?.method === "PUT") {
      stored = opts.body as Record<string, unknown>;
      return stored;
    }
    return stored;
  }) as unknown as PluginContext["rest"];

  await Promise.all([
    updateState(rest, "demo-1", "checklist:list", { A: true }),
    updateState(rest, "demo-1", "form:trip", { submitted: true }),
  ]);
  expect(stored).toEqual({
    existing: 1,
    "checklist:list": { A: true },
    "form:trip": { submitted: true },
  });
});

test("fetchState returns {} for non-object responses", async () => {
  const rest = (async () => []) as unknown as PluginContext["rest"];
  expect(await fetchState(rest, "demo-1")).toEqual({});
});
