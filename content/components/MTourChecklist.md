---
name: MTourChecklist
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTourChecklist }
related: []
keywords: [tour, checklist, utility, getting, started, card, things, learn, how, many, done, starting]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MTourChecklist.vue"
  - "docs@e5c48b9:src/pages/components/utility/MTourChecklist.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

"Getting started": a card with the things to learn and how many are done, each one starting its own short tour, so the user picks what and when instead of sitting through everything at once. Progress is what `useTour()` remembers.

## Examples

### Getting Started

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MTourChecklist } from '@m3ui-vue/m3ui-vue'
const items = computed(() => [
  // Each id is a tour registered with defineTour()
  { id: 'docs-search', title: 'Find a component', description: 'A two-step tutorial', icon: 'search' },
  { id: 'docs-pages', title: 'Visit three pages', description: 'A tour across routes', icon: 'route' },
  // The app knows whether this one is done
  { id: 'invite', title: 'Invite your team', icon: 'group_add', done: invited.value },
])
</script>

<template>
  <MTourChecklist
    :items="items"
    description="Pick what you want to learn first."
    @select="(item) => item.id === 'invite' && (invited = true)"
    @complete="fire()"
  />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/utility/MTourChecklist.vue and https://m3ui.dev/components/utility/mtourchecklist
