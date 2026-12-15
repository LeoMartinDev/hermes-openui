// Builds the desktop bundle (hermes-openui/desktop/plugin.js).
//
// zod (pulled in by @openuidev/react-lang) can generate validators with
// `new Function` when the page allows it. Hermes refuses dynamic code in a
// desktop plugin, so the build removes that path: in zod's core, every
// `const F = Function;` becomes `const F = undefined;`. zod then takes its
// existing no-eval fallback (the same one it uses under a strict CSP):
// `allowsEval` catches the error and returns false, `compile()` raises
// ZodCompileUnsupportedError and zod validates with its regular code.
// The Function constructor is no longer referenced anywhere in the bundle;
// scripts/check-imports.ts verifies it.
import type { BunPlugin } from "bun";

const ALIAS = /const F = Function;/g;
const patched = new Set<string>();

const noZodEval: BunPlugin = {
  name: "zod-no-eval",
  setup(build) {
    build.onLoad(
      { filter: /[\\/]zod[\\/]v4[\\/]core[\\/][^\\/]+\.js$/ },
      async ({ path }) => {
        const source = await Bun.file(path).text();
        if (!ALIAS.test(source)) return { contents: source, loader: "js" };
        patched.add(path.replace(/.*[\\/]zod[\\/]/, "zod/"));
        return {
          contents: source.replace(
            ALIAS,
            "const F = undefined; // hermes-openui: no dynamic code",
          ),
          loader: "js",
        };
      },
    );
  },
};

const result = await Bun.build({
  entrypoints: ["src/plugin.tsx"],
  outdir: "hermes-openui/desktop",
  naming: "plugin.js",
  target: "browser",
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
  external: ["react", "react/*", "@hermes/plugin-sdk"],
  plugins: [noZodEval],
});
if (!result.success) {
  console.error(result.logs.join("\n"));
  process.exit(1);
}
// If a zod update renames the alias, nothing gets patched: fail loudly
// instead of shipping `new Function` again.
if (patched.size === 0) {
  console.error("zod-no-eval: no `const F = Function;` found in zod/v4/core");
  process.exit(1);
}
console.log(
  `built hermes-openui/desktop/plugin.js (patched ${[...patched].sort().join(", ")})`,
);

export {};
