---
id: springs
group: expressive
title: "Spring motion: spatial and effects springs"
summary: "M3 motion uses springs: spatial springs move and reshape things (may overshoot), effects springs fade and recolor (never overshoot), each in fast, default and slow; M3UI exports both schemes as motionSprings, a useSpring helper, and uses the Standard scheme in most components."
keywords: [spring, springs, motion, spatial, effects, damping ratio, stiffness, bounce, overshoot, usespring, motionsprings, fast, slow]
principles:
  - id: two-kinds-of-spring
    statement: "Animate position, size and shape with spatial springs (they may overshoot and settle); animate color and opacity with effects springs (no overshoot)."
    url: "https://m3.material.io/blog/m3-expressive-motion-theming"
    mechanisms:
      - kind: composable
        ref: "motionSprings"
        note: "motionSprings.standard|expressive.{fast,default,slow}{Spatial,Effects} = { dampingRatio, stiffness }."
    gap: null
  - id: speed-by-size
    statement: "Use the default speed for most motion, fast for small elements, slow for large ones."
    url: "https://m3.material.io/styles/motion/overview/how-it-works"
    mechanisms:
      - kind: composable
        ref: "motionSprings"
        note: "Standard spatial 0.9/1400, 0.9/700, 0.9/300 (fast, default, slow); Expressive spatial 0.6/800, 0.8/380, 0.8/200; effects identical in both: 1/3800, 1/1600, 1/800."
    gap: null
  - id: choose-scheme-once
    statement: "Choose Standard (utilitarian, minimal bounce) or Expressive (bouncier) once at theme level; tokens do not name the scheme."
    url: "https://m3.material.io/styles/motion/overview/how-it-works"
    mechanisms:
      - kind: option
        ref: "createM3UI.motionScheme"
        note: "'standard' or 'expressive' once for the app (Nuxt: motionScheme); components that follow the scheme switch with it."
      - kind: composable
        ref: "getMotionScheme"
        note: "For your own animations: motionSprings[getMotionScheme()].defaultSpatial, read when the animation starts."
    gap: null
  - id: springs-in-js
    statement: "Drive your own animations from spring tokens instead of fixed tween durations, so they match the system."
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
  - "pkg:src/composables/_useSpring.ts:1-108"
  - "pkg:src/composables/_springAnimation.ts:20-85"
  - "pkg:src/components/MTransition.vue:46-50"
  - "pkg:src/composables/useScrollReveal.ts:51-60"
  - "pkg:src/components/MToolbar.vue:192"
  - "pkg:src/components/MAnimatedNumber.vue:180"
  - "pkg:src/__tests__/motion.test.ts"
  - "pkg:src/index.ts:68-69"
  - "pkg:src/components/MShape.vue"
  - "pkg:src/plugin.ts"
  - "pkg:src/components/MNavigationDrawer.vue"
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
pkg:src/index.ts:68-69).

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

Since 1.11.0 the scheme is an app option: `createM3UI({ motionScheme: 'expressive' })` or the Nuxt module's
`motionScheme` sets `data-m3-motion-scheme` on `<html>`, and the library's springs read it through getters when an
animation starts (source: pkg:src/plugin.ts:134-139; pkg:src/composables/_useSpring.ts:10-25). Components that follow it
include the navigation drawer, sheets and menus (source: pkg:src/components/MNavigationDrawer.vue:425) and
`MAnimatedNumber` (slow spatial of the scheme unless its `spring` prop is set; source:
pkg:src/components/MAnimatedNumber.vue:180). `MToolbar` (Expressive fast spatial) and `MShape` (Expressive default
spatial) keep their own (source: pkg:src/components/MToolbar.vue:192; pkg:src/components/MShape.vue:61-69). For your
own animations use `motionSprings[getMotionScheme()]` (source: pkg:src/composables/motion.ts:39-43).

### springs-in-js

`useSpring` semi-implicit Euler, 4ms substeps, settles when within 0.05 of target; call it in `setup` (it uses
`watch` and `onMounted`) (source: pkg:src/composables/_useSpring.ts:43-108). It does not read
`prefers-reduced-motion` (inferred from source: pkg:src/composables/_useSpring.ts:43-108). For finite, compositor-run animation sample the spring and
use Web Animations, as the library does internally (source: pkg:src/composables/_springAnimation.ts:20-85); that helper
is not exported.

### tween-fallback

See motion for the CSS tokens.

### animate-transform-not-layout

Views in `MTransition` play sampled springs as Web Animations (source: pkg:src/components/MTransition.vue:46-50).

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
  <button type="button" @click="open = !open">Toggle</button>
</template>
```

The target must be a function returning an array of numbers; pass a spec from `motionSprings` as the third argument.

## Application guide

- **Warehouse phone**: use effects springs (instant, no bounce) for scan feedback colors; reserve spatial bounce for
  once-per-task moments. Prefer Standard everywhere in the admin.
- If you animate lists on cheap Android scanners, drive `transform` only and keep one spring per screen.
- Honour reduced motion yourself around `useSpring`: `shouldReduceMotion()` then `snap()` (it covers the device setting and `createM3UI({ reducedMotion: 'always' })`; a bare `matchMedia` misses the latter).

## Pitfalls

- Expressive spatial springs bounce visibly (0.6 damping on fast): not for dense admin UI.
- Overshoot on opacity or color looks like flicker: use an effects spec for those.
- `useSpring` target arrays must keep a constant length, or the spring restarts from the target.
