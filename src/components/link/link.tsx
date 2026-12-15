import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { useHost } from "../../host";

// Only http(s) links become clickable: the URL comes from the model.
export function safeUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? parsed.href
      : null;
  } catch {
    return null;
  }
}

export function LinkView({ label, url }: { label: string; url: string }) {
  const host = useHost();
  const href = safeUrl(url);
  if (!href)
    return (
      <span style={{ fontSize: "0.875rem", color: "var(--ui-text-secondary)" }}>
        {label}
      </span>
    );
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      onClick={(event) => {
        event.preventDefault();
        host.openUrl(href);
      }}
      style={{
        fontSize: "0.875rem",
        color: "var(--houi-accent, var(--ui-accent))",
        textDecoration: "none",
      }}
    >
      {label} ↗
    </a>
  );
}

export const Link = defineComponent({
  name: "Link",
  description:
    "Clickable link that opens in the browser (sources, articles, product pages).",
  props: z.object({ label: z.string(), url: z.string() }),
  component: ({ props }) => <LinkView {...props} />,
});
