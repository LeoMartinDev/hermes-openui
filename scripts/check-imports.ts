const ALLOWED = ["react", "react/jsx-runtime", "@hermes/plugin-sdk"];
const src = await Bun.file("dist/plugin.js").text();

const found = new Set<string>();
for (const m of src.matchAll(
  /\bfrom\s*["']([^"']+)["']|\bimport\s*\(?\s*["']([^"']+)["']/g,
)) {
  found.add(m[1] ?? m[2] ?? "");
}

const problems = [...found]
  .filter((s) => !ALLOWED.includes(s))
  .map((s) => `forbidden import: ${s}`);
if (/\brequire\(\s*["']/.test(src))
  problems.push("a require() call is left in the bundle");

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(
  `OK ${Math.round(src.length / 1024)} KB, imports: ${[...found].sort().join(", ")}`,
);

export {}; // top-level await needs this file to be a module
