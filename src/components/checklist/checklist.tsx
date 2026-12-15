import { defineComponent } from "@openuidev/react-lang";
import { useEffect, useRef, useState } from "react";
import { z } from "zod/v4";
import { createDebouncer, type Debouncer } from "../../debounce";
import { useHost } from "../../host";
import { t } from "../../i18n";
import {
  fetchState,
  isBooleanRecord,
  isRecord,
  updateState,
} from "../../state";

export interface ChecklistItem {
  label: string;
  done?: boolean;
  note?: string;
}

export const CHECKLIST_SAVE_DELAY = 300;

export function mergeChecklist(
  items: ChecklistItem[],
  saved?: unknown,
): (ChecklistItem & { done: boolean })[] {
  const stored = isRecord(saved) ? saved : null;
  return items.map((item) => {
    const value =
      stored && Object.hasOwn(stored, item.label)
        ? stored[item.label]
        : undefined;
    return {
      ...item,
      done: typeof value === "boolean" ? value : Boolean(item.done),
    };
  });
}

export function toggleChecklist(
  items: ChecklistItem[],
  label: string,
): (ChecklistItem & { done: boolean })[] {
  return mergeChecklist(items).map((item) =>
    item.label === label ? { ...item, done: !item.done } : item,
  );
}

export function toggleChecklistValue(
  items: ChecklistItem[],
  label: string,
): Record<string, boolean> {
  return Object.fromEntries(
    items.map((item) => {
      const done = item.done === true;
      return [item.label, item.label === label ? !done : done];
    }),
  );
}

export function checklistMap(items: ChecklistItem[]): Record<string, boolean> {
  return Object.fromEntries(
    mergeChecklist(items).map((item) => [item.label, item.done]),
  );
}

export function ChecklistView({
  items,
  onToggle,
}: {
  items: ChecklistItem[];
  onToggle?: (label: string) => void;
}) {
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
        <li key={item.label}>
          <button
            type="button"
            role="checkbox"
            aria-checked={Boolean(item.done)}
            onClick={() => onToggle?.(item.label)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              width: "100%",
              minWidth: 0,
              padding: 0,
              border: "none",
              background: "transparent",
              font: "inherit",
              fontSize: "0.875rem",
              textAlign: "left",
              color: "inherit",
              cursor: "pointer",
            }}
          >
            <span
              role="img"
              aria-label={item.done ? t.done : t.todo}
              style={{
                flex: "none",
                width: 16,
                height: 16,
                borderRadius: 4,
                display: "grid",
                placeItems: "center",
                fontSize: 11,
                lineHeight: 1,
                color: "var(--houi-accent, var(--ui-accent))",
                border: item.done
                  ? "1.5px solid var(--houi-accent, var(--ui-accent))"
                  : "1.5px solid var(--ui-stroke-primary, var(--ui-text-tertiary))",
                background: item.done
                  ? "color-mix(in srgb, var(--houi-accent, var(--ui-accent)) 18%, transparent)"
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
          </button>
        </li>
      ))}
    </ul>
  );
}

function ChecklistConnected({
  items,
  id,
}: {
  items: ChecklistItem[];
  id?: string;
}) {
  const host = useHost();
  const checklistId = id ?? "checklist";
  const storageKey = `checklist:${checklistId}`;
  const [saved, setSaved] = useState<Record<string, boolean> | null>(null);
  const savedRef = useRef<Record<string, boolean> | null>(null);
  const touchedRef = useRef(false);
  const pendingRef = useRef<Record<string, boolean> | null>(null);
  const hostRef = useRef(host);
  hostRef.current = host;
  const keyRef = useRef(storageKey);
  keyRef.current = storageKey;
  const debouncerRef = useRef<Debouncer | null>(null);

  useEffect(() => {
    if (!host.docId) return;
    let cancelled = false;
    fetchState(host.rest, host.docId)
      .then((state) => {
        if (cancelled || touchedRef.current) return;
        const stored = state[storageKey];
        if (isBooleanRecord(stored)) {
          savedRef.current = stored;
          setSaved(stored);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [host.docId, host.rest, storageKey]);

  const savePending = () => {
    const values = pendingRef.current;
    pendingRef.current = null;
    if (!values) return;
    const currentHost = hostRef.current;
    if (!currentHost.docId) return;
    void updateState(
      currentHost.rest,
      currentHost.docId,
      keyRef.current,
      values,
    ).catch(() => {});
  };

  useEffect(() => {
    return () => {
      debouncerRef.current?.cancel();
      savePending();
    };
  }, []);

  const toggle = (label: string) => {
    touchedRef.current = true;
    const base = mergeChecklist(items, savedRef.current);
    const next = toggleChecklistValue(base, label);
    savedRef.current = next;
    setSaved(next);
    if (!hostRef.current.docId) return;
    pendingRef.current = next;
    if (!debouncerRef.current) {
      debouncerRef.current = createDebouncer(CHECKLIST_SAVE_DELAY, savePending);
    }
    debouncerRef.current.schedule();
  };

  const resolved = mergeChecklist(items, saved);
  return <ChecklistView items={resolved} onToggle={toggle} />;
}

export const Checklist = defineComponent({
  name: "Checklist",
  description:
    'Items to do or buy. note shows on the right (quantity, price, date). Ticking is saved for this document; id (default "checklist") keeps separate lists apart.',
  props: z.object({
    items: z.array(
      z.object({
        label: z.string(),
        done: z.boolean().optional(),
        note: z.string().optional(),
      }),
    ),
    id: z.string().optional(),
  }),
  component: ({ props }) => (
    <ChecklistConnected items={props.items} id={props.id} />
  ),
});
