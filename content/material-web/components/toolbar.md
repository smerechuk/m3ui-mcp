---
id: material-web-toolbar
kind: spec
group: material-web
title: "Toolbar: md-gb-toolbar (labs gb, Expressive)"
titlePl: "Pasek narzędzi"
summary: "Labs gb toolbar of buttons and icon buttons: floating pill (64dp tall or 64dp wide vertical) or docked full-width bar (64dp, square), colour standard or vibrant, slots leading/default/trailing; no role of its own; M3UI MToolbar adds a paired FAB, collapse on scroll and surface/primary/secondary/tertiary colours."
mdElements: [md-gb-toolbar]
mdStatus: labs-gb
m3ui: [MToolbar, MFabMenu, MBottomAppBar]
m3: { component: "Toolbars", url: "https://m3.material.io/components/toolbars", expressive: true }
keywords: [toolbar, floating toolbar, docked toolbar, vertical, vibrant, standard, actions, expressive, labs gb, pasek narzędzi, pływający, zadokowany, pionowy, akcje]
sources:
  - "material-web@875a8b6:labs/gb/components/toolbar/toolbar-element.ts:20-100"
  - "material-web@875a8b6:labs/gb/components/toolbar/toolbar.ts:11-20"
  - "material-web@875a8b6:labs/gb/components/toolbar/_toolbar-tokens.scss"
  - "material-web@875a8b6:labs/README.md:3-6"
  - "https://m3.material.io/components/toolbars"
  - "pkg:dist/api.json"
  - "pkg:src/components/MToolbar.vue:250-320"
  - "pkg:src/components/MToolbar.vue"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

A toolbar groups the actions that apply to the current content. M3 Expressive defines a floating toolbar (a pill that
hovers over content) and a docked one (a full-width bar). Stable Material Web has none; `md-gb-toolbar` is in labs gb.

## Material Web spec

- `color`: `standard` (default) | `vibrant`; `orientation`: `horizontal` (default) | `vertical`; `docked` (boolean)
  (source: material-web@875a8b6:labs/gb/components/toolbar/toolbar-element.ts:82-88).
- Floating horizontal: height 64px, shape `calc(height / 2)`; floating vertical: width 64px, shape `calc(width / 2)`;
  docked: height 64px, `corner-none`, with min and max spacing between items (source:
  material-web@875a8b6:labs/gb/components/toolbar/_toolbar-tokens.scss).
- Slots: default (items), `leading`, `trailing` (e.g. a FAB or overflow button). Surface `surface-container`, floating
  elevation shadow-3, docked shadow-0, selected buttons `secondary-container`.

## Keyboard and ARIA

No role: wrap in `role="toolbar"` with `aria-label` if the toolbar should behave as one tab stop with arrow keys (the
WAI-ARIA toolbar pattern needs your own roving tabindex; the element does not provide it).

## M3UI counterpart

- `MToolbar`: `variant` (`docked` default | `floating`), `orientation`, `color` (`surface` default | `primary` | `secondary`
  | `tertiary`), `fabPosition` (`start` | `end` | `none`), `align`, `collapseOnScroll`, `expanded` (model); slots `fab`,
  `leading`, `default`, `trailing` (source: pkg:dist/api.json).
- Hidden parts are `inert` while collapsed (source: pkg:src/components/MToolbar.vue:260,298,313). No `role="toolbar"` or
  `aria-label` in the template (searched `role=` and `aria-`: none).

## Differences

| Topic | Material Web (labs gb) | M3UI |
|---|---|---|
| Docked / floating | `docked` boolean | `variant` |
| Colour | `standard` / `vibrant` | `surface` / `primary` / `secondary` / `tertiary` |
| FAB | `trailing`/`leading` slot content | `fab` slot + `fabPosition` |
| Collapse | none | `collapseOnScroll`, `expanded` |
| Role | none | none |
| Status | labs | stable |

## Practical notes

A floating `MToolbar` fits the picking screen (scan, skip, finish). Add `role="toolbar"` and an `aria-label` on the root
through attrs if more than three actions are present.
