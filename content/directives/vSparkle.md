---
name: vSparkle
directive: v-sparkle
entry: "@m3ui-vue/m3ui-vue"
globallyRegistered: true
ssr: ok
related: [MShape, MBadge, MChip, vReveal]
keywords: [sparkle, twinkle, stars, glitter, new feature highlight, attention, premium highlight, decoration, shape-morph, v-sparkle]
sources:
  - "pkg:src/directives/vSparkle.ts:1-181"
  - "pkg:src/plugin.ts:163"
  - "pkg:src/__tests__/vSparkle.test.ts:25-83"
  - "nuxt:dist/runtime/plugin.js:40"
  - "lib@79fce0d:CHANGELOG.md:471"
  - "docs@6fd42e9:src/pages/directives/v-sparkle.vue"
  - "pkg:src/components/MShape.vue"
  - "pkg:src/components/MButton.vue"
  - "pkg:src/components/MChip.vue"
verified: { by: "d01-directives", at: "2026-11-27", method: "test-read" }
---

## Summary

`v-sparkle` makes little stars twinkle over an element to draw the eye to something new or special. They are drawn in a layer over the host, hidden from assistive technology, paused while the element is off screen or the tab is hidden, and absent under reduced motion (source: pkg:src/directives/vSparkle.ts:120-126). Added in 1.2.2 (source: lib@79fce0d:CHANGELOG.md:471).

## Usage

### When to use

- A one-off highlight on something new or special (a new feature, a premium option, a celebration), short-lived.

### When not to use

- On dense operational screens, data lists, or views used all day: continuous motion distracts (see the `when-not-to` Expressive note).
- As the only signal for important information (it is decorative and hidden from assistive technology) (source: pkg:src/directives/vSparkle.ts:60).
- On many elements at once: each sparkling element runs its own timer (inferred from source: pkg:src/directives/vSparkle.ts:102-113).

### Value

`v-sparkle` / `true` = always; `false` = off; `'hover'` or `'always'`; a CSS colour string; or `{ disabled?, trigger?, color?, size?, rate?, shapes? }` (source: pkg:src/directives/vSparkle.ts:4-30):

- `trigger`: `'always'` (default) or `'hover'` (pointer over the element or focus inside it).
- `color`: one CSS colour or an array, one picked per sparkle; default the theme's `primary` and `tertiary`.
- `size`: px, default 14, each sparkle 60% to 140% of it.
- `rate`: sparkles per second, default 3 (minimum 0.1).
- `shapes`: `ShapeName[]` from `MShape` instead of the four-pointed star.

## Behavior

- A layer `span.m3-sparkle-layer` (`aria-hidden`, absolute, `inset: 0`, `pointer-events: none`, `overflow: visible`, `z-index: 1`) is created at the first sparkle; a statically positioned host is made `position: relative` then (source: pkg:src/directives/vSparkle.ts:54-64; pkg:src/__tests__/vSparkle.test.ts:25-34).
- Each sparkle is an SVG placed randomly from -10% to 110% horizontally and -15% to 115% vertically, so some fall slightly outside the host; it animates scale 0 → 1 → 0 with a rotation over 700 to 1000 ms and removes itself when finished or cancelled (source: pkg:src/directives/vSparkle.ts:67-91; pkg:src/__tests__/vSparkle.test.ts:36-45).
- One timer spawns a sparkle at random intervals around `1000 / rate` ms (50% to 150% of it); a sparkle lasts 700 to 1000 ms, so at the default rate several are visible at once (source: pkg:src/directives/vSparkle.ts:101-113).
- It is active only if not `disabled`, visible on screen (`IntersectionObserver`) and not under `prefers-reduced-motion: reduce` (checked each time); in `'hover'` mode also only while hovering or focus is inside, and the first sparkle appears immediately on enter (source: pkg:src/directives/vSparkle.ts:94-99; pkg:src/directives/vSparkle.ts:138-148; pkg:src/__tests__/vSparkle.test.ts:47-58; pkg:src/__tests__/vSparkle.test.ts:72-83).
- A hidden tab keeps the (throttled) timer but draws nothing (source: pkg:src/directives/vSparkle.ts:109-111).
- An update restarts scheduling only when the normalized options really changed, so an inline object literal is fine (source: pkg:src/directives/vSparkle.ts:161-169).
- Unmount stops the timer, disconnects the observer, removes listeners and the layer (source: pkg:src/directives/vSparkle.ts:170-178; pkg:src/__tests__/vSparkle.test.ts:36-45).

