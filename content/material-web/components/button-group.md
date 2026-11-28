---
id: material-web-button-group
kind: spec
group: material-web
title: "Button group: md-gb-button-group (labs gb, Expressive)"
titlePl: "Grupa przycisków"
summary: "Labs gb group of buttons, variant standard (spaced) or connected, selection none/single/multiple, required, shared change/input events, shape morph with inner corner sizes; groups children by aria-pressed; M3UI MButtonGroup mirrors variants and selection with options, sizes xs–xl and role=group."
mdElements: [md-gb-button-group]
mdStatus: labs-gb
m3ui: [MButtonGroup, MSegmentedButton, MToggleButton, MSplitButton]
m3: { component: "Button groups", url: "https://m3.material.io/components/button-groups", expressive: true }
keywords: [button group, connected, standard, single selection, multiple selection, toggle group, expressive, labs gb, segmented, grupa przycisków, połączone, wybór, wielokrotny wybór, przełącznik]
sources:
  - "material-web@875a8b6:labs/gb/components/buttongroup/button-group-element.ts:80-135"
  - "material-web@875a8b6:labs/gb/components/buttongroup/button-group-element.ts:265-290"
  - "material-web@875a8b6:labs/gb/components/buttongroup/button-group.ts:12-15"
  - "material-web@875a8b6:labs/gb/components/buttongroup/_button-group-tokens.scss"
  - "material-web@875a8b6:labs/README.md:3-6"
  - "https://m3.material.io/components/button-groups"
  - "pkg:dist/api.json"
  - "pkg:src/components/MButtonGroup.vue:200-240"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

The M3 Expressive button group places related buttons together and optionally manages their selected state.
`md-gb-button-group` (labs gb) wraps `md-gb-button`s; it supersedes the classic segmented button.

## Material Web spec

- `variant`: `standard` (buttons spaced) | `connected` (joined, inner corners squared by `--inner-corner-size`,
  outer corners fully round) (source: material-web@875a8b6:labs/gb/components/buttongroup/button-group.ts:12-15 and
  `_button-group-tokens.scss`). Inner corner size depends on the button size (`xs` to `xl`).
- `selection`: `none` (default) | `single` | `multiple`; `required` keeps at least one selected; `disabled` disables
  every child (source: material-web@875a8b6:labs/gb/components/buttongroup/button-group-element.ts:122-131).
- Fires `input` and `change` (bubbling) when the selection changes (source: material-web@875a8b6:labs/gb/components/buttongroup/button-group-element.ts:95-109). Selection state is read
  from the children's `aria-pressed`.
- Button size and colour come from the child `md-gb-button`s (see `button.md`).

## Keyboard and ARIA

Children are separate buttons with `aria-pressed` when toggleable; each is a Tab stop and Space/Enter toggles. The
group element sets no `role` of its own in the inspected lines (searched for `role=` and `aria-`: only `aria-pressed`
reads); add `role="group"` and `aria-label` yourself. Labs: experimental (source:
material-web@875a8b6:labs/README.md:3-6).

## M3UI counterpart

- `MButtonGroup`: `v-model`, `options` (`ButtonGroupOption[]`), `variant` (`standard` | `connected`), `size` (`xs`, `sm`
  default, `md`, `lg`, `xl`), `multiSelect`, `selectionRequired`, `color` (`primary` | `secondary` | `tertiary`),
  `rippleColor` (source: pkg:dist/api.json).
- Root `role="group"`; each option is a button with `aria-pressed` (source: pkg:src/components/MButtonGroup.vue:218-232).
- `MSegmentedButton` is the classic outlined version; `MSplitButton` joins a main action with a menu toggle.

## Differences

| Topic | Material Web (labs gb) | M3UI |
|---|---|---|
| Authoring | slotted `md-gb-button`s | `options` array |
| Selection | `none` / `single` / `multiple` | `v-model` + `multiSelect` (no explicit `none` flag: a non-bound group is plain buttons, inferred) |
| `required` | `required` | `selectionRequired` |
| Events | `input`, `change` | `update:modelValue` |
| Sizes | from children | `size` on the group |
| Role | none | `role="group"` |
| Status | labs | stable |

## Practical notes

Use `MButtonGroup variant="connected" size="lg"` for mode switches on tablets (Zbieranie / Pakowanie) so the touch
targets are large; label the group for screen readers through attrs.
