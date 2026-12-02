---
id: interaction-states
group: foundations
title: "Interaction states: state layers, ripple, focus ring"
titlePl: "Stany interakcji: warstwy stanu, ripple, obwódka fokusa"
summary: "M3 shows hover, focus, pressed, dragged and disabled with a tinted state layer of fixed opacity (8/10/10/16 percent) and a 3dp secondary focus ring; M3UI gives them as v-state-layer, v-ripple and v-focus-ring, and the components apply them for you."
summaryPl: "M3 pokazuje hover, fokus, wciśnięcie, przeciąganie i wyłączenie półprzezroczystą warstwą stanu o stałej przezroczystości (8/10/10/16 procent) oraz obwódką fokusa 3dp w kolorze secondary; M3UI daje je jako v-state-layer, v-ripple i v-focus-ring, a komponenty stosują je same."
keywords: [state layer, hover, focus, pressed, dragged, disabled, ripple, focus ring, focus-visible, long press, swipe, stany, warstwa stanu, fokus, wciśnięcie, przeciąganie, wyłączony, przytrzymanie, przesunięcie]
principles:
  - id: state-layer-opacities
    statement: "Mark an element's state with an overlay in the content color at fixed opacities: hover 8%, focus 10%, pressed 10%, dragged 16%; only one state layer at a time."
    statementPl: "Stan elementu oznacz nakładką w kolorze zawartości o stałej przezroczystości: hover 8%, fokus 10%, wciśnięcie 10%, przeciąganie 16%; w danej chwili tylko jedna warstwa stanu."
    url: "https://m3.material.io/foundations/interaction/states/state-layers"
    mechanisms:
      - kind: directive
        ref: "vStateLayer"
        note: "v-state-layer (also false, a CSS color, or { disabled, color, dragged }); tint is currentColor by default. Hover applies only under @media (hover: hover) so a tap leaves no stuck layer."
      - kind: class
        ref: "m3-state-layer"
        note: "The injected span; opacities live in theme.css keyed on data-m3-state-layer."
    gap: "gaps.md#state-layer-opacity-drift"
  - id: disabled-looks-disabled
    statement: "A disabled control drops to 38% content opacity and gets no state layer; it need not meet contrast ratios."
    statementPl: "Wyłączony element spada do 38% przezroczystości zawartości i nie dostaje warstwy stanu; nie musi spełniać wymagań kontrastu."
    url: "https://m3.material.io/foundations/interaction/states/state-layers"
    mechanisms:
      - kind: token
        ref: "text-on-surface/38"
        note: "MButton disabled: disabled:text-on-surface/38 and container on-surface/10; v-state-layer hosts that are :disabled or aria-disabled get opacity 0."
    gap: null
  - id: ripple-on-press
    statement: "A press adds a ripple expanding from the touch point, in the content color, clipped to the element's shape."
    statementPl: "Wciśnięcie dodaje ripple rozchodzący się z punktu dotyku, w kolorze zawartości, przycięty do kształtu elementu."
    url: "https://m3.material.io/foundations/interaction/states/applying-states"
    mechanisms:
      - kind: directive
        ref: "vRipple"
        note: "450ms, starts at 15% opacity, own clipping layer with border-radius: inherit; primary button only (button 0); v-ripple='#hex' or { disabled, color }. Pairs with v-state-layer."
      - kind: prop
        ref: "MButton.rippleColor"
        note: "Per-component override."
    gap: null
  - id: visible-keyboard-focus
    statement: "Every interactive element shows a clear focus indicator for keyboard users, not for mouse or touch."
    statementPl: "Każdy element interaktywny pokazuje wyraźny wskaźnik fokusa dla użytkowników klawiatury, nie dla myszy ani dotyku."
    url: "https://m3.material.io/components/app-bars/accessibility"
    mechanisms:
      - kind: directive
        ref: "vFocusRing"
        note: "3dp outline in secondary, 2dp outside, :focus-visible only; options inset (-3px, for clipped parents), within (also when a child has focus), color, disabled. Wins over outline-none."
    gap: "gaps.md#focus-ring-variants"
  - id: no-hover-on-touch
    statement: "Do not rely on hover for anything essential; touch screens have none, and state must still be readable from press and focus."
    statementPl: "Nie opieraj niczego istotnego na hoverze; ekrany dotykowe go nie mają, a stan musi być czytelny także z wciśnięcia i fokusa."
    url: "https://m3.material.io/foundations/interaction/states/state-layers"
    mechanisms:
      - kind: class
        ref: "m3-state-layer"
        note: "Hover rule wrapped in @media (hover: hover); focus and active rules are not."
    gap: null
  - id: gestures-need-alternatives
    statement: "Gestures (long press, swipe) must have a visible alternative; they speed up experts, they do not replace buttons."
    statementPl: "Gesty (przytrzymanie, przesunięcie) muszą mieć widoczną alternatywę; przyspieszają pracę, ale nie zastępują przycisków."
    url: "https://m3.material.io/foundations/interaction/gestures"
    mechanisms:
      - kind: directive
        ref: "vLongPress"
        note: "500ms, 10px tolerance, optional haptic; swallows the click and the context menu after it fires; sets data-long-pressing."
      - kind: directive
        ref: "vSwipe"
        note: "Per-direction handlers, threshold 50px or velocity 0.5 px/ms; touch and pen by default, mouse opt-in."
      - kind: component
        ref: "MSwipeToDismiss"
        note: "Swipe row with a dismiss action."
    gap: null
  - id: scroll-elevation
    statement: "A top app bar changes its surface when content scrolls beneath it, instead of carrying a shadow at rest."
    statementPl: "Górny pasek aplikacji zmienia powierzchnię, gdy treść przewija się pod nim, zamiast mieć cień w spoczynku."
    url: "https://m3.material.io/components/app-bars/overview"
    mechanisms:
      - kind: directive
        ref: "vScrollElevation"
        note: "Sets data-scrolled and the background to --color-surface-container while scrolled; target, threshold, color."
      - kind: prop
        ref: "MTopAppBar.scrollBehavior"
        note: "pinned, enter-always, exit-until-collapsed."
    gap: null
