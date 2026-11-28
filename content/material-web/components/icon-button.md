---
id: material-web-icon-button
kind: spec
group: material-web
title: "Icon buttons: md-icon-button, md-filled/filled-tonal/outlined-icon-button, md-gb-icon-button"
titlePl: "Przyciski z ikoną"
summary: "Icon-only buttons in four styles with toggle support; stable 40dp with a 48dp touch target, gb Expressive adds sizes xs–xl, narrow/default/wide widths and square shape."
mdElements: [md-icon-button, md-filled-icon-button, md-filled-tonal-icon-button, md-outlined-icon-button, md-gb-icon-button]
mdStatus: stable
m3ui: [MIconButton]
m3: { component: "Icon buttons", url: "https://m3.material.io/components/icon-buttons", expressive: true }
keywords: [icon button, toggle icon button, standard icon button, filled icon button, aria-label, selected icon, przycisk ikony, ikona, przełącznik ikony, etykieta dostępności]
sources:
  - "material-web@875a8b6:docs/components/icon-button.md:54-230"
  - "material-web@875a8b6:iconbutton/internal/icon-button.ts:25-180"
  - "material-web@875a8b6:iconbutton/internal/_shared.scss:29-30,105"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-icon-button.scss"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-filled-icon-button.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-icon-button-xsmall.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-icon-button-small.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-icon-button-medium.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-icon-button-large.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-icon-button-xlarge.scss"
  - "material-web@875a8b6:labs/gb/components/iconbutton/icon-button.ts:18-41"
  - "material-web@875a8b6:labs/gb/components/iconbutton/icon-button-element.ts:85-161"
  - "pkg:dist/api.json"
  - "pkg:src/components/MIconButton.vue:99-116"
  - "pkg:src/components/MIconButton.vue:233-237"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

Icon buttons show one icon and need an accessible name. Material Web splits styles into four elements and supports
toggling with a second icon in `slot="selected"`. M3UI's `MIconButton` takes the icon name as a prop and becomes a
toggle when `checked` is bound.

## Material Web spec

- Styles: standard (`md-icon-button`), filled, filled tonal, outlined
  (source: material-web@875a8b6:docs/components/icon-button.md:54-66).
- Stable size: container 40×40px, `corner-full`, icon 24px
  (source: material-web@875a8b6:tokens/versions/v0_192/_md-comp-filled-icon-button.scss). Touch target 48×48px through
  a negative-margin `.touch` box and `max(48px, 100%)` height
  (source: material-web@875a8b6:iconbutton/internal/_shared.scss:29-30,105).
- Toggle: `toggle` + `selected`; the selected icon goes in `slot="selected"`; `aria-label-selected` replaces the label
  while selected; the button exposes `aria-pressed` (source: material-web@875a8b6:iconbutton/internal/icon-button.ts:96-180).
- `flip-icon-in-rtl` mirrors the icon in RTL; `href`/`target`/`download` make it a link; `soft-disabled` keeps it
  focusable with `aria-disabled` (source: material-web@875a8b6:docs/components/icon-button.md:173-226).
- Forms: form submitter like buttons (`type` default `submit`, `name`, `value`)
  (source: material-web@875a8b6:iconbutton/internal/icon-button.ts:25-31).

**Expressive (tokens latest, `md-gb-icon-button`)**:

| Size | Container | Icon | Leading/trailing space narrow / default / wide | Square | Pressed |
|---|---|---|---|---|---|
| xsmall | 32px | 20px | 4 / 6 / 10px | corner-medium | corner-small |
| small | 40px | 24px | 4 / 8 / 14px | corner-medium | corner-small |
| medium | 56px | 24px | 12 / 16 / 24px | corner-large | corner-medium |
| large | 96px | 32px | 16 / 32 / 48px | corner-extra-large | corner-large |
| xlarge | 136px | 40px | 32 / 48 / 72px | corner-extra-large | corner-large |

`md-gb-icon-button` attributes: `color` (`filled | tonal | outlined | standard`), `size` (`xs…xl`, default `sm`),
`square`, `width` (`narrow | wide | ''`), `soft-disabled`, `selected`, `href`, `download`, `target`, `rel`,
`referrerPolicy` (source: material-web@875a8b6:labs/gb/components/iconbutton/icon-button-element.ts:85-161).

## Keyboard and ARIA

Native button: Enter/Space activate. Icon-only buttons **must** have `aria-label`; toggles expose `aria-pressed`
(source: material-web@875a8b6:docs/components/icon-button.md:173-198).

## M3UI counterpart

`MIconButton`: `icon` (required, Material Symbol name), `label` (becomes `aria-label`), `variant`
(`standard | filled | outlined | tonal`), `color` (M3 role or CSS color), `contentColor`, `shape`
(`rounded | squared`), `size` (`xs…xl` or a pixel number), `iconSize`, `disabled`, `to`, `checked`
(`v-model:checked`, toggle), `checkedIcon`, `iconFilled` (source: pkg:dist/api.json). Heights, icon sizes and squared
radii per tier match the Expressive tokens (source: pkg:src/components/MIconButton.vue:108-114).

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Icon | slotted `<md-icon>` / SVG | `icon` prop (Material Symbols name) |
| Accessible name | `aria-label` attribute | `label` prop → `aria-label` (pkg:src/components/MIconButton.vue:233) |
| Toggle | `toggle` + `selected` + `slot="selected"` + `aria-label-selected` | `v-model:checked` + `checkedIcon`; one `label` for both states (no selected label) |
| Width variants | gb `width="narrow" | "wide"` | none: the button is always square (`width = height`, pkg:src/components/MIconButton.vue:237); comment at pkg:src/components/MIconButton.vue:99-101 notes the Compose narrow/wide options are not implemented |
| Custom size | tokens only | `size` accepts any pixel number |
| Links | `href`, `target`, `download` | only `to` (RouterLink) |
| Soft-disabled | yes | no |
| Touch target | 48px | none beyond the visual size (`sm` = 40px) (inferred from source) |
| Forms | submitter (`type="submit"` default) | always renders `type="button"` (pkg:src/components/MIconButton.vue:232); no `type`, `name`, `value` props, so it never submits a form |
| RTL flip | `flip-icon-in-rtl` | none |

## Practical notes

Icon-only actions on the warehouse phone (scan, clear, back) should be `size="md"` (56px) or have a 48px wrapper;
always pass `label` in Polish (e.g. `label="Skanuj"`).
