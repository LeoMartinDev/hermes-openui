import {
  type DirectiveProps,
  host,
  type PluginContext,
  useQuery,
} from "@hermes/plugin-sdk";
import { Renderer } from "@openuidev/react-lang";
import { type CSSProperties, useMemo } from "react";
import { isValidDocId } from "./doc-id";
import { type Host, HostContext } from "./host";
import { library } from "./library";
import { type Settings, settingsToVars } from "./theme";

interface Doc {
  id: string;
  source: string;
}

function Note({ text }: { text: string }) {
  return (
    <div
      style={{
        margin: "6px 0",
        fontSize: "0.8125rem",
        color: "var(--ui-text-tertiary)",
      }}
    >
      {text}
    </div>
  );
}

export function makeDirective(ctx: PluginContext) {
  return function OpenUIDirective({ attrs, sessionId }: DirectiveProps) {
    const id = attrs.id;
    const valid = isValidDocId(id);
    const doc = useQuery({
      queryKey: ["hermes-openui", "doc", id],
      queryFn: () => ctx.rest<Doc>(`/doc/${id}`),
      enabled: valid,
      retry: 3,
      retryDelay: 1000,
      staleTime: Number.POSITIVE_INFINITY,
    });
    const settings = useQuery({
      queryKey: ["hermes-openui", "settings"],
      queryFn: () => ctx.rest<Settings>("/settings"),
      refetchInterval: 30_000,
    });
    const hostValue = useMemo<Host>(
      () => ({
        docId: id,
        send: (text) => host.composer.submit(sessionId ?? null, text),
        rest: (path, opts) => ctx.rest(path, opts),
        openUrl: (url) => {
          void ctx.os.openExternal(url).catch(() => false);
        },
      }),
      [id, sessionId],
    );

    if (!valid)
      return <Note text="OpenUI : identifiant de document invalide." />;
    if (doc.isPending) return <Note text="Chargement de l’interface…" />;
    if (doc.isError || !doc.data)
      return <Note text={`OpenUI : document « ${id} » introuvable.`} />;

    return (
      <div
        style={{
          ...(settingsToVars(settings.data) as CSSProperties),
          margin: "8px 0",
          // The transcript clips overflow: without it a card flush with the column edge lost its left border.
          padding: "1px 2px",
        }}
      >
        <HostContext.Provider value={hostValue}>
          <Renderer response={doc.data.source} library={library} />
        </HostContext.Provider>
      </div>
    );
  };
}
