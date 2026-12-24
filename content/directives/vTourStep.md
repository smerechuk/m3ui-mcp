---
name: vTourStep
directive: v-tour-step
entry: "@m3ui-vue/m3ui-vue"
globallyRegistered: true
ssr: ok
related: []
keywords: [tour, step, names, element, tours, steps, point, name, target, new-order, instead, css]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/directives/vTourStep.ts"
  - "docs@e5c48b9:src/pages/directives/v-tour-step.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Names an element for tours, so steps point at it by name (`target: '@new-order'`) instead of with a CSS selector that a redesign breaks: `<MButton v-tour-step="'new-order'">`. The same as writing `data-tour="new-order"`. Several elements can share a name (the same action in a rail and in a bottom bar): the tour takes the one on screen. Registered globally as `v-tour-step` by `createM3UI()`; import `vTourStep` to use it without the plugin.

## Examples

### Basic

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MButton, MTour, vTourStep } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MButton v-tour-step="'new-order'" icon="add">New order</MButton>
  <MTour v-model="open" :steps="[{ target: '@new-order', title: 'Found by name' }]" />
</template>
```

### Branches

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MButton, MTour } from '@m3ui-vue/m3ui-vue'
const steps: TourStep[] = [
  { id: 'role', title: 'What do you do here?', content: 'The tour shows only what you will use.', choices: [
    { label: 'I wait tables', icon: 'room_service', next: 'tables' },
    { label: 'I run the register', icon: 'point_of_sale', next: 'payments' },
  ] },
  { id: 'tables', target: '@tables', title: 'Your tables', content: 'Tap one to take its order.', next: null },
  { id: 'payments', target: '@payments', title: 'Payments', content: 'Open bills wait for you here.', next: null },
]
</script>

<template>
  <MButton v-tour-step="'tables'">Tables</MButton>
  <MButton v-tour-step="'payments'">Payments</MButton>
  <MTour v-model="open" :steps="steps" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/directives/v-tour-step.vue and https://m3ui.dev/directives/v-tour-step
