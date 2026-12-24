---
name: useUnits
kind: composable
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: true, name: useM3Units }
ssr: ok
since: "2.1.0"
related: []
keywords: [units, math, unit, conversion, formatting, app, language, lengths, masses, volumes, temperatures, times]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useUnits.ts"
  - "docs@e5c48b9:src/pages/composables/useUnits.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Unit conversion with formatting in the app's language: lengths, masses, volumes, temperatures, times, speeds, areas and data sizes. The engine (`convertUnit`, `formatUnit`, `bestUnit`, `parseQuantity`) is plain functions exported beside it; this composable binds them to the app's locale. ```ts const { convert, format, formatAs, best } = useUnits() convert(10, 'km', 'mi') // 6.21371… formatAs(72, 'degF', 'degC') // "22.22°C" format(best(1500, 'm')) // "1.5 km" ```.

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

### Best Unit and Parsing

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MTextField } from '@m3ui-vue/m3ui-vue'
import { useUnits } from '@m3ui-vue/m3ui-vue/math'

const { format, formatAs, best, parse } = useUnits()
const sizes = [512, 48_000, 3_500_000, 7.2e9, 1.5e12]
const typed = ref('72 °F')
const parsed = computed(() => parse(typed.value))
</script>

<template>
  <li v-for="b in sizes">{{ b }} B = {{ format(best(b, 'B')) }}</li>
  <MTextField v-model="typed" label="Temperature" />
  <p>{{ formatAs(parsed.value, parsed.unit, 'degC') }}</p>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/composables/useUnits.vue and https://m3ui.dev/composables/useunits
