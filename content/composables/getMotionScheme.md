---
name: getMotionScheme
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.11.0"
covers: [shouldReduceMotion]
related: [motionSprings, useSpring, createM3UI, useScrollReveal]
keywords: [motion scheme, expressive motion, standard motion, app motion setting, reduced motion, prefers-reduced-motion, reduce motion setting, data-m3-motion, animation preference]
sources:
  - "pkg:src/composables/motion.ts"
  - "pkg:src/plugin.ts"
  - "pkg:src/composables/_useSpring.ts"
  - "pkg:src/composables/_springAnimation.ts"
  - "pkg:src/styles/theme.css:519-526"
  - "pkg:src/__tests__/motionPrefs.test.ts"
  - "pkg:src/index.ts"
  - "nuxt:dist/module.d.mts"
  - "nuxt:dist/module.mjs"
  - "lib@ed784d6:CHANGELOG.md"
  - "docs@a6729cf:src/pages/MotionPage.vue"
  - "https://m3.material.io/styles/motion/overview/how-it-works"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "source-read" }
---

## Summary

Two functions that read the app's motion settings when an animation starts: `getMotionScheme()` returns `'standard'` or `'expressive'` (set once with `createM3UI({ motionScheme })`), and `shouldReduceMotion()` returns `true` when the device asks for reduced motion or the app set `createM3UI({ reducedMotion: 'always' })`. The library's own components use the same two checks since 1.11.0 (source: pkg:src/composables/motion.ts:33-58; pkg:src/plugin.ts:113-123; lib@ed784d6:CHANGELOG.md:65).

## Usage

