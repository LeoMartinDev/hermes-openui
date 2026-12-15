import type { CSSProperties } from "react";
import { TONE_COLOR } from "../tone";

export const LABEL_STYLE: CSSProperties = {
  fontSize: "0.8125rem",
  fontWeight: 500,
  color: "var(--ui-text-secondary)",
};

export const INPUT_STYLE: CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "6px 8px",
  fontFamily: "inherit",
  fontSize: "0.875rem",
  lineHeight: 1.4,
  color: "var(--ui-text-primary)",
  background: "transparent",
  border: "1px solid var(--ui-stroke-secondary)",
  borderRadius: "var(--houi-radius, 10px)",
};

export function FieldError({ error }: { error?: string }) {
  if (!error) return null;
  return (
    <div role="alert" style={{ fontSize: "0.75rem", color: TONE_COLOR.danger }}>
      {error}
    </div>
  );
}

export function ReadOnlyField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
        minWidth: 0,
      }}
    >
      <div style={LABEL_STYLE}>{label}</div>
      <div
        style={{
          fontSize: "0.875rem",
          color: value ? "var(--ui-text-primary)" : "var(--ui-text-tertiary)",
          overflowWrap: "anywhere",
        }}
      >
        {value || "—"}
      </div>
    </div>
  );
}
