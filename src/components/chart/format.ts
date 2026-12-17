import { LOCALE } from "../../i18n";

const decimal = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat(LOCALE, {
  maximumFractionDigits: 1,
});
const percent = new Intl.NumberFormat(LOCALE, {
  style: "percent",
  maximumFractionDigits: 1,
});

export function formatNumber(value: number): string {
  return Number.isFinite(value) ? decimal.format(value) : "–";
}

// Exact under 10 000 ("1 250"), shortened above ("12 k", "1,2 M") for axes.
export function formatCompact(value: number): string {
  if (!Number.isFinite(value)) return "–";
  const absolute = Math.abs(value);
  if (absolute >= 1_000_000) return `${compact.format(value / 1_000_000)} M`;
  if (absolute >= 10_000) return `${compact.format(value / 1_000)} k`;
  return formatNumber(value);
}

// Axis labels: one format for the whole axis, shortened ("5 k", "10 k") as
// soon as one tick reaches 10 000, exact otherwise.
export function formatTicks(ticks: number[]): string[] {
  const big = ticks.some((tick) => Math.abs(tick) >= 10_000);
  if (!big) return ticks.map(formatNumber);
  const millions = ticks.some((tick) => Math.abs(tick) >= 1_000_000);
  return ticks.map((tick) =>
    !Number.isFinite(tick)
      ? "–"
      : tick === 0
        ? "0"
        : millions
          ? `${compact.format(tick / 1_000_000)} M`
          : `${compact.format(tick / 1_000)} k`,
  );
}

export function formatShare(value: number, total: number): string {
  if (!Number.isFinite(value) || !Number.isFinite(total) || total <= 0) {
    return percent.format(0);
  }
  return percent.format(Math.max(0, value) / total);
}
