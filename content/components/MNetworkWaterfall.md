---
name: MNetworkWaterfall
category: devtools
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MNetworkWaterfall }
related: []
keywords: [network, waterfall, devtools, browser, devtools-style, log, row, per, request, name, status, type]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MNetworkWaterfall.vue"
  - "docs@e5c48b9:src/pages/components/devtools/MNetworkWaterfall.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A browser DevTools-style network log: one row per request with its name, status, type, size and time, plus a waterfall column where each request is a bar placed on a shared time ruler and split into its phases (queued, DNS, connect, TLS, waiting for the first byte, download) with DevTools' colors mapped to M3 roles. Click a header to sort, filter by type with the chips or by URL with the search, hover (or focus) a row for its timing breakdown, and mark moments like DOMContentLoaded and load with vertical lines. Rows are virtualized, so a log of thousands of requests stays fast, and columns drop away as its own width shrinks. Takes HAR timings as they are (`fromHar()` converts a whole HAR export). Not an M3 component.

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

### 5,000 requests

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MNetworkWaterfall } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MNetworkWaterfall :entries="entries" height="320px" :row-height="28" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/devtools/MNetworkWaterfall.vue and https://m3ui.dev/components/devtools/mnetworkwaterfall
