---
id: material-web-fab
kind: spec
group: material-web
title: "Floating action buttons: md-fab, md-branded-fab, md-gb-fab"
titlePl: "Pływający przycisk akcji (FAB)"
summary: "The primary screen action: stable md-fab has surface/primary/secondary/tertiary colors and small/medium/large sizes (40/56/96dp), extended with a label; Expressive tokens add primary vs primary-container colors and an 80dp medium size."
mdElements: [md-fab, md-branded-fab, md-gb-fab]
mdStatus: stable
m3ui: [MFab, MFabMenu]
m3: { component: "Floating action button", url: "https://m3.material.io/components/floating-action-button", expressive: true }
keywords: [fab, floating action button, extended fab, primary action, lowered, speed dial, fab menu, główna akcja, przycisk pływający, rozszerzony fab]
sources:
  - "material-web@875a8b6:docs/components/fab.md:69-340"
  - "material-web@875a8b6:fab/internal/shared.ts:21-50"
  - "material-web@875a8b6:fab/internal/fab.ts:14-21"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-fab-primary.scss"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-fab-primary-small.scss"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-fab-primary-large.scss"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-fab-surface.scss"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-extended-fab-primary.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-fab.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-fab-small.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-fab-medium.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-fab-large.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-fab-primary.scss"
  - "material-web@875a8b6:tokens/versions/latest/sass/_md-comp-fab-primary-container.scss"
  - "material-web@875a8b6:labs/gb/components/fab/fab.ts:14-52"
  - "pkg:dist/api.json"
  - "pkg:src/components/MFab.vue:38-160"
  - "pkg:src/components/MFab.vue:372-376"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

A FAB carries the single most important action of a screen. Material Web's `md-fab` is a plain button with an icon
slot and optional `label` (extended FAB). M3UI's `MFab` adds a speed dial, a custom expanding panel and scroll-driven
collapse; `MFabMenu` is the M3 Expressive FAB menu.

## Material Web spec

**Stable `md-fab`** (v0_192): `variant` = `surface` (default) | `primary` | `secondary` | `tertiary`;
`size` = `small` | `medium` (default) | `large`; `label` turns it into an extended FAB; `lowered` drops elevation
(source: material-web@875a8b6:fab/internal/shared.ts:21-50; material-web@875a8b6:fab/internal/fab.ts:14-21).

| Size | Container | Shape | Icon | Elevation (lowered) |
|---|---|---|---|---|
| small | 40px | corner-medium (12) | 24px | level3 (level1) |
| medium | 56px | corner-large (16) | 24px | level3 (level1) |
| large | 96px | corner-extra-large (28) | 36px | level3 (level1) |
| extended | 56px high | corner-large | 24px | level3 (level1) |

Colours (v0_192): `primary` = `primary-container` / `on-primary-container`; `surface` = `surface-container-high` with
a `primary` icon (source: material-web@875a8b6:tokens/versions/v0_192/_md-comp-fab-primary.scss,
_md-comp-fab-surface.scss). Small FABs may drop their touch target with `touch-target="none"`
(source: material-web@875a8b6:docs/components/fab.md:227-250).

**Expressive (tokens latest, `md-gb-fab`)**: sizes `default` (56px, corner-large, icon 24), `md` (80px,
corner-large-increased, icon 28), `lg` (96px, corner-extra-large, icon 36); small (40px) remains as a token but is not a
gb size. Colours split into **`primary` (filled `primary` / `on-primary`) and `primary-container`**, the same for
secondary and tertiary; there is no `surface` colour in `md-gb-fab`
(source: material-web@875a8b6:tokens/versions/latest/sass/_md-comp-fab-*.scss;
material-web@875a8b6:labs/gb/components/fab/fab.ts:14-52).

## Keyboard and ARIA

Icon-only FABs need `aria-label`; otherwise the visible content is announced. With `label`, the label is the
accessible name and the icon is hidden from assistive technology
(source: material-web@875a8b6:docs/components/fab.md:129-150).

## M3UI counterpart

`MFab`: `icon` (required), `label` (extended), `expanded` (collapse an extended FAB to a plain one), `color`
(`surface | primary | secondary | tertiary`, default primary; secondary inside `MBottomAppBar`), `size`
(`small | regular | medium | large`, default `regular`), `items` (speed dial) with `direction`, `persistent`, `#content`
slot with `align`, `scrim`, `contentTransition`, `to` (source: pkg:dist/api.json). `MFabMenu` wraps the `#content` slot
as the M3 Expressive FAB menu.

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Default colour | `surface` | primary (`bg-primary-container text-on-primary-container`, pkg:src/components/MFab.vue:108) |
| Colour model | stable: 4 variants on container roles; gb: `primary` vs `primary-container` | 4 colours, all on container roles (`surface` = `surface-container-high` + `text-primary`, pkg:src/components/MFab.vue:111); no filled-`primary` FAB |
| Sizes | stable small/medium/large = 40/56/96 | `small` 40, `regular` 56, `medium` 80, `large` 96 (pkg:src/components/MFab.vue:120-155) |
| Large icon | 36px | 32px (pkg:src/components/MFab.vue:144) |
| Extended sizes | stable: one (56px) | `size` with `label`: regular 56 (label-large), small 56 (title-medium), medium 80 (title-large), large 96 (headline-small) (pkg:src/components/MFab.vue:120-123) |
| Lowered | `lowered` | none |
| Speed dial / menu | none (gb has no FAB menu element; tokens `_md-comp-fab-menu-*` exist) | `items`, `#content`, `MFabMenu` |
| Accessible name | `aria-label` or `label` | `aria-label` = `label` only while the label is hidden (collapsed or not extended) (pkg:src/components/MFab.vue:376) |
| Type | form-associated button | `type="button"` (pkg:src/components/MFab.vue:372) |

## Practical notes

A FAB suits a single creation action in the manager panel (new order, new location). On the warehouse phone the
main scan action is usually better as a large full-width `MButton` near the thumb than as a FAB over content.
