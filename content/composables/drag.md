---
name: drag
kind: function
entry: "@m3ui-vue/m3ui-vue/testing"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "0.6.2"
related: []
keywords: [drag, testing, press, moves, release, pointerdown, element, pointermove, pointerup, window, where, library]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/testing.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A press, moves and release: `pointerdown` on the element, `pointermove`/`pointerup` on `window` (where the library listens once a drag starts), and/or TouchEvents on the element. Ends with Vue's next tick.

## Examples

### Basic Bottom Sheet

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MBottomSheet } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
</script>

<template>
  <MButton @click="open = true">Open Bottom Sheet</MButton>
  <MBottomSheet v-model="open" title="Example Sheet">
    <p class="text-body-medium text-on-surface-variant">
      This is a basic bottom sheet. You can drag the handle bar at the top to dismiss it,
      or tap the scrim behind it.
    </p>
  </MBottomSheet>
</template>
```

### Interactive Scrollbar

```vue
<script setup lang="ts">
import { MScrollable, MCard, MText } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MCard variant="outlined" class="w-full max-w-md overflow-hidden">
    <MScrollable max-height="220px" scrollbar="interactive">
      <div class="space-y-3 p-3 pe-5">
        <MText v-for="i in 30" :key="i" variant="body-small" color="on-surface-variant">Paragraph {{ i }}: drag the scrollbar's thumb, or press anywhere on its track.</MText>
      </div>
    </MScrollable>
  </MCard>
</template>
```
