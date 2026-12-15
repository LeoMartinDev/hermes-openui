import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { isNumeric, numericColumns, TableView } from "./table";

test("numbers with units are numeric, words are not", () => {
  for (const cell of ["1 250 €", "-3,2 %", "42", 42, "12 k€", "+0,5"]) {
    expect(isNumeric(cell)).toBe(true);
  }
  for (const cell of ["Bonne", "ConBee III", "4 × 12 €", "T3 2026"]) {
    expect(isNumeric(cell)).toBe(false);
  }
});

test("a column is numeric when all its filled cells are", () => {
  const rows = [
    ["SONOFF", "35 €"],
    ["ConBee", ""],
  ];
  expect(numericColumns(["Modèle", "Prix"], rows)).toEqual([false, true]);
});

test("numeric columns align right", () => {
  const html = renderToStaticMarkup(
    <TableView columns={["Modèle", "Prix"]} rows={[["SONOFF", "35 €"]]} />,
  );
  expect(html).toContain('text-align:right">35 €');
  expect(html).toContain('text-align:left">SONOFF');
});
