---
name: vSkeleton
directive: v-skeleton
entry: "@m3ui-vue/m3ui-vue"
globallyRegistered: true
ssr: ok
related: [MSkeleton, MProgressBar, MLoadingIndicator, MCard, MAvatar]
keywords: [skeleton, loading placeholder, loading state, shimmer, pulse, wave, aria-busy, content placeholder, skeleton screen, szkielet ładowania, placeholder ładowania, stan ładowania, animacja fali, ładowanie danych, v-skeleton]
sources:
  - "pkg:src/directives/vSkeleton.ts:1-87"
  - "pkg:src/styles/theme.css:453-488"
  - "pkg:src/plugin.ts:151"
  - "pkg:src/__tests__/vSkeleton.test.ts:13-48"
  - "nuxt:dist/runtime/plugin.js:40"
  - "lib@63e26b0:CHANGELOG.md:474"
  - "lib@63e26b0:CHANGELOG.md:481"
  - "docs@a6d865f:src/pages/directives/v-skeleton.vue"
verified: { by: "d01-directives", at: "2026-11-27", method: "test-read" }
---

## Summary

`v-skeleton` turns a real element into its own loading placeholder while a flag is true: it keeps its size and corners, hides its content (which still sizes it), takes `MSkeleton`'s tint and animation, ignores the pointer and becomes `aria-busy` (source: pkg:src/directives/vSkeleton.ts:59-66). Added in 1.2.0 (source: lib@63e26b0:CHANGELOG.md:474).

## Usage

### When to use

- Data-bound cards, rows, text lines and avatars whose layout is known before the data arrives, so the real element can be the placeholder and the layout does not shift.

### When not to use

- Placeholders with no real element behind them (a list of N fake rows before any data exists): use `MSkeleton` (source: docs@a6d865f:src/pages/directives/v-skeleton.vue).
- Long operations with known progress: use a progress indicator (`MProgressBar`).

### Value

`v-skeleton="loading"` (boolean; `null` / `undefined` count as not loading) or `{ loading?, animation? }` with `animation` `'pulse'` (default) | `'wave'` | `'none'` (source: pkg:src/directives/vSkeleton.ts:3-17).

## Behavior

- While loading the host gets `data-m3-skeleton="<animation>"` and `aria-busy="true"`; the look comes from `theme.css`, unlayered so it beats the element's own `bg-*`, `text-*`, `border-*` and `shadow-*` utilities: background `on-surface` at 10%, transparent border and text colour, no shadow, `pointer-events: none`, `user-select: none` (source: pkg:src/directives/vSkeleton.ts:28-32; pkg:src/styles/theme.css:453-462).
- Direct children keep their layout but become `visibility: hidden`: the content still sizes the placeholder. An empty element has no size, so give it stand-in text such as `{{ user?.name ?? 'Ładowanie' }}` or a size (source: pkg:src/styles/theme.css:463; pkg:src/__tests__/vSkeleton.test.ts:43-48; docs@a6d865f:src/pages/directives/v-skeleton.vue).
- `pulse` fades opacity to 50% and back over 2 s, `wave` adds a `.m3-skeleton-shimmer` span (appended as the last child) with a 1.8 s sweep, `none` is static (source: pkg:src/styles/theme.css:464-484; pkg:src/directives/vSkeleton.ts:33-46).
- `wave` makes a statically positioned host `position: relative` (only if it was not already positioned) and restores that when loading ends (source: pkg:src/directives/vSkeleton.ts:34-38; pkg:src/directives/vSkeleton.ts:53-56; pkg:src/__tests__/vSkeleton.test.ts:26-41).
- Corners come from the element: `rounded-full` on a line of text gives the pill of `MSkeleton`'s text variant (source: docs@a6d865f:src/pages/directives/v-skeleton.vue).
- When `loading` turns false everything is removed: attribute, `aria-busy`, shimmer, inline position (source: pkg:src/directives/vSkeleton.ts:49-57; pkg:src/__tests__/vSkeleton.test.ts:13-24).

## Accessibility

