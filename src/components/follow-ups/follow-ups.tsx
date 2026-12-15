import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { useHost } from "../../host";
import { SendFailure, useSendOnce } from "../../send";

export function FollowUpsView({
  items,
  disabled = false,
  failed = false,
  onPick,
}: {
  items: string[];
  disabled?: boolean;
  failed?: boolean;
  onPick?: (text: string) => void;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
        minWidth: 0,
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {items.map((item, index) => (
          <button
            key={`${index}-${item}`}
            type="button"
            disabled={disabled}
            onClick={() => onPick?.(item)}
            style={{
              padding: "3px 10px",
              borderRadius: 999,
              border: "1px solid var(--ui-stroke-secondary)",
              background: "transparent",
              font: "inherit",
              fontSize: "0.8125rem",
              lineHeight: 1.4,
              color: "var(--houi-accent, var(--ui-accent))",
              cursor: disabled ? "default" : "pointer",
              opacity: disabled ? 0.55 : 1,
            }}
          >
            {item}
          </button>
        ))}
      </div>
      {failed && <SendFailure />}
    </div>
  );
}

function FollowUpsConnected({ items }: { items: string[] }) {
  const host = useHost();
  const { locked, failed, trigger } = useSendOnce(host.send);
  return (
    <FollowUpsView
      items={items}
      disabled={locked}
      failed={failed}
      onPick={trigger}
    />
  );
}

export const FollowUps = defineComponent({
  name: "FollowUps",
  description:
    "Row of small suggested next questions in the user's voice. Clicking one sends it as a message. Use at the end of an answer, 2-4 short items.",
  props: z.object({ items: z.array(z.string()) }),
  component: ({ props }) => <FollowUpsConnected items={props.items} />,
});
