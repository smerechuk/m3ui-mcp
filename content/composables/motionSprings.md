---
name: motionSprings
kind: constant
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.0.0"
covers: [motionEasings, motionDurations, cubicBezier]
related: [useSpring, useScrollReveal, useContainerTransform, MShape]
keywords: [motion tokens, spring, springs, easing, duration, cubic-bezier, emphasized, spatial, effects, tween]
sources:
  - "pkg:src/composables/motion.ts"
  - "pkg:src/styles/theme.css:101-156"
  - "pkg:src/__tests__/motion.test.ts"
  - "pkg:src/index.ts"
  - "lib@ed784d6:CHANGELOG.md"
  - "docs@a6729cf:src/pages/MotionPage.vue"
  - "docs@a6729cf:src/pages/composables/useSpring.vue"
  - "https://m3.material.io/styles/motion/overview/how-it-works"
  - "https://m3.material.io/styles/motion/easing-and-duration/tokens-specs"
  - "https://m3ui.dev/composables/usespring.md"
  - "pkg:src/components/MToolbar.vue"
  - "pkg:src/composables/_useSpring.ts"
verified: { by: "v02-motion-feedback-effects", at: "2026-11-27", method: "test-read" }
---

## Summary

Material 3's motion tokens as JavaScript values: `motionSprings` (spring specs `{ dampingRatio, stiffness }` of the Standard and Expressive motion schemes), `motionEasings` (cubic-bezier control points), `motionDurations` (milliseconds) and `cubicBezier(x1, y1, x2, y2)` (a curve as a function of progress). The easings and durations also exist as CSS variables; the springs only make sense in JavaScript, with `useSpring` or your own loop (source: pkg:src/composables/motion.ts:1-4; pkg:src/composables/motion.ts:14-100; lib@ed784d6:CHANGELOG.md:719).

## Usage

- This file covers four exports: `motionSprings`, `motionEasings`, `motionDurations`, `cubicBezier`. None is auto-imported in Nuxt (only `use*` composables are): import them from `@m3ui-vue/m3ui-vue`.
- In templates and CSS prefer the CSS side: Tailwind utilities `ease-emphasized`, `ease-standard-decelerate`, … and `duration-(--duration-medium-2)` (or `var(--duration-medium-2)` in your own CSS) (source: pkg:src/styles/theme.css:106-156).
- In JavaScript: pick a spring for `useSpring` or for your own physics, or run a time-based tween with `cubicBezier` and a duration.
- M3's rule: spatial springs move things (position, size, shape) and may overshoot; effects springs change colour and opacity and never overshoot; Standard is calm and the default, Expressive bounces for lively moments (https://m3.material.io/styles/motion/overview/how-it-works; source: pkg:src/composables/motion.ts:9-13).

## Returns

`motionSprings` has two schemes, each with six specs (source: pkg:src/composables/motion.ts:14-31):

| Spec | Standard (damping, stiffness) | Expressive (damping, stiffness) |
|---|---|---|
| `fastSpatial` | 0.9, 1400 | 0.6, 800 |
| `defaultSpatial` | 0.9, 700 | 0.8, 380 |
| `slowSpatial` | 0.9, 300 | 0.8, 200 |
| `fastEffects` | 1, 3800 | 1, 3800 |
| `defaultEffects` | 1, 1600 | 1, 1600 |
| `slowEffects` | 1, 800 | 1, 800 |

`motionEasings` (control points `[x1, y1, x2, y2]`): `emphasized` [0.2, 0, 0, 1], `emphasizedDecelerate` [0.05, 0.7, 0.1, 1], `emphasizedAccelerate` [0.3, 0, 0.8, 0.15], `standard` [0.2, 0, 0, 1], `standardDecelerate` [0, 0, 0, 1], `standardAccelerate` [0.3, 0, 1, 1], the three `legacy*` curves ([0.4, 0, 0.2, 1] and its decelerate and accelerate forms) and `linear` [0, 0, 1, 1] (source: pkg:src/composables/motion.ts:61-72).

`motionDurations` (ms): `short1`-`short4` 50, 100, 150, 200; `medium1`-`medium4` 250, 300, 350, 400; `long1`-`long4` 450, 500, 550, 600; `extraLong1`-`extraLong4` 700, 800, 900, 1000 (source: pkg:src/composables/motion.ts:75-80).

`cubicBezier(x1, y1, x2, y2)` returns `(t) => number`: the curve's output for progress `t` from 0 to 1 (0 and below give 0, 1 and above give 1) (source: pkg:src/composables/motion.ts:86-100).

## Lifecycle and SSR

- Plain constants and a pure function: no lifecycle, no DOM access, safe on the server and in any scope. `as const` objects, so the values are read-only types (source: pkg:src/composables/motion.ts:31; pkg:src/composables/motion.ts:72; pkg:src/composables/motion.ts:80).

## Behavior

