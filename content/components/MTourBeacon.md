---
name: MTourBeacon
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTourBeacon }
related: [MButton, MIconButton]
keywords: [tour, beacon, utility, pulsing, dot, something, new, explains, who, asks, nothing, opens]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MTourBeacon.vue"
  - "docs@e5c48b9:src/pages/components/utility/MTourBeacon.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A pulsing dot on something new, that explains it only to who asks: nothing opens until it's clicked, and once read it's gone for good (remembered by `id`, with the tours of `useTour()`). Wraps the element it's about.

## Examples

### What's New

```vue
<script setup lang="ts">
import { MButton, MIconButton, MTourBeacon } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MTourBeacon id="export-pdf" title="Export to PDF" content="Reports can now be saved as PDF, with your logo.">
    <MButton variant="tonal" icon="download">Export</MButton>
  </MTourBeacon>
  <MTourBeacon id="share-links" title="Share links" content="Anyone with the link can read it." color="primary">
    <MIconButton icon="share" label="Share" />
  </MTourBeacon>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/utility/MTourBeacon.vue and https://m3ui.dev/components/utility/mtourbeacon
