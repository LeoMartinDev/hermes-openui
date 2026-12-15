// Server-side CLI, bundled by scripts/gen-validator.ts into skill/openui-cards/scripts/validate.mjs.
// Usage: node validate.mjs <doc-id | path.oui> [...]  — exit 0 when every program is valid.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createParser } from "@openuidev/lang-core";
import { checkProgram } from "../src/validate";

const here = dirname(fileURLToPath(import.meta.url));
const { root, schema } = JSON.parse(
  readFileSync(join(here, "schema.json"), "utf8"),
);
const parser = createParser(schema, root);
const docs = join(
  process.env.HERMES_HOME ?? "/opt/data",
  "plugin-data",
  "hermes-openui",
  "docs",
);

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error("usage: node validate.mjs <doc-id | file.oui> [...]");
  process.exit(2);
}

let failed = false;
for (const arg of args) {
  const path =
    arg.includes("/") || arg.includes(".") ? arg : join(docs, `${arg}.oui`);
  let source: string;
  try {
    source = readFileSync(path, "utf8");
  } catch {
    console.log(`FAIL ${path}: file not found`);
    failed = true;
    continue;
  }
  const problems = checkProgram(source, (s) => parser.parse(s));
  if (problems.length === 0) {
    console.log(`OK ${path}`);
  } else {
    failed = true;
    console.log(`FAIL ${path}`);
    for (const p of problems) console.log(`  - ${p}`);
  }
}
process.exit(failed ? 1 : 0);