- Use them in your own animations so they follow the same choices as the library: pick the spring with `motionSprings[getMotionScheme()]`, and jump to the end state when `shouldReduceMotion()` is true (source: docs@a6729cf:src/pages/MotionPage.vue:12-19).
- Set the scheme and the reduced-motion override once, at install: `createM3UI({ motionScheme: 'expressive', reducedMotion: 'always' })`; in Nuxt the module options `motionScheme` and `reducedMotion` (source: pkg:src/plugin.ts:113-123; nuxt:dist/module.d.mts:79-88).
- M3 asks for one scheme per product: Standard for utility work, Expressive for lively products (https://m3.material.io/styles/motion/overview/how-it-works). Components that are Expressive by design (FAB menu, loading indicator, `MToolbar`, `MShape`) keep their own springs either way (source: pkg:src/plugin.ts:113-117).
- Both are plain exports, not auto-imported in Nuxt: import them from `@m3ui-vue/m3ui-vue` (source: pkg:src/index.ts:53).

## Returns

| Function | Returns |
|---|---|
| `getMotionScheme()` | `MotionScheme` (`'standard' \| 'expressive'`): `'expressive'` only when `<html>` has `data-m3-motion-scheme="expressive"`; `'standard'` otherwise and on the server (source: pkg:src/composables/motion.ts:33-43) |
| `shouldReduceMotion()` | `boolean`: `true` when `<html>` has `data-m3-motion="reduce"` or `prefers-reduced-motion: reduce` matches; `false` on the server (source: pkg:src/composables/motion.ts:50-58) |

The type `MotionScheme` is exported too (source: pkg:src/composables/motion.ts:33).

## Lifecycle and SSR

- No lifecycle and no reactivity: each call reads the DOM attribute (and `matchMedia`) at that moment. Call them when an animation starts, not once at setup, and do not render markup from them (source: pkg:src/composables/motion.ts:35-58).
- On the server both return the defaults (`'standard'`, `false`), because there is no `document` or `window` (source: pkg:src/composables/motion.ts:40; pkg:src/composables/motion.ts:55).
- `createM3UI()` writes the attributes only in the browser, at install. A server-rendered plain-Vue page therefore has no attribute in its HTML until the app installs; the Nuxt module puts `data-m3-motion-scheme` and `data-m3-motion` into the server-rendered `<html>` itself (source: pkg:src/plugin.ts:165-169; nuxt:dist/module.mjs:40-41).

## Behavior

- The settings are attributes on `<html>`, so anything can set them: `createM3UI()`, the Nuxt module, your server template, or your own code at run time (`document.documentElement.dataset.m3Motion = 'reduce'`). `createM3UI()` only adds them; it never removes one (source: pkg:src/plugin.ts:165-169; pkg:src/composables/motion.ts:35-58).
- The library's springs read the scheme through getters each time an animation runs, so changing the attribute at run time switches the next animation (source: pkg:src/composables/_useSpring.ts:10-23; pkg:src/__tests__/motionPrefs.test.ts:13-20).
- `data-m3-motion="reduce"` also switches off CSS: skeleton pulse and shimmer, and Tailwind `motion-safe:` animations and transitions; Tailwind `motion-reduce:` variants react only to the device setting (source: pkg:src/styles/theme.css:519-526).
- The public `useSpring` does not check `shouldReduceMotion()` itself; ask it before you start a spring (inferred from source: pkg:src/composables/_useSpring.ts:27-84).

## Examples

### Minimal

```ts
import { getMotionScheme, motionSprings, shouldReduceMotion } from '@m3ui-vue/m3ui-vue'

const spring = motionSprings[getMotionScheme()].defaultSpatial
const animate = !shouldReduceMotion()
console.log(spring.stiffness, animate)
```

### Typical: an in-app "reduce motion" switch

```vue
<script setup lang="ts">
import { ref, watch } from 'vue'
import { MSwitch } from '@m3ui-vue/m3ui-vue'

const reduce = ref(false)

watch(reduce, (on) => {
  // The same attribute the reducedMotion: 'always' plugin option sets
  if (on) document.documentElement.dataset.m3Motion = 'reduce'
  else delete document.documentElement.dataset.m3Motion
})
</script>

<template>
  <MSwitch v-model="reduce" label="Ogranicz animacje" />
</template>
```

### Advanced: a spring that respects both settings

```vue
<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { MButton, getMotionScheme, motionSprings, shouldReduceMotion, useSpring } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const panel = useTemplateRef<HTMLDivElement>('panel')

const { snap } = useSpring(
  () => [open.value ? 0 : -100],
  ([y]) => { if (panel.value) panel.value.style.transform = `translateY(${y}%)` },
  // Getters: the spring follows the scheme each time it runs, as the library's own springs do
  {
    get dampingRatio() { return motionSprings[getMotionScheme()].defaultSpatial.dampingRatio },
    get stiffness() { return motionSprings[getMotionScheme()].defaultSpatial.stiffness },
  },
)

function toggle() {
  open.value = !open.value
  if (shouldReduceMotion()) snap()
}
</script>

<template>
  <MButton @click="toggle">Szczegóły</MButton>
  <div class="overflow-hidden">
    <div ref="panel" class="-translate-y-full p-4">Treść panelu</div>
  </div>
</template>
```

### Nuxt

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt'],
  m3ui: { motionScheme: 'standard', reducedMotion: 'system' },
})
```

## Pitfalls

- Reading the scheme once at module load or in `setup` freezes it; call `getMotionScheme()` when the animation starts (source: pkg:src/composables/motion.ts:35-37).
- A bare `matchMedia('(prefers-reduced-motion: reduce)')` misses an in-app `reducedMotion: 'always'`; use `shouldReduceMotion()` (source: pkg:src/composables/motion.ts:50-58).
- `motionScheme: 'expressive'` does not make every component bouncy: components that are Expressive by design keep their springs, and Standard ones switch only where they follow the scheme (source: pkg:src/plugin.ts:113-117).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/6fd42e958c0616c51b62f3bde66eb9bc8319a5ed/src/pages/MotionPage.vue; site: https://m3ui.dev/styles/motion.
