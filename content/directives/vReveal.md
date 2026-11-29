---
name: vReveal
directive: v-reveal
entry: "@m3ui-vue/m3ui-vue"
globallyRegistered: true
ssr: ok
related: [useScrollReveal, vSparkle, MShape]
keywords: [reveal, scroll reveal, scroll animation, fade in on scroll, appear on scroll, entrance animation, stagger, cascade, spring, pojawianie przy przewijaniu, animacja wejścia, wjazd elementu, kaskada, opóźnienie, v-reveal]
sources:
  - "pkg:src/directives/vReveal.ts:1-57"
  - "pkg:src/composables/useScrollReveal.ts:6-112"
  - "pkg:src/plugin.ts:128"
  - "pkg:src/__tests__/useScrollReveal.test.ts:84-101"
  - "nuxt:dist/runtime/plugin.js:40"
  - "lib@9a05736:CHANGELOG.md:320"
  - "docs@51b7fdc:src/pages/directives/v-reveal.vue"
  - "https://m3.material.io/styles/motion/overview/how-it-works"
verified: { by: "d01-directives", at: "2026-11-27", method: "test-read" }
---

## Summary

`v-reveal` fades, slides or grows an element in as it scrolls into view, on M3 springs; items of a `v-for` that enter together cascade by `stagger`. It shares its engine (and options) with `useScrollReveal` (source: pkg:src/directives/vReveal.ts:2; pkg:src/composables/useScrollReveal.ts:40-44). Added in 1.2.0 (source: lib@9a05736:CHANGELOG.md:320).

## Usage

### When to use

- Calm entrance of cards, list items or sections below the fold on a content page.
- A staggered entrance for a list of tiles that appears in one batch.

### When not to use

- Anything above the fold or the main content of a work screen: the element is hidden at mount and shown only after the observer fires, so it flashes (inferred from source: pkg:src/composables/useScrollReveal.ts:107-112; pkg:src/directives/vReveal.ts:55-56).
- High-frequency operational and admin work screens where immediate visibility matters more than entrance motion (see the `motion` foundation).
- Elements whose `opacity` or `transform` you animate yourself (see Pitfalls).

### Value

`v-reveal` / `true` = fade up with defaults; `false` = off; an effect name string; or `ScrollRevealOptions` (source: pkg:src/directives/vReveal.ts:4-12). Options and defaults (source: pkg:src/composables/useScrollReveal.ts:8-27):

| Option | Values | Default |
|---|---|---|
| `effect` | `'fade-up' \| 'fade' \| 'scale' \| 'slide-left' \| 'slide-right'` | `'fade-up'` |
| `distance` | px for slide effects | 24 |
| `delay` | ms before start | 0 |
| `stagger` | extra ms per next element revealed in the same batch | 60 |
| `once` | reveal only the first time; `false` hides again after leaving | `true` |
| `threshold` | visible fraction 0..1 | 0.15 |
| `rootMargin` | like IntersectionObserver | `'0px'` |
| `scheme` | `'standard' \| 'expressive'` (a little bounce) | `'standard'` |
| `speed` | `'fast' \| 'default' \| 'slow'` | `'default'` |

## Behavior

- Elements with identical options (compared by `JSON.stringify`) share one `IntersectionObserver`, so a list cascades in document order among the elements that enter in the same observer batch (source: pkg:src/directives/vReveal.ts:14-21; pkg:src/composables/useScrollReveal.ts:85-100; pkg:src/__tests__/useScrollReveal.test.ts:85-96). Elements with different options never cascade together (inferred from source: pkg:src/directives/vReveal.ts:16-20).
- On observe the element is hidden with inline `opacity: 0` and a `transform`; on entry the inline styles are cleared and the spring samples play over it, so nothing jumps at the end (source: pkg:src/composables/useScrollReveal.ts:37-38; pkg:src/composables/useScrollReveal.ts:53-76).
- With `once: false` the element is hidden again after it leaves the viewport and replays on the next entry (source: pkg:src/composables/useScrollReveal.ts:99-101).
- An update re-arms the directive only when the normalized options really changed, so an inline object literal (a new object each render) is harmless (source: pkg:src/directives/vReveal.ts:46-51).
- Unmount unobserves the element and cancels its animation (source: pkg:src/directives/vReveal.ts:32-35; pkg:src/directives/vReveal.ts:52-54; pkg:src/composables/useScrollReveal.ts:113-116).

