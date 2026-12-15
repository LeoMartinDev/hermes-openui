import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { useHost } from "../../host";
import { SendFailure, useSendOnce } from "../../send";
import { TONE_COLOR, type Tone, tint, toneSchema } from "../tone";

export function ButtonView({
  label,
  tone = "neutral",
  disabled = false,
  failed = false,
  onAction,
}: {
  label: string;
  tone?: Tone;
  disabled?: boolean;
  failed?: boolean;
  onAction?: () => void;
}) {
  const color =
    tone === "neutral" ? "var(--ui-text-primary)" : TONE_COLOR[tone];
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 6,
        minWidth: 0,
      }}
    >
      <button
        type="button"
        disabled={disabled}
        onClick={() => onAction?.()}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 4,
          padding: "5px 12px",
          borderRadius: "var(--houi-radius, 10px)",
          border:
            tone === "neutral"
              ? "1px solid var(--ui-stroke-secondary)"
              : `1px solid ${TONE_COLOR[tone]}`,
          background:
            tone === "neutral" ? "transparent" : tint(TONE_COLOR[tone], 12),
          font: "inherit",
          fontSize: "0.875rem",
          fontWeight: 500,
          lineHeight: 1.3,
          color,
          cursor: disabled ? "default" : "pointer",
          opacity: disabled ? 0.55 : 1,
        }}
      >
        {label}
      </button>
      {failed && <SendFailure />}
    </div>
  );
}

function ButtonConnected({
  label,
  message,
  tone,
}: {
  label: string;
  message: string;
  tone?: Tone;
}) {
  const host = useHost();
  const { locked, failed, trigger } = useSendOnce(host.send);
  return (
    <ButtonView
      label={label}
      tone={tone}
      disabled={locked}
      failed={failed}
      onAction={() => trigger(message)}
    />
  );
}

export const Button = defineComponent({
  name: "Button",
  description:
    "Action button that sends message in the chat as if the user typed it. tone colors it; put several in a Row.",
  props: z.object({
    label: z.string(),
    message: z.string(),
    tone: toneSchema.optional(),
  }),
  component: ({ props }) => (
    <ButtonConnected
      label={props.label}
      message={props.message}
      tone={props.tone}
    />
  ),
});
