---
name: useScrollReveal
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3ScrollReveal }
ssr: caveats
since: "1.2.0"
related: [vReveal, useSpring, motionSprings, MContainerTransform]
keywords: [scroll reveal, reveal on scroll, fade in, entrance animation, intersection observer, stagger, cascade, scroll animation, appear on scroll]
sources:
  - "pkg:src/composables/useScrollReveal.ts"
  - "pkg:src/composables/_springAnimation.ts"
  - "pkg:src/composables/motion.ts"
  - "pkg:src/__tests__/useScrollReveal.test.ts"
  - "pkg:src/index.ts"
  - "lib@79fce0d:CHANGELOG.md"
  - "docs@6fd42e9:src/pages/composables/useScrollReveal.vue"
  - "https://m3.material.io/styles/motion/overview/how-it-works"
  - "https://m3ui.dev/composables/usescrollreveal.md"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "test-read" }
---

## Summary

Fades elements in (optionally sliding up, sideways or growing) as they scroll into view, on Material 3 springs played as compositor animations, cascading when several enter together; the composable form of the `v-reveal` directive (source: pkg:src/composables/useScrollReveal.ts:125-130; lib@79fce0d:CHANGELOG.md:503).

## Usage

- Use it to bring in a group of elements (a list of cards, a grid) with one call, or an element you only have as a ref. For one element in a template prefer `v-reveal` (source: pkg:src/composables/useScrollReveal.ts:125-128).
- `target` may be an element, a template ref (also a ref holding an array, as filled by `v-for` refs), an iterable of elements or a getter (source: pkg:src/composables/useScrollReveal.ts:123-134; pkg:src/__tests__/useScrollReveal.test.ts:36-45).
- Motion in M3 is spring based: spatial springs move things, effects springs change opacity and never overshoot (https://m3.material.io/styles/motion/overview/how-it-works). This composable uses the position spring for the move and the effects spring for the fade, from `motionSprings` (source: pkg:src/composables/useScrollReveal.ts:48-60).

## Returns

| Field | Meaning |
|---|---|
| `stop()` | Disconnects the observer. Elements already revealed stay; elements still waiting are not restored (source: pkg:src/composables/useScrollReveal.ts:147-150) |

Options (`ScrollRevealOptions`) and defaults: `effect` `'fade-up'` (also `fade`, `scale`, `slide-left`, `slide-right`), `distance` 24 px, `delay` 0 ms, `stagger` 60 ms, `once` true, `threshold` 0.15, `rootMargin` `'0px'`, `scheme` the app's motion scheme (`createM3UI({ motionScheme })`, `'standard'` unless set; since 1.11.0) or an explicit `'standard'` / `'expressive'`, `speed` `'default'` (or `fast`, `slow`) (source: pkg:src/composables/useScrollReveal.ts:8-27; pkg:src/composables/useScrollReveal.ts:46; pkg:src/composables/motion.ts:39-43).

## Lifecycle and SSR

- The options are read once when the composable is called; changing them later has no effect, and whether reduced motion is on is also decided then (source: pkg:src/composables/useScrollReveal.ts:45-51; pkg:src/composables/useScrollReveal.ts:131).
- Elements are attached after render (`flush: 'post'`); the target is watched, so elements added later (a `v-for` that grows) are observed and removed ones released. On unmount the observer is disconnected (source: pkg:src/composables/useScrollReveal.ts:136-145).
- Nothing is hidden on the server, without `IntersectionObserver`, or with reduced motion (`prefers-reduced-motion: reduce`, or the app's `reducedMotion: 'always'` since 1.11.0, through `shouldReduceMotion()`): the elements are simply there (source: pkg:src/composables/_springAnimation.ts:74; pkg:src/composables/useScrollReveal.ts:85-87; pkg:src/composables/useScrollReveal.ts:107-111; pkg:src/__tests__/useScrollReveal.test.ts:74-82).
- Server rendering throws `ReferenceError: Element is not defined` when the target resolves to anything truthy that is not an element, including an empty array: the immediate watcher runs once on the server and checks `instanceof Element`, which does not exist in Node. A single template ref is safe (it is `undefined` on the server); for arrays and getters return `null` until there are elements (source: pkg:src/composables/useScrollReveal.ts:133-144).
- Hiding happens after mount, on the client. The server HTML shows the elements, so on a hydrated page the first paint can show them before they are hidden and revealed again (inferred from source: pkg:src/composables/useScrollReveal.ts:107-112; pkg:src/composables/useScrollReveal.ts:143).
- Nuxt: auto-imported as `useM3ScrollReveal`. The `v-reveal` directive is registered by `createM3UI()`.

## Behavior

- On observe, the element gets inline `opacity: 0` and the effect's start transform; on entering it clears those inline styles first (the end state) and plays the spring samples over it, so nothing jumps when the animation ends (source: pkg:src/composables/useScrollReveal.ts:53-77; pkg:src/composables/useScrollReveal.ts:79-83).
- Elements that enter in the same observer callback cascade in document order, each starting `stagger` ms after the previous, plus `delay` (source: pkg:src/composables/useScrollReveal.ts:90-98; pkg:src/__tests__/useScrollReveal.test.ts:48-56). The cascade only spans elements reported together, so a slow scroll reveals them one by one without stagger (inferred from source: pkg:src/composables/useScrollReveal.ts:90-98).
- With `once: true` (default) an element is unobserved after its reveal; with `false` it is hidden again when it leaves and plays again on the next entry (source: pkg:src/composables/useScrollReveal.ts:97; pkg:src/composables/useScrollReveal.ts:99-101; pkg:src/__tests__/useScrollReveal.test.ts:58-72).
- `fade` changes opacity only; `scale` starts at 0.92; the slide effects move `distance` px (`slide-left` comes from the right, `slide-right` from the left) (source: pkg:src/composables/useScrollReveal.ts:29-35).
- `scheme: 'expressive'` gives the bouncier springs; `speed` picks the fast, default or slow pair for both move and fade (source: pkg:src/composables/useScrollReveal.ts:48-60; pkg:src/composables/motion.ts:14-31).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useScrollReveal } from '@m3ui-vue/m3ui-vue'

const box = ref<HTMLElement>()
useScrollReveal(box)
</script>

<template>
  <section ref="box" class="rounded-lg bg-surface-container p-6">Pojawiam się przy przewijaniu</section>
</template>
```

### Typical: a cascading list

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCard, useScrollReveal } from '@m3ui-vue/m3ui-vue'

const items = ref<HTMLElement[]>([])
const orders = ['Zamówienie A', 'Zamówienie B', 'Zamówienie C', 'Zamówienie D']

// the array filled by the v-for refs is watched, so rows added later are observed too;
// null (not an empty array) until the rows exist keeps server rendering safe
useScrollReveal(() => (items.value.length ? items.value : null), { effect: 'fade-up', stagger: 50 })
</script>

<template>
  <ul class="grid gap-3">
    <li v-for="(o, i) in orders" :key="o" :ref="(el) => { if (el) items[i] = el as HTMLElement }">
      <MCard :title="o" />
    </li>
  </ul>
</template>
```

### Advanced: lively, repeating, with a getter

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useScrollReveal } from '@m3ui-vue/m3ui-vue'

