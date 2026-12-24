---
name: MSourceList
category: ai
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSourceList }
related: []
keywords: [source, list, sources, answer, drew, numbered, msourcecitation, markers]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MSourceList.vue"
  - "docs@e5c48b9:src/pages/components/ai/MSourceList.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The sources an AI answer drew on, numbered like its `MSourceCitation` markers. Not an M3 component (built from M3 pieces). `list` stacks them (site, title, snippet); `cards` lays them out as a row of small cards that scrolls sideways, as answer engines show them above or under a reply. Each opens its page in a new tab.

## Examples

### List

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MSourceList } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MSourceList :sources="sources" :highlight="3" @open="(source, index) => …" />
</template>
```

### Cards

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MSourceList } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MSourceList :sources="sources" variant="cards" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/ai/MSourceList.vue and https://m3ui.dev/components/ai/msourcelist