## Accessibility

- The layer is `aria-hidden` and ignores the pointer; nothing is announced (source: pkg:src/directives/vSparkle.ts:60-61).
- No sparkles under `prefers-reduced-motion: reduce` (source: pkg:src/directives/vSparkle.ts:97; pkg:src/__tests__/vSparkle.test.ts:72-83).
- Keep the real information in text; the sparkle is garnish (inferred from source: pkg:src/directives/vSparkle.ts:60).

## SSR / Nuxt

- `getSSRProps` returns nothing: the sparkles start once mounted in the browser (source: pkg:src/directives/vSparkle.ts:179-180).
- Registered globally by the Nuxt module's plugin; no import (source: nuxt:dist/runtime/plugin.js:40; pkg:src/plugin.ts:163).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { vSparkle } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <span v-sparkle class="inline-block rounded-full bg-primary-container px-3 py-1 text-label-large text-on-primary-container">Nowość</span>
</template>
```

### Typical: only on hover, own colour

```vue
<script setup lang="ts">
import { MButton, vSparkle } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MButton v-sparkle="{ trigger: 'hover', color: ['var(--color-tertiary)', 'var(--color-secondary)'] }" variant="filled">
    Odblokuj
  </MButton>
</template>
```

### Advanced: MShape shapes, size and rate, switched off by a flag

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { vSparkle, type SparkleOptions } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ celebrate: boolean }>()

const sparkle = computed<SparkleOptions>(() => ({
  disabled: !props.celebrate,
  shapes: ['Heart'],
  size: 18,
  rate: 5,
  color: ['var(--color-secondary)', 'var(--color-primary)'],
}))
</script>

<template>
  <div v-sparkle="sparkle" class="rounded-3xl bg-tertiary-container p-8 text-on-tertiary-container">
    <p class="text-headline-small">Gotowe!</p>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<template>
  <MChip v-sparkle="'hover'">Nowa funkcja</MChip>
</template>
```

### Scenario: one-time "new" marker in settings (not on work screens)

```vue
<script setup lang="ts">
import { vSparkle } from '@m3ui-vue/m3ui-vue'

defineProps<{ isNew: boolean }>()
</script>

<template>
  <span class="inline-flex items-center gap-2 text-body-large text-on-surface">
    <slot />
    <span
      v-if="isNew"
      v-sparkle="{ rate: 1.5, size: 10 }"
      class="rounded-full bg-tertiary-container px-2 py-0.5 text-label-small text-on-tertiary-container"
    >
      Nowe
    </span>
  </span>
</template>
```

## Pitfalls

- Sparkles extend up to 10 to 15% past the host's edges (`overflow: visible` on the layer); an ancestor with `overflow: hidden` clips them, and so does the host itself when it has `overflow-hidden`: a typed `MChip` has it, so only the sparkles inside its box show (wrap it in an element with `v-sparkle` to let sparkles spill); `MButton` no longer clips since 1.11.0 (source: pkg:src/directives/vSparkle.ts:61; pkg:src/directives/vSparkle.ts:73; pkg:src/components/MButton.vue:113; pkg:src/components/MChip.vue:196-199).
- The host is made `position: relative` inline at the first sparkle; with `trigger: 'hover'` that happens only on the first hover (source: pkg:src/directives/vSparkle.ts:54-58; pkg:src/__tests__/vSparkle.test.ts:47-58).
- Shape names must be valid `ShapeName` values of `MShape` (`MShape` lists them, e.g. `'Heart'`, source: pkg:src/components/MShape.vue:22; the test uses `'Heart'`); an unknown name is a type error (source: pkg:src/directives/vSparkle.ts:18; pkg:src/directives/vSparkle.ts:36-40; pkg:src/__tests__/vSparkle.test.ts:63-70).
- Default colours are CSS variables (`--color-primary`, `--color-tertiary`) resolved where the element is, so they follow its theme scope (source: pkg:src/directives/vSparkle.ts:66; docs@6fd42e9:src/pages/directives/v-sparkle.vue).
- On a component the directive lands on the component's root element, and Vue ignores it when the component has more than one root (inferred from source: pkg:src/directives/vSparkle.ts:127-129).

## Demo

https://m3ui.dev/directives/v-sparkle (source: docs@6fd42e9:src/pages/directives/v-sparkle.vue)
