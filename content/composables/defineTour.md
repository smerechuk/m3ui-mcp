---
name: defineTour
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.4.0"
related: []
keywords: [define, tour, registers, once, module, app, definetour, welcome, steps, returns]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useTour.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Registers a tour (once, in a module of the app: `defineTour({ id: 'welcome', steps: [...] })`) and returns it. Defining an id again replaces it.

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
