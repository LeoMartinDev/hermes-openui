import { z } from "zod/v4";

// Semantic tones shared by Card, Badge, Callout and Stat. Theme variables only,
// so light/dark and custom themes follow.
export const TONES = [
  "danger",
  "warning",
  "info",
  "success",
  "neutral",
] as const;
export type Tone = (typeof TONES)[number];
export const toneSchema = z.enum(TONES);

export const TONE_COLOR: Record<Tone, string> = {
  danger: "var(--ui-red)",
  warning: "var(--ui-yellow)",
  info: "var(--ui-blue)",
  success: "var(--ui-green)",
  neutral: "var(--ui-text-tertiary)",
};

export const tint = (color: string, percent = 14) =>
  `color-mix(in srgb, ${color} ${percent}%, transparent)`;
