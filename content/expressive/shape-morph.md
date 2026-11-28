---
id: shape-morph
group: expressive
title: "Shape library and shape morph"
titlePl: "Biblioteka kształtów i morfing"
summary: "M3 Expressive adds 35 abstract shapes and spring-driven morphing between shapes for decoration, state and feedback; M3UI has MShape (all 35 names, spring morph), toggle buttons that morph pill to square, and a morphing MLoadingIndicator."
summaryPl: "M3 Expressive dodaje 35 abstrakcyjnych kształtów i morfing sprężynowy między nimi do dekoracji, stanu i informacji zwrotnej; M3UI ma MShape (wszystkie 35 nazw, morfing sprężynowy), przyciski przełączane zmieniające kształt z pigułki w kwadrat oraz morfujący MLoadingIndicator."
keywords: [shape morph, morphing, abstract shapes, cookie, flower, burst, avatar crop, toggle button, loading indicator, kształt, morfing, kształty abstrakcyjne, przycięcie awatara, przycisk przełączany, wskaźnik ładowania]
principles:
  - id: shape-library
    statement: "Use the 35-shape library for decorative detail such as image crops and avatars, mixing round and square shapes for contrast."
    statementPl: "Bibliotekę 35 kształtów stosuj do dekoracyjnych detali, takich jak przycinanie obrazów i awatary, mieszając kształty okrągłe i kwadratowe dla kontrastu."
    url: "https://m3.material.io/blog/building-with-m3-expressive"
    mechanisms:
      - kind: component
        ref: "MShape"
        note: "shape is one of 35 names (Circle, Square, Slanted, Arch, Fan, Arrow, SemiCircle, Oval, Pill, Triangle, Diamond, ClamShell, Pentagon, Gem, Sunny, VerySunny, Cookie4Sided ... Cookie12Sided, Ghostish, Clover4Leaf, Clover8Leaf, Burst, SoftBurst, Boom, SoftBoom, Flower, Puffy, PuffyDiamond, PixelCircle, PixelTriangle, Bun, Heart). Default slot content is clipped; with no content a filled shape is drawn."
      - kind: composable
        ref: "shapeNames"
        note: "Exported list of the 35 names (re-exported from the shape-morph package)."
    gap: null
  - id: morph-with-spatial-spring
    statement: "Morph between shapes on the Expressive spatial spring, so the change feels physical rather than a cross-fade."
    statementPl: "Morfuj między kształtami na sprężynie przestrzennej Expressive, aby zmiana była fizyczna, a nie przenikaniem."
    url: "https://m3.material.io/styles/shape/shape-morph"
    mechanisms:
      - kind: prop
        ref: "MShape.animate"
        note: "Default true; false snaps."
      - kind: prop
        ref: "MShape.speed"
        note: "Multiplier on the spring speed (stiffness by speed squared, damping by speed); 1 = ExpressiveMotionTokens default spatial (damping ratio 0.8, stiffness 380)."
    gap: null
  - id: morph-signals-state
    statement: "Use morph for state: a toggle changes from round to square when selected and squishes while pressed."
    statementPl: "Morfingu używaj do pokazania stanu: przycisk przełączany zmienia się z okrągłego na kwadratowy po wybraniu i ściska się podczas wciśnięcia."
    url: "https://m3.material.io/components/buttons/guidelines"
    mechanisms:
      - kind: component
        ref: "MToggleButton"
        note: "Spring-morphs pill to squared on checked and squishes while pressed; radii per size tier (checked 12/12/16/28/28px, pressed 8/6/12/16/16px)."
      - kind: prop
        ref: "MIconButton.checked"
        note: "v-model:checked turns the icon button into an icon toggle."
      - kind: prop
        ref: "MButtonGroup.variant"
        note: "'connected' joins buttons into one pill; neighbours of the pressed button compress."
    gap: null
  - id: morph-as-feedback
    statement: "A continuously morphing shape is an expressive way to show a wait; keep it small and respect reduced motion."
    statementPl: "Nieustannie morfujący kształt to ekspresyjny sposób pokazania oczekiwania; niech będzie mały i respektuje ograniczenie ruchu."
    url: "https://m3.material.io/blog/building-with-m3-expressive"
    mechanisms:
      - kind: component
        ref: "MLoadingIndicator"
        note: "Morphs between six shapes about every 650ms on an underdamped spring (0.6, 200) while rotating; contained variant adds a circle; under reduced motion it morphs 1.8x slower on an ease and stops rotating."
    gap: null
  - id: contrast-in-shape
    statement: "Break from the surrounding shape style to draw attention to one element, and avoid shrinking essential actions into small shapes."
    statementPl: "Odejdź od otaczającego stylu kształtów, by zwrócić uwagę na jeden element, i unikaj zmniejszania istotnych akcji do małych kształtów."
    url: "https://m3.material.io/blog/building-with-m3-expressive"
    mechanisms:
      - kind: prop
        ref: "MButton.shape"
        note: "rounded (pill) or squared (12px xs/sm, 16px md, 28px lg/xl); a squared button among pills stands out."
    gap: null
  - id: web-has-no-official-api
    statement: "M3 provides shape morph through platform APIs (Compose); a web library must supply its own implementation."
    statementPl: "M3 udostępnia morfing kształtów przez API platformowe (Compose); biblioteka webowa musi dostarczyć własną implementację."
    url: "https://m3.material.io/styles/shape/shape-morph"
    mechanisms:
      - kind: component
        ref: "MShape"
        note: "Built on the shape-morph npm package (^0.4.0), a port of the Compose shape set."
    gap: null
