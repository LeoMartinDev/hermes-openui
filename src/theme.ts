export type Settings = Partial<
  Record<"density" | "radius" | "card" | "accent", string>
>;

const RADIUS: Record<string, string> = {
  none: "0px",
  small: "6px",
  medium: "12px",
  large: "16px",
};
const ACCENT: Record<string, string> = {
  app: "var(--ui-accent)",
  blue: "var(--ui-blue)",
  green: "var(--ui-green)",
  purple: "var(--ui-purple)",
  orange: "var(--ui-orange)",
};

// The agent writes settings.json: only known values become CSS, the rest falls back.
function pick(
  table: Record<string, string>,
  key: string | undefined,
  fallback: string,
) {
  return key && Object.hasOwn(table, key) ? (table[key] ?? fallback) : fallback;
}

export function settingsToVars(s: Settings = {}): Record<string, string> {
  const compact = s.density === "compact";
  return {
    "--houi-gap": compact ? "6px" : "12px",
    "--houi-gap-inner": compact ? "4px" : "8px",
    "--houi-pad": compact ? "10px 12px" : "14px 16px",
    "--houi-radius": pick(RADIUS, s.radius, "12px"),
    "--houi-card-border":
      s.card === "flat" ? "none" : "1px solid var(--ui-stroke-tertiary)",
    "--houi-card-bg": "var(--ui-bg-card)",
    "--houi-card-shadow":
      s.card === "shadow"
        ? "0 1px 3px color-mix(in srgb, var(--ui-text-primary) 18%, transparent)"
        : "none",
    "--houi-accent": pick(ACCENT, s.accent, "var(--ui-accent)"),
  };
}
