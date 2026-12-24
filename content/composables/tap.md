---
name: tap
kind: function
entry: "@m3ui-vue/m3ui-vue/testing"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "0.8.2"
related: []
keywords: [tap, testing, click, movement, element, center]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/testing.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A tap or click without movement, at the element's center (or `at`).

## Examples

### A Like Button

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, useReactions } from '@m3ui-vue/m3ui-vue'

const { react } = useReactions()

// A like that counts and floats a heart on each tap
const likes = ref(128)
function like(e: MouseEvent) {
  likes.value++
  react(e.currentTarget as Element, { icon: 'favorite', color: '#e91e63' })
}
</script>

<template>
  <MButton variant="tonal" icon="favorite" @click="like">{{ likes }}</MButton>
</template>
```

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
