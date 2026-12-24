---
name: MCartItem
category: commerce
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.2.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCartItem }
related: []
keywords: [cart, item, commerce, line, product, thumbnail, name, chosen, options, blue, quantity, stepper]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MCartItem.vue"
  - "docs@e5c48b9:src/pages/components/commerce/MCartItem.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A line of a cart: the product's thumbnail, name and chosen options ("M · Blue"), a quantity stepper, and the line's total, which rolls to its new amount as the quantity changes, with the unit price below it when there are several. A remove button and an optional "Save for later". `readonly` shows the quantity as text, for an order review. Not an M3 spec component: a list-item-like row with MQuantityStepper and MPrice. Put it in your own list (`<li>`).

## Examples

### A Cart

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { ref } from 'vue'
import { MCartItem } from '@m3ui-vue/m3ui-vue'
import { products } from './products'

const lines = ref([
  { id: 'mug', options: ['350 ml', 'Clay'], qty: 2 },
  { id: 'plant', options: ['M', 'Terracotta'], qty: 1 },
  { id: 'speaker', options: 'Coral', qty: 1 },
])
const product = (id: string) => products.find((p) => p.id === id)!
function remove(id: string) {
  lines.value = lines.value.filter((l) => l.id !== id)
}
</script>

<template>
  <div class="w-full max-w-lg">
    <ul class="flex flex-col divide-y divide-outline-variant">
      <li v-for="l in lines" :key="l.id" class="py-3">
        <MCartItem
          v-model:quantity="l.qty"
          :title="product(l.id).title"
          :image="product(l.id).image"
          :options="l.options"
          :price="product(l.id).price"
          :compare-at="product(l.id).compareAt"
          :max="product(l.id).stock"
          currency="USD"
          save-for-later
          @remove="remove(l.id)"
          @save-for-later="saveForLater(l.id)"
        />
      </li>
    </ul>
    <p v-if="later.length" class="mt-2 text-body-small text-on-surface-variant">Saved for later: {{ later.join(', ') }}</p>
  </div>
</template>
```

### Order Review

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MCartItem } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <ul class="flex w-full max-w-lg flex-col gap-3">
    <li><MCartItem readonly :title="demoProducts[0]!.title" :image="demoProducts[0]!.image" options="350 ml · Clay" :price="18" :quantity="2" currency="USD" /></li>
    <li><MCartItem readonly :title="demoProducts[2]!.title" :image="demoProducts[2]!.image" options="Butter" :price="89" :quantity="1" currency="USD" /></li>
  </ul>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/commerce/MCartItem.vue and https://m3ui.dev/components/commerce/mcartitem
