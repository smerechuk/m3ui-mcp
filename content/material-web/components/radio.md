---
id: material-web-radio
kind: spec
group: material-web
title: "Radio button: md-radio, md-gb-radio"
titlePl: "Przycisk opcji (radio)"
summary: "20dp radio icon in a 40dp state layer and 48dp touch target; radios sharing a name form one tab stop with arrow-key selection (single-selection controller); the author supplies role=radiogroup and its label."
mdElements: [md-radio, md-gb-radio]
mdStatus: stable
m3ui: [MRadio, MRadioGroup]
m3: { component: "Radio button", url: "https://m3.material.io/components/radio-button", expressive: false }
keywords: [radio, radio button, radio group, radiogroup, single selection, arrow keys, roving tabindex, przycisk opcji, wybór jednej opcji, grupa opcji]
sources:
  - "material-web@875a8b6:docs/components/radio.md:56-130"
  - "material-web@875a8b6:radio/internal/radio.ts:76-93"
  - "material-web@875a8b6:radio/internal/single-selection-controller.ts:80-215"
  - "material-web@875a8b6:radio/internal/_radio.scss:63-95"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-radio-button.scss"
  - "pkg:dist/api.json"
  - "pkg:src/components/MRadio.vue:63-108"
  - "pkg:src/components/MRadioGroup.vue:33-50"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

Radios pick exactly one option from a short visible list. Material Web implements the APG radio-group keyboard model
itself; M3UI renders native radios and leaves grouping to the browser, but without a shared `name`.

## Material Web spec

- Icon 20px, state layer 40px, selected `primary`, unselected `on-surface-variant`
  (source: material-web@875a8b6:tokens/versions/v0_192/_md-comp-radio-button.scss); touch target 48×48px
  (source: material-web@875a8b6:radio/internal/_radio.scss:63-95).
- Host has `role="radio"` through `ElementInternals` (source: material-web@875a8b6:radio/internal/radio.ts:93).
- Forms: `name`, `value` (default `'on'`), `required` (any required radio makes the group required)
  (source: material-web@875a8b6:radio/internal/radio.ts:76-84).

## Keyboard and ARIA

- **Single-selection controller**: radios with the same `name` share one tab stop (the checked one, else the first);
  Arrow Up/Left and Down/Right move **and check** the previous/next sibling, wrapping, RTL-aware
  (source: material-web@875a8b6:radio/internal/single-selection-controller.ts:147-215).
- Put radios in `role="radiogroup"` labelled with `aria-label`/`aria-labelledby`; radios are not labelled by
  `<label>` and need `aria-label` (source: material-web@875a8b6:docs/components/radio.md:100-130).

## M3UI counterpart

- `MRadio`: `v-model` (shared value), `value`, `label`, `disabled`, `color` (source: pkg:dist/api.json).
- `MRadioGroup`: `v-model`, `options`, `label`, `direction` (`row | column`), `disabled`, `color`
  (source: pkg:dist/api.json).

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Grouping | same `name` → one tab stop, arrow keys | the native `<input type="radio">` has **no `name`** (pkg:src/components/MRadio.vue:83-89): each radio is its own group, so every radio is a Tab stop and arrow keys do not move the selection (inferred from source; native radio behaviour) |
| Group role | author adds `role="radiogroup"` | `MRadioGroup` renders a `<div>` and a `<span>` label, no `role="radiogroup"` and no `aria-labelledby` (pkg:src/components/MRadioGroup.vue:33-50) |
| Labelling | `aria-label` needed | wrapping `<label>` names each radio |
| Forms | `name`, `value`, `required` | v-model only; values may be any type |
| Touch target | 48px | 40px (`h-10 w-10`, pkg:src/components/MRadio.vue:75) plus the clickable label |
| Focus | md-focus-ring | state layer at 8% on keyboard focus, no ring (pkg:src/components/MRadio.vue:69-73,93) |

## Practical notes

For choices such as packaging type or carrier, wrap `MRadioGroup` in an element with `role="radiogroup"` and
`aria-labelledby` pointing at a visible heading. With more than 5 options or little space use `MSelect` or
`MSegmentedButton`.
