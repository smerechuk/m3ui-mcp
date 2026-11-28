---
id: material-web-select
kind: spec
group: material-web
title: "Select: md-filled-select, md-outlined-select, md-select-option"
titlePl: "Lista wyboru (select)"
summary: "Form-associated single-value select on md-field + md-menu: role=combobox with a listbox of options, 56dp field, 48dp options, typeahead, open keys Space/Enter/ArrowUp/Down, error text, required; M3UI MSelect is an object-valued v-model with docked or modal mode and no form name or typeahead."
mdElements: [md-filled-select, md-outlined-select, md-select-option]
mdStatus: stable
m3ui: [MSelect, MMultiSelect, MAutocomplete]
m3: { component: "Menus: exposed dropdown menu", url: "https://m3.material.io/components/menus", expressive: false }
keywords: [select, dropdown, combobox, listbox, option, form associated, typeahead, filled, outlined, required, error text, lista rozwijana, wybór, pole wyboru, opcja, formularz, walidacja]
sources:
  - "material-web@875a8b6:docs/components/select.md:1-380"
  - "material-web@875a8b6:select/internal/select.ts:140-150"
  - "material-web@875a8b6:select/internal/select.ts:390-410"
  - "material-web@875a8b6:select/internal/select.ts:470-495"
  - "material-web@875a8b6:select/internal/select.ts:515-570"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-outlined-select.scss"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-filled-select.scss"
  - "https://m3.material.io/components/menus"
  - "pkg:dist/api.json"
  - "pkg:src/components/MSelect.vue:28-70"
  - "pkg:src/components/MSelect.vue:143-170"
  - "pkg:src/components/MSelect.vue:245-270"
  - "pkg:src/components/MSelect.vue:318-340"
  - "pkg:src/components/MSelect.vue:362-392"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

`md-filled-select` and `md-outlined-select` are text-field-looking controls that open an `md-menu` of
`md-select-option` items. The select is form associated (`name`, `value`, `required`, validity) and exposes the ARIA
combobox pattern. M3UI's `MSelect` is the same visual idea driven by an `options` array.

## Material Web spec

- **Field.** Same field as text fields: filled container `surface-container-highest` with `corner-extra-small-top`
  corners, outlined container with `corner-extra-small` and 1px outline; label floats; leading icon via
  `slot="leading-icon"`, `has-leading-icon` for SSR; arrow icon `arrow_drop_down` (source:
  material-web@875a8b6:tokens/versions/v0_192/_md-comp-outlined-select.scss).
- **Menu.** Container `surface-container`, elevation `level2`, `corner-extra-small`; option height 48px; selected
  option `surface-container-highest`; divider 1px `surface-variant`. `menu-positioning` defaults to `popover`;
  `clamp-menu-width` limits the menu to the field width; `menu-align` `start` | `end`.
- **API.** `value`, `selectedIndex`, `name`, `required`, `disabled`, `label`, `supporting-text`, `error`,
  `error-text`, `no-asterisk`, `typeahead-delay`, `quick`, `options`, `selectedOptions`, methods `select(value)`,
  `selectIndex(i)`, `reset()`, `showPicker()`, `checkValidity()`, `reportValidity()`, `setCustomValidity()`; events
  `change`, `input`, `opening`, `opened`, `closing`, `closed`.
- **Option.** `md-select-option`: `value`, `selected`, `disabled`, `display-text`, `typeahead-text`; slots `headline`,
  `supporting-text`, `start`, `end`.

## Keyboard and ARIA

- The field has `role="combobox"`, `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls="listbox"`; the menu has
  `role="listbox"` and options `role="option"`
  (source: material-web@875a8b6:select/internal/select.ts:390-410 and
  material-web@875a8b6:select/internal/select.ts:474).
- **Space / Enter / ArrowDown** open the list with focus on the selected option, **ArrowUp** and **Home** open on the
  first option, **End** on the last (source: material-web@875a8b6:select/internal/select.ts:515-556). Inside the open list the menu keys apply:
  arrows wrap, Home/End, Enter/Space choose, Escape closes. **Typeahead** works on a closed select too and changes the
  value; the label gets `aria-live="polite"` while typing.
- Give the select an accessible name with `label` or `aria-label`. Validation messages from `error-text` use
  `role="alert"`.

## M3UI counterpart

- `MSelect`: `v-model` (any type), `options` (`{ label, value, disabled? }[]`), `label`, `placeholder`, `variant`
  (`filled` | `outlined`), `mode` (`docked` | `modal`), `disabled`, `error`, `errorLabel`, `hint`, `required`,
  `leadingIcon`, `clearable`, `fieldBg`, `noResultsText` (source: pkg:dist/api.json). Emits `update:modelValue`
  (`null` when cleared).
- Field: `role="combobox"` with `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`,
  `aria-labelledby`, `aria-required`, `aria-invalid`, `aria-disabled`; list `role="listbox"`, options `role="option"`
  with `aria-selected`; `tabindex` 0 (source: pkg:src/components/MSelect.vue:255-264 and
  pkg:src/components/MSelect.vue:322-333).
- Keys: Enter or Space toggle; while open **ArrowUp/ArrowDown change the selected value immediately** (wrapping,
  skipping disabled options) rather than moving a highlight; Escape closes and stops propagation so a surrounding
  `MDialog` stays open (source: pkg:src/components/MSelect.vue:143-166).
- `mode="modal"`: the list opens in a dialog (`role="dialog"`, `aria-modal`) with radio-style rows, body scroll lock and
  the Escape stack (source: pkg:src/components/MSelect.vue:362-392).

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Authoring | child `md-select-option` elements | `options` array of `{ label, value, disabled }` |
| Value type | string (form value) | any (compared with equality), `null` when cleared |
| Form association | `name`, `required`, validity API, form reset | none: v-model only; `required` is visual and `aria-required` |
| Highlight vs value | arrows move focus in the menu; value changes on Enter/Space | arrows **change the value** at once |
| Home / End | yes (menu) | no |
| Typeahead | yes | none found in `MSelect.vue` (inferred from source) |
| Clear | no | `clearable` button (`aria-label` from locale) |
| Modal presentation | none | `mode="modal"` |
| Option content | `headline`, `supporting-text`, `start`, `end` slots | label text, check icon on the selected option |
| Error | `error`, `error-text` (`role="alert"`) | `error`, `errorLabel`, `hint` |
| Option height | 48px | list row of the select panel (see `MSelect.vue`) |

## Practical notes

Use `MSelect` for short fixed lists (printer, packing station) and `mode="modal"` on phones so the list is a full
dialog with big touch rows. Remember that a select inside a form is not submitted natively: send `v-model` yourself.
For long lists with search use `MAutocomplete` instead.
