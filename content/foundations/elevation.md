---
id: elevation
group: foundations
title: "Elevation"
summary: "Elevation is distance on the z-axis in six levels (0-5); M3 shows it mostly with tonal surface colors and uses shadows sparingly. M3UI has shadow-elevation-1…5 utilities and components that already pick their level."
keywords: [elevation, shadow, depth, z-axis, surface tint, levels]
principles:
  - id: six-levels
    statement: "Use the six elevation levels (0, 1, 2, 3, 4, 5 ≈ 0, 1, 3, 6, 8, 12dp); resting elements sit on levels 0-3, levels 4-5 are for hover and drag."
    url: "https://m3.material.io/styles/elevation/applying-elevation"
    mechanisms:
      - kind: token
        ref: "shadow-elevation-2"
        note: "theme.css --shadow-elevation-1 … -5 (two-layer key+ambient shadows); level 0 is shadow-none."
    gap: null
  - id: color-before-shadow
    statement: "Prefer tonal surface color to show depth; add a shadow only when a surface needs protection from the background or should invite interaction."
    url: "https://m3.material.io/styles/elevation/overview"
    mechanisms:
      - kind: token
        ref: "bg-surface-container-high"
        note: "Surface-container ladder carries depth without shadow (see color)."
      - kind: prop
        ref: "MCard.variant"
        note: "filled and outlined cards are flat (level 0); only elevated has shadow-elevation-1."
    gap: null
  - id: keep-default-levels
    statement: "Keep components at their default elevation and use few levels per screen; fewer levels give each more power."
    url: "https://m3.material.io/styles/elevation/overview"
    mechanisms:
      - kind: component
        ref: "MDialog"
        note: "Components set their own level (dialogs, menus, FAB, sheets); do not add shadow-* classes to them."
    gap: null
  - id: elevation-on-interaction
    statement: "Elevation can rise on hover or drag to signal interactivity, and drop while pressed."
    url: "https://m3.material.io/styles/elevation/applying-elevation"
    mechanisms:
      - kind: prop
        ref: "MCard.clickable"
        note: "elevated card goes to level 2 on hover and back to 1 when pressed; filled/outlined rise to level 1 on hover."
      - kind: prop
        ref: "MButton.variant"
        note: "filled/tonal gain elevation-1 on hover; elevated goes 1 → 2."
    gap: null
  - id: scrolled-app-bar
    statement: "A top app bar sits at level 0 and changes to the scrolled container color (and level 2) when content scrolls under it."
    url: "https://m3.material.io/styles/elevation/tokens"
    mechanisms:
      - kind: prop
        ref: "MTopAppBar.elevated"
        note: "Swaps surface → surface-container and level 0 → level 2."
      - kind: directive
        ref: "vScrollElevation"
        note: "Any element gets surface-container and data-scrolled while content under it is scrolled (style data-scrolled:shadow-elevation-2 yourself)."
    gap: null
  - id: scrim-for-modals
    statement: "Modal surfaces sit above a scrim that dims the content behind them."
    url: "https://m3.material.io/styles/elevation/applying-elevation"
    mechanisms:
      - kind: token
        ref: "bg-scrim"
        note: "MDialog, MBottomSheet, modal MNavigationDrawer and MFabMenu (scrim prop) draw it themselves."
    gap: null
tokens:
  - token: elevation-1
    group: elevation
    use: "Level 1: elevated card, elevated button, modal bottom sheet"
  - token: elevation-2
    group: elevation
    use: "Level 2: scrolled app bar, menu, navigation bar, toolbar, rich tooltip"
  - token: elevation-3
    group: elevation
    use: "Level 3: FAB, modal dialog, search, date and time pickers"
  - token: elevation-4
    group: elevation
    use: "Level 4: hovered level-3 element"
  - token: elevation-5
    group: elevation
    use: "Level 5: dragged element"
