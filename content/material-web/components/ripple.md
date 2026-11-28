---
id: material-web-ripple
kind: spec
group: material-web
title: "Ripple: md-ripple"
titlePl: "Efekt fali (ripple)"
summary: "Hover and pressed state layer plus a touch-aware press ripple (450ms grow, 150ms touch delay, 225ms minimum hold) attached to a position:relative control; M3UI offers the v-ripple directive (pointerdown ripple only) and v-state-layer (hover 8%, focus/press 10%)."
mdElements: [md-ripple]
mdStatus: stable
m3ui: [vRipple, vStateLayer]
m3: { component: "State layers and ripple", url: "https://m3.material.io/foundations/interaction/states/overview", expressive: false }
keywords: [ripple, state layer, hover, pressed, touch, press effect, interaction, v-ripple, v-state-layer, efekt fali, warstwa stanu, naciśnięcie, interakcja, dotyk]
sources:
  - "material-web@875a8b6:docs/components/ripple.md:1-252"
  - "material-web@875a8b6:ripple/internal/ripple.ts:17-23"
  - "material-web@875a8b6:ripple/internal/ripple.ts:70-110"
  - "material-web@875a8b6:ripple/internal/ripple.ts:200-380"
  - "material-web@875a8b6:tokens/_md-comp-ripple.scss:18-40"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-sys-state.scss:18-20"
  - "https://m3.material.io/foundations/interaction/states/overview"
  - "pkg:dist/api.json"
  - "pkg:src/directives/vRipple.ts:1-70"
  - "pkg:src/directives/vStateLayer.ts:1-50"
  - "material-web@875a8b6:ripple/internal/_ripple.scss"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

`md-ripple` paints the two M3 interaction layers on a control: the **state layer** (a tint on hover and press) and the
**ripple** (a growing circle from the press point). Material Web fuses both in one element; M3UI separates them into
`v-ripple` and `v-state-layer`.

## Material Web spec

- **Attachment** like the focus ring: child of a `position: relative` control, `for="id"`, or `attach(control)`
  (source: material-web@875a8b6:docs/components/ripple.md:14-50). `disabled` turns it off.
- **Tokens** (source: material-web@875a8b6:tokens/_md-comp-ripple.scss:18-40): `--md-ripple-hover-color`
  and `--md-ripple-pressed-color` (`on-surface`), `--md-ripple-hover-opacity` 0.08, `--md-ripple-pressed-opacity`
  0.12 (stable v0_192 values, see `tokens.md`).
- **Behaviour** (source: material-web@875a8b6:ripple/internal/ripple.ts:17-23 and
  material-web@875a8b6:ripple/internal/ripple.ts:88): press grows over 450ms (`PRESS_GROW_MS`) from an initial scale
  of 0.2, minimum visible press 225ms, ripple radius = hypotenuse of the box + 10px padding, soft edge for boxes
  above 75px. On touch the ripple waits 150ms (`TOUCH_DELAY_MS`) so a scroll or swipe does not trigger it; a
  `contextmenu` event and `pointercancel` end the press.
- The ripple is bounded by the parent's border radius, has `pointer-events: none`, is `aria-hidden`, and is hidden when
  `disabled` or in `forced-colors` mode (source: material-web@875a8b6:ripple/internal/_ripple.scss:33-45).

## Keyboard and ARIA

Decorative (`aria-hidden`). Keyboard activation (Enter on a button) is shown through the parent's pressed state,
not an animated ripple from a pointer position.

## M3UI counterpart

- `v-ripple`: `v-ripple`, `v-ripple="false"`, `v-ripple="'#e91e63'"`, `v-ripple="{ disabled, color }"`. On
  `pointerdown` it creates a clipped layer (`border-radius: inherit`) with a circle of `2 × max(width, height)`
  centred on the pointer, removed on `animationend`; colour defaults to `currentColor`; a static element is made
  `position: relative` (source: pkg:src/directives/vRipple.ts:20-70).
- `v-state-layer`: `v-state-layer`, `false`, a colour or `{ disabled, color, dragged }`; hover 8%, keyboard focus 10%,
  press 10%, dragged 16% (source: pkg:src/directives/vStateLayer.ts:1-50).
- Both are registered globally by `createM3UI()`; M3UI's own buttons, list rows and chips already apply them.

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Elements | one `md-ripple` (state layer + ripple) | two directives: `v-ripple` and `v-state-layer` |
| Hover / focus / pressed | 8% / 12% / 12% (v0_192) | 8% / 10% / 10%, dragged 16% |
| Touch delay | 150ms hold before ripple | no delay (starts on `pointerdown`) |
| Minimum duration | 225ms | one CSS animation, removed on end |
| Keyboard | no ripple; state layer on focus | no ripple; state layer on focus-visible |
| Attachment | child, `for`, `attach()` | attribute on the element |
| Colour | token per state | `currentColor` or any colour |
| Disabled | `disabled` | `v-ripple="false"` / `{ disabled }` |

## Practical notes

Keep the ripple on touch targets (rows, tiles) and avoid it on the scanner input. On a custom `div` add
`v-ripple v-state-layer v-focus-ring` together to get the three states a native M3UI button has.
