import type { PluginContext } from "@hermes/plugin-sdk";

export type DocState = Record<string, unknown>;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isBooleanRecord(
  value: unknown,
): value is Record<string, boolean> {
  return (
    isRecord(value) &&
    Object.values(value).every((entry) => typeof entry === "boolean")
  );
}

export async function fetchState(
  rest: PluginContext["rest"],
  docId: string,
): Promise<DocState> {
  const data = await rest<unknown>(`/state/${docId}`);
  return isRecord(data) ? data : {};
}

// PUT /state/<docId> replaces the whole object, so writes for a document are
// serialized to avoid one component dropping another's key.
const queues = new Map<string, Promise<void>>();

export function updateState(
  rest: PluginContext["rest"],
  docId: string,
  key: string,
  value: unknown,
): Promise<void> {
  const previous = queues.get(docId) ?? Promise.resolve();
  const next = previous
    .catch(() => {})
    .then(async () => {
      const state = await fetchState(rest, docId);
      await rest(`/state/${docId}`, {
        method: "PUT",
        body: { ...state, [key]: value },
      });
    });
  queues.set(docId, next);
  const cleanup = () => {
    if (queues.get(docId) === next) queues.delete(docId);
  };
  next.then(cleanup, cleanup);
  return next;
}
