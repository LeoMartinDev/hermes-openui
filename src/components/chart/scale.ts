export interface NiceScale {
  min: number;
  max: number;
  ticks: number[];
}

// 3 to 5 round ticks (1, 2 or 5 × 10^n) covering [min, max].
export function niceScale(min: number, max: number, count = 4): NiceScale {
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return { min: 0, max: 1, ticks: [0, 0.5, 1] };
  }
  let low = Math.min(min, max);
  let high = Math.max(min, max);
  if (low === high) {
    if (low === 0) return { min: 0, max: 1, ticks: [0, 0.5, 1] };
    const padding = Math.abs(low) * 0.1;
    low -= padding;
    high += padding;
  }

  const raw = (high - low) / Math.max(1, count - 1);
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const normalized = raw / magnitude;
  const factor =
    normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  const step = factor * magnitude;

  const niceMin = Number((Math.floor(low / step) * step).toPrecision(12));
  const niceMax = Number((Math.ceil(high / step) * step).toPrecision(12));
  const steps = Math.max(1, Math.round((niceMax - niceMin) / step));
  const ticks = Array.from({ length: steps + 1 }, (_, index) => {
    const value = Number((niceMin + index * step).toPrecision(12));
    return Object.is(value, -0) ? 0 : value;
  });
  return { min: niceMin, max: niceMax, ticks };
}

export function linearScale(
  domainMin: number,
  domainMax: number,
  rangeMin: number,
  rangeMax: number,
): (value: number) => number {
  const span = domainMax - domainMin;
  if (!Number.isFinite(span) || span === 0) {
    return () => (rangeMin + rangeMax) / 2;
  }
  return (value) =>
    rangeMin + ((value - domainMin) / span) * (rangeMax - rangeMin);
}

// Keep every Nth label so the x axis never shows more than `max` labels.
export function labelStride(count: number, max = 7): number {
  return Math.max(1, Math.ceil(count / Math.max(1, max)));
}
