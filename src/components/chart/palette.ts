// Series palette: theme variables only, so charts follow light/dark and the
// accent setting. Order is stable: legends and series rely on it.
export const SERIES_COLORS = [
  "var(--houi-accent, var(--ui-accent))",
  "var(--ui-green)",
  "var(--ui-orange)",
  "var(--ui-purple)",
  "var(--ui-red)",
  "var(--ui-yellow)",
  "var(--ui-blue)",
] as const;

export function seriesColor(index: number): string {
  return SERIES_COLORS[index % SERIES_COLORS.length] ?? SERIES_COLORS[0];
}
