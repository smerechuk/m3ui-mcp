---
name: vScrollbar
directive: v-scrollbar
entry: "@m3ui-vue/m3ui-vue"
globallyRegistered: true
ssr: ok
related: []
keywords: [scrollbar, replaces, scroll, container, thin, scrolling, fades, out, after, compose, modifier, noninteractivescrollbar]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/directives/vScrollbar.ts"
  - "docs@e5c48b9:src/pages/directives/v-scrollbar.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Replaces a scroll container's own scrollbar with M3's: the thin one that shows while scrolling and fades out after (Compose's `Modifier.nonInteractiveScrollbar`), or with `'interactive'` the 8dp one whose thumb you can drag and whose track you can press to jump (`Modifier.interactiveScrollbar`). Put it on the element that scrolls (`overflow-auto`); it follows the axes that element scrolls on, the page's direction (the vertical one sits on the left in right-to-left), and its size as content changes. Wheel, touch and keyboard scrolling stay the browser's. Options: `{ mode, direction, fade, thickness, thumbMinLength, thumbMaxLengthFraction, fadeDelay, fadeDuration, mainAxisInset, crossAxisInset, thumbColor, trackColor, colors, thumbState, onThumbInteraction, disabled }`: `thumbColor` is one color with M3's opacities per state, `colors` Compose's per-state `InteractiveScrollbarColors`, `onThumbInteraction` / `thumbState` its `thumbInteractionSource` (observe the thumb's hover, press and drag; drive its look). Not for elements that can't hold children (`<textarea>`). Registered globally as `v-scrollbar` by `createM3UI()`; import `vScrollbar` to use it without the plugin.

## Examples

### Interactive

```vue
<script setup lang="ts">
import { vScrollbar } from '@m3ui-vue/m3ui-vue'

const messages = Array.from({ length: 30 }, (_, i) => ({
  from: ['Ada', 'Grace', 'Alan', 'Linus', 'Margaret', 'Dennis'][i % 6]!,
  text: ['Lunch tomorrow?', 'Draft attached', 'Build is green', 'Re: the release', 'Photos from Saturday', 'Quick question'][i % 6]!,
}))
</script>

<template>
  <ul v-scrollbar="'interactive'" class="h-72 w-full max-w-md overflow-y-auto rounded-xl border border-outline-variant bg-surface">
    <li v-for="(m, i) in messages" :key="i" class="px-4 py-3 text-body-large">{{ i + 1 }}. {{ m.text }}</li>
  </ul>
</template>
```

### Horizontal

```vue
<script setup lang="ts">
import { vScrollbar } from '@m3ui-vue/m3ui-vue'

const photos = Array.from({ length: 16 }, (_, i) => i)
</script>

<template>
  <div v-scrollbar="'interactive'" class="flex w-full max-w-xl gap-3 overflow-x-auto overflow-y-hidden pb-4">
    <div
      v-for="i in photos"
      :key="i"
      class="flex h-28 w-40 shrink-0 items-center justify-center rounded-lg bg-secondary-container text-title-medium text-on-secondary-container"
    >
      {{ i + 1 }}
    </div>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/directives/v-scrollbar.vue and https://m3ui.dev/directives/v-scrollbar
