---
id: springs
group: expressive
title: "Spring motion: spatial and effects springs"
titlePl: "Ruch sprężynowy: sprężyny przestrzenne i efektów"
summary: "M3 motion uses springs: spatial springs move and reshape things (may overshoot), effects springs fade and recolor (never overshoot), each in fast, default and slow; M3UI exports both schemes as motionSprings, a useSpring helper, and uses the Standard scheme in most components."
summaryPl: "Ruch M3 opiera się na sprężynach: sprężyny przestrzenne przesuwają i zmieniają kształt (mogą przeregulować), sprężyny efektów zmieniają przezroczystość i kolor (nigdy nie przeregulowują), każda w wersji fast, default i slow; M3UI eksportuje oba schematy jako motionSprings, pomocnik useSpring i w większości komponentów używa schematu Standard."
keywords: [spring, springs, motion, spatial, effects, damping ratio, stiffness, bounce, overshoot, usespring, motionsprings, fast, slow, sprężyna, ruch, tłumienie, sztywność, odbicie, animacja]
principles:
  - id: two-kinds-of-spring
    statement: "Animate position, size and shape with spatial springs (they may overshoot and settle); animate color and opacity with effects springs (no overshoot)."
    statementPl: "Położenie, rozmiar i kształt animuj sprężynami przestrzennymi (mogą przeregulować i się ustalić); kolor i przezroczystość sprężynami efektów (bez przeregulowania)."
    url: "https://m3.material.io/blog/m3-expressive-motion-theming"
    mechanisms:
      - kind: composable
        ref: "motionSprings"
        note: "motionSprings.standard|expressive.{fast,default,slow}{Spatial,Effects} = { dampingRatio, stiffness }."
    gap: null
  - id: speed-by-size
    statement: "Use the default speed for most motion, fast for small elements, slow for large ones."
    statementPl: "Dla większości ruchu używaj prędkości default, fast dla małych elementów, slow dla dużych."
    url: "https://m3.material.io/styles/motion/overview/how-it-works"
    mechanisms:
      - kind: composable
        ref: "motionSprings"
        note: "Standard spatial 0.9/1400, 0.9/700, 0.9/300 (fast, default, slow); Expressive spatial 0.6/800, 0.8/380, 0.8/200; effects identical in both: 1/3800, 1/1600, 1/800."
    gap: null
  - id: choose-scheme-once
    statement: "Choose Standard (utilitarian, minimal bounce) or Expressive (bouncier) once at theme level; tokens do not name the scheme."
    statementPl: "Wybierz Standard (użytkowy, minimalne odbicie) albo Expressive (bardziej sprężysty) raz na poziomie motywu; tokeny nie zawierają nazwy schematu."
    url: "https://m3.material.io/styles/motion/overview/how-it-works"
    mechanisms:
      - kind: composable
        ref: "motionSprings"
        note: "Pick an object once in your app (e.g. const spring = motionSprings.standard) and pass spring.defaultSpatial around."
    gap: "gaps.md#app-motion-scheme"
  - id: springs-in-js
    statement: "Drive your own animations from spring tokens instead of fixed tween durations, so they match the system."
    statementPl: "Własne animacje napędzaj tokenami sprężyn zamiast stałych czasów tween, aby pasowały do systemu."
    url: "https://m3.material.io/blog/m3-expressive-motion-theming"
    mechanisms:
      - kind: composable
        ref: "useSpring"
        note: "useSpring(target: () => number[], apply: (values) => void, spec = fast spatial): springs a set of numbers toward a target each frame; returns { snap } to jump without animating. Fixed 4ms substeps keep stiff springs stable."
      - kind: directive
        ref: "vReveal"
        note: "Scroll-in reveal using the spatial and effects springs (speed option)."
    gap: null
  - id: tween-fallback
    statement: "Where a spring is impractical (CSS only), use the easing and duration tokens as the fallback."
    statementPl: "Gdy sprężyna jest niepraktyczna (tylko CSS), użyj tokenów krzywych i czasów jako rezerwy."
    url: "https://m3.material.io/styles/motion/easing-and-duration/tokens-specs"
    mechanisms:
      - kind: css-var
        ref: "--duration-medium-2"
        note: "See motion for easing and duration tokens."
      - kind: composable
        ref: "cubicBezier"
        note: "JS function of progress for a bezier."
    gap: null
  - id: animate-transform-not-layout
    statement: "Prefer compositor-friendly properties (transform, opacity) for springs on lists."
    statementPl: "Dla sprężyn na listach preferuj właściwości przyjazne kompozytorowi (transform, opacity)."
    url: "https://m3.material.io/styles/motion/overview/how-it-works"
    mechanisms:
      - kind: component
        ref: "MTransition"
        note: "Springs are sampled and played as Web Animations, which the compositor runs."
    gap: null
