---
name: vScrollElevation
directive: v-scroll-elevation
entry: "@m3ui-vue/m3ui-vue"
globallyRegistered: true
ssr: ok
related: [MAppBar, MAppLayout, vReveal, useScrollReveal]
keywords: [scroll elevation, scrolled app bar, top app bar on scroll, sticky header, scrolled container color, data-scrolled, header shadow on scroll, elewacja przy przewijaniu, nagłówek po przewinięciu, przyklejony nagłówek, pasek aplikacji, kolor po przewinięciu, v-scroll-elevation]
sources:
  - "pkg:src/directives/vScrollElevation.ts:1-116"
  - "pkg:src/plugin.ts:132"
  - "pkg:src/__tests__/vScrollElevation.test.ts:25-89"
  - "nuxt:dist/runtime/plugin.js:40"
  - "lib@9a05736:CHANGELOG.md:327"
  - "docs@51b7fdc:src/pages/directives/v-scroll-elevation.vue"
  - "https://m3.material.io/components/top-app-bar/overview"
verified: { by: "d01-directives", at: "2026-11-27", method: "test-read" }
---

## Summary

`v-scroll-elevation` marks your own header or toolbar while the content under it has scrolled, as M3's top app bar does: it takes the scrolled container colour (`surface-container`) and a `data-scrolled` attribute for your own styles (source: pkg:src/directives/vScrollElevation.ts:80-87). Added in 1.2.0 (source: lib@9a05736:CHANGELOG.md:327).

## Usage

### When to use

- A custom sticky header, toolbar or filter bar over a scrolling list or page.
- To add a shadow or border only while scrolled, through `data-scrolled:` variants (for example `data-scrolled:shadow-elevation-2`) (source: pkg:src/directives/vScrollElevation.ts:80-84).

### When not to use

- When `MAppBar` already gives you the behaviour you need: use the component (see `MAppBar`).

### Value

`v-scroll-elevation` / `true` = follow the window; `false` = off; a CSS selector string (the scrolling element); or `{ target?, threshold?, color?, onChange?, disabled? }` (source: pkg:src/directives/vScrollElevation.ts:3-31):

- `target`: an element, a selector, or `window` (when the key is left out). A template ref that is still empty waits for its element instead of following the window.
- `threshold`: px the content must scroll before "scrolled" (default 0: any scroll).
- `color`: any CSS colour or token while scrolled; default `var(--color-surface-container)`; `false` changes no colour.
- `onChange(scrolled)`: called when the state flips.
- `disabled`: stops following and clears the state.

## Behavior

- Scrolled means `scrollTop` (or `scrollY` for the window) is strictly greater than `threshold` (source: pkg:src/directives/vScrollElevation.ts:52-54; pkg:src/directives/vScrollElevation.ts:95).
- While scrolled the element gets inline `background-color` (so it beats a `bg-*` class and gives the colour back at the top) and `data-scrolled=""`; both are removed at the top (source: pkg:src/directives/vScrollElevation.ts:56-61; pkg:src/__tests__/vScrollElevation.test.ts:26-40).
- `onChange` fires only when the state changes (source: pkg:src/directives/vScrollElevation.ts:62-65; pkg:src/__tests__/vScrollElevation.test.ts:26-40).
- It starts in the right state: on attach it evaluates the current scroll position, so an already-scrolled target starts scrolled (source: pkg:src/directives/vScrollElevation.ts:68-77; pkg:src/__tests__/vScrollElevation.test.ts:59-74).
- The scroll listener is passive and is removed when `disabled`, when the target changes, and on unmount; unmount also clears the colour and attribute (source: pkg:src/directives/vScrollElevation.ts:68-78; pkg:src/directives/vScrollElevation.ts:109-114).
- A selector or template ref that resolves only later is picked up on the next update (re-render) of the host component (source: pkg:src/directives/vScrollElevation.ts:101-108; pkg:src/__tests__/vScrollElevation.test.ts:75-89).
- Nothing animates by itself: add `transition-colors` for a fade (source: pkg:src/directives/vScrollElevation.ts:84).

