export interface Point {
  x: number;
  y: number;
}

const round = (value: number) => Math.round(value * 100) / 100;

// Missing values (null) split the line instead of bridging the gap.
export function linePath(points: Array<Point | null>): string {
  const parts: string[] = [];
  let drawing = false;
  for (const point of points) {
    if (!point) {
      drawing = false;
      continue;
    }
    parts.push(`${drawing ? "L" : "M"}${round(point.x)},${round(point.y)}`);
    drawing = true;
  }
  return parts.join(" ");
}

// Filled area under each contiguous run, down to `baseline`.
export function areaPath(
  points: Array<Point | null>,
  baseline: number,
): string {
  const parts: string[] = [];
  let run: Point[] = [];

  const flush = () => {
    if (run.length > 1) {
      const first = run[0];
      const last = run[run.length - 1];
      if (first && last) {
        const path = [
          `M${round(first.x)},${round(baseline)}`,
          ...run.map((point) => `L${round(point.x)},${round(point.y)}`),
          `L${round(last.x)},${round(baseline)}`,
          "Z",
        ];
        parts.push(path.join(" "));
      }
    }
    run = [];
  };

  for (const point of points) {
    if (point) run.push(point);
    else flush();
  }
  flush();
  return parts.join(" ");
}
