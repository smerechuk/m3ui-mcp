---
name: MLoadingIndicator
category: feedback
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Loading indicator"
  url: "https://m3.material.io/components/loading-indicator/overview"
  expressive: true
since: "0.7.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MLoadingIndicator }
related: [MSpinner, MCircleProgressBar, MProgressBar, MPullToRefresh, MLoadingOverlay, MSkeleton]
keywords: [loading indicator, morphing shape, expressive loader, contained, activity, wait, indeterminate, loading state]
sources:
  - "pkg:src/components/MLoadingIndicator.vue"
  - "pkg:dist/api.json"
  - "lib@cdd6293:CHANGELOG.md"
  - "docs@e5c48b9:src/pages/components/feedback/MLoadingIndicator.vue"
  - "https://m3.material.io/components/loading-indicator/overview"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

The M3 Expressive loading indicator: a filled shape that keeps morphing through seven rounded shapes while it rotates, for waits of unknown length. It comes plain or on a filled circle (`contained`) (source: pkg:src/components/MLoadingIndicator.vue:67-72; pkg:src/components/MLoadingIndicator.vue:160-162).

## Usage

### When to use

- A section, card, sheet or screen that loads for a short, unknown time and has no layout to show yet (an order list after a filter change). Expressive replaces the indeterminate circle with this for waits of 200 ms to a few seconds (https://m3.material.io/components/loading-indicator/overview).
- Inside `MPullToRefresh`, where the contained variant is the indicator (source: lib@cdd6293:CHANGELOG.md:1728).

### When not to use

- Tiny inline busy state: `MSpinner`.
- Determinate work or a long task: `MProgressBar` / `MCircleProgressBar`.
- A list that has a known shape: `MSkeleton`.
- Many instances at once: each one repaints a 120-point SVG path every animation frame in JavaScript, so dozens on a screen are costly (inferred from source: pkg:src/components/MLoadingIndicator.vue:143-149; pkg:src/components/MLoadingIndicator.vue:213-317).
- Waits shorter than about 200 ms: show nothing, so the indicator does not flash.

## Anatomy and variants

- A root `span` of `size` px (default 48) containing an SVG with one path; the shape sits inset: its box is `size * 38/48` bare, or `size * 0.55` when `contained` (source: pkg:src/components/MLoadingIndicator.vue:133-136; pkg:src/components/MLoadingIndicator.vue:382-403).
- `contained` adds a `rounded-full` background of the container role and recolours the shape to the `on-*-container` role (source: pkg:src/components/MLoadingIndicator.vue:121-131; pkg:src/components/MLoadingIndicator.vue:383-388).
- `color` picks the role family: `primary` (default), `secondary`, `tertiary`, `error`; bare shape `--color-<role>`, contained shape `--color-on-<role>-container` on `--color-<role>-container` (source: pkg:src/components/MLoadingIndicator.vue:124-131).
- The seven shapes, in order, are soft burst, 9-lobe cookie, pentagon, pill, 8-point sunny, 4-lobe cookie and oval, then back to the first; the author approximates them because the exact Kotlin vertex data is not public (source: pkg:src/components/MLoadingIndicator.vue:160-179).

## Behavior

- Animates on `requestAnimationFrame` from `onMounted` and cancels in `onUnmounted` (source: pkg:src/components/MLoadingIndicator.vue:374-379).
- Each shape lasts about 650 ms; the morph progress follows an underdamped spring (damping ratio 0.6, stiffness 200), so it overshoots slightly. A synced quarter-turn is added on each step, over a slow 4.666 s constant spin (source: pkg:src/components/MLoadingIndicator.vue:184-200; pkg:src/components/MLoadingIndicator.vue:301-314).
- `prefers-reduced-motion: reduce` is read once on mount: the spring is replaced by an ease-in-out, the interval is 1.8 times longer (about 1.17 s) and the rotation transform is not applied (source: pkg:src/components/MLoadingIndicator.vue:278; pkg:src/components/MLoadingIndicator.vue:290-314; pkg:src/components/MLoadingIndicator.vue:375).
- A change of the media query while mounted is not observed (inferred from source: pkg:src/components/MLoadingIndicator.vue:375).
- It never reports completion: there is no v-model and no events; show and hide it with `v-if` (source: pkg:dist/api.json).

## Styling

- Colour is only through `color` and `contained`; both use CSS variables of the active theme, so palette and contrast changes apply (source: pkg:src/components/MLoadingIndicator.vue:124-131).
- Size is only through `size` (inline width and height); do not scale with `transform` (source: pkg:src/components/MLoadingIndicator.vue:386).
- Layout: `inline-flex shrink-0`. Centre it in its parent yourself (`flex justify-center`, or `MCenter`) (source: pkg:src/components/MLoadingIndicator.vue:384).
- The path fill is set inline per frame; do not target `path` with CSS (source: pkg:src/components/MLoadingIndicator.vue:401).

## Accessibility

- `role="status"` and `aria-label` from `label`, falling back to the locale `loading` (English "Loading") (source: pkg:src/components/MLoadingIndicator.vue:387-388).
- The label is an attribute, so it may not be announced on insertion; add a short visible text for waits the user must understand (inferred from source: pkg:src/components/MLoadingIndicator.vue:383-392).
- Reduced motion softens the motion but keeps changing shape; it never freezes (source: pkg:src/components/MLoadingIndicator.vue:290-310).
- Colour contrast: bare shape on `surface` has the role colour as foreground; the contained pair is the standard `on-*-container` on `*-container` pairing (source: pkg:src/components/MLoadingIndicator.vue:124-131).

## SSR / Nuxt

- The server HTML has the root span and an SVG whose path has no `d` attribute yet; the first `d` is written in `onMounted`, so the shape appears on hydration (source: pkg:src/components/MLoadingIndicator.vue:374-378; pkg:src/components/MLoadingIndicator.vue:401).
- No browser API runs during setup, so server rendering is safe (inferred from source: pkg:src/components/MLoadingIndicator.vue:276-379).
- Auto-imported as `<MLoadingIndicator>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MLoadingIndicator } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MLoadingIndicator />
</template>
```

### Typical: loading state that replaces a list

```vue
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { MLoadingIndicator } from '@m3ui-vue/m3ui-vue'

const loading = ref(true)
const orders = ref<string[]>([])

onMounted(async () => {
  await new Promise((resolve) => setTimeout(resolve, 1000)) // your request
  orders.value = ['ORD-001', 'ORD-002']
  loading.value = false
})
</script>

<template>
  <div v-if="loading" class="flex justify-center py-10">
    <MLoadingIndicator label="Loading orders" />
  </div>
  <ul v-else>
    <li v-for="order in orders" :key="order">{{ order }}</li>
  </ul>
</template>
```

### Advanced: contained, tinted and delayed to avoid flicker

Show it only after 300 ms so fast loads show nothing.

```vue
<script setup lang="ts">
import { ref, watch } from 'vue'
import { MLoadingIndicator } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ pending: boolean }>()
const visible = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

watch(
  () => props.pending,
  (pending) => {
    clearTimeout(timer)
    if (pending) timer = setTimeout(() => (visible.value = true), 300)
    else visible.value = false
  },
  { immediate: true },
)
</script>

<template>
  <MLoadingIndicator v-if="visible" contained color="tertiary" :size="64" label="Generating the label" />
</template>
```

### Scenario: first load of the picking screen (phone)

```vue
<!-- nuxt -->
<script setup lang="ts">
defineProps<{ loading: boolean }>()
</script>

<template>
  <div v-if="loading" class="flex min-h-64 items-center justify-center">
    <MLoadingIndicator contained :size="72" label="Loading the pick list" />
  </div>
  <slot v-else />
</template>
```

## Pitfalls

- Every frame mutates the DOM from JavaScript; a screen full of indicators drains a phone battery. Use one per region (inferred from source: pkg:src/components/MLoadingIndicator.vue:286-317).
- `size` is the box, not the shape: a bare shape is about 79% of it, a contained one 55% (source: pkg:src/components/MLoadingIndicator.vue:133-136).
- `contained` also changes the shape colour, so setting a text colour does nothing; colour comes from `color` only (source: pkg:src/components/MLoadingIndicator.vue:131).
- There is no `value`; for determinate states use `MCircleProgressBar` (source: pkg:dist/api.json).
- Not centred by default: it is `inline-flex`, so wrap it in `flex justify-center` (or `MCenter`) as in the examples (source: pkg:src/components/MLoadingIndicator.vue:384).
- The shapes are the library's approximation of Google's, not exact vertex copies (source: pkg:src/components/MLoadingIndicator.vue:163-164).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/feedback/MLoadingIndicator.vue; site: https://m3ui.dev/components/feedback/mloadingindicator.
- Example apps that use it: `flick`, `recipes`, `store` (https://m3ui.dev/examples).
