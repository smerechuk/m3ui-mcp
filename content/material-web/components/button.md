---
id: material-web-button
kind: spec
group: material-web
title: "Buttons: md-elevated/filled/filled-tonal/outlined/text-button and md-gb-button"
titlePl: "Przyciski: md-*-button i md-gb-button"
summary: "Common buttons in five variants; stable elements are one 40dp size with a 48dp touch target and act as form submitters (type=submit by default); labs gb adds Expressive sizes xs–xl, square shape and toggle."
mdElements: [md-elevated-button, md-filled-button, md-filled-tonal-button, md-outlined-button, md-text-button, md-gb-button]
mdStatus: stable
m3ui: [MButton, MToggleButton]
m3: { component: "Buttons", url: "https://m3.material.io/components/buttons", expressive: true }
keywords: [button, filled button, tonal button, outlined button, text button, elevated button, touch target, soft disabled, submit, przycisk, przycisk wypełniony, przycisk obrysowany, przycisk tekstowy, cel dotykowy]
sources:
  - "material-web@875a8b6:docs/components/button.md:65-260"
  - "material-web@875a8b6:button/internal/button.ts:21-211"
  - "material-web@875a8b6:button/internal/_touch-target.scss"
  - "material-web@875a8b6:labs/behaviors/form-submitter.ts:80-121"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-filled-button.scss"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-outlined-button.scss"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-sys-state.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-button-xsmall.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-button-small.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-button-medium.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-button-large.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-button-xlarge.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-button-outlined.scss"
  - "material-web@875a8b6:labs/gb/components/button/button.ts"
  - "material-web@875a8b6:labs/gb/components/button/button-element.ts"
  - "pkg:dist/api.json"
  - "pkg:src/components/MButton.vue:15-209"
  - "pkg:src/components/MToggleButton.vue:179-180"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-button-*.scss"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

Material Web has five stable button elements (one per M3 variant) and an Expressive `md-gb-button` in labs. M3UI has
one `MButton` with a `variant` prop and a separate `MToggleButton` for the Expressive toggle. Same visual model, very
different element API.

## Material Web spec

**Variants** (stable): `md-elevated-button`, `md-filled-button`, `md-filled-tonal-button`, `md-outlined-button`,
`md-text-button` (source: material-web@875a8b6:docs/components/button.md:65-75).

**Dimensions and tokens** (stable, v0_192): container height 40px, shape `corner-full`, filled container `primary`,
label `on-primary`, label font label-large; hover raises elevation level0 → level1 (filled); disabled container
opacity 0.12, disabled label opacity 0.38; outlined outline 1px `outline`; pressed state layer uses
`md.sys.state.pressed-state-layer-opacity` = 0.12 in v0_192
(source: material-web@875a8b6:tokens/versions/v0_192/_md-comp-filled-button.scss;
material-web@875a8b6:tokens/versions/v0_192/_md-comp-outlined-button.scss;
material-web@875a8b6:tokens/versions/v0_192/_md-sys-state.scss).

**Touch target**: an invisible `.touch` element is `max(48px, 100%)` high; `touch-target="wrapper"` adds vertical
margin so the 48px target does not overlap neighbours; `touch-target="none"` hides it
(source: material-web@875a8b6:button/internal/_touch-target.scss; material-web@875a8b6:button/internal/button.ts:186).

**Expressive sizes** (tokens latest, used by `md-gb-button`):

| Size | Height | Side padding | Icon | Icon–label gap | Label | Square shape | Pressed shape |
|---|---|---|---|---|---|---|---|
| xsmall | 32px | 12px | 20px | 8px | label-large | corner-medium (12) | corner-small (8) |
| small | 40px | 16px | 20px | 8px | label-large | corner-medium (12) | corner-small (8) |
| medium | 56px | 24px | 24px | 8px | title-medium | corner-large (16) | corner-medium (12) |
| large | 96px | 48px | 32px | 12px | headline-small | corner-extra-large (28) | corner-large (16) |
| xlarge | 136px | 64px | 40px | 16px | headline-large | corner-extra-large (28) | corner-large (16) |

Round shape is `corner-full` at every size; a selected toggle swaps round ↔ square
(`selected-container-shape-round` = the square radius, `selected-container-shape-square` = full). Outlined outline
colour is `outline-variant` in latest (v0_192: `outline`). Disabled container opacity is 0.1 in latest
(source: material-web@875a8b6:tokens/versions/latest/sass/_md-comp-button-*.scss).