## Accessibility

- Visual only: no ARIA changes (inferred from source: pkg:src/directives/vScrollElevation.ts:56-61).
- Keep text on the header contrasting with both the default and the scrolled colour (`surface-container` against your normal background); pick `color` accordingly (inferred from source: pkg:src/directives/vScrollElevation.ts:33; pkg:src/directives/vScrollElevation.ts:57-59).

## SSR / Nuxt

- Works in `mounted` only; the server renders the unscrolled header (source: pkg:src/directives/vScrollElevation.ts:89-100).
- With no `target` key the window is used only when `window` exists (source: pkg:src/directives/vScrollElevation.ts:44-45).
- Registered globally by the Nuxt module's plugin; no import (source: nuxt:dist/runtime/plugin.js:40; pkg:src/plugin.ts:132).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { vScrollElevation } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <header v-scroll-elevation class="sticky top-0 z-10 bg-surface px-4 py-3 text-title-large text-on-surface transition-colors">
    Zamówienia
  </header>
</template>
```

### Typical: scrolling list with its own container

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { vScrollElevation } from '@m3ui-vue/m3ui-vue'

defineProps<{ rows: { id: string, label: string }[] }>()

const list = ref<HTMLElement>()
</script>

<template>
  <div class="flex h-full flex-col">
    <header
      v-scroll-elevation="{ target: list, threshold: 8 }"
      class="bg-surface px-4 py-3 text-title-large text-on-surface transition-colors"
    >
      Lista
    </header>
    <div ref="list" class="flex-1 overflow-y-auto">
      <p v-for="row in rows" :key="row.id" class="px-4 py-3 text-body-large text-on-surface">{{ row.label }}</p>
    </div>
  </div>
</template>
```

### Advanced: shadow instead of colour, and a callback

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { vScrollElevation } from '@m3ui-vue/m3ui-vue'

defineEmits<{ top: [] }>()

const scrolled = ref(false)
</script>

<template>
  <header
    v-scroll-elevation="{ color: false, onChange: (v: boolean) => (scrolled = v) }"
    class="sticky top-0 z-10 bg-surface px-4 py-3 text-title-large text-on-surface transition-shadow data-scrolled:shadow-elevation-2"
  >
    <span>Raporty</span>
    <button v-if="scrolled" type="button" class="ml-4 text-label-large text-primary" @click="$emit('top')">Wróć na górę</button>
  </header>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<template>
  <header v-scroll-elevation class="sticky top-0 z-10 bg-surface px-4 py-3 text-on-surface transition-colors">
    <slot />
  </header>
</template>
```

## Pitfalls

- M3 changes only the colour on scroll (no shadow); add a shadow yourself through `data-scrolled:` if your design wants it (source: docs@51b7fdc:src/pages/directives/v-scroll-elevation.vue).
- The inline colour wins over the element's own `bg-*`; a transparent header becomes opaque while scrolled unless `color: false` (source: pkg:src/directives/vScrollElevation.ts:58-59).
- Pass the scrolling element, not the header, as `target`; with the default it follows the window, so a header over an `overflow-y-auto` container never changes (inferred from source: pkg:src/directives/vScrollElevation.ts:44-46; pkg:src/directives/vScrollElevation.ts:94-96).
- A selector that matches nothing at mount means no following until a later update re-resolves it (source: pkg:src/directives/vScrollElevation.ts:44-50; pkg:src/directives/vScrollElevation.ts:101-108).
- On a component the directive lands on the component's root element, and Vue ignores it when the component has more than one root (source: docs@51b7fdc:src/pages/directives/v-scroll-elevation.vue).

## Demo

https://m3ui.dev/directives/v-scroll-elevation (source: docs@51b7fdc:src/pages/directives/v-scroll-elevation.vue)
