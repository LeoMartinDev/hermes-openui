// Colors shared by the components: theme variables only, so light/dark and custom themes follow.
export type Tone = "high" | "medium" | "low" | "neutral";

export const TONE_COLOR: Record<Tone, string> = {
  high: "var(--ui-red)",
  medium: "var(--ui-yellow)",
  low: "var(--ui-blue)",
  neutral: "var(--ui-text-tertiary)",
};
