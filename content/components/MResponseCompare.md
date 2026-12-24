---
name: MResponseCompare
category: ai
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MResponseCompare }
related: [MSwitch]
keywords: [response, compare, two, responses, same, prompt, side, stacked, box, narrow, pick, better]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MResponseCompare.vue"
  - "docs@e5c48b9:src/pages/components/ai/MResponseCompare.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Two or more AI responses to the same prompt side by side (stacked when its own box is narrow), to pick the better one, as in a model arena or an "Which response do you prefer?" feedback step. Not an M3 component (built from M3 pieces). `diff` highlights the words each response has that the first one doesn't (and, in the first, the words the second doesn't); `ratable` adds stars under each. The picked one gets a primary outline and a filled button.

## Examples

### Which response do you prefer?

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MResponseCompare, MSwitch } from '@m3ui-vue/m3ui-vue'
const responses = [
  { id: 'a', model: 'Lumen Flash', content: 'Use a computed property when…', meta: '0.8 s · 58 tokens' },
  { id: 'b', model: 'Lumen Reasoning', content: 'Use a computed property when…', meta: '3.4 s · 64 tokens' },
]
const winner = ref(null)
</script>

<template>
  <MSwitch v-model="diff" label="Highlight differences" />
  <MResponseCompare v-model="winner" :responses="responses" :diff="diff" @select="(r) => sendFeedback(r.id)" />
</template>
```

### Three drafts, rated

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MResponseCompare } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MResponseCompare v-model="tone" v-model:ratings="ratings" :responses="drafts" ratable :min-column-width="220" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/ai/MResponseCompare.vue and https://m3ui.dev/components/ai/mresponsecompare
