---
name: mean
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [mean, math, exported, m3ui-vue, see, signature, types]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/stats.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Exported by @m3ui-vue/m3ui-vue/math: see its signature and types.

## Examples

### Currency, as a List

```vue
<script setup lang="ts">
import { MStatsSummary } from '@m3ui-vue/m3ui-vue/math'

const tickets = [18.5, 22.0, 24.75, 31.2, 19.9, 45.0, 27.3, 22.0, 38.6, 26.4]
</script>

<template>
  <MStatsSummary
    :data="tickets"
    variant="list"
    :stats="['n', 'sum', 'mean', 'median', 'range', 'sd']"
    :format="{ style: 'currency', currency: 'EUR' }"
    locale="de-DE"
    class="max-w-sm"
  />
</template>
```
