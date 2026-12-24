---
name: fromHar
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [har, log, entries, array, mnetworkwaterfall]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/networkHar.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

HAR (`{ log: { entries } }` or the entries array) → entries for MNetworkWaterfall.

## Examples

### A page load

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MNetworkWaterfall } from '@m3ui-vue/m3ui-vue'
import { fromHar } from '@m3ui-vue/m3ui-vue'

// From a HAR file…
const entries = ref(fromHar(await (await fetch('/page-load.har')).json()))
// …or from the Resource Timing API of the page itself
const entries = ref(performance.getEntriesByType('resource').map((e, i) => ({
  id: i,
  url: e.name,
  type: e.initiatorType === 'fetch' || e.initiatorType === 'xmlhttprequest' ? 'fetch' : e.initiatorType === 'img' ? 'image' : e.initiatorType === 'link' ? 'stylesheet' : 'other',
  size: e.transferSize,
  start: e.startTime,
  timings: {
    dns: e.domainLookupEnd - e.domainLookupStart,
    connect: e.connectEnd - e.connectStart,
    ssl: e.secureConnectionStart ? e.connectEnd - e.secureConnectionStart : 0,
    wait: e.responseStart - e.requestStart,
    receive: e.responseEnd - e.responseStart,
  },
})))
</script>

<template>
  <MNetworkWaterfall
    v-model:selected="selected"
    v-model:sort="sort"
    :entries="entries"
    :markers="[{ time: 640, label: 'DOMContentLoaded' }, { time: 2380, label: 'Load' }]"
    height="420px"
  />
</template>
```
