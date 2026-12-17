# hermes-openui

Rich answers in [Hermes](https://hermes-agent.nousresearch.com) Desktop: when a reply is a list, some
figures or a question, the agent shows cards, charts, checklists and forms right in the chat. They
follow the app's theme, light and dark.

> Unofficial. Built on [OpenUI Lang](https://www.openui.com), not affiliated with the OpenUI project.

<table>
  <tr>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/mails-dark.png"><img alt="Mail cards" src="docs/screenshots/mails-light.png"></picture></td>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/charts-dark.png"><img alt="Charts" src="docs/screenshots/charts-light.png"></picture></td>
  </tr>
  <tr>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/list-dark.png"><img alt="Checklist" src="docs/screenshots/list-light.png"></picture></td>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/form-dark.png"><img alt="Form and follow-up buttons" src="docs/screenshots/form-light.png"></picture></td>
  </tr>
</table>

## Install

```sh
hermes plugins install LeoMartinDev/hermes-openui/hermes-openui --enable
```

Restart Hermes, open a new chat in Hermes Desktop and ask for something list-shaped, e.g. _"Compare
three Zigbee gateways"_. Needs Hermes ≥ 1.0 and, for checking the agent's output, `node`.

## What's inside

27 components: layout (`Stack`, `Row`, `Grid`, `Card`…), text (`Heading`, `Badge`, `Callout`…), data
(`Stat`, `Table`, `Checklist`, `KeyValue`), charts (`LineChart`, `BarChart`, `BarList`, `DonutChart`,
`Sparkline`) and interactive blocks (`FollowUps`, `Button`, `Form` with `Input`, `Select`, `Choice`,
`Slider`). The agent composes them; every program is checked and the errors go back to the agent
before anything is shown.

## What it does on your machine

- Adds 3 tools, desktop only: `openui_show`, `openui_state`, `openui_settings`.
- Writes only under `<HERMES_HOME>/plugin-data/hermes-openui/`.
- Runs `node validator/validate.mjs` to check each program (bundled file, nothing installed).
- Buttons and forms send a visible message in the chat; links open in your browser.
- No network calls, no telemetry, no credentials.
- **zod is patched at build time.** zod (a dependency of OpenUI) can generate code with
  `new Function`, which Hermes forbids in desktop plugins. `scripts/build.ts` replaces
  `const F = Function` with `undefined` in zod's core, so zod uses its existing no-eval mode. The build
  fails if the patch stops applying, and `scripts/check-imports.ts` rejects any `eval` or `Function`
  left in the bundle.

## Develop

```sh
bun install
bun run ship     # checks, tests, build, copy to ~/.hermes/desktop-plugins/
bun run prompt   # after changing components: regenerate the skill and the validator
```

One folder per component in `src/components/`. The installable plugin is `hermes-openui/`.

## License

MIT