- `aria-busy="true"` marks the element while loading; the hidden content is not exposed while `visibility: hidden`, so the placeholder reads as busy, not as stand-in text (source: pkg:src/directives/vSkeleton.ts:32; pkg:src/styles/theme.css:463).
- Clearing removes `aria-busy` unconditionally; if you set it yourself on the same element it is lost (inferred from source: pkg:src/directives/vSkeleton.ts:51).
- The animations (`pulse`, `wave`) are stopped under `prefers-reduced-motion`; the tint still shows (source: pkg:src/styles/theme.css:485-487).
- Announce the end of loading yourself (a live region) where it matters; the directive does not (inferred from source: pkg:src/directives/vSkeleton.ts:28-47).

## SSR / Nuxt

- `getSSRProps` renders `data-m3-skeleton` and `aria-busy` on the server while loading, so an SSR page shows the placeholder before hydration; the wave's shimmer layer and positioning join on the client (source: pkg:src/directives/vSkeleton.ts:68-72; lib@63e26b0:CHANGELOG.md:481).
- Registered globally by the Nuxt module's plugin; no import (source: nuxt:dist/runtime/plugin.js:40; pkg:src/plugin.ts:151).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { vSkeleton } from '@m3ui-vue/m3ui-vue'

const loading = ref(true)
</script>

<template>
  <p v-skeleton="loading" class="w-48 rounded-full text-body-large text-on-surface">Ładowanie nazwy użytkownika</p>
</template>
```

### Typical: a card whose parts become placeholders

```vue
<script setup lang="ts">
import { vSkeleton } from '@m3ui-vue/m3ui-vue'

defineProps<{ loading: boolean, title?: string, detail?: string }>()
</script>

<template>
  <article class="flex flex-col gap-2 rounded-xl bg-surface-container p-4">
    <h3 v-skeleton="loading" class="w-2/3 rounded-full text-title-medium text-on-surface">{{ title ?? 'Tytuł zamówienia' }}</h3>
    <p v-skeleton="loading" class="w-full rounded-full text-body-medium text-on-surface-variant">{{ detail ?? 'Szczegóły zamówienia' }}</p>
  </article>
</template>
```

### Advanced: wave animation and a reserved size

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { vSkeleton } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ pending: boolean, src?: string }>()
const skeleton = computed(() => ({ loading: props.pending, animation: 'wave' as const }))
</script>

<template>
  <!-- no text to size it: reserve the size yourself -->
  <div v-skeleton="skeleton" class="size-24 overflow-hidden rounded-2xl">
    <img v-if="src" :src="src" alt="" class="size-full object-cover">
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const { data: report, status } = await useFetch<{ title: string }>('/api/report')
</script>

<template>
  <h2 v-skeleton="status === 'pending'" class="w-64 rounded-full text-headline-small text-on-surface">
    {{ report?.title ?? 'Ładowanie raportu' }}
  </h2>
</template>
```

### Scenario: order row while the sync is running

```vue
<script setup lang="ts">
import { vSkeleton } from '@m3ui-vue/m3ui-vue'

defineProps<{ loading: boolean, number?: string, status?: string }>()
</script>

<template>
  <div class="flex items-center justify-between gap-3 rounded-lg bg-surface-container px-4 py-3">
    <span v-skeleton="loading" class="w-32 rounded-full text-body-large text-on-surface">{{ number ?? 'Numer zamówienia' }}</span>
    <span v-skeleton="loading" class="max-w-40 truncate rounded-full text-label-large text-on-surface-variant" :title="status">{{ status ?? 'Status w Base' }}</span>
  </div>
</template>
```

## Pitfalls

- The content stays in the layout and in the DOM, only invisible: stand-in text is what sizes it (source: docs@a6d865f:src/pages/directives/v-skeleton.vue; pkg:src/__tests__/vSkeleton.test.ts:43-48).
- While loading, the element's background, text colour, border and shadow give way to the placeholder, and it ignores the pointer, so do not put the only control of a screen under `v-skeleton` (source: pkg:src/styles/theme.css:453-462).
- Inline text that should be only as wide as itself needs an inline element or a parent with `items-start`; a block `p` stretches (source: docs@a6d865f:src/pages/directives/v-skeleton.vue).
- Only direct children are hidden by the `> :not(.m3-skeleton-shimmer)` rule; descendants are hidden through inherited `visibility` unless they set their own (inferred from source: pkg:src/styles/theme.css:463).
- On a component the directive lands on the component's root element, and Vue ignores it when the component has more than one root (source: docs@a6d865f:src/pages/directives/v-skeleton.vue).

## Demo

https://m3ui.dev/directives/v-skeleton (source: docs@a6d865f:src/pages/directives/v-skeleton.vue)
