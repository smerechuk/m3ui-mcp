---
name: MOrderSummary
category: commerce
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.2.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MOrderSummary }
related: [MCartItem, MProgressBar]
keywords: [order, summary, commerce, totals, cart, checkout, subtotal, item, count, discount, shipping, free]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MOrderSummary.vue"
  - "docs@e5c48b9:src/pages/components/commerce/MOrderSummary.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The totals of an order, for a cart or a checkout: subtotal (with the item count), discount, shipping ("Free" at 0), taxes, your own lines, and the total, which rolls to its new amount as the order changes. Optionally a coupon field that turns into a removable chip once a code is applied, and the checkout button. The component only adds up and shows: applying a coupon is yours (`apply-coupon`, then set `coupon` or `couponError`). Not an M3 spec component.

## Examples

### Cart and Summary

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MOrderSummary, MCartItem, MProgressBar } from '@m3ui-vue/m3ui-vue'
import { products } from './products'

const qty = ref<Record<string, number>>({ mug: 1, plant: 1, lamp: 1 })
const inCart = computed(() => products.filter((p) => qty.value[p.id]))
const items = computed(() => inCart.value.reduce((s, p) => s + qty.value[p.id]!, 0))
const subtotal = computed(() => inCart.value.reduce((s, p) => s + p.price * qty.value[p.id]!, 0))
const coupon = ref<string | null>(null)
const couponError = ref('')
const discount = computed(() => (coupon.value ? Math.round(subtotal.value * 10) / 100 : 0))
const shipping = computed(() => (subtotal.value - discount.value >= 150 ? 0 : 9.9))
const toFree = computed(() => Math.max(0, 150 - (subtotal.value - discount.value)))
const paying = ref(false)

// Checking the code is yours: set coupon when it's good, couponError when it isn't
function apply(code: string) {
  couponError.value = ''
  if (code.toUpperCase() === 'SAVE10') coupon.value = 'SAVE10'
  else couponError.value = `${code} isn't a valid code (try SAVE10)`
}
function checkout() {
  paying.value = true
  setTimeout(() => (paying.value = false), 1500)
}
</script>

<template>
  <div class="grid gap-6 p-4 sm:p-6 md:grid-cols-[1fr_20rem]">
    <ul class="flex flex-col gap-4">
      <li v-for="p in inCart" :key="p.id">
        <MCartItem v-model:quantity="qty[p.id]" :title="p.title" :image="p.image" :price="p.price" :max="p.stock" currency="USD" @remove="qty[p.id] = 0" />
      </li>
    </ul>
    <MOrderSummary
      v-model:coupon="coupon"
      :subtotal="subtotal"
      :items="items"
      :discount="discount"
      :shipping="shipping"
      :lines="[{ label: 'Gift wrap', amount: 4 }]"
      currency="USD"
      coupon-field
      :coupon-error="couponError"
      :loading="paying"
      :checkout-disabled="!items"
      class="rounded-xl bg-surface-container-low p-4"
      @apply-coupon="apply"
      @checkout="checkout"
    >
      <template #title><h3 class="text-title-large">Order summary</h3></template>
      <template #before-total>
        <div class="text-body-small text-on-surface-variant">
          <template v-if="toFree">{{ `$${toFree.toFixed(2)}` }} more for free shipping</template>
          <template v-else>You get free shipping</template>
          <MProgressBar :value="Math.min(100, ((subtotal - discount) / 150) * 100)" class="mt-1" />
        </div>
      </template>
    </MOrderSummary>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/commerce/MOrderSummary.vue and https://m3ui.dev/components/commerce/mordersummary
