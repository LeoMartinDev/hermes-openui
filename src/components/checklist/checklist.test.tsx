import { expect, jest, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { createDebouncer } from "../../debounce";
import {
  ChecklistView,
  checklistMap,
  mergeChecklist,
  toggleChecklist,
  toggleChecklistValue,
} from "./checklist";

test("done items are ticked and struck through, notes are shown", () => {
  const html = renderToStaticMarkup(
    <ChecklistView
      items={[
        { label: "Passerelle Zigbee", done: true, note: "35 €" },
        { label: "Capteur de porte", note: "18 €" },
      ]}
    />,
  );
  expect(html).toContain('aria-label="fait"');
  expect(html).toContain('aria-label="à faire"');
  expect(html).toContain("line-through");
  expect(html).toContain("35 €");
});

test("items are real accessible checkbox buttons", () => {
  const html = renderToStaticMarkup(
    <ChecklistView items={[{ label: "Lait", done: true }]} />,
  );
  expect(html).toContain("<button");
  expect(html).toContain('role="checkbox"');
  expect(html).toContain('aria-checked="true"');
  expect(html).not.toContain("outline:none");
  expect(html).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
});

test("saved ticks override the agent's initial done values", () => {
  const items = [
    { label: "A", done: true },
    { label: "B" },
    { label: "C", done: true },
  ];
  expect(
    mergeChecklist(items, { A: false, B: true, C: true }).map((i) => i.done),
  ).toEqual([false, true, true]);
});

test("labels missing from the saved state keep the initial done value", () => {
  const items = [
    { label: "A", done: true },
    { label: "B", done: false },
  ];
  expect(mergeChecklist(items, { B: true }).map((i) => i.done)).toEqual([
    true,
    true,
  ]);
  expect(mergeChecklist(items).map((i) => i.done)).toEqual([true, false]);
  expect(mergeChecklist(items, "not-a-map").map((i) => i.done)).toEqual([
    true,
    false,
  ]);
});

test("toggling a label flips only that item and saves the full map", () => {
  const items = mergeChecklist(
    [{ label: "A", done: true }, { label: "B" }],
    undefined,
  );
  expect(toggleChecklist(items, "B").map((i) => i.done)).toEqual([true, true]);
  expect(toggleChecklistValue(items, "A")).toEqual({ A: false, B: false });
  expect(checklistMap(toggleChecklist(items, "A"))).toEqual({
    A: false,
    B: false,
  });
});

test("debouncer runs once after the last schedule", () => {
  jest.useFakeTimers();
  try {
    let calls = 0;
    const debouncer = createDebouncer(300, () => {
      calls += 1;
    });
    debouncer.schedule();
    jest.advanceTimersByTime(200);
    debouncer.schedule();
    jest.advanceTimersByTime(299);
    expect(calls).toBe(0);
    jest.advanceTimersByTime(1);
    expect(calls).toBe(1);
    debouncer.cancel();
    jest.advanceTimersByTime(1000);
    expect(calls).toBe(1);
  } finally {
    jest.useRealTimers();
  }
});
