---
name: createFormatter
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.3.0"
related: []
keywords: [create, formatter, formatters, language, vue, stores, workers, server]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useFormat.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Formatters for one language, without Vue: for stores, workers, the server.

## Examples

### Every formatter, in any language

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { createFormatter } from '@m3ui-vue/m3ui-vue'

const lang = ref('es')
const f = computed(() => createFormatter(lang.value))
// f.value.number(1234.5), f.value.money(1500, 'ARS'), f.value.relative(date)…
</script>

<template>
  <p v-for="row in rows" :key="row.call">{{ row.out }}</p>
</template>
```
