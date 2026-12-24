---
name: MCitedText
category: ai
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCitedText }
related: [MSourceList]
keywords: [cited, text, citation, markers, becomes, msourcecitation, source, preview, card, blank, lines, split]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MCitedText.vue"
  - "docs@e5c48b9:src/pages/components/ai/MCitedText.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Text with citation markers: each `[1]` (or `[1, 3]`) becomes an `MSourceCitation` for that source, with its preview card; blank lines split paragraphs. Not an M3 component. Use it on its own or in MAiMessage's `#content` slot (it works while the text streams in: a marker shows once its closing bracket arrives). A number with no source stays as text.

## Examples

### Streaming, with the sources in sync

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MCitedText, MSourceList } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MCitedText v-model:highlight="highlight" :text="text" :sources="sources" />
  <MSourceList :sources="sources" :highlight="highlight ?? undefined" variant="cards" />
</template>
```

### Chips

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MCitedText } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MCitedText :text="text" :sources="sources" variant="chip" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/ai/MCitedText.vue and https://m3ui.dev/components/ai/mcitedtext
