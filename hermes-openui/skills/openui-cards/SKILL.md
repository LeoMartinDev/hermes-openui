---
name: openui-cards
description: "Use when a desktop reply lists items or figures: show cards."
version: 0.3.0
metadata:
  hermes:
    tags: [openui, desktop, ui, cards, charts, forms]
---

# OpenUI cards in Hermes Desktop

## When to use

- **Platform: desktop** (Hermes desktop app) and the answer lists several comparable items or figures: mails, prices, a shopping list, a comparison, a product sheet, a trend, even fictitious ones.
  Then the cards ARE the answer: do not also write the list as text.
- Never on messaging platforms (Discord, Telegram…), in the CLI or in cron jobs: answer in plain text there, the directive would show as raw text.

## How

1. First time in a session: read `references/openui-lang.md` (blocks + recipes).
2. Compose the answer from the blocks. Start from the closest recipe and keep its structure so answers look the same from one day to the next. Write the text in the language of the conversation.
3. Call `openui_show` with a new `id` (lowercase letters, digits, dashes, e.g. `mails-2026-12-14-1930`) and the `program` (first line `root = Stack([...])`).
4. If it returns `problems`, fix every one and call `openui_show` again with the same id until it returns `ok: true`. Never send a directive for a program that failed.
5. Reply with one short sentence of context, then the returned `directive` alone on its own line, for example `::openui{id="mails-2026-12-14-1930"}`.
6. Do not repeat the cards' content as text.

## Interactivity

- `FollowUps`, `Button` and `Form` submits arrive as a normal user message. A message starting with a form title is the answer to that `Form` (`- <label>: <value>` lines).
- To know what the user ticked in a `Checklist`, call `openui_state` with the document id: ticks are under `checklist:<id>` (`id` defaults to `checklist`).

## Display settings

When the user asks for another look (more compact cards, no border…), call `openui_settings` with only the keys to change:

- `density`: `compact` | `comfortable`
- `radius`: `none` | `small` | `medium` | `large`
- `card`: `border` | `shadow` | `flat`
- `accent`: `app` | `blue` | `green` | `purple` | `orange`

`default` resets a key. Cards pick it up within 30 s.

## Pitfalls

- Only blocks listed in the reference render.
- Arguments are positional: `Row([a, b], "between")`, never `justify: "between"`.
- Nothing but `id="..."` inside the directive braces.
