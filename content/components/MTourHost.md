---
name: MTourHost
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTourHost }
related: [MButton]
keywords: [tour, host, undocumented, tours, started, usetour]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MTourHost.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Shows the tours started with `useTour()`. Put one in App.vue, outside the router view, so a tour goes on while the pages change. It also resumes a tour cut by a page reload, and starts the ones defined with `auto` when they won't interrupt: nothing open, nobody typing, a pause in the activity, one per visit. Any other attribute is a prop of `MTour`, for every tour (`compact-layout`, `mascot`, `navigate`…); a tour's own `props` win. Its slots are MTour's.

## Examples

### Start, Pause, Remember

```vue
<script setup lang="ts">
import { MButton, MTourHost } from '@m3ui-vue/m3ui-vue'
// tours.ts, imported once in main.ts
import { defineTour } from '@m3ui-vue/m3ui-vue'

defineTour({
  id: 'welcome',
  auto: true,   // once, on its own, for who hasn't seen it
  version: 1,   // change it to show the tour again
  steps: [
    { route: '/orders', target: '@new-order', title: 'New order', content: 'Everything starts here.' },
    { route: '/tables', target: '@floor', title: 'Your tables' },
  ],
})

// Any component
import { useTour } from '@m3ui-vue/m3ui-vue'
const tour = useTour()
</script>

<template>
  <!-- App.vue: one host, outside the router view -->
  <MTourHost />
  <RouterView />

  <!-- Any component -->
  <MButton @click="tour.start('welcome')">Show me around</MButton>
</template>
```

## Demo

- No docs page of its own.
