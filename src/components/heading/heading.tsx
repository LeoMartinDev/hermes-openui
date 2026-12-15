import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";

export function HeadingView({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div>
      <div
        style={{
          fontSize: "1.0625rem",
          fontWeight: 600,
          letterSpacing: "-0.01em",
          color: "var(--ui-text-primary)",
        }}
      >
        {title}
      </div>
      {subtitle && (
        <div
          style={{
            marginTop: 2,
            fontSize: "0.8125rem",
            color: "var(--ui-text-tertiary)",
          }}
        >
          {subtitle}
        </div>
      )}
    </div>
  );
}

export const Heading = defineComponent({
  name: "Heading",
  description:
    "Section title with an optional one-line subtitle (a count, a date range).",
  props: z.object({ title: z.string(), subtitle: z.string().optional() }),
  component: ({ props }) => <HeadingView {...props} />,
});
