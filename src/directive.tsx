import {
  type DirectiveProps,
  type PluginContext,
  useQuery,
} from "@hermes/plugin-sdk";
import { Renderer } from "@openuidev/react-lang";
import { isValidDocId } from "./doc-id";
import { library } from "./library";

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
  return function OpenUIDirective({ attrs }: DirectiveProps) {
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

    if (!valid)
      return <Note text="OpenUI : identifiant de document invalide." />;
    if (doc.isPending) return <Note text="Chargement de l’interface…" />;
    if (doc.isError || !doc.data)
      return <Note text={`OpenUI : document « ${id} » introuvable.`} />;

    return <Renderer response={doc.data.source} library={library} />;
  };
}
