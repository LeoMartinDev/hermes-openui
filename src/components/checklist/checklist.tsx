import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";

interface Item {
  label: string;
  done?: boolean;
  note?: string;
}

export function ChecklistView({ items }: { items: Item[] }) {
  return (
    <ul
      style={{
        listStyle: "none",
        margin: 0,
        padding: 0,
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      {items.map((item) => (
        <li
          key={item.label}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: "0.875rem",
          }}
        >
          <span
            aria-label={item.done ? "fait" : "à faire"}
            style={{
              flex: "none",
              width: 16,
              height: 16,
              borderRadius: 4,
              display: "grid",
              placeItems: "center",
              fontSize: 11,
              lineHeight: 1,
              color: "var(--ui-bg-primary, var(--ui-text-primary))",
              border: item.done
                ? "none"
                : "1.5px solid var(--ui-stroke-primary, var(--ui-text-tertiary))",
              background: item.done
                ? "var(--houi-accent, var(--ui-accent))"
                : "transparent",
            }}
          >
            {item.done ? "✓" : ""}
          </span>
          <span
            style={{
              flex: 1,
              minWidth: 0,
              color: item.done
                ? "var(--ui-text-tertiary)"
                : "var(--ui-text-primary)",
              textDecoration: item.done ? "line-through" : "none",
            }}
          >
            {item.label}
          </span>
          {item.note && (
            <span
              style={{
                color: "var(--ui-text-tertiary)",
                fontSize: "0.8125rem",
                whiteSpace: "nowrap",
              }}
            >
              {item.note}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

export const Checklist = defineComponent({
  name: "Checklist",
  description:
    "Items to do or buy. note shows on the right (quantity, price, date).",
  props: z.object({
    items: z.array(
      z.object({
        label: z.string(),
        done: z.boolean().optional(),
        note: z.string().optional(),
      }),
    ),
  }),
  component: ({ props }) => <ChecklistView {...props} />,
});
