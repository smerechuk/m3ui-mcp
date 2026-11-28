---
id: material-web-checkbox
kind: spec
group: material-web
title: "Checkbox: md-checkbox, md-gb-checkbox"
titlePl: "Pole wyboru (checkbox)"
summary: "18dp box with 2dp corners and 2dp outline in a 40dp state layer and 48dp touch target; form-associated with required/value/validity; indeterminate exposed as aria-checked=mixed."
mdElements: [md-checkbox, md-gb-checkbox]
mdStatus: stable
m3ui: [MCheckbox]
m3: { component: "Checkbox", url: "https://m3.material.io/components/checkbox", expressive: false }
keywords: [checkbox, indeterminate, mixed, form, required, aria-label, touch target, pole wyboru, zaznaczenie, zaznacz wszystko, częściowo zaznaczony]
sources:
  - "material-web@875a8b6:docs/components/checkbox.md:66-122"
  - "material-web@875a8b6:checkbox/internal/checkbox.ts:65-178"
  - "material-web@875a8b6:checkbox/internal/_checkbox.scss:62-79"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-checkbox.scss"
  - "pkg:dist/api.json"
  - "pkg:src/components/MCheckbox.vue:51-112"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

A checkbox selects zero or more options or toggles one setting that applies on save. Both libraries wrap a native
`<input type="checkbox">`; Material Web also makes the host a form-associated element with constraint validation.

## Material Web spec

- Container 18×18px, corner 2px, unselected outline 2px `on-surface-variant`, selected container `primary`; state
  layer 40px (source: material-web@875a8b6:tokens/versions/v0_192/_md-comp-checkbox.scss).
- Touch target 48×48px; margin `max(0, (48px − 18px) / 2)` around the box
  (source: material-web@875a8b6:checkbox/internal/_checkbox.scss:62-79).
- `indeterminate`: sets the native `.indeterminate` and `aria-checked="mixed"`
  (source: material-web@875a8b6:checkbox/internal/checkbox.ts:144-153).
- Forms: `name`, `value` (default `'on'`), `required`, `checkValidity()`, `reportValidity()`,
  `setCustomValidity()`, form reset/restore callbacks (source: material-web@875a8b6:checkbox/internal/checkbox.ts:69-84;
  material-web@875a8b6:docs/components/checkbox.md:168-218).
- Events: `input` (composed) and a re-dispatched `change` (source: material-web@875a8b6:checkbox/internal/checkbox.ts:174-178).

## Keyboard and ARIA

Space toggles (native). Material Web notes that checkboxes are **not** labelled by a wrapping `<label>` and always
need `aria-label` (source: material-web@875a8b6:docs/components/checkbox.md:104-122).

## M3UI counterpart

`MCheckbox`: `v-model` (boolean), `indeterminate`, `disabled`, `label` (or default slot), `color`
(`primary | secondary | tertiary | error`), `ariaLabel` (source: pkg:dist/api.json). The native input sits inside a
`<label>`, so the visible label names it (source: pkg:src/components/MCheckbox.vue:51-77).

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Labelling | needs `aria-label` (shadow DOM) | wrapping `<label>` works; `ariaLabel` for label-less use (list rows, table rows) |
| Indeterminate for AT | native `indeterminate` + `aria-checked="mixed"` | visual only: icon `remove` and checked colours (pkg:src/components/MCheckbox.vue:90-110); the input gets no `indeterminate` or `aria-checked` (inferred from source: pkg:src/components/MCheckbox.vue:71-77), so screen readers announce "not checked" |
| Forms | form-associated (`name`, `value`, `required`, validity API) | no `name`, `value` or `required` props: v-model only (api.json) |
| Touch target | 48px | 40px circle (`h-10 w-10`, pkg:src/components/MCheckbox.vue:60) plus the label text, which is clickable |
| Focus | md-focus-ring 3px | `peer-focus-visible:ring-2 ring-secondary` (2px, pkg:src/components/MCheckbox.vue:92-95) |
| Colours | `primary` (themeable via tokens) | `color` prop with 4 roles (library extension) |

## Practical notes

For "select all" in manager tables, set `indeterminate` and also put the state in text (for example "3 of 10
selected") because the mixed state is not announced. Multi-select of order lines on the phone: prefer the whole row as
the target (`MListItem` with a trailing checkbox) over the 40px box.
