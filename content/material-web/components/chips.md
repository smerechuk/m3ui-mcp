---
id: material-web-chips
kind: spec
group: material-web
title: "Chips: md-chip-set, md-assist-chip, md-filter-chip, md-input-chip, md-suggestion-chip, md-gb-chip"
titlePl: "Chipy (filtry, sugestie, wprowadzone wartości)"
summary: "Four M3 chip types in a chip set that is one tab stop with arrow-key navigation (role toolbar); multi-action chips move between primary and remove actions with arrows; 32dp, corner-small."
mdElements: [md-chip-set, md-assist-chip, md-filter-chip, md-input-chip, md-suggestion-chip, md-gb-chip]
mdStatus: stable
m3ui: [MChip, MTagInput]
m3: { component: "Chips", url: "https://m3.material.io/components/chips", expressive: false }
keywords: [chip, chips, chip set, filter chip, assist chip, input chip, suggestion chip, removable, roving tabindex, filtr, etykieta, tag, usuń, zestaw chipów]
sources:
  - "material-web@875a8b6:docs/components/chip.md:49-345"
  - "material-web@875a8b6:chips/internal/chip-set.ts:30-90"
  - "material-web@875a8b6:chips/internal/chip.ts:47-89"
  - "material-web@875a8b6:chips/internal/filter-chip.ts:62-80"
  - "material-web@875a8b6:chips/internal/input-chip.ts:88-116"
  - "material-web@875a8b6:chips/internal/multi-action-chip.ts:13,81-110"
  - "material-web@875a8b6:chips/internal/trailing-icons.ts:28-42"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-filter-chip.scss"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-assist-chip.scss"
  - "material-web@875a8b6:labs/gb/components/chip/chip.ts:18-29"
  - "pkg:dist/api.json"
  - "pkg:src/components/MChip.vue:190-261"
  - "material-web@875a8b6:docs/components/chip.md"
  - "material-web@875a8b6:chips/internal/multi-action-chip.ts"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

Chips are compact actions, filters, entered values or suggestions. Material Web always groups them in `md-chip-set`,
which owns keyboard navigation. M3UI's `MChip` is a single chip (`type` selects the M3 chip kind); there is no chip-set
component.

## Material Web spec

- Types: **assist** (action, may be a link, `elevated`), **filter** (toggle, `selected`, optional `removable`),
  **input** (entered value, `avatar`, `remove-only`, always removable), **suggestion** (dynamic suggestion)
  (source: material-web@875a8b6:docs/components/chip.md:49-59,199-345).
- Size: container height 32px, shape `corner-small` (8px), label `label-large`
  (source: material-web@875a8b6:tokens/versions/v0_192/_md-comp-filter-chip.scss; material-web@875a8b6:tokens/versions/v0_192/_md-comp-assist-chip.scss).
- `soft-disabled`: focusable but disabled (`aria-disabled`); `always-focusable` is deprecated in its favour
  (source: material-web@875a8b6:chips/internal/chip.ts:47-59).
- Expressive gb chip (`md-gb-chip`): colours `elevated | filled | outlined | tonal`, types
  `action | filter | toggle | link` (source: material-web@875a8b6:labs/gb/components/chip/chip.ts:18-29).

## Keyboard and ARIA

- `md-chip-set` has `role="toolbar"`, keeps **one tab stop** for the whole set and moves focus with Left/Right
  (RTL-aware) and Home/End (source: material-web@875a8b6:chips/internal/chip-set.ts:30-90). Label the set with
  `aria-label` or `aria-labelledby` (source: material-web@875a8b6:docs/components/chip.md:160-175).
- Filter chips are toggle buttons with `aria-pressed` (source: material-web@875a8b6:chips/internal/filter-chip.ts:64).
- Multi-action chips (removable filter, input): Left/Right first move between the primary action and the remove
  button inside the chip, then leave the chip to the set (source: material-web@875a8b6:chips/internal/multi-action-chip.ts:81-110).
  The remove button is labelled "Remove" + chip label via `aria-labelledby`, or `aria-label-remove`
  (source: material-web@875a8b6:chips/internal/trailing-icons.ts:28-42).

## M3UI counterpart

`MChip`: `type` (`assist | filter | input | suggestion`, or none for the library's tone chip), `tone`, `selected`
(`v-model:selected`), `removable` (emits `remove`), `clickable`, `disabled`, `icon`, `trailingIcon`, `elevated`,
slot `avatar` (source: pkg:dist/api.json). For entering several values in a field use `MTagInput`.

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Grouping | `md-chip-set` required for keyboard behaviour | no chip set: lay chips out with flex; each interactive chip is its own tab stop (inferred from source: pkg:src/components/MChip.vue) |
| Roving focus | yes (Left/Right/Home/End) | no |
| Filter state | `selected`, `aria-pressed` | `v-model:selected`, `aria-pressed` when selectable (pkg:src/components/MChip.vue:208) |
| Remove button name | "Remove" + chip label | locale `remove` only (pkg:src/components/MChip.vue:231,258): with several chips every remove button has the same name |
| Soft-disabled | yes | no |
| Focus indicator | md-focus-ring (3px) | `ring-2 ring-inset ring-secondary` (2px inside, pkg:src/components/MChip.vue:190,196) |
| Non-interactive chip | — (all chips are interactive) | without `clickable`/`type` the chip renders as a plain `<span>` (api.json description of `clickable`) |
| Expressive | gb: elevated/filled/outlined/tonal, toggle, link | `MChip` morphs shape when selected (api.json: `selected` description) |

## Practical notes

Status filters in the manager's order list map to filter chips. Group them in a container with
`role="group"` and an `aria-label` (M3UI does not do it for you), and give removable chips distinct names if they
must be removed by keyboard or screen reader.
