---
id: material-web-field
kind: spec
group: material-web
title: "Field: md-filled-field, md-outlined-field"
titlePl: "Pole (kontener pola formularza)"
summary: "Internal container behind text fields and selects: filled (extra-small top corners, bottom indicator) or outlined (1px outline with a label notch) with floating label, supporting text, error text role=alert, counter and start/end slots; M3UI has no public field component, MTextField and MSelect implement it."
mdElements: [md-filled-field, md-outlined-field]
mdStatus: stable
m3ui: [MTextField, MSelect]
m3: { component: "Text fields", url: "https://m3.material.io/components/text-fields", expressive: false }
keywords: [field, container, filled, outlined, floating label, supporting text, error text, counter, notch, label, pole, kontener pola, etykieta pływająca, tekst pomocniczy, komunikat błędu, licznik]
sources:
  - "material-web@875a8b6:field/internal/field.ts:20-260"
  - "material-web@875a8b6:field/internal/_shared.scss:30-55"
  - "material-web@875a8b6:field/internal/_content.scss:25-110"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-filled-text-field.scss"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-outlined-text-field.scss"
  - "https://m3.material.io/components/text-fields"
  - "pkg:dist/api.json"
  - "pkg:src/components/MTextField.vue:90-110"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

The field elements draw the shared chrome of text-like controls: container, label, start and end content, supporting
text. They are used inside `md-filled-text-field`, `md-outlined-text-field` and the selects; the slotted input is
supplied by the host component. They are documented only in source (no catalog page). For the user-facing component
see `text-field.md`.

## Material Web spec

- **Properties** (source: material-web@875a8b6:field/internal/field.ts:24-45): `disabled`, `error`, `focused`,
  `label`, `no-asterisk`, `populated`, `required`, `resizable`, `supporting-text`, `error-text`, `count`, `max`,
  `has-start`, `has-end`. The field does not own state: the host sets `focused`, `populated` and `error`.
- **Slots:** `container` (background/outline), `start`, default (the input), `end`, `aria-describedby`.
- **Filled:** container `surface-container-highest`, shape `corner-extra-small-top` (4dp top corners), 1px active
  indicator at the bottom (2px on focus).
- **Outlined:** shape `corner-extra-small`, 1px outline (2px focused), the label sits in a notch of the outline when
  floated.
- **Floating label** is shown inside the field when empty and unfocused and moves above the value otherwise;
  a `*` is appended for `required` unless `no-asterisk`.
- **Supporting text row** below the field: supporting text left, character counter (`count`/`max`) right; with `error`
  and `error-text` the message replaces the supporting text (source:
  material-web@875a8b6:field/internal/field.ts:195-260).

## Keyboard and ARIA

The field is not focusable. Error text is rendered with `role="alert"`; the role is removed for one render and added
again after an animation frame so the same message can be announced again
(source: material-web@875a8b6:field/internal/field.ts:205-215). The label span is `aria-hidden` when not visible, and
any element in the `aria-describedby` slot is added to the input's description by the host.

## M3UI counterpart

There is no public Field wrapper component in M3UI. `MTextField` (56dp `h-14`, multiline `min-h-[56px]`) and `MSelect` build the filled and
outlined looks themselves: `variant` (`filled` | `outlined`), floating `label`, `hint` (supporting text), `error` +
`errorLabel`, `leadingIcon`, `clearable`, `fieldBg` (the colour behind the floating label in outlined mode) (source:
pkg:dist/api.json and pkg:src/components/MTextField.vue:90-110). See `text-field.md` and `select.md` for the
differences in ARIA and validation.

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Building block | `md-*-field` element shared by text field and select | per-component markup |
| Label colour behind the notch | transparent notch cut in the outline | `fieldBg` / `useFieldBg` background patch |
| Supporting text | `supporting-text` | `hint` |
| Error text | `error-text`, `role="alert"` | `errorLabel` in a plain `<p>`: no `role="alert"`, no `aria-invalid`/`aria-describedby` wiring in `MTextField.vue` (inferred from source: pkg:src/components/MTextField.vue) |
| Counter | `count` / `max` built in | none on `MTextField` (inferred from `api.json`: no counter prop) |
| Start / end content | `start` / `end` slots | `leadingIcon`, `clearable`, `trailing` slot |
| Asterisk | `no-asterisk` to hide | `required` |

## Practical notes

Put the scanner or quantity inputs in `MTextField` and give them `hint` for the expected format. Do not look for a
generic field wrapper component to wrap native inputs; use `MTextField` with `type`/`inputmode` through attrs, or build on `MMaskField` and
`MNumberField` for formatted values.