tokens: []
sources:
  - "https://m3.material.io/foundations/interaction/states/state-layers"
  - "https://m3.material.io/foundations/interaction/states/applying-states"
  - "https://m3.material.io/foundations/interaction/gestures"
  - "https://m3.material.io/components/app-bars/accessibility"
  - "https://m3.material.io/components/app-bars/overview"
  - "pkg:src/directives/vStateLayer.ts:30-43"
  - "pkg:src/directives/vRipple.ts:53-73"
  - "pkg:src/directives/vFocusRing.ts:35-41"
  - "pkg:src/directives/vLongPress.ts:49-56"
  - "pkg:src/directives/vSwipe.ts:17-40"
  - "pkg:src/directives/vScrollElevation.ts:1-34"
  - "pkg:src/styles/theme.css:401-448"
  - "pkg:src/components/MButton.vue:102-105"
  - "pkg:src/__tests__/vStateLayer.test.ts"
  - "pkg:src/__tests__/vRipple.test.ts"
  - "pkg:src/__tests__/vFocusRing.test.ts"
  - "pkg:src/components/MBottomSheet.vue:234"
verified:
  by: "A3"
  at: "2026-11-26"
  method: test-read
---

## Summary

A state layer is a translucent cover in the content color: hover +8%, focus +10%, press +10%, drag +16% (source:
https://m3.material.io/foundations/interaction/states/state-layers). M3UI implements it as the `v-state-layer`
directive, with the opacities in `theme.css` (source: pkg:src/directives/vStateLayer.ts:30-43;
pkg:src/styles/theme.css:423-440). The press ripple is `v-ripple` (source: pkg:src/directives/vRipple.ts:53-73) and the
focus indicator `v-focus-ring`, 3dp in `secondary`, only on `:focus-visible` (source:
pkg:src/directives/vFocusRing.ts:35-41). All three are registered globally by `createM3UI()`; without the plugin import
`vStateLayer`, `vRipple`, `vFocusRing`.

## Principles

### state-layer-opacities

The directive keeps only the marker attribute in step; the opacities are CSS (source:
pkg:src/directives/vStateLayer.ts:30-35). Measured differences in the library: `MButton` presses at 10% and its hover
at 8% via a `before:` layer (source: pkg:src/components/MButton.vue:105), and `v-state-layer` presses at 10% as well (source:
pkg:src/styles/theme.css:435-438); both follow the spec. Tests cover the marker behaviour (source:
pkg:src/__tests__/vStateLayer.test.ts).

### disabled-looks-disabled

Disabled `MButton`: text `on-surface/38`, container `on-surface/10` (source: pkg:src/components/MButton.vue:102-120).
The directive gives no layer to `:disabled` and `aria-disabled="true"` hosts (source: pkg:src/styles/theme.css:440).

### ripple-on-press

The ripple needs only a positioned host (set automatically) because it uses its own clipping layer (source:
pkg:src/directives/vRipple.ts:25-40; pkg:src/styles/theme.css:402-421). Only the primary pointer button spawns it
(source: pkg:src/directives/vRipple.ts:63).

### visible-keyboard-focus

M3 requires focus rings on interactive elements (source: https://m3.material.io/components/app-bars/accessibility).
`v-focus-ring` is an outline, so it follows corners and takes no layout space (source: pkg:src/styles/theme.css:442-448).
Some components use their own ring instead: the bottom sheet handle draws `ring-2 ring-secondary` (source:
pkg:src/components/MBottomSheet.vue:234); add `v-focus-ring` to custom clickable elements.

### no-hover-on-touch

Hover is gated by `@media (hover: hover)` (source: pkg:src/styles/theme.css:423-436).

### gestures-need-alternatives

`v-long-press` cancels on movement beyond tolerance and suppresses the click after firing (source:
pkg:src/directives/vLongPress.ts:49-56). `v-swipe` is for touch and pen unless `mouse: true` (source:
pkg:src/directives/vSwipe.ts:33).

### scroll-elevation

Default scrolled color is `var(--color-surface-container)`, as M3's scrolled top app bar (source:
pkg:src/directives/vScrollElevation.ts:12-14; pkg:src/directives/vScrollElevation.ts:33).

## In M3UI

- Built-in components already include state layers, ripples and focus styling; do not add `v-ripple` on `MButton`.
- Custom tappable card: `<div v-ripple v-state-layer v-focus-ring tabindex="0" role="button" class="rounded-md bg-surface-container">`.
- Text color decides the tint, so keep text on its on-role (see color).

## Application guide

- **Warehouse phone**: confirm a scan with an immediate color and icon change on the item (an effect), not a ripple; keep
  ripples on buttons only. Use `v-long-press` for secondary actions (e.g. copy a SKU) only next to a visible button.
- Scanner keyboards (Zebra DataWedge) trigger `:focus-visible` on inputs: focus rings are correct and expected there.
- **Admin**: table rows with hover tint use `v-state-layer`; keep focus rings on row actions for keyboard work.

## Pitfalls

- `v-state-layer` and `v-ripple` set `position: relative` on a static host; avoid them on absolutely positioned or sticky
  elements you did not mean to change.
- On a custom element, `outline-none` is overridden by `v-focus-ring`; that is intended.
- The ripple and state layer inherit text color: white text on a dark card tints white, which is correct, but a custom
  `color` option on a light surface can be invisible.
