export interface TooltipState {
  left: string;
  top: string;
  label: string;
  value: string;
}

// Absolutely positioned over the chart's relative wrapper, moved by React state.
export function ChartTooltip({ tip }: { tip: TooltipState | null }) {
  if (!tip) return null;
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        left: tip.left,
        top: tip.top,
        transform: "translate(-50%, -100%)",
        marginTop: -6,
        display: "flex",
        alignItems: "baseline",
        gap: 6,
        padding: "3px 7px",
        borderRadius: 6,
        border: "1px solid var(--ui-stroke-secondary)",
        background: "var(--ui-bg-primary)",
        color: "var(--ui-text-primary)",
        fontSize: "0.6875rem",
        lineHeight: 1.3,
        whiteSpace: "nowrap",
        pointerEvents: "none",
        zIndex: 2,
      }}
    >
      <span style={{ color: "var(--ui-text-tertiary)" }}>{tip.label}</span>
      <span style={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
        {tip.value}
      </span>
    </div>
  );
}
