---
id: shape
group: foundations
title: "Shape and the corner radius scale"
summary: "Corners come from a ten-step scale (none to full, with the Expressive steps large-increased, extra-large-increased and extra-extra-large) plus 35 abstract shapes; M3UI maps the scale to rounded-* utilities and the shapes to MShape."
keywords: [shape, corner radius, rounded, radius scale, pill, abstract shapes]
principles:
  - id: radius-scale
    statement: "Take corner radii from the scale: none 0, extra-small 4, small 8, medium 12, large 16, large-increased 20, extra-large 28, extra-large-increased 32, extra-extra-large 48, full; do not invent in-between values."
    url: "https://m3.material.io/styles/shape/corner-radius-scale"
    mechanisms:
      - kind: css-var
        ref: "--radius-xl"
        note: "theme.css: --radius-xs 4, -sm 8, -md 12, -lg 16, -lg-increased 20, -xl 28, -xl-increased 32, -xxl 48."
      - kind: token
        ref: "rounded-lg-increased"
        note: "Tailwind utilities rounded-xs … rounded-xxl; none and full are Tailwind's own rounded-none / rounded-full."
    gap: null
  - id: size-scales-roundness
    statement: "Larger components take larger corners: chips and small fields small/medium, cards medium, sheets and dialogs extra-large, buttons and FAB per size tier."
    url: "https://m3.material.io/styles/shape/corner-radius-scale"
    mechanisms:
      - kind: prop
        ref: "MButton.shape"
        note: "rounded = pill at every size; squared = 12px xs/sm, 16px md, 28px lg/xl (each tier's ContainerShapeSquare token)."
      - kind: prop
        ref: "MSkeleton.radius"
        note: "Placeholder corners on the same scale (none, xs, sm, md, lg, xl, full or any CSS length)."
    gap: null
  - id: full-is-full
    statement: "Fully rounded corners are a token of their own (full), not 50% of the size."
    url: "https://m3.material.io/styles/shape/overview-principles"
    mechanisms:
      - kind: class
        ref: "rounded-full"
        note: "Used by pill buttons (MButton shape=rounded), chips when selected, indicators."
    gap: null
  - id: shape-for-emphasis
    statement: "Use abstract shapes deliberately to add emphasis or decoration (avatars, image masks, empty space); breaking the surrounding shape style draws attention."
    url: "https://m3.material.io/styles/shape/overview-principles"
    mechanisms:
      - kind: component
        ref: "MShape"
        note: "Clips content (or draws a filled shape) into one of 35 named Material shapes (Circle, Cookie9Sided, Sunny, Pill, Heart…)."
      - kind: composable
        ref: "shapeNames"
        note: "The 35 names as an array, for pickers or random choice."
    gap: null
  - id: asymmetric-corners
    statement: "Individual corners can differ to build asymmetric shapes (top-rounded sheets, connected groups with small inner corners)."
    url: "https://m3.material.io/styles/shape/corner-radius-scale"
    mechanisms:
      - kind: prop
        ref: "MButtonGroup.variant"
        note: "connected: outer corners full, inner corners 8dp (4dp while pressed)."
      - kind: prop
        ref: "MBottomSheet.squareCornersWhenFull"
        note: "Top-rounded sheet that squares its top corners when expanded to full screen."
    gap: null
  - id: smaller-looks-less-important
    statement: "Shape signals importance: a small or square shape on an essential action can make it look minor."
    url: "https://m3.material.io/blog/building-with-m3-expressive"
    mechanisms:
      - kind: prop
        ref: "MButton.size"
        note: "Give the essential action a bigger tier (md) rather than a custom shape."
    gap: null
tokens:
  - token: xs
    group: radius
    use: "Extra-small 4px: tooltips, small badges, snackbar"
  - token: sm
    group: radius
    use: "Small 8px: chips, menus, text field top corners"
  - token: md
    group: radius
    use: "Medium 12px: cards, small FAB, squared small buttons"
  - token: lg
    group: radius
    use: "Large 16px: FAB, navigation drawer, squared medium buttons"
  - token: lg-increased
    group: radius
    use: "Large increased 20px (Expressive): larger cards and containers"
  - token: xl
    group: radius
    use: "Extra-large 28px: dialogs, bottom sheets, large FAB"
  - token: xl-increased
    group: radius
    use: "Extra-large increased 32px (Expressive): hero containers"
  - token: xxl
    group: radius
    use: "Extra-extra-large 48px (Expressive): very large surfaces, hero imagery"
