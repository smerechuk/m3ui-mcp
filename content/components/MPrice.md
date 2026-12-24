---
name: MPrice
category: commerce
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.2.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MPrice }
related: [MButton]
keywords: [price, commerce, amount, app, language, given, currency, optionally, previous, struck, discount, chip]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MPrice.vue"
  - "docs@e5c48b9:src/pages/components/commerce/MPrice.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A price: the amount in the app's language and the given currency, optionally the previous price struck through with the discount as a chip, a unit (`/kg`, `/month`), the cents raised small, and "Free" for 0. It can roll to a new amount (`animated`, for totals that change). Every commerce component draws its prices with it, so `createM3UI({ defaults: { MPrice: { currency: 'ARS' } } })` sets the currency of a whole store. Not an M3 spec component: built from the type scale and a tertiary chip.

## Examples

### Prices

```vue
<script setup lang="ts">
import { MPrice } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex flex-col gap-4">
    <MPrice :value="18" currency="USD" />
    <MPrice :value="32" :compare-at="40" currency="USD" />
    <MPrice :value="59" :compare-at="79" currency="EUR" discount="amount" />
    <MPrice :value="129" :compare-at="159" currency="EUR" layout="stacked" size="lg" />
    <MPrice :value="4.2" currency="EUR" unit="/kg" />
    <MPrice :value="19.99" currency="USD" superscript size="xl" />
    <MPrice :value="0" currency="USD" free />
  </div>
</template>
```

### A Total That Rolls

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPrice, MButton } from '@m3ui-vue/m3ui-vue'

const total = ref(1249.5)
</script>

<template>
  <div class="flex items-center gap-4">
    <MPrice :value="total" currency="EUR" size="xl" animated />
    <MButton variant="tonal" icon="add" @click="total += 37.25">Add</MButton>
    <MButton variant="text" icon="remove" @click="total = Math.max(0, total - 37.25)">Take off</MButton>
  </div>
</template>
```

### Currencies and the Local $

```vue
<script setup lang="ts">
import { MPrice } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex flex-col gap-3">
    <MPrice :value="15000" currency="ARS" />
    <MPrice :value="15000" currency="ARS" currency-display="narrowSymbol" trim-zeros />
    <MPrice :value="15000" currency="MXN" />
    <MPrice :value="15000" currency="JPY" />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/commerce/MPrice.vue and https://m3ui.dev/components/commerce/mprice
