---
name: openui-cards
description: "Use when a desktop reply lists mails or items: show cards."
version: 0.1.0
metadata:
  hermes:
    tags: [openui, desktop, ui, cards, mail]
---

# OpenUI cards in Hermes Desktop

## When to use

- **Platform: desktop** (Hermes desktop app) and the answer lists several comparable items — emails first, even fictitious ones.
  Then the cards ARE the answer: do not write the list as text.
- Never on Discord, Telegram or in cron jobs: answer in plain text there (the directive would show as raw text).

## How

1. First time in a session: read `references/openui-lang.md` (components + example).
2. Pick an id: lowercase letters, digits and dashes, max 64 chars, new for every answer (e.g. `mails-2026-12-14-1930`).
3. Write the program with `write_file` to `/opt/data/plugin-data/hermes-openui/docs/<id>.oui`. First line: `root = Stack([...])`.
4. Reply with one short sentence of context, then on its own line: `::openui{id="<id>"}`
5. Do not repeat the cards' content as text.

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
- Only components listed in the reference render; anything else is silently dropped.
- Nothing but `id="..."` inside the directive braces.
