---
id: material-web-segmented-button
kind: spec
group: material-web
title: "Segmented button: md-outlined-segmented-button(-set) (labs)"
titlePl: "Przycisk segmentowy"
summary: "Labs outlined segmented buttons in a set: 40dp, full-round outer corners, 1px outline, secondary-container when selected, check mark unless no-checkmark, multiselect on the set, role=group with aria-pressed; M3UI MSegmentedButton takes an options array, density, colour and the same group/aria-pressed semantics."
mdElements: [md-outlined-segmented-button, md-outlined-segmented-button-set]
mdStatus: labs
m3ui: [MSegmentedButton, MButtonGroup, MToggleButton]
m3: { component: "Segmented buttons", url: "https://m3.material.io/components/segmented-buttons", expressive: false }
keywords: [segmented button, button set, single select, multi select, toggle group, aria-pressed, labs, przycisk segmentowy, grupa przycisków, wybór pojedynczy, wielokrotny, przełącznik grupy]
sources:
  - "material-web@875a8b6:labs/segmentedbutton/internal/segmented-button.ts:26-155"
  - "material-web@875a8b6:labs/segmentedbuttonset/internal/segmented-button-set.ts:22-110"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-outlined-segmented-button.scss"
  - "material-web@875a8b6:labs/README.md:3-6"
  - "https://m3.material.io/components/segmented-buttons"
  - "pkg:dist/api.json"
  - "pkg:src/components/MSegmentedButton.vue:1-90"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

Segmented buttons let the user pick one or several of two to five related options. Material Web has only the outlined
form in labs; the M3 Expressive successor is the connected **button group** (`md-gb-button-group`, labs/gb).

## Material Web spec

- Container height 40px, shape `corner-full` on the set, 1px `outline` between segments; selected container
  `secondary-container` with `on-secondary-container` label and icon; unselected label `on-surface` (source:
  material-web@875a8b6:tokens/versions/v0_192/_md-comp-outlined-segmented-button.scss).
- `md-outlined-segmented-button`: `label`, `selected`, `disabled`, `no-checkmark`, `has-icon`, slot `icon`; a check mark
  replaces the icon (or leads the label) when selected unless `no-checkmark`
  (source: material-web@875a8b6:labs/segmentedbutton/internal/segmented-button.ts:30-34; material-web@875a8b6:labs/segmentedbutton/internal/segmented-button.ts:124-150).
- `md-outlined-segmented-button-set`: `multiselect` (default single); event `segmented-button-set-selection`
  (detail `button`, `selected`, `index`) (source:
  material-web@875a8b6:labs/segmentedbuttonset/internal/segmented-button-set.ts:22-28).

## Keyboard and ARIA

The set is `role="group"` (+ `aria-label`); each segment is a button with `aria-pressed` = `selected`
(source: material-web@875a8b6:labs/segmentedbuttonset/internal/segmented-button-set.ts:104-107 and
material-web@875a8b6:labs/segmentedbutton/internal/segmented-button.ts:82). Each segment is its own Tab stop and
Space/Enter toggles; there are no arrow keys (no handler in the sources). Always label the group with `aria-label`.

## M3UI counterpart

- `MSegmentedButton`: `v-model` (value or array), `options` (`{ value, label, icon?, disabled? }[]`), `multiSelect`,
  `density` (`default` | `compact` | `comfortable`), `color` (`primary` default | `secondary` | `tertiary`) (source:
  pkg:dist/api.json and pkg:src/components/MSegmentedButton.vue:3-12).
- Root `inline-flex rounded-full border border-outline` with `role="group"`; segments are `<button type="button">` with
  `aria-pressed`, `h-10 px-6` (default), `h-8 px-3` (compact), `h-10 px-4` (comfortable); selected background is
  `primary-container` by default (source: pkg:src/components/MSegmentedButton.vue:52-90).
- `MButtonGroup` is the Expressive version (`variant` `standard` | `connected`, `size` xs–xl, `selectionRequired`,
  `multiSelect`); `MToggleButton` a single toggle.

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Authoring | child elements + set | `options` array |
| Selected colour | `secondary-container` | `primary-container` by default; `color` prop for secondary/tertiary |
| Check mark | shown when selected (`no-checkmark` hides) | check icon (18) always shown when selected, replaces the option icon; no way to hide it (pkg:src/components/MSegmentedButton.vue:81-87) |
| Height | 40px | 40dp default, 32dp compact |
| Single select | `aria-pressed` buttons (no radio semantics) | same (`aria-pressed`) |
| Group name | `aria-label` on set | author adds `aria-label` through attrs |
| Keyboard | Tab per segment | Tab per segment |
| Density | none | `density` |
| Status | labs | stable |

## Practical notes

Use `MSegmentedButton` for view filters (Wszystkie / Do zebrania / Do spakowania). Because the semantics are
`aria-pressed`, label the group ("Filtr zamówień") and do not rely on arrow keys.