sources:
  - "https://m3.material.io/styles/elevation/overview"
  - "https://m3.material.io/styles/elevation/applying-elevation"
  - "https://m3.material.io/styles/elevation/tokens"
  - "pkg:src/styles/theme.css:165-170"
  - "pkg:src/components/MCard.vue:100-150"
  - "pkg:src/components/MButton.vue:237-268"
  - "pkg:src/components/MTopAppBar.vue:52"
  - "pkg:src/directives/vScrollElevation.ts:10-18"
verified:
  by: "A3"
  at: "2026-11-26"
  method: source-read
---

## Summary

Elevation is the z-distance between surfaces, in six levels; tokens carry no shadow or color, each platform decides
how to render them, and M3 prefers tonal surface color over shadows (source: https://m3.material.io/styles/elevation/overview).
M3UI renders levels 1-5 as `shadow-elevation-*` utilities (source: pkg:src/styles/theme.css:165-170) and its components
pick their own level and hover/press behavior.

## Principles

### six-levels

Levels 0-5 map to 0, 1, 3, 6, 8 and 12dp; resting states use 0-3, 4-5 are for hover and drag
(source: https://m3.material.io/styles/elevation/applying-elevation; https://m3.material.io/styles/elevation/tokens).

### color-before-shadow

M3 moved away from shadows at every level: use color, and shadows only for protection or to invite interaction
(source: https://m3.material.io/styles/elevation/overview). Filled and outlined `MCard` are flat; only `elevated` has
`shadow-elevation-1` on `surface-container-low` (source: pkg:src/components/MCard.vue:100-150).

### keep-default-levels

Avoid changing component defaults; use a small number of levels (source: https://m3.material.io/styles/elevation/overview).

### elevation-on-interaction

Hover raises, press lowers (source: https://m3.material.io/styles/elevation/applying-elevation). Clickable `MCard`:
elevated goes to level 2 on hover and level 1 on press, filled/outlined to level 1 on hover
(source: pkg:src/components/MCard.vue:144-150). `MButton` filled/tonal get `shadow-elevation-1` on hover and none when
pressed; elevated goes 1 → 2 (source: pkg:src/components/MButton.vue:237-268).

### scrolled-app-bar

App bar not scrolled = level 0, scrolled = level 2 (source: https://m3.material.io/styles/elevation/tokens).
`MTopAppBar elevated` swaps the container color and elevation (source: pkg:src/components/MTopAppBar.vue:52);
`v-scroll-elevation` does the color part for any element and sets `data-scrolled` (source: pkg:src/directives/vScrollElevation.ts:10-18).

### scrim-for-modals

Modals dim the page behind them (source: https://m3.material.io/styles/elevation/applying-elevation).

## In M3UI

- `shadow-elevation-1` … `shadow-elevation-5`; `shadow-none` for level 0.
- In dark mode the shadows stay black (`--color-shadow` is black in both themes); tonal containers do the visible work
  (source: pkg:src/styles/theme.css:95; pkg:src/styles/theme.css:362).
- `data-scrolled:` variant from `v-scroll-elevation` lets you add your own shadow while scrolled.

## Application guide

- **Card lists and task queues**: keep resting cards flat (`MCard variant="filled"` or `outlined`); highlight an active or hero card with tonal contrast (`primary-container` or `inverse-surface`), not heavy shadows.
- **Sticky bars**: fixed bottom navigation or action bars sit on `surface-container`; add `v-scroll-elevation` when content scrolls underneath and the edge needs separation.
- **Dense dashboards / admin views**: keep tables and panels flat; reserve shadows for overlays (menus, popovers, dialogs, command palettes, which apply elevation themselves).

## Pitfalls

- Shadows on every card flatten the hierarchy and look dated (M2).
- `shadow-elevation-*` on an `MDialog` or `MMenu` doubles the component's own elevation.
- On dark surfaces shadows barely show; do not rely on them to separate dark cards.
