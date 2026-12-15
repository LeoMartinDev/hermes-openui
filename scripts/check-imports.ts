const ALLOWED = ["react", "react/jsx-runtime", "@hermes/plugin-sdk"];
const src = await Bun.file("hermes-openui/desktop/plugin.js").text();

// Bun's own parser lists the real imports, so strings that merely mention a
// module (e.g. an error message about "zod/v4") are not counted.
const imports = new Bun.Transpiler({ loader: "js" }).scanImports(src);
const found = [...new Set(imports.map((i) => i.path))].sort();

const problems = found
  .filter((path) => !ALLOWED.includes(path))
  .map((path) => `forbidden import: ${path}`);
if (imports.some((i) => i.kind === "require-call")) {
  problems.push("a require() call is left in the bundle");
}

// Hermes refuses dynamic code in desktop plugins. Besides eval( and
// new Function(, catch any other use of the Function constructor (an alias
// like `F = Function`); only Function.prototype reads are fine.
const dynamic = [
  /(?<![\w$.])eval\s*\(/g,
  /\bnew\s+Function\b/g,
  /(?<![\w$."'`])Function(?!\s*\.\s*prototype\b)(?![\w$]|\s+[a-z])/g,
];
for (const pattern of dynamic) {
  for (const match of src.matchAll(pattern)) {
    const at = match.index ?? 0;
    problems.push(
      `dynamic code: ${JSON.stringify(src.slice(Math.max(0, at - 40), at + 40))}`,
    );
  }
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(
  `OK ${Math.round(src.length / 1024)} KB, imports: ${found.join(", ")}`,
);

export {}; // top-level await needs this file to be a module