tokens: []
sources:
  - "https://m3.material.io/blog/m3-expressive-motion-theming"
  - "https://m3.material.io/styles/motion/overview/how-it-works"
  - "https://m3.material.io/styles/motion/easing-and-duration/tokens-specs"
  - "pkg:src/composables/motion.ts:1-31"
  - "pkg:src/composables/_useSpring.ts:1-78"
  - "pkg:src/composables/_springAnimation.ts:20-74"
  - "pkg:src/components/MTransition.vue:44-48"
  - "pkg:src/composables/useScrollReveal.ts:51-60"
  - "pkg:src/components/MToolbar.vue:129"
  - "pkg:src/components/MAnimatedNumber.vue:182"
  - "pkg:src/__tests__/motion.test.ts"
  - "pkg:src/index.ts:44-45"
  - "pkg:src/components/MShape.vue"
verified:
  by: "A3"
  at: "2026-11-26"
  method: test-read
---

## Summary

Spatial specs animate position, orientation, size and shape and overshoot; effects specs animate color and opacity
without overshoot (source: https://m3.material.io/blog/m3-expressive-motion-theming). Each comes as default, fast and
slow (source: https://m3.material.io/styles/motion/overview/how-it-works). M3UI exports the values from Compose's
tokens as `motionSprings` (source: pkg:src/composables/motion.ts:9-31) and a public `useSpring` (source:
pkg:src/index.ts:44-45).

## Principles

### two-kinds-of-spring

`dampingRatio` 1 settles without overshoot, lower bounces, higher `stiffness` is faster (source:
pkg:src/composables/motion.ts:6).

### speed-by-size

The values (source: pkg:src/composables/motion.ts:14-31):

| spec | Standard | Expressive |
|---|---|---|
| fastSpatial | 0.9 / 1400 | 0.6 / 800 |
| defaultSpatial | 0.9 / 700 | 0.8 / 380 |
| slowSpatial | 0.9 / 300 | 0.8 / 200 |
| fast / default / slow Effects | 1 / 3800, 1 / 1600, 1 / 800 | same |

(damping ratio / stiffness). Tests pin the shape of this object (source: pkg:src/__tests__/motion.test.ts).

### choose-scheme-once

M3UI components do not read a global scheme: most use Standard (source: pkg:src/composables/_useSpring.ts:10-17;
pkg:src/components/MNavigationDrawer.vue:218-219), `MToolbar` Expressive fast spatial (source:
pkg:src/components/MToolbar.vue:129), `MShape` Expressive default spatial (source: pkg:src/components/MShape.vue:58-66),
`MAnimatedNumber` Standard slow spatial unless its `spring` prop is set (source:
pkg:src/components/MAnimatedNumber.vue:182). You cannot switch the whole library to Expressive; you can for your own
animations.

### springs-in-js

`useSpring` semi-implicit Euler, 4ms substeps, settles when within 0.05 of target; call it in `setup` (it uses
`watch` and `onMounted`) (source: pkg:src/composables/_useSpring.ts:19-78). It does not read
`prefers-reduced-motion` (inferred from source: pkg:src/composables/_useSpring.ts:19-78). For finite, compositor-run animation sample the spring and
use Web Animations, as the library does internally (source: pkg:src/composables/_springAnimation.ts:20-74); that helper
is not exported.

### tween-fallback

See motion for the CSS tokens.

### animate-transform-not-layout

Views in `MTransition` play sampled springs as Web Animations (source: pkg:src/components/MTransition.vue:44-48).

## In M3UI

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useSpring, motionSprings } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const offset = ref(0)
// the target is a list of numbers; the spring applies the current values on every frame
useSpring(
  () => [open.value ? 0 : 120],
  ([y]) => { offset.value = y! },
  motionSprings.standard.defaultSpatial,
)
</script>

<template>
  <div :style="{ transform: `translateY(${offset}px)` }">Panel</div>
  <button type="button" @click="open = !open">Przełącz</button>
</template>
```

The target must be a function returning an array of numbers; pass a spec from `motionSprings` as the third argument.

## Application guide

- **Warehouse phone**: use effects springs (instant, no bounce) for scan feedback colors; reserve spatial bounce for
  once-per-task moments. Prefer Standard everywhere in the admin.
- If you animate lists on cheap Android scanners, drive `transform` only and keep one spring per screen.
- Honour reduced motion yourself around `useSpring`: `matchMedia('(prefers-reduced-motion: reduce)')` then `snap()`.

## Pitfalls

- Expressive spatial springs bounce visibly (0.6 damping on fast): not for dense admin UI.
- Overshoot on opacity or color looks like flicker: use an effects spec for those.
- `useSpring` target arrays must keep a constant length, or the spring restarts from the target.
