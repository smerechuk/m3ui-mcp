---
name: MThinking
category: ai
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MThinking }
related: []
keywords: [thinking, model, reasoning, collapsed, line, shimmer, runs, thought, once, done, opening, text]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MThinking.vue"
  - "docs@e5c48b9:src/pages/components/ai/MThinking.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

An AI model's reasoning, collapsed to one line: "Thinking…" with a shimmer while it runs, "Thought for 12s" once it's done, opening to the reasoning text. Not an M3 component (built from M3 pieces). The duration is measured from when `status` turns `running` until it changes, unless you pass `duration`.

## Examples

### Thinking, then done

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MThinking } from '@m3ui-vue/m3ui-vue'

const status = ref<'running' | 'done'>('running')
const content = ref('')
const open = ref(false)
// append reasoning chunks to content, then status.value = 'done'
</script>

<template>
  <MThinking v-model:open="open" :status="status" :content="content" />
  <MThinking :duration="83000" content="Given duration: no timing needed." />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/ai/MThinking.vue and https://m3ui.dev/components/ai/mthinking
