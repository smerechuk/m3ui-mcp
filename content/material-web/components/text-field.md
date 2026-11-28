---
id: material-web-text-field
kind: spec
group: material-web
title: "Text field: md-filled-text-field, md-outlined-text-field"
titlePl: "Pole tekstowe"
summary: "Filled and outlined text fields built on md-*-field: native input or textarea, floating label, supporting/error text with role=alert, character counter, prefix/suffix, constraint validation; input wired with aria-invalid and aria-describedby."
mdElements: [md-filled-text-field, md-outlined-text-field]
mdStatus: stable
m3ui: [MTextField, MNumberField, MMaskField, MSearchField]
m3: { component: "Text fields", url: "https://m3.material.io/components/text-fields", expressive: false }
keywords: [text field, input, textarea, filled, outlined, floating label, supporting text, error text, character counter, prefix, suffix, validation, inputmode, pole tekstowe, pole wprowadzania, etykieta, komunikat błędu, walidacja, licznik znaków]
sources:
  - "material-web@875a8b6:docs/components/text-field.md:45-420"
  - "material-web@875a8b6:docs/components/text-field.md:500-585"
  - "material-web@875a8b6:textfield/internal/text-field.ts:39-66"
  - "material-web@875a8b6:textfield/internal/text-field.ts:216"
  - "material-web@875a8b6:textfield/internal/text-field.ts:465-475"
  - "material-web@875a8b6:textfield/internal/text-field.ts:573-661"
  - "material-web@875a8b6:field/internal/field.ts:32-215"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-filled-text-field.scss"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-outlined-text-field.scss"
  - "material-web@875a8b6:tokens/_md-comp-filled-field.scss"
  - "pkg:dist/api.json"
  - "pkg:src/components/MTextField.vue:107-139"
  - "pkg:src/components/MTextField.vue:165-235"
  - "material-web@875a8b6:textfield/internal/text-field.ts"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

Text fields let users type text. Material Web's elements are full form controls (validation, form value, input
attributes passed through). M3UI's `MTextField` is a styled v-model input with label, hint and error text, and a
separate family of specialised fields (`MNumberField`, `MMaskField`, `MSearchField`, `MPhoneInput`…).

## Material Web spec

- Variants: filled (`surface-container-highest` container, `corner-extra-small-top`, 1px active indicator, focused
  indicator 3px in the field layer) and outlined (1px `outline`, 2px `primary` when focused, `corner-extra-small`)
  (source: material-web@875a8b6:tokens/versions/v0_192/_md-comp-filled-text-field.scss;
  _md-comp-outlined-text-field.scss; material-web@875a8b6:tokens/_md-comp-filled-field.scss).
- Field spacing: 16px leading/trailing, 16px top/bottom, 4px above supporting text
  (source: material-web@875a8b6:tokens/_md-comp-filled-field.scss).
- `type`: `text | email | number | password | search | tel | url | textarea`; date/time/color types are marked
  "unsupported" (source: material-web@875a8b6:textfield/internal/text-field.ts:39-66).
- Attributes passed to the native input: `inputmode`, `autocomplete`, `pattern`, `min`, `max`, `step`, `minlength`,
  `maxlength`, `placeholder`, `readonly`, `multiple`, `no-spinner`, `rows`/`cols` (textarea)
  (source: material-web@875a8b6:docs/components/text-field.md:500-552).
- Content: `label`, `supporting-text`, `error` + `error-text`, `prefix-text`, `suffix-text`, leading/trailing icon
  slots, `no-asterisk` for required fields, a character counter when `maxlength` is set
  (source: material-web@875a8b6:docs/components/text-field.md:126-316).
- Methods: `select()`, `setSelectionRange()`, `setRangeText()`, `stepUp()`/`stepDown()`, `showPicker()`, `reset()`,
  validity API (source: material-web@875a8b6:docs/components/text-field.md:553-585).

## Keyboard, ARIA and validation

- The native input gets `aria-invalid` from the error state and `aria-describedby` pointing at the supporting text
  (source: material-web@875a8b6:textfield/internal/text-field.ts:588,626-661).
- Error text is rendered with `role="alert"` so it is announced when it appears
  (source: material-web@875a8b6:field/internal/field.ts:160-215).
- **Constraint validation**: inside a `<form>` the field validates on submit or on `reportValidity()`, and the native
  message is shown as error text; `setCustomValidity()` sets a custom message. **Manual validation**: set `error` and
  `error-text` from app state (source: material-web@875a8b6:docs/components/text-field.md:317-381).
- Fields with an external label need `aria-label` (source: material-web@875a8b6:docs/components/text-field.md:382-395).

## M3UI counterpart

`MTextField`: `v-model` (string or number), `label` (required), `type`, `variant` (`filled | outlined`), `error`,
`errorLabel`, `hint`, `disabled`, `required` (asterisk), `multiline` + `rows`/`autoGrow`/`maxRows`, `autocomplete`,
`leadingIcon`, `clearable`, `fieldBg`, `debounce` (+ `debounced` event), slot `trailing`; exposed `inputEl`, `focus`,
`blur`, `select`, `setSelectionRange` (source: pkg:dist/api.json).

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Native attributes | `inputmode`, `pattern`, `maxlength`, `min/max/step`, `placeholder`, `readonly`, `name`… as properties | only `type`, `autocomplete`, `required`, `disabled` reach the input (pkg:src/components/MTextField.vue:201-214). Other attributes on `<MTextField>` fall through to the root `<div>` (Vue default; no `inheritAttrs: false`, pkg:src/components/MTextField.vue:166) — `inputmode="numeric"` or `enterkeyhint` on the component do **not** reach the input (inferred from source). Set them through the exposed `inputEl` |
| Error announcement | `role="alert"` on error text, `aria-invalid`, `aria-describedby` | error and hint are plain `<p>` elements below the field (pkg:src/components/MTextField.vue:232-233); no `aria-invalid`, no `aria-describedby` (inferred from source: pkg:src/components/MTextField.vue:232-233) |
| Validation | constraint validation API, `reportValidity()` | none built in: drive `error` / `errorLabel` from your own validation |
| Character counter | automatic with `maxlength` | none |
| Prefix / suffix text | `prefix-text`, `suffix-text` | none (use `MMaskField`, `MNumberField`, or the `trailing` slot) |
| Icons | leading/trailing icon slots | `leadingIcon` prop, `trailing` slot, `clearable` |
| Textarea | `type="textarea"` | `multiline` (+ `autoGrow`) |
| Form value | form-associated (`name`) | none: v-model only |
| Floating label in outlined | notch in the outline | the label sits on a background patch (`--field-bg`, auto-detected or `fieldBg`) (pkg:src/components/MTextField.vue:167-176) |
| Filled focus indicator | 3px (field) | `focus:border-b-2` (2px) (pkg:src/components/MTextField.vue:127) |

## Practical notes

- Scanner fields on the phone: set `inputmode`, `enterkeyhint` and `autocapitalize` on `inputEl` after mount (they
  cannot be passed as attributes) — or use a dedicated input component in the app.
- Announce field errors yourself (for example an `aria-live` region or `useToast` for submit errors), because
  `errorLabel` is not announced or linked to the input.
