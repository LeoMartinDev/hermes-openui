// Checks an OpenUI Lang program before the agent shows it. Pure: the parser is injected,
// so tests use the real library and the server CLI uses the generated JSON schema.

export interface ParseMeta {
  incomplete: boolean;
  unresolved: string[];
  orphaned: string[];
  statementCount: number;
  errors: {
    code: string;
    component?: string;
    path?: string;
    message: string;
    statementId?: string;
  }[];
}

export const MAX_DOC_BYTES = 200_000;

export function checkProgram(
  source: string,
  parse: (source: string) => { meta: ParseMeta },
): string[] {
  const problems: string[] = [];
  if (new TextEncoder().encode(source).length > MAX_DOC_BYTES) {
    problems.push(`file is larger than ${MAX_DOC_BYTES} bytes`);
  }
  const first = source.split("\n").find((line) => line.trim() !== "");
  if (!first?.trim().startsWith("root = Stack(")) {
    problems.push('the first statement must be "root = Stack([...])"');
  }

  const { meta } = parse(source);
  for (const e of meta.errors) {
    problems.push(`${e.statementId ? `${e.statementId}: ` : ""}${e.message}`);
  }
  for (const name of meta.unresolved) {
    problems.push(`"${name}" is used but never defined`);
  }
  for (const name of meta.orphaned) {
    problems.push(
      `"${name}" is defined but not reachable from root (it will not show)`,
    );
  }
  if (meta.incomplete)
    problems.push("the program is incomplete (unclosed bracket or string?)");
  return problems;
}
