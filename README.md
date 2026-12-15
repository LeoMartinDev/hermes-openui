# hermes-openui

Inline generative UI for [Hermes](https://hermes-agent.nousresearch.com) Desktop, built on
[OpenUI Lang](https://www.openui.com). The agent answers with cards (emails first) that follow the
app's theme.

## How it works

1. The agent (skill `openui-cards`) writes an OpenUI Lang program to
   `<HERMES_HOME>/plugin-data/hermes-openui/docs/<id>.oui` on the server.
2. Its reply contains the directive `::openui{id="<id>"}`.
3. The desktop plugin fetches the program from the backend (`GET /api/plugins/hermes-openui/doc/<id>`)
   and renders it with `@openuidev/react-lang` and our components.

Directives are one line, max 2048 chars and cannot contain braces, hence the file indirection.

## Layout

| Path                     | What                                                                                                   |
| ------------------------ | ------------------------------------------------------------------------------------------------------ |
| `src/components/<name>/` | One folder per component: view + `defineComponent` + its test                                          |
| `src/components/chart/`  | Shared chart palette, number formatting, scales and paths                                              |
| `src/components/tone.ts` | Shared tone → theme color mapping                                                                      |
| `src/host.tsx`           | Host bridge context: doc id, send message, REST, open URL                                              |
| `src/state.ts`           | Per-document backend state read/write (serialized updates)                                             |
| `src/library.tsx`        | Assembles the components into the OpenUI library + `EXAMPLE`                                           |
| `src/theme.ts`           | Display settings → CSS variables (whitelisted values only)                                             |
| `src/directive.tsx`      | The `::openui` directive (fetch doc + settings, render)                                                |
| `src/plugin.tsx`         | Desktop plugin entry                                                                                   |
| `hermes-openui/`         | Plugin folder (backend + `desktop/plugin.js` bundle), copied to `<HERMES_HOME>/plugins/hermes-openui/` |
| `skill/openui-cards/`    | Agent skill; `references/openui-lang.md` is generated                                                  |

## Components

Atoms the agent composes freely, plus data blocks that atoms cannot express:

- Layout: `Stack` (root), `Row`, `Grid`, `Card`, `Collapsible`, `Separator`
- Content: `Heading`, `Text`, `Badge`, `Link`, `Callout`
- Data: `Stat`, `Table`, `Checklist`, `KeyValue`
- Charts: `LineChart`, `BarChart`, `BarList`, `DonutChart`, `Sparkline` (hand-written SVG,
  theme colors only, no chart dependency)
- Interactive: `FollowUps`, `Button`, `Form` (`Input`, `Select`, `Choice`, `Slider`)

Containers take `Block[]` (any component, see `src/components/block.ts`). Variants are closed and colors
only come from the app's theme variables (`--ui-*`), so the agent cannot leave the theme. Recipes in
`src/examples.ts` (mails, figures, list, product sheet, charts, interactive trip form) go into the
generated prompt; tests check that each one parses and renders.

## Interactivity

Components talk to Hermes through `HostContext` (`src/host.tsx`): `send(text)` submits a message as if the
user typed it, `rest` calls this plugin's backend, `openUrl` opens the OS browser and `docId` scopes
persistent state. Without a provider (tests) components degrade gracefully.

- `FollowUps` and `Button` send their text/message through `send`; after one click their buttons are
  disabled to prevent double sends, and a failed send shows a muted error line.
- `Checklist` ticks are optimistic and saved after a 300 ms debounce, keyed by item label under
  `checklist:<id>` (`id` defaults to `checklist`). The agent's `done` values are the initial state until
  the user ticks something.
- `Form` renders its `Input`/`Select`/`Choice`/`Slider` fields and submits ONE message
  `"<title>\n- <label>: <value>\n- …"` (empty optional fields are skipped), then locks itself and shows
  the values read-only. Required fields block submit with an inline message. Submitted values are stored
  under `form:<name>` so a reopened chat shows the form as sent.
- `Link` keeps its `href` (http(s) only) and calls `openUrl` on click instead of opening a new tab.

## Backend routes

- `GET /api/plugins/hermes-openui/doc/<id>` — OpenUI Lang source.
- `GET /api/plugins/hermes-openui/state/<id>` — JSON state object for the document, `{}` if missing or
  invalid.
- `PUT /api/plugins/hermes-openui/state/<id>` — replaces the state object (400 for non-objects or invalid
  ids, 413 above 64 KB); written atomically to
  `<HERMES_HOME>/plugin-data/hermes-openui/state/<id>.json`.
- `GET /api/plugins/hermes-openui/settings` — display settings.
- `GET /api/plugins/hermes-openui/health` — health check.

## Display settings

The agent writes `<HERMES_HOME>/plugin-data/hermes-openui/settings.json` when asked
("cartes plus compactes"…). Keys: `density` (`compact|comfortable`), `radius`
(`none|small|medium|large`), `card` (`border|shadow|flat`), `accent` (`app|blue|green|purple|orange`).
Polled every 30 s.

## Develop (Mac, Bun 1.4)

```sh
bun install
bun run verify     # fmt --check, lint, typecheck, tests
bun run ship       # verify + build + import guard + copy to ~/.hermes/desktop-plugins/hermes-openui/
bun run prompt     # regenerate skill/openui-cards/references/openui-lang.md after changing components
```

The bundle may only import `react`, `react/jsx-runtime` and `@hermes/plugin-sdk` (checked by
`scripts/check-imports.ts`).

## Install on the server

```sh
cp -r hermes-openui      "$HERMES_HOME/plugins/"
cp -r skill/openui-cards        "$HERMES_HOME/skills/productivity/"
(cd "$HERMES_HOME/plugins/hermes-openui/validator" && npm ci --ignore-scripts || npm install --ignore-scripts)
hermes plugins enable hermes-openui
```

The agent checks each program with `node <plugin>/validator/validate.mjs <doc-id>` (unknown components,
wrong values, undefined or unreachable names) and fixes it before showing it. `bun run prompt` regenerates
the validator's schema whenever components change: copy `hermes-openui/validator/` again.

Then restart **both** the dashboard and the gateway: the backend router is mounted in each process,
and the desktop app talks to the gateway's copy.

Backend tests: `PYTHONPATH=/opt/hermes /opt/hermes/.venv/bin/python3 -m unittest discover -s hermes-openui/tests`.

## Adding a component

1. New folder `src/components/<name>/` with `<name>.tsx` (pure view + `defineComponent`) and
   `<name>.test.tsx` (render test, no hardcoded colors).
2. Register it in `src/library.tsx` (components + a group).
3. `bun run prompt`, copy the skill to the server, `bun run ship`.