tokens: []
sources:
  - "https://m3.material.io/styles/shape/shape-morph"
  - "https://m3.material.io/blog/building-with-m3-expressive"
  - "https://m3.material.io/components/buttons/guidelines"
  - "pkg:src/components/MShape.vue:1-100"
  - "pkg:src/components/MToggleButton.vue:1-60"
  - "pkg:src/components/MToggleButton.vue:50-60"
  - "pkg:src/components/MLoadingIndicator.vue:60-181"
  - "pkg:src/components/MButtonGroup.vue:85-120"
  - "pkg:src/components/MIconButton.vue:101-120"
  - "pkg:src/components/MButton.vue:153-156"
  - "pkg:src/__tests__/MShape.test.ts"
  - "pkg:package.json:278"
verified:
  by: "A3"
  at: "2026-11-26"
  method: test-read
---

## Summary

M3 Expressive's shape library has 35 shapes and a built-in morph animation, usable for decoration or dynamic changes
(source: https://m3.material.io/blog/building-with-m3-expressive). Morph uses the expressive motion scheme by default
and can be switched to standard (source: https://m3.material.io/styles/shape/shape-morph). `MShape` implements exactly
that in M3UI (source: pkg:src/components/MShape.vue:1-100).

## Principles

### shape-library

All names come from the `shape-morph` package (source: pkg:src/components/MShape.vue:1-3). Size the component with
classes (`class="size-16"`); it has no default width or height, and `fill` is an SVG fill, so `bg-*` classes do nothing
(source: pkg:src/components/MShape.vue:17-29).

### morph-with-spatial-spring

The morph spring is ExpressiveMotionTokens DefaultSpatial; `speed` scales it uniformly (source:
pkg:src/components/MShape.vue:58-70). A change during a running morph restarts from the last settled shape, not from
the in-flight outline (source: pkg:src/components/MShape.vue:80-84).

### morph-signals-state

`MToggleButton` morphs its corner radius on a spring (source: pkg:src/components/MToggleButton.vue:50-60); the tier
values are in its `sizeMap` (source: pkg:src/components/MToggleButton.vue:50-60). `MIconButton` and `MButtonGroup` carry
checked/pressed radii as well (source: pkg:src/components/MIconButton.vue:108-110; pkg:src/components/MButtonGroup.vue:90-94).

### morph-as-feedback

The indicator samples six shapes and drives them by a damped spring (source: pkg:src/components/MLoadingIndicator.vue:86-100);
reduced motion path (source: pkg:src/components/MLoadingIndicator.vue:156-171).

### contrast-in-shape

M3: break from the surrounding style to draw attention; smaller shapes can make essential actions look less important
(source: https://m3.material.io/blog/building-with-m3-expressive).

### web-has-no-official-api

(source: https://m3.material.io/styles/shape/shape-morph).

## In M3UI

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MShape } from '@m3ui-vue/m3ui-vue'

const done = ref(false)
</script>

<template>
  <MShape :shape="done ? 'Cookie9Sided' : 'Circle'" class="size-20 text-primary-container" />
</template>
```

Image crop: put an `<img class="size-full object-cover">` in the default slot. For a plain filled blob omit the slot.

## Application guide

- **Warehouse phone**: use `MLoadingIndicator` for waits longer than a moment (printing a label, syncing with Base)
  instead of a spinner if you want the Expressive look; `MToggleButton` for binary states ("Pilne", "Zebrane") where
  the shape change confirms the tap.
- A completed-order moment can use one `MShape` behind a check icon (a hero moment, once per order).
- **Admin**: skip decorative shapes; avatars and status badges stay circles. A `MButtonGroup variant="connected"` for
  view switches (list/board) is the useful part.

## Pitfalls

- 35 shapes do not make 35 reasons: use at most one decorative shape style per screen.
- `MShape` does not check `prefers-reduced-motion` in its own source (inferred from source:
  pkg:src/components/MShape.vue); set `:animate="false"` when the user prefers reduced motion.
- Morphs animate path data on the main thread; avoid dozens of animated shapes in a long list on low-end scanners.
