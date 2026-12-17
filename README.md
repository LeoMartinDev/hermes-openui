# hermes-openui

Inline generative UI for [Hermes](https://hermes-agent.nousresearch.com) Desktop. When an answer is a
list, a comparison, some figures or a question with a few fields, the agent shows cards, tables,
charts, checklists, forms and follow-up buttons right in the chat. Everything follows the app's theme,
light and dark, live.

> **Unofficial.** Built on [OpenUI Lang](https://www.openui.com) (`@openuidev/react-lang`), not
> affiliated with or endorsed by the OpenUI project.

## What you get

- **27 components** the agent composes freely:
  - Layout: `Stack`, `Row`, `Grid`, `Card`, `Collapsible`, `Separator`
  - Content: `Heading`, `Text`, `Badge`, `Link`, `Callout`
  - Data: `Stat`, `Table`, `Checklist`, `KeyValue`
  - Charts: `LineChart`, `BarChart`, `BarList`, `DonutChart`, `Sparkline` (hand-drawn SVG, no chart
    library)
  - Interactive: `FollowUps`, `Button`, `Form` with `Input`, `Select`, `Choice`, `Slider`
- **Checked before shown**: the agent's program is validated (unknown components, wrong values,
  undefined names) and the exact errors go back to the agent until it is valid.
- **Theme only**: no hardcoded colors; components use the app's `--ui-*` variables.
- **Remembers**: checklist ticks and sent forms are kept per document.
- **Nothing leaves your machine**: no network call, no telemetry. Tool search can stay on (this
  plugin adds 3 small tools).
- UI text in English, or French when the app runs in French; the agent writes in the conversation's
  language.

## Install

```sh
hermes plugins install LeoMartinDev/hermes-openui/hermes-openui --enable
```

Then restart Hermes (gateway and dashboard) so the tools and the backend routes load, and start a new
chat in Hermes Desktop. Ask for something list-shaped, e.g. _"Compare three Zigbee gateways"_.

Requirements: Hermes ≥ 1.0, Hermes Desktop, and `node` on the machine that runs the agent for the
validation step (without it, programs are shown unchecked and the agent is told so).

## What it does on your machine

Read this before installing.

| What                            | Details                                                                                                                                                                 |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Agent tools                     | `openui_show` (validate + save a program), `openui_state` (read ticks / sent forms), `openui_settings` (card look). Enabled on the desktop platform only.               |
| Files written                   | Only under `<HERMES_HOME>/plugin-data/hermes-openui/`: `docs/<id>.oui`, `state/<id>.json` (max 64 KB each), `settings.json`.                                            |
| Process started                 | `node <plugin>/validator/validate.mjs -` per `openui_show` call, program on stdin, 20 s timeout. The validator is a single bundled file; nothing is installed with npm. |
| Messages sent                   | `FollowUps`, `Button` and `Form` clicks send a **visible** user message in the current chat (through the Desktop SDK composer), once per click.                         |
| Links                           | `Link` opens http(s) URLs in your browser through the Desktop SDK.                                                                                                      |
| Backend routes                  | `/api/plugins/hermes-openui/{health,doc/<id>,state/<id>,settings}`; ids are checked against `^[a-z0-9][a-z0-9-]{0,63}$`.                                                |
| Network, credentials, telemetry | None.                                                                                                                                                                   |
| **Patched dependency (zod)**    | See below.                                                                                                                                                              |

### About zod's `new Function`

`@openuidev/react-lang` depends on [zod](https://zod.dev) 4. zod can compile validators with
`new Function` when the page allows it, and probes for that at startup. Hermes refuses dynamic code in
desktop plugins, so `scripts/build.ts` removes the capability from the bundled copy: in
`zod/v4/core/{util,doc,compile}.js`, `const F = Function;` becomes `const F = undefined;`. zod then
uses its own existing fallback for environments without `eval` (as under a strict CSP): `allowsEval`
returns `false` and validation runs through its regular, non-compiled code. Nothing else in zod is
changed.

- The build fails if the pattern is no longer found (a zod update cannot silently bring the code back).
- `scripts/check-imports.ts` fails if the bundle contains `eval(`, `new Function` or any other
  reference to the `Function` constructor.
- `hermes plugins validate hermes-openui` passes, including the desktop surface check.

## How it works

1. The agent reads the `openui-cards` skill (registered by the plugin), composes an OpenUI Lang
   program and calls `openui_show`.
2. The tool validates it, saves it to `plugin-data/hermes-openui/docs/<id>.oui` and returns the
   directive `::openui{id="<id>"}`, which the agent puts in its reply.
3. The desktop half (`desktop/plugin.js`) renders the directive: it fetches the program from the
   backend and renders it with our components.

Directives are one line, max 2048 chars and cannot contain braces, hence the file indirection.

## Repository layout

| Path                        | What                                                                         |
| --------------------------- | ---------------------------------------------------------------------------- |
| `hermes-openui/`            | **The plugin package** (what gets installed)                                 |
| ├ `plugin.yaml`             | Manifest                                                                     |
| ├ `__init__.py`, `tools.py` | Registers the 3 tools and the skill                                          |
| ├ `dashboard/`              | Backend routes (`plugin_api.py`)                                             |
| ├ `desktop/plugin.js`       | Desktop half, built from `src/` (committed)                                  |
| ├ `skills/openui-cards/`    | Agent skill; `references/openui-lang.md` is generated                        |
| ├ `validator/`              | Bundled validator + schema, generated                                        |
| └ `tests/`                  | Python tests                                                                 |
| `src/components/<name>/`    | One folder per component: view + `defineComponent` + test                    |
| `src/examples.ts`           | Recipes that go into the agent's prompt; tests check each parses and renders |
| `src/i18n.ts`               | The plugin's own UI strings (en, fr)                                         |
| `scripts/`                  | Build, import/eval guard, prompt and validator generators                    |

## Develop (Bun 1.4)

```sh
bun install
bun run verify     # format check, lint, typecheck, tests
bun run ship       # verify + build + bundle guard + copy to ~/.hermes/desktop-plugins/hermes-openui/
bun run prompt     # regenerate the skill reference and the validator after changing components
```

Python tests (with Hermes on the path): `python -m unittest discover -s hermes-openui/tests`.

Adding a component: new folder `src/components/<name>/` with `<name>.tsx` and `<name>.test.tsx` (no
hardcoded colors), register it in `src/library.tsx`, then `bun run prompt` and `bun run ship`.

## License

MIT, see [LICENSE](LICENSE).
