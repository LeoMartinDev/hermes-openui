export function formatFrenchNumber(value: number): string {
  if (!Number.isFinite(value)) return "";
  const rounded = Math.round(value * 100) / 100;
  const negative = rounded < 0;
  const [whole, frac] = String(Math.abs(rounded)).split(".");
  const grouped = (whole ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${negative ? "-" : ""}${grouped}${frac ? `,${frac}` : ""}`;
}

export function formatWithUnit(value: number, unit?: string): string {
  const number = formatFrenchNumber(value);
  return unit ? `${number} ${unit}` : number;
}

export function sliderDefaultValue(min: number, max: number, step = 1): number {
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) {
    return Number.isFinite(min) ? min : 0;
  }
  const safeStep =
    Number.isFinite(step) && step > 0 ? step : Math.max(1, max - min);
  const mid = min + (max - min) / 2;
  const raw = min + Math.round((mid - min) / safeStep) * safeStep;
  const clamped = Math.min(max, Math.max(min, raw));
  return Number(clamped.toFixed(6));
}
