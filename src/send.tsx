import { useRef, useState } from "react";

export const SEND_ERROR = "Impossible d'envoyer : ouvre ce chat puis réessaie.";

export function useSendOnce(send: (text: string) => boolean) {
  const [state, setState] = useState({ locked: false, failed: false });
  const lockedRef = useRef(false);

  const trigger = (text: string) => {
    if (lockedRef.current) return;
    lockedRef.current = true;
    let ok: boolean;
    try {
      ok = send(text);
    } catch {
      ok = false;
    }
    setState({ locked: true, failed: !ok });
  };

  return { ...state, trigger };
}

export function SendFailure() {
  return (
    <div
      role="status"
      style={{
        fontSize: "0.8125rem",
        color: "var(--ui-text-tertiary)",
      }}
    >
      {SEND_ERROR}
    </div>
  );
}
