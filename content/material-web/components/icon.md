---
id: material-web-icon
kind: spec
group: material-web
title: "Icon: md-icon"
titlePl: "Ikona"
summary: "24px inline-flex slot for a Material Symbols ligature, code point or SVG; font Material Symbols Outlined, fill via font-variation-settings, aria-hidden by default (opt out with aria-hidden=false); M3UI MIcon renders the ligature name with size, filled and an optional label that makes it role=img."
mdElements: [md-icon]
mdStatus: stable
m3ui: [MIcon]
m3: { component: "Icons", url: "https://m3.material.io/styles/icons/overview", expressive: false }
keywords: [icon, material symbols, ligature, codepoint, svg, fill, font-variation-settings, aria-hidden, ikona, symbole, wypełnienie, czcionka ikon, etykieta ikony]
sources:
  - "material-web@875a8b6:docs/components/icon.md:1-204"
  - "material-web@875a8b6:icon/internal/icon.ts:10-30"
  - "material-web@875a8b6:icon/internal/_icon.scss:28-55"
  - "material-web@875a8b6:tokens/_md-comp-icon.scss:15-30"
  - "https://m3.material.io/styles/icons/overview"
  - "pkg:dist/api.json"
  - "pkg:src/components/MIcon.vue:1-27"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

`md-icon` is a thin wrapper that sizes and aligns whatever icon you slot: a Material Symbols ligature name, a code
point, or an inline `<svg>`. Most Material Web components accept icons through `slot="icon"`, `slot="start"` etc.

## Material Web spec

- Tokens: `--md-icon-size` 24px, `--md-icon-font` `'Material Symbols Outlined'` (source:
  material-web@875a8b6:tokens/_md-comp-icon.scss:15-30). Colour is `inherit`; `font-variation-settings` is `inherit`.
- Styles: `inline-flex`, centred, `line-height: 1`, font weight 400, `overflow: hidden` so an unloaded ligature does not
  show its text, `letter-spacing: normal` (source: material-web@875a8b6:icon/internal/_icon.scss:28-55).
- Styles Outlined (default), Rounded (`--md-icon-font: 'Material Symbols Rounded'`) and Sharp (set `font-family`); the
  font is not bundled, load it from Google Fonts. Axes: weight and optical size are automatic; `fill` and `grade` are
  set by `font-variation-settings: 'FILL' 1`.
- Icon-only components such as `md-icon-button` size and place the icon themselves.

## Keyboard and ARIA

Not interactive. On connect the element sets `aria-hidden="true"`, unless the author wrote `aria-hidden="false"`, which
makes it announced (source: material-web@875a8b6:icon/internal/icon.ts:19-28). The component docs say icons given by
name are announced; the code hides them by default, so rely on the code and give a name where the icon alone carries
meaning: `<span aria-label>` around a code point, `aria-label` on an `<svg>`
(source: material-web@875a8b6:docs/components/icon.md).

## M3UI counterpart

- `MIcon`: `name` (Material Symbols name), `size` (default 24), `filled` (default false), `label` (source:
  pkg:dist/api.json). It renders `<span class="material-symbols-outlined leading-none">` containing the name; `filled`
  sets `'FILL' 1`; `size` sets `font-size` in px (source: pkg:src/components/MIcon.vue:15-27).
- With `label` the span gets `role="img"` and `aria-label`; without it, `aria-hidden="true"`: decorative by default.
- Props named `icon`, `leadingIcon`, `navigationIcon` on other components take the same Material Symbols name.

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Content | slotted ligature, code point or SVG | `name` prop (ligature only) |
| SVG icons | supported | not supported by `MIcon` |
| Size | `--md-icon-size` (24px) | `size` prop (number, px) |
| Fill | `font-variation-settings` | `filled` prop |
| Font | `--md-icon-font` (Outlined / Rounded / Sharp) | `material-symbols-outlined` class (Outlined) |
| Colour | inherits `color` | inherits the surrounding text colour |
| Accessible name | `aria-label` by hand; `aria-hidden` default true | `label` prop → `role="img"` |
| Overflow guard | `overflow: hidden` until the font loads | none in the template (inferred): the ligature text can show before the font loads |

## Practical notes

Use `MIcon` with a `label` only for icons that carry meaning alone (a status icon with no text); next to text leave it
decorative. Load the Material Symbols Outlined font before first paint on scanner screens, or icon names appear as text.
