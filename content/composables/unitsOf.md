---
name: unitsOf
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [units, math, category, order, table]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/units.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The units of a category, in the order of the table.

## Examples

### Converter

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSelect, MTextField } from '@m3ui-vue/m3ui-vue'
import { useUnits } from '@m3ui-vue/m3ui-vue/math'

const { formatAs, unitsOf, categories } = useUnits()
const category = ref('length')
const from = ref('km')
const to = ref('mi')
const amount = ref('10')
const unitOptions = computed(() => unitsOf(category.value).map((u) => ({ label: u.symbol, value: u.id })))
const result = computed(() => formatAs(Number(amount.value), from.value, to.value, { unitDisplay: 'long' }))
</script>

<template>
  <MSelect v-model="category" label="Category" :options="categories.map((c) => ({ label: c, value: c }))" />
  <MTextField v-model="amount" label="Amount" type="number" />
  <MSelect v-model="from" label="From" :options="unitOptions" />
  <MSelect v-model="to" label="To" :options="unitOptions" />
  <p>{{ result }}</p>
</template>
```
