import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { Pill } from "../badge/badge";
import { TONE_COLOR } from "../tone";

export type Priority = "high" | "medium" | "low";

export interface MailCardProps {
  sender: string;
  subject: string;
  summary: string;
  date: string;
  priority: Priority;
  tags?: string[];
}

const PRIORITY_LABEL: Record<Priority, string> = {
  high: "Urgent",
  medium: "À traiter",
  low: "Info",
};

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

export const MailCard = defineComponent({
  name: "MailCard",
  description:
    "One email: sender, subject, one-sentence summary of what the user must do, date as the user would say it, priority (high|medium|low), optional short tags.",
  props: z.object({
    sender: z.string(),
    subject: z.string(),
    summary: z.string(),
    date: z.string(),
    priority: z.enum(["high", "medium", "low"]),
    tags: z.array(z.string()).optional(),
  }),
  component: ({ props }) => <MailCardView {...props} />,
});
