---
name: announce
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.17.0"
related: []
keywords: [announce, screen, readers, read, message]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useAnnounce.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Has screen readers read `message`. Safe to call anywhere: outside components, and on the server (it does nothing)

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