sources:
  - "https://m3.material.io/styles/shape/corner-radius-scale"
  - "https://m3.material.io/styles/shape/overview-principles"
  - "https://m3.material.io/blog/building-with-m3-expressive"
  - "pkg:src/styles/theme.css:102-112"
  - "pkg:src/components/MButton.vue:218-236"
  - "pkg:src/components/MButtonGroup.vue:383-413"
  - "pkg:src/components/MShape.vue:25"
  - "pkg:src/components/MCard.vue:240"
  - "pkg:src/components/MSkeleton.vue:23"
  - "pkg:src/__tests__/MShape.test.ts"
verified:
  by: "A3"
  at: "2026-11-26"
  method: source-read
---

## Summary

M3 shape is a size-based **corner radius scale** of ten steps, extended by M3 Expressive with large-increased (20dp),
extra-large-increased (32dp) and extra-extra-large (48dp), and "full" became a token instead of 50% of the size
(source: https://m3.material.io/styles/shape/corner-radius-scale; https://m3.material.io/styles/shape/overview-principles).
Expressive also added **35 abstract shapes** that can morph into each other (see shape-morph). M3UI defines the scale
as `--radius-*` variables (Tailwind `rounded-*`), deliberately avoiding Tailwind's own `2xl`/`3xl` names
(source: pkg:src/styles/theme.css:102-112), and the shapes as `MShape` (source: pkg:src/components/MShape.vue:25).

## Principles

### radius-scale

Use the named steps; M3UI's mapping is xs 4, sm 8, md 12, lg 16, lg-increased 20, xl 28, xl-increased 32, xxl 48
(source: pkg:src/styles/theme.css:102-112). Note the naming shift: M3 "medium" = `rounded-md`, M3 "extra large" =
`rounded-xl`, M3 "extra extra large" = `rounded-xxl`.

### size-scales-roundness

Roundness grows with component size (source: https://m3.material.io/styles/shape/corner-radius-scale). `MButton`
squared shape follows each tier's token: 12px for xs/sm, 16px md, 28px lg/xl; rounded is a pill everywhere
(source: pkg:src/components/MButton.vue:218-236). `MCard` uses `rounded-md` (12px)
(source: pkg:src/components/MCard.vue:240).

### full-is-full

Pills use the `full` token (source: https://m3.material.io/styles/shape/overview-principles); in Tailwind that is
`rounded-full`.

### shape-for-emphasis

Abstract shapes add emphasis and decoration; use them thoughtfully (source:
https://m3.material.io/styles/shape/overview-principles). `MShape` clips its slot content into one of 35 named shapes,
or fills the shape with `fill` when empty (source: pkg:src/components/MShape.vue:25; pkg:src/__tests__/MShape.test.ts).

### asymmetric-corners

Corners can be set individually (source: https://m3.material.io/styles/shape/corner-radius-scale). The connected
`MButtonGroup` keeps outer corners full and inner ones at 8dp, 4dp while pressed
(source: pkg:src/components/MButtonGroup.vue:383-413).

### smaller-looks-less-important

The Expressive tactics warn that small shapes can make essential actions look less important
(source: https://m3.material.io/blog/building-with-m3-expressive).

## In M3UI

- Utilities: `rounded-xs`, `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-lg-increased`, `rounded-xl`,
  `rounded-xl-increased`, `rounded-xxl`, plus per-corner forms (`rounded-t-xl`, `rounded-s-lg`).
- Props with shape meaning: `MButton.shape`, `MIconButton.shape`, `MSkeleton.radius`, `MChip.selected` (morphs to a pill),
  `MButtonGroup.variant`, `MBottomSheet.squareCornersWhenFull`, `MShape.shape`.

## Application guide

- Pick named M3 radius tokens instead of arbitrary pixel values: `rounded-lg` (16 px) or `rounded-lg-increased` (20 px) for standard cards, `rounded-xl` (28 px) or `rounded-xl-increased` (32 px) for hero containers. Decide on a consistent set in CSS rather than scattering `rounded-[...px]` classes across templates.
- **Mobile / focused workflows**: keep the dominant action visually distinct — `MButton size="md"` (56 px, pill) or `lg` for the main CTA, with secondary actions at `sm`.
- **Dense dashboards / admin views**: smaller radii (`rounded-sm` / `rounded-md`) suit tables, filter bars, and menus; save abstract `MShape` decorations for empty or celebratory states.

## Pitfalls

- Tailwind's default `rounded-2xl` (16px) and `rounded-3xl` (24px) still exist and are not M3 steps; M3UI kept them
  unchanged (source: pkg:src/styles/theme.css:108-109).
- `MShape` with `bg-*` on the element does not color the shape; use `fill` (SVG fill) for an empty decorative shape.
- Squared `MButton` is a resting shape; the press squish of M3 Expressive buttons is not implemented on `MButton`
  (see shape-morph).
