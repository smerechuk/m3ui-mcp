---
name: MAppBarColumn
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MAppBarColumn }
related: [MSlider, MToolbar]
keywords: [app, bar, column, navigation, actions, collapses, what, doesn, fit, height, overflow, menu]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MAppBarColumn.vue"
  - "docs@e5c48b9:src/pages/components/navigation/MAppBarColumn.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A column of app bar actions that collapses what doesn't fit its height into a ⋮ overflow menu (M3 Expressive `AppBarColumn`), for a vertical toolbar or a rail. MAppBarRow stacked top to bottom: same items, slots and events.

## Examples

### Vertical floating toolbar

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MToolbar, MAppBarColumn, MSlider, type AppBarRowItem } from '@m3ui-vue/m3ui-vue'

const maxHeight = ref(300)
const tools: AppBarRowItem[] = [
  { icon: 'edit', label: 'Draw' },
  { icon: 'ink_eraser', label: 'Erase' },
  { icon: 'shapes', label: 'Shapes' },
  { icon: 'text_fields', label: 'Text' },
  { icon: 'image', label: 'Image' },
  { icon: 'undo', label: 'Undo' },
  { icon: 'redo', label: 'Redo' },
]
</script>

<template>
  <div class="flex w-full items-start gap-8">
    <MToolbar variant="floating" orientation="vertical">
      <MAppBarColumn :items="tools" :style="{ maxHeight: `${maxHeight}px` }" />
    </MToolbar>
    <div class="flex-1">
      <p class="mb-2 text-label-large">Max height: {{ maxHeight }}px</p>
      <MSlider v-model="maxHeight" :min="96" :max="320" :step="8" />
    </div>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/navigation/MAppBarColumn.vue and https://m3ui.dev/components/navigation/mappbarcolumn
