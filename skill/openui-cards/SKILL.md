---
name: openui-cards
description: "Use when a desktop reply lists mails or items: show cards."
version: 0.2.0
metadata:
  hermes:
    tags: [openui, desktop, ui, cards, mail]
---

# OpenUI cards in Hermes Desktop

## When to use

- **Platform: desktop** (Hermes desktop app) and the answer lists several comparable items or figures — mails, prices, a shopping list, a comparison, a product sheet — even fictitious ones.
  Then the cards ARE the answer: do not write the list as text.
- Never on Discord, Telegram or in cron jobs: answer in plain text there (the directive would show as raw text).

## How

1. First time in a session: read `references/openui-lang.md` (blocks + recipes).
2. Compose the answer from the blocks. Start from the closest recipe (mails, figures, list, product sheet) and keep its structure so answers look the same from one day to the next.
3. Pick an id: lowercase letters, digits and dashes, max 64 chars, new for every answer (e.g. `mails-2026-12-14-1930`).
4. Write the program with `write_file` to `/opt/data/plugin-data/hermes-openui/docs/<id>.oui`. First line: `root = Stack([...])`.
5. Check it: `node /opt/data/plugins/hermes-openui/validator/validate.mjs <id>`. On `FAIL`, fix every listed problem and check again until it prints `OK`. Never send the directive for a file that fails.
6. Reply with one short sentence of context, then on its own line: `::openui{id="<id>"}`
7. Do not repeat the cards' content as text.

## Interactivity

- `Checklist` ticks are stored in `/opt/data/plugin-data/hermes-openui/state/<doc-id>.json` under
  `checklist:<id>` (read it to know what the user ticked; `id` defaults to `checklist`).
- A message starting with a form title is the user's answer to that `Form` (`- <label>: <value>` lines).
- `FollowUps` and `Button` clicks also arrive as a normal user message.

## Display settings

When Léo asks for another look ("cartes plus compactes", "sans bordure"…), write
`/opt/data/plugin-data/hermes-openui/settings.json` with only these keys and values.
Missing keys keep their default. Cards pick it up within 30 s.

- `density`: `compact` | `comfortable`
- `radius`: `none` | `small` | `medium` | `large`
- `card`: `border` | `shadow` | `flat`
- `accent`: `app` | `blue` | `green` | `purple` | `orange`

## Pitfalls

- Write the file **before** sending the directive, otherwise the card shows "document introuvable".
- Only blocks listed in the reference render; anything else is silently dropped.
- Arguments are positional: `Row([a, b], "between")`, never `justify: "between"`.
- Nothing but `id="..."` inside the directive braces.

## Maintenance

Source of truth is Léo's repo `~/Documents/Perso/hermes-openui` (`skill/openui-cards/`). `references/openui-lang.md` is generated there by `bun run prompt` — never hand-edit it here; edit the repo, regenerate, copy both files back and check the hashes match.
