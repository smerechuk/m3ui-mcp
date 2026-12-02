---
id: material-web-nav-rail
kind: spec
group: material-web
title: "Navigation rail: md-gb-nav-rail, md-gb-nav-rail-item (labs gb, Expressive)"
titlePl: "Boczny pasek nawigacji (rail)"
summary: "Labs gb rail: 96dp wide, 64dp items with a 56×32dp indicator, optional expanded state 220–360dp, collapsible, modal, alignment top/center/bottom, vertical or horizontal item layout, header slot, toggle button with aria-expanded; M3UI MNavigationRail is a nav with w-20, expanded and modal states and Escape through the stack."
mdElements: [md-gb-nav-rail, md-gb-nav-rail-item]
mdStatus: labs-gb
m3ui: [MNavigationRail, MNavigationDrawer, MNavigationSuite]
m3: { component: "Navigation rail", url: "https://m3.material.io/components/navigation-rail", expressive: true }
keywords: [navigation rail, side rail, expanded rail, collapsible, modal rail, nav item, badge, expressive, labs gb, boczny pasek, nawigacja, rozwinięty, zwijany, element nawigacji]
sources:
  - "material-web@875a8b6:labs/gb/components/navrail/nav-rail-element.ts:20-60"
  - "material-web@875a8b6:labs/gb/components/navrail/nav-rail-element.ts:125-190"
  - "material-web@875a8b6:labs/gb/components/navrail/nav-rail-element.ts:240-260"
  - "material-web@875a8b6:labs/gb/components/navrail/nav-rail-item-element.ts:55-130"
  - "material-web@875a8b6:labs/gb/components/navrail/_nav-rail-tokens.scss"
  - "material-web@875a8b6:labs/README.md:3-6"
  - "https://m3.material.io/components/navigation-rail"
  - "pkg:dist/api.json"
  - "pkg:src/components/MNavigationRail.vue:41-51"
  - "pkg:src/components/MNavigationRail.vue:364-394"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

The rail holds three to seven destinations on medium and large screens. The Expressive rail can expand into a wider
drawer-like panel. Stable Material Web has no rail; `md-gb-nav-rail` is in labs gb.

## Material Web spec

- Container width 96px; expanded width between 220px and 360px; item container height 64px, active indicator 56×32px,
  expanded items have 20px leading and trailing space (source:
  material-web@875a8b6:labs/gb/components/navrail/_nav-rail-tokens.scss).
- `md-gb-nav-rail`: `expanded`, `collapsible` (adds a built-in menu button), `modal`, `alignment` (`top` | `center` |
  `bottom`), `item-layout` (`vertical` | `horizontal`), `selected-index`; slots default (items) and `header` (menu button
  or FAB); events `change`, `toggle` (source: material-web@875a8b6:labs/gb/components/navrail/nav-rail-element.ts:129-182).
- `md-gb-nav-rail-item`: `label`, `badge`, `disabled`, `item-layout`, selected state (`aria-selected`).

## Keyboard and ARIA

The built-in toggle button has `aria-label` (expand/collapse) and `aria-expanded`; items are marked with
`aria-selected` for styling (source: material-web@875a8b6:labs/gb/components/navrail/nav-rail-element.ts:248-253 and
material-web@875a8b6:labs/gb/components/navrail/nav-rail-item-element.ts:64-78). No role is set on the rail in the
inspected lines; use a `<nav aria-label>` ancestor and links as items for page navigation.

## M3UI counterpart

- `MNavigationRail`: `v-model`, `items` (`NavRailItem[]`), `alignment` (`top` default | `bottom` | `center`), `expanded`
  (model), `modal`, `hideOnCollapse`; slot `fab`; events `update:modelValue`, `update:expanded` (source: pkg:dist/api.json).
- Root `<nav>` (`w-20` = 80dp collapsed); items can be links (`to`) and take `badge` / `badgeDot` / `disabled`; the modal panel closes on scrim click,
  Escape (through the Escape stack) or after picking an item (source: pkg:src/components/MNavigationRail.vue:47-48 and
  :358-359).

## Differences

| Topic | Material Web (labs gb) | M3UI |
|---|---|---|
| Width | 96px collapsed | `w-20` (80dp) collapsed |
| Items | `md-gb-nav-rail-item` children | `items` array |
| Expand | `expanded`, `collapsible` button | `expanded` model, slot-driven toggle |
| Modal | `modal` | `modal` + `hideOnCollapse`, Escape via stack |
| FAB / header | `header` slot | `fab` slot |
| Layout | `item-layout` vertical/horizontal | follows expanded state |
| Roles | toggle `aria-expanded`; items `aria-selected` | `nav` element; see `navigation-bar.md` for item ARIA |
| Status | labs | stable |

## Practical notes

The admin layout (`/admin`) on tablets in landscape uses `MNavigationRail`; keep the destination count at seven or fewer
and put the page-level action in the `fab` slot.
