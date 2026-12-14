// Same rule as DOC_ID_RE in server/hermes-openui/dashboard/plugin_api.py.
const DOC_ID_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;

export function isValidDocId(value: unknown): value is string {
  return typeof value === "string" && DOC_ID_RE.test(value);
}
