import { seriesColor } from "./palette";

export function SeriesLegend({ names }: { names: string[] }) {
  if (names.length < 2) return null;
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "4px 14px",
        marginTop: 6,
        fontSize: "0.75rem",
        color: "var(--ui-text-secondary)",
      }}
    >
      {names.map((name, index) => (
        <span
          key={name}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            minWidth: 0,
          }}
        >
          <span
            aria-hidden="true"
            style={{
              flex: "none",
              width: 8,
              height: 8,
              borderRadius: 2,
              background: seriesColor(index),
            }}
          />
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {name}
          </span>
        </span>
      ))}
    </div>
  );
}