const root = ref<HTMLElement>()

// a getter: every direct child of the container, resolved after render
const { stop } = useScrollReveal(() => (root.value ? [...root.value.children] : null), {
  effect: 'scale',
  scheme: 'expressive',
  speed: 'slow',
  once: false,           // hides again when it leaves the screen
  threshold: 0.3,
  rootMargin: '0px 0px -10% 0px',
})
</script>

<template>
  <div ref="root" class="grid grid-cols-2 gap-4">
    <div v-for="n in 6" :key="n" class="h-40 rounded-xl bg-primary-container" />
  </div>
  <button type="button" @click="stop">Wyłącz animację</button>
</template>
```

Note: after `stop()` elements that are currently hidden stay hidden (inferred from source: pkg:src/composables/useScrollReveal.ts:79-83; pkg:src/composables/useScrollReveal.ts:117-119); call it only once everything you care about has been revealed.

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const grid = ref<HTMLElement>()
useM3ScrollReveal(() => (grid.value ? [...grid.value.children] : null), { stagger: 40 })
</script>

<template>
  <div ref="grid" class="grid gap-3">
    <slot />
  </div>
</template>
```

### Scenario: practical usage

Reveal suits the manager's wide dashboard (a first load of stat cards), not the scanner screens: a picker works fast and every entrance delay is lost time, and a list that refreshes on every scan would re-animate. Keep `once: true` and apply it only to static sections.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MStatCard, useScrollReveal } from '@m3ui-vue/m3ui-vue'

defineProps<{ stats: { label: string; value: number }[] }>()

const cards = ref<HTMLElement[]>([])
useScrollReveal(() => (cards.value.length ? cards.value : null), { effect: 'fade', speed: 'fast', stagger: 40 })
</script>

<template>
  <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
    <div v-for="(s, i) in stats" :key="s.label" :ref="(el) => { if (el) cards[i] = el as HTMLElement }">
      <MStatCard :title="s.label" :value="s.value" />
    </div>
  </div>
</template>
```

## Pitfalls

- `stop()` leaves unrevealed elements hidden (see Lifecycle).
- SSR / Nuxt: an array or getter target that is an empty array on the server crashes the render with `Element is not defined`. Pass `() => (list.value.length ? list.value : null)` or make the getter return `null` instead of `[]` (source: pkg:src/composables/useScrollReveal.ts:133-134).
- Do not combine with another transform or opacity animation on the same element: the reveal writes inline `opacity` and `transform` while hidden (source: pkg:src/composables/useScrollReveal.ts:37-38; pkg:src/composables/useScrollReveal.ts:82).
- Options do not react to changes; create a new call (a new component or a keyed re-mount) to change them (inferred from source: pkg:src/composables/useScrollReveal.ts:45-47).
- Elements in a large virtual list that mount constantly will each reveal; use it for static groups.
- Each distinct options object makes a new `IntersectionObserver`; the directive shares one per options, the composable makes one per call (source: pkg:src/composables/useScrollReveal.ts:131; pkg:src/__tests__/useScrollReveal.test.ts:85-95).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/composables/useScrollReveal.vue ; site: https://m3ui.dev/composables/usescrollreveal.
