---
name: useTour
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Tour }
ssr: ok
since: "2.4.0"
related: []
keywords: [tour, starts, drives, app, tours, usetour, start, welcome]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useTour.ts"
  - "docs@e5c48b9:src/pages/composables/useTour.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Starts and drives the app's tours from any component: `useTour().start('welcome')`. Tours are registered with `defineTour()` and shown by one `<MTourHost />` in App.vue. What the user has seen is remembered.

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

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/composables/useTour.vue and https://m3ui.dev/composables/usetour