`md-gb-button` classes: colors `filled | elevated | tonal | outlined | text` (default text), sizes `xs…xl`
(default sm), `square`, `selected` for toggle buttons; a toggle is a button with `aria-pressed` or the
selected/unselected class (source: material-web@875a8b6:labs/gb/components/button/button.ts).

## Keyboard and ARIA

- Native `<button>` inside the shadow root (`delegatesFocus`), so Enter/Space activate it.
- `disabled` removes it from the tab order; `soft-disabled` keeps it focusable and sets `aria-disabled="true"`, for
  toolbars where disabled items should stay discoverable (source: material-web@875a8b6:button/internal/button.ts:48,149,169;
  material-web@875a8b6:docs/components/button.md:239-260).
- Give a more descriptive name with `aria-label` on the host (`ARIAMixin` delegation).
- Link buttons: `href`, `target`, `download` render an `<a>` (source: material-web@875a8b6:button/internal/button.ts:53).

## Forms

Stable buttons are form-associated custom elements and form submitters: `type` defaults to **`submit`**, `name` and
`value` are added to the submission, `form` points at the owner form
(source: material-web@875a8b6:labs/behaviors/form-submitter.ts:80-121; material-web@875a8b6:button/internal/button.ts:21-26).

## M3UI counterpart

`MButton` (`variant: filled | tonal | outlined | text | elevated`, default `filled`; `size: xs | sm | md | lg | xl`,
default `sm`; `shape: rounded | squared`; `color: primary | error | <CSS color>`; `icon` + `iconPos`; `loading`;
`to` for Vue Router; `type: button | submit | reset`, default **`button`**) (source: pkg:dist/api.json;
pkg:src/components/MButton.vue:15-71). Toggle buttons: `MToggleButton` (`v-model:checked`, `role="button"` with
`aria-pressed`, source: pkg:src/components/MToggleButton.vue:179-180).

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Variant selection | one element per variant | `variant` prop |
| Sizes | stable: 40dp only; gb: xs–xl | `size` xs–xl with the same heights, padding, icon sizes and label typescale (pkg:src/components/MButton.vue:138-144) |
| Icon–label gap at xs | 8px (`_md-comp-button-xsmall.scss`) | `gap-1` = 4px (pkg:src/components/MButton.vue:139) |
| Square shape | gb `square` | `shape="squared"`: 12 / 12 / 16 / 28 / 28px, matching the square tokens |
| Pressed shape morph | gb: pressed-container-shape per size | not in MButton (inferred from source: pkg:src/components/MButton.vue); MToggleButton and MIconButton morph |
| Toggle | gb `selected` / `aria-pressed` | separate `MToggleButton` |
| Default `type` | `submit` (form-associated) | `button` (pkg:src/components/MButton.vue:64): a plain MButton inside `<form>` does **not** submit unless `type="submit"` |
| `name` / `value` / `form` | yes | no props (api.json) |
| Links | `href`, `target`, `download` | only `to` (RouterLink); no `href` prop (pkg:src/components/MButton.vue:73) |
| Soft-disabled | `soft-disabled` (focusable, `aria-disabled`) | none: `disabled` sets native `disabled` (also while `loading`) |
| Loading state | none | `loading` (spinner, disabled) |
| Touch target | 48px invisible target | none beyond the visual height: `sm` is 40px tall (inferred from source: pkg:src/components/MButton.vue:190-208) |
| Focus indicator | `md-focus-ring` (3px secondary, animated) | no focus classes in MButton: the browser's default outline (inferred from source: pkg:src/components/MButton.vue:98-105) |
| Pressed state layer | 0.12 (v0_192) / 0.1 (latest) | 0.12 (`enabled:active:before:opacity-[0.12]`, pkg:src/components/MButton.vue:105) |
| Outlined outline colour | v0_192 `outline`, latest `outline-variant` | `outline-variant` (pkg:src/components/MButton.vue:178) |
| Error colour | no `color` attribute (theme `--md-sys-color-primary` per element) | `color="error"` |

## Practical notes

- Warehouse phone screens: the main action should be `size="md"` (56px) or larger; `sm` (40px) is below the 48px
  M3 touch target that Material Web enforces with its invisible target.
- Forms: put `type="submit"` explicitly on the submitting MButton; MW habits (implicit submit) do not apply.
