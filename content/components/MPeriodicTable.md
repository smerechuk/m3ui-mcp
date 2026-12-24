---
name: MPeriodicTable
category: education
entry: "@m3ui-vue/m3ui-vue/science"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MPeriodicTable }
related: [MSegmentedButton]
keywords: [periodic, table, education, all, elements, layout, lanthanides, actinides, two, rows, colored, category]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MPeriodicTable.vue"
  - "docs@e5c48b9:src/pages/components/education/MPeriodicTable.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The periodic table: all 118 elements in the 18-column layout with the lanthanides and actinides in their own two rows, colored by category or as a heat map of a numeric property (mass, electronegativity, radius, ionization energy, electron affinity, melting / boiling point, density, year of discovery) on an M3 tonal ramp. Selecting an element shows it large in the gap above the transition metals and, below the table, a card with everything known about it. Search by name (in the app's language), symbol or number; the legend's categories filter. Arrow keys move through the cells, Home / End along a row. The table scrolls sideways when its box is narrower than it. Data is loaded on demand (PubChem's table, about 5 KB gzipped, and the element names for the app's language from Wikidata): nothing ships with the component. From the `/science` entry point. Not an M3 spec component.

## Examples

### Explorer

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPeriodicTable, type ElementProperty } from '@m3ui-vue/m3ui-vue/science'

const selected = ref<number | null>(26)
const colorBy = ref<'category' | ElementProperty>('category')
</script>

<template>
  <MPeriodicTable v-model="selected" v-model:color-by="colorBy" class="w-full" />
</template>
```

### Periodic Trends

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSegmentedButton } from '@m3ui-vue/m3ui-vue'
import { MPeriodicTable, type ElementProperty } from '@m3ui-vue/m3ui-vue/science'

const trend = ref<ElementProperty>('electronegativity')
const trends = [
  { value: 'electronegativity', label: 'Electronegativity' },
  { value: 'radius', label: 'Radius' },
  { value: 'ionization', label: 'Ionization' },
  { value: 'melting', label: 'Melting point' },
  { value: 'year', label: 'Discovered' },
]
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <MSegmentedButton v-model="trend" :options="trends" />
    <MPeriodicTable :color-by="trend" :toolbar="false" :details="false" :inset="false" class="w-full" />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/education/MPeriodicTable.vue and https://m3ui.dev/components/education/mperiodictable
