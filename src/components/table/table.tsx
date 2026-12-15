import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";

type Cell = string | number;

// "1 250 €", "-3,2 %", "42", "12 k€": a number, optionally signed, with an optional unit.
const NUMERIC =
  /^[-+−]?\s?\d[\d\s\u00a0\u202f.,]*\s?(%|€|\$|k€|M€|k|M|Md|x|×)?$/i;

export const isNumeric = (cell: Cell) =>
  typeof cell === "number" || NUMERIC.test(cell.trim());

/** A column aligns right when all its non-empty cells are numbers. */
export function numericColumns(columns: string[], rows: Cell[][]): boolean[] {
  return columns.map((_, i) => {
    const cells = rows
      .map((row) => row[i])
      .filter((c) => c !== undefined && c !== "");
    return cells.length > 0 && cells.every((c) => isNumeric(c as Cell));
  });
}

const cellStyle = {
  padding: "6px 8px",
  borderBottom: "1px solid var(--ui-stroke-secondary)",
};

export function TableView({
  columns,
  rows,
}: {
  columns: string[];
  rows: Cell[][];
}) {
  const numeric = numericColumns(columns, rows);
  const align = (i: number) => (numeric[i] ? "right" : "left");
  return (
    <div style={{ overflowX: "auto" }}>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: "0.8125rem",
          fontVariantNumeric: "tabular-nums",
          color: "var(--ui-text-secondary)",
        }}
      >
        <thead>
          <tr>
            {columns.map((column, i) => (
              <th
                key={column}
                style={{
                  ...cellStyle,
                  textAlign: align(i),
                  fontWeight: 500,
                  color: "var(--ui-text-tertiary)",
                }}
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static rows from the model
            <tr key={r}>
              {columns.map((column, i) => (
                <td key={column} style={{ ...cellStyle, textAlign: align(i) }}>
                  {row[i] ?? ""}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const Table = defineComponent({
  name: "Table",
  description:
    "Rows and columns for comparisons and statements. Cells are strings or numbers; numeric columns align right automatically.",
  props: z.object({
    columns: z.array(z.string()),
    rows: z.array(z.array(z.union([z.string(), z.number()]))),
  }),
  component: ({ props }) => <TableView {...props} />,
});