- CSS variables mirror the JS values: `--ease-emphasized` … `--ease-legacy-accelerate` and `--duration-short-1` … `--duration-extra-long-4`; the library's tests check that both sides agree. `linear` has no `--ease-*` variable (Tailwind's own `ease-linear` exists) (source: pkg:src/styles/theme.css:132-156; pkg:src/__tests__/motion.test.ts:25-36).
- `emphasized` is front-loaded: at the middle of the duration the output is already above 0.85 (source: pkg:src/__tests__/motion.test.ts:8-17).
- `cubicBezier` solves `x(u) = t` with up to 8 Newton steps and returns `y(u)`; it assumes `x1` and `x2` between 0 and 1, as the M3 curves do (inferred from source: pkg:src/composables/motion.ts:90-98).
- Effects springs are identical in both schemes; only the spatial ones change (source: pkg:src/composables/motion.ts:19-21; pkg:src/composables/motion.ts:27-29).
- Library components take their springs from the app's motion scheme since 1.11.0: `createM3UI({ motionScheme: 'expressive' })` switches them all, Standard is the default (the internal shorthands `FAST_SPATIAL`, `DEFAULT_SPATIAL` and the effects ones are read when each animation starts). The odd exception such as `MToolbar` always uses `motionSprings.expressive.fastSpatial` (source: pkg:src/__tests__/motion.test.ts:19-23; pkg:src/components/MToolbar.vue:129; pkg:src/composables/motion.ts:39-46) (inferred from source: pkg:src/composables/_useSpring.ts:10-17).

## Examples

### Minimal: a spring for your own animation

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { motionSprings, useSpring } from '@m3ui-vue/m3ui-vue'

const on = ref(false)
const el = ref<HTMLElement>()

useSpring(
  () => [on.value ? 120 : 0],
  ([x]) => { if (el.value) el.value.style.transform = `translateX(${x}px)` },
  motionSprings.expressive.fastSpatial,   // bouncy; use standard.* for calm
)
</script>

<template>
  <div ref="el" class="size-12 rounded-full bg-primary" />
  <button type="button" @click="on = !on">Przesuń</button>
</template>
```

### Typical: tokens in CSS

```vue
<template>
  <!-- Tailwind utilities from the theme: easing and a duration variable -->
  <button
    type="button"
    class="rounded-full bg-primary px-6 py-3 text-on-primary transition-colors ease-standard duration-(--duration-short-3) hover:bg-primary/90"
  >
    Dalej
  </button>
</template>

<style scoped>
.panel {
  transition: transform var(--duration-medium-2) var(--ease-emphasized-decelerate);
}
</style>
```

### Advanced: a time-based tween with `cubicBezier`

```vue
<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { cubicBezier, motionDurations, motionEasings } from '@m3ui-vue/m3ui-vue'

const value = ref(0)
let raf = 0

const ease = cubicBezier(...motionEasings.emphasized)

function countTo(target: number, ms: number = motionDurations.long2) {
  cancelAnimationFrame(raf)
  const from = value.value
  const start = performance.now()
  const step = (now: number) => {
    const t = Math.min((now - start) / ms, 1)
    value.value = Math.round(from + (target - from) * ease(t))
    if (t < 1) raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}

onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template>
  <p class="text-display-small">{{ value }}</p>
  <button type="button" @click="countTo(1000)">Licz</button>
</template>
```

### Nuxt

Springs, easings and durations are plain exports, not auto-imports; import them. The composable that consumes them is auto-imported.

```vue
<!-- nuxt -->
<script setup lang="ts">
import { motionSprings } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const el = ref<HTMLElement>()
useM3Spring(
  () => [open.value ? 100 : 0],          // 0-100, not 0-1: useSpring settles within 0.05 of the target
  ([v]) => { if (el.value) el.value.style.opacity = String(v! / 100) },
  motionSprings.standard.defaultEffects,
)
</script>

<template>
  <div ref="el" />
</template>
```

### Scenario: calm spec for a work screen

On warehouse screens use the Standard scheme and short durations: a picker repeats the same actions all day, so bounce and long motion cost time. Keep Expressive for rare moments.

```ts
import { motionDurations, motionEasings, motionSprings } from '@m3ui-vue/m3ui-vue'

// one place to choose the app's motion, so a change is a one-line edit
export const appMotion = {
  spring: motionSprings.standard.defaultSpatial,
  fadeSpring: motionSprings.standard.fastEffects,
  duration: motionDurations.short4,        // 200 ms
  easing: motionEasings.standardDecelerate,
}
```

## Pitfalls

- In Nuxt these four are not auto-imported (only `use*` functions are): import them explicitly.
- `motionEasings` arrays are control points, not CSS strings: build one with ``cubic-bezier(${x1}, ${y1}, ${x2}, ${y2})`` for inline styles or use the CSS variables (source: pkg:src/composables/motion.ts:60-72).
- Spring numbers have no unit: `stiffness` 1400 is not milliseconds. Duration of a spring is a result, not an input.
- A spatial spring may overshoot; do not use it for opacity or anything bounded (use `*Effects`).

## Demo

- GitHub: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/MotionPage.vue and .../src/pages/composables/useSpring.vue ; site: https://m3ui.dev/composables/usespring. Introduced in 1.0.0 (source: lib@ed784d6:CHANGELOG.md:719).
