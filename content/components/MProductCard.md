---
name: MProductCard
category: commerce
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.2.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MProductCard }
related: []
keywords: [product, card, commerce, shop, grid, list, picture, second, hover, badges, brand, name]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MProductCard.vue"
  - "docs@e5c48b9:src/pages/components/commerce/MProductCard.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A product in a shop grid or list: its picture (a second one on hover), badges, brand, name, rating, price with the previous one and the discount, a favorite toggle, and an add-to-cart button that turns into a quantity stepper once the product is in the cart (`v-model:quantity`). With `to` (or `clickable`) the whole card opens the product, while its buttons keep working. Not an M3 spec component: an M3 card (or a plain picture-and-text layout, the default) with MPrice, MRating, MQuantityStepper and icon buttons.

## Examples

### A Shop Grid

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { ref } from 'vue'
import { MProductCard } from '@m3ui-vue/m3ui-vue'

// { id, title, brand, price, compareAt?, rating, reviews, image, hoverImage, badges?, soldOut?, stock }
import { demoProducts } from './products'

// Bound per product from the start: 0 shows the add button, more the stepper
// (an unbound quantity only emits add; an unbound favorite has no button)
const cart = ref<Record<string, number>>(Object.fromEntries(demoProducts.map((p) => [p.id, p.id === 'lamp' ? 1 : 0])))
const favorites = ref<Record<string, boolean>>(Object.fromEntries(demoProducts.map((p) => [p.id, p.id === 'tote'])))
const opened = ref('')
</script>

<template>
  <div class="grid grid-cols-2 gap-x-4 gap-y-6 p-4 sm:grid-cols-3 sm:p-6">
    <MProductCard
      v-for="p in demoProducts"
      :key="p.id"
      v-model:quantity="cart[p.id]"
      v-model:favorite="favorites[p.id]"
      :title="p.title"
      :brand="p.brand"
      :image="p.image"
      :hover-image="p.hoverImage"
      aspect="400 / 330"
      :price="p.price"
      :compare-at="p.compareAt"
      currency="USD"
      :rating="p.rating"
      :reviews="p.reviews"
      :badges="p.badges"
      :sold-out="p.soldOut"
      :max="p.stock"
      clickable
      @open="opened = p.title"
    />
  </div>
</template>
```

### Cards and a List

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { MProductCard } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex w-full flex-col gap-4">
    <div class="grid grid-cols-3 gap-3">
      <MProductCard v-for="(v, i) in (['filled', 'outlined', 'elevated'] as const)" :key="v" :variant="v" :title="demoProducts[i]!.title" :image="demoProducts[i]!.image" :price="demoProducts[i]!.price" :compare-at="demoProducts[i]!.compareAt" currency="USD" to="#" />
    </div>
    <MProductCard
      variant="outlined"
      layout="horizontal"
      :title="demoProducts[4]!.title"
      description="Room-filling sound for its size, 12 hours of battery and a splash-proof fabric cover."
      :image="demoProducts[4]!.image"
      :price="demoProducts[4]!.price"
      :compare-at="demoProducts[4]!.compareAt"
      currency="USD"
      :rating="4.3"
      :reviews="92"
      to="#"
    />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/commerce/MProductCard.vue and https://m3ui.dev/components/commerce/mproductcard
