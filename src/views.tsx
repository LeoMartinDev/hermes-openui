import type { ReactNode } from "react";

export type Tone = "high" | "medium" | "low" | "neutral";
export type Priority = Exclude<Tone, "neutral">;

export interface MailCardProps {
  sender: string;
  subject: string;
  summary: string;
  date: string;
  priority: Priority;
  tags?: string[];
}

const TONE_COLOR: Record<Tone, string> = {
  high: "var(--ui-red)",
  medium: "var(--ui-yellow)",
  low: "var(--ui-blue)",
  neutral: "var(--ui-text-tertiary)",
};

const PRIORITY_LABEL: Record<Priority, string> = {
  high: "Urgent",
  medium: "À traiter",
  low: "Info",
};

export function Pill({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: Tone;
}) {
  const color = TONE_COLOR[tone];
  return (
    <span
      style={{
        padding: "1px 8px",
        borderRadius: 999,
        fontSize: "0.75rem",
        fontWeight: 500,
        color,
        background: `color-mix(in srgb, ${color} 14%, transparent)`,
      }}
    >
      {label}
    </span>
  );
}

export function HeadingView({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div
      style={{
        paddingLeft: 8,
        borderLeft: "3px solid var(--houi-accent, var(--ui-accent))",
      }}
    >
      <div
        style={{
          fontSize: "1rem",
          fontWeight: 600,
          color: "var(--ui-text-primary)",
        }}
      >
        {title}
      </div>
      {subtitle && (
        <div
          style={{ fontSize: "0.8125rem", color: "var(--ui-text-tertiary)" }}
        >
          {subtitle}
        </div>
      )}
    </div>
  );
}

export function MailCardView({
  sender,
  subject,
  summary,
  date,
  priority,
  tags = [],
}: MailCardProps) {
  return (
    <article
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "var(--houi-gap-inner, 6px)",
        padding: "var(--houi-pad, 12px 14px)",
        borderRadius: "var(--houi-radius, 10px)",
        border: "var(--houi-card-border, 1px solid var(--ui-stroke-secondary))",
        borderLeft: `3px solid ${TONE_COLOR[priority]}`,
        boxShadow: "var(--houi-card-shadow, none)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          fontSize: "0.8125rem",
        }}
      >
        <strong style={{ color: "var(--ui-text-primary)" }}>{sender}</strong>
        <span style={{ color: "var(--ui-text-tertiary)" }}>{date}</span>
      </div>
      <div style={{ fontWeight: 500, color: "var(--ui-text-primary)" }}>
        {subject}
      </div>
      <div style={{ fontSize: "0.875rem", color: "var(--ui-text-secondary)" }}>
        {summary}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        <Pill label={PRIORITY_LABEL[priority]} tone={priority} />
        {tags.map((tag) => (
          <Pill key={tag} label={tag} />
        ))}
      </div>
    </article>
  );
}

export function StackView({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "var(--houi-gap, 10px)",
        margin: "8px 0",
      }}
    >
      {children}
    </div>
  );
}