## Accessibility

- Off with reduced motion: when `prefers-reduced-motion` is set, or `IntersectionObserver` is missing, no observer is created and the element is simply visible (source: pkg:src/composables/useScrollReveal.ts:51; pkg:src/composables/useScrollReveal.ts:85-87; pkg:src/composables/useScrollReveal.ts:107-109).
- The reduced-motion check runs once when an engine is created (per distinct option set); a change of the OS setting during the session does not affect existing engines (inferred from source: pkg:src/composables/useScrollReveal.ts:51; pkg:src/directives/vReveal.ts:15-21).
- Content is not removed from the accessibility tree while hidden (only opacity and transform change) (inferred from source: pkg:src/composables/useScrollReveal.ts:37-38).

## SSR / Nuxt

- `getSSRProps` returns nothing: the server renders the element as is and it is hidden only after mounting in the browser, so content never stays invisible without JavaScript (source: pkg:src/directives/vReveal.ts:55-56; docs@51b7fdc:src/pages/directives/v-reveal.vue).
- Consequence: server-rendered content can show for a moment before it hides and animates in; do not use above the fold (inferred from source: pkg:src/directives/vReveal.ts:55-56).
- In Nuxt `v-reveal` is registered globally by the module's plugin; no import (source: nuxt:dist/runtime/plugin.js:40; pkg:src/plugin.ts:128).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { vReveal } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <section v-reveal class="rounded-xl bg-surface-container p-6">
    <h2 class="text-headline-small text-on-surface">Raport miesięczny</h2>
  </section>
</template>
```

### Typical: staggered list

```vue
<script setup lang="ts">
import { vReveal } from '@m3ui-vue/m3ui-vue'

defineProps<{ items: { id: string, title: string }[] }>()
</script>

<template>
  <ul class="flex flex-col gap-2 overflow-x-hidden">
    <li
      v-for="item in items"
      :key="item.id"
      v-reveal="{ effect: 'slide-left', stagger: 50 }"
      class="rounded-lg bg-surface-container-high px-4 py-3 text-body-large text-on-surface"
    >
      {{ item.title }}
    </li>
  </ul>
</template>
```

### Advanced: repeat on every entry, expressive springs

```vue
<script setup lang="ts">
import { vReveal, type ScrollRevealOptions } from '@m3ui-vue/m3ui-vue'

// Declared once, so the same options object is reused by every element.
const hero: ScrollRevealOptions = { effect: 'scale', scheme: 'expressive', speed: 'slow', once: false, threshold: 0.4 }
</script>

<template>
  <div v-reveal="hero" class="rounded-3xl bg-primary-container p-10 text-on-primary-container">
    <p class="text-display-small">Wszystko spakowane</p>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<template>
  <article v-reveal="'fade'" class="rounded-xl bg-surface-container p-6 text-on-surface">
    <slot />
  </article>
</template>
```

## Pitfalls

- It owns the element's inline `opacity` and `transform` while waiting and playing; do not animate those two on the same element (source: docs@51b7fdc:src/pages/directives/v-reveal.vue).
- `slide-left` / `slide-right` move elements sideways while entering; give the scrolling container `overflow-x-hidden` so no horizontal scrollbar flashes (source: docs@51b7fdc:src/pages/directives/v-reveal.vue; pkg:src/composables/useScrollReveal.ts:29-35).
- A tall element with `threshold` above the fraction of it that can ever be visible never reveals (inferred from source: pkg:src/composables/useScrollReveal.ts:19-20; pkg:src/composables/useScrollReveal.ts:103).

## Demo

https://m3ui.dev/directives/v-reveal (source: docs@51b7fdc:src/pages/directives/v-reveal.vue)
