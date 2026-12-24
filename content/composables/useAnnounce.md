---
name: useAnnounce
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Announce }
ssr: ok
since: "2.3.0"
related: []
keywords: [announce, setup, composable, m3ui]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useAnnounce.ts"
  - "docs@e5c48b9:src/pages/composables/useAnnounce.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

`announce`, for a component's setup.

## Examples

### What a screen reader hears

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MButton, MSlider } from '@m3ui-vue/m3ui-vue'
import { useAnnounce } from '@m3ui-vue/m3ui-vue'

const { announce } = useAnnounce()
</script>

<template>
  <MSlider v-model="volume" @update:model-value="(v) => announce(`Volume ${v}%`)" />
  <MButton @click="announce('Link copied')">Copy link</MButton>
  <MButton @click="announce('Connection lost', { politeness: 'assertive' })">Lose connection</MButton>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/composables/useAnnounce.vue and https://m3ui.dev/composables/useannounce
