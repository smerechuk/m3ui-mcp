---
name: MTokenMeter
category: ai
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTokenMeter }
related: []
keywords: [token, meter, how, full, model, context, window]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MTokenMeter.vue"
  - "docs@e5c48b9:src/pages/components/ai/MTokenMeter.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

How full a model's context window is. Not an M3 component (built from M3 pieces). Pass `limit` and either the `segments` it's made of (system prompt, history, attachments, room kept for the output, each in its own color) or just `used`. The `bar` variant is an MMeterGroup with a legend; the `ring` variant is a compact MCircleProgressBar with the percentage, for a composer's toolbar, that opens the breakdown in a rich tooltip on hover, focus or tap. Past `warnAt` the summary turns to the error color with a warning, and past the limit it says by how much. Numbers are compact and localized (`45K of 200K tokens`).

## Examples

### A conversation filling up

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MTokenMeter } from '@m3ui-vue/m3ui-vue'
const segments = computed(() => [
  { key: 'system', tokens: 1_400 },
  { key: 'history', tokens: turns.value * 1_850 },
  { key: 'attachments', tokens: files.value * 3_200 },
  { key: 'output', tokens: 4_096 }, // room kept for the reply
])
</script>

<template>
  <MTokenMeter :limit="limit" :segments="segments" label="Context window" />
  <MTokenMeter :limit="limit" :segments="segments" variant="ring" label="Context window" />
</template>
```

### Just a number

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MTokenMeter } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MTokenMeter :limit="200_000" :used="used" size="md" label="Project memory" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/ai/MTokenMeter.vue and https://m3ui.dev/components/ai/mtokenmeter
