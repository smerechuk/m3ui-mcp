---
id: material-web-elevation
kind: spec
group: material-web
title: "Elevation: md-elevation"
titlePl: "Wzniesienie (cień)"
summary: "Helper element that paints the M3 two-layer shadow for --md-elevation-level 0–5 inside a position:relative parent and animates between levels; M3UI uses shadow-elevation-1..5 utilities and surface-container colours instead of a component or surface tint."
mdElements: [md-elevation]
mdStatus: stable
m3ui: []
m3: { component: "Elevation", url: "https://m3.material.io/styles/elevation", expressive: false }
keywords: [elevation, shadow, level, box-shadow, surface tint, shadow-elevation, depth, wzniesienie, cień, poziom, głębia, tonalna]
sources:
  - "material-web@875a8b6:docs/components/elevation.md:1-125"
  - "material-web@875a8b6:elevation/internal/_elevation.scss:40-176"
  - "material-web@875a8b6:elevation/internal/elevation.ts:10-20"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-sys-elevation.scss"
  - "https://m3.material.io/styles/elevation"
  - "pkg:dist/api.json"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

Material 3 has six elevation levels (0, 1, 3, 6, 8, 12dp, named level0 to level5). `md-elevation` renders the shadows
for a level so any surface can use them; it has no properties of its own.

## Material Web spec

- Place `<md-elevation>` inside a `position: relative` element and set `--md-elevation-level: 0..5` on that element.
  The shadow follows the parent's size and border radius (source: material-web@875a8b6:docs/components/elevation.md,
  section "Usage").
- Two shadow layers: a key shadow at 30% opacity and an ambient shadow at 15% opacity, both coloured with
  `--md-elevation-shadow-color` (default `md.sys.color.shadow`). Per level (offset-y, blur, spread):

  | Level | dp | Key shadow | Ambient shadow |
  |---|---|---|---|
  | 0 | 0 | 0 0 0 | 0 0 0 0 |
  | 1 | 1 | 1px 2px 0 | 1px 3px 1px |
  | 2 | 3 | 1px 2px 0 | 2px 6px 2px |
  | 3 | 6 | 1px 3px 0 | 4px 8px 3px |
  | 4 | 8 | 2px 3px 0 | 6px 10px 4px |
  | 5 | 12 | 4px 4px 0 | 8px 12px 6px |

  (source: material-web@875a8b6:elevation/internal/_elevation.scss:62-125 and
  material-web@875a8b6:elevation/internal/_elevation.scss:105,174). The level is a number, so fractional values
  interpolate through `clamp()` formulas.
- `transition-duration` and `transition-timing-function` on the parent animate between levels. The element is
  `aria-hidden` and `pointer-events: none` (source: material-web@875a8b6:elevation/internal/elevation.ts:17; material-web@875a8b6:elevation/internal/_elevation.scss:45).
- Tonal elevation (surface tint) existed in earlier M3; the pinned stable tokens express depth with
  `surface-container-*` colours (see `tokens.md`).

## Keyboard and ARIA

Decorative; `aria-hidden="true"`; never focusable.

## M3UI counterpart

There is no elevation component. Utilities `shadow-elevation-1` to `shadow-elevation-5` (api.json `theme.shadow`)
reproduce levels 1 to 5; level 0 is `shadow-none`. Components with an elevated state (`MCard variant="elevated"`,
`MButton` hover state) apply them internally. See `tokens.md` for the level-to-class table.

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| API | `<md-elevation>` + `--md-elevation-level` | Tailwind class `shadow-elevation-N` |
| Levels | 0–5 (numeric, interpolated) | 1–5 discrete classes; 0 = `shadow-none` |
| Shadow colour | `--md-elevation-shadow-color` (token `shadow`) | hard-coded black alpha |
| Animation | CSS transition on `--md-elevation-level` | transition on `box-shadow` of the component |
| Shape | follows parent radius automatically | the element's own `box-shadow` follows its radius |

## Practical notes

Use elevation sparingly: warehouse screens rely on contrast between `surface-container-*` layers. Reach for
`shadow-elevation-2` or `-3` for floating elements (FAB, menus) only. No Elevation component exists in M3UI.
