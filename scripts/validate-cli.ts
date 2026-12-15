// Server-side checker, bundled by scripts/gen-validator.ts into
// hermes-openui/validator/validate.mjs (self-contained: only needs `node`).
// Usage: node validate.mjs <file.oui> [...]   or   node validate.mjs - < program
// Prints OK/FAIL per program; exit 0 when every program is valid.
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

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error("usage: node validate.mjs <file.oui | -> [...]");
  process.exit(2);
}

let failed = false;
for (const arg of args) {
  let source: string;
  try {
    source = readFileSync(arg === "-" ? 0 : arg, "utf8");
  } catch {
    console.log(`FAIL ${arg}: file not found`);
    failed = true;
    continue;
  }
  const problems = checkProgram(source, (s) => parser.parse(s));
  if (problems.length === 0) {
    console.log(`OK ${arg}`);
  } else {
    failed = true;
    console.log(`FAIL ${arg}`);
    for (const p of problems) console.log(`  - ${p}`);
  }
}
process.exit(failed ? 1 : 0);
