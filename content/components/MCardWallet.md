---
name: MCardWallet
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCardWallet }
related: [MSegmentedButton]
keywords: [card, wallet, data, display, payment, cards, google, banking, app, screen, stack, carousel]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MCardWallet.vue"
  - "docs@e5c48b9:src/pages/components/data-display/MCardWallet.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A wallet of payment cards, like Google Wallet or a banking app's cards screen: the cards in a stack (or a carousel) with the selected one in front, swiped through sideways, each showing its network, the last four digits, the holder and the expiry on a tonal surface decorated with an M3 expressive shape. Tapping the front card turns it over (the back's signature band, or the `back` slot), and dots under it jump between cards. Keyboard: the cards are one radio group, the arrows move between them; Enter or Space turns the front card over. Not an M3 component: built from M3 pieces, tonal container colors, the extra-large shape, MaterialShapes and the DefaultSpatial spring (the cards follow the finger and spring to their place).

## Examples

### Your cards

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MCardWallet } from '@m3ui-vue/m3ui-vue'
import type { WalletCard } from '@m3ui-vue/m3ui-vue'

const cards: WalletCard[] = [
  { id: 'personal', number: '4242424242424242', holder: 'Maya Chen', expiry: '04/29', label: 'Personal' },
  { id: 'travel', number: '378282246310005', holder: 'Maya Chen', expiry: '11/27', label: 'Travel' },
  { id: 'work', brand: 'mastercard', last4: '4444', holder: 'Maya Chen', expiry: '08/28', label: 'Work' },
  { id: 'savings', brand: 'discover', last4: '1117', holder: 'Maya Chen', expiry: '02/30', label: 'Savings' },
]
const selected = ref<string | number>('personal')
const flipped = ref(false)
const current = computed(() => cards.find((c) => c.id === selected.value))
</script>

<template>
  <MCardWallet v-model="selected" v-model:flipped="flipped" :cards="cards" class="w-full" />
  <p>{{ current?.label }} card selected{{ flipped ? ', showing its back' : '' }}</p>
</template>
```

### Carousel, colors and shapes

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCardWallet, MSegmentedButton } from '@m3ui-vue/m3ui-vue'
import type { WalletCard } from '@m3ui-vue/m3ui-vue'

const layout = ref<'stack' | 'carousel'>('carousel')
const team: WalletCard[] = [
  { id: 1, brand: 'visa', last4: '0005', holder: 'Design team', expiry: '09/28', color: 'tertiary', shape: 'Clover8Leaf' },
  { id: 2, brand: 'mastercard', last4: '5100', holder: 'Engineering', expiry: '01/29', color: 'primary', shape: 'Sunny' },
  { id: 3, brand: 'amex', last4: '8431', holder: 'Sales', expiry: '06/27', color: 'secondary', shape: 'Puffy' },
]
const teamCard = ref<string | number>(2)
</script>

<template>
  <MSegmentedButton v-model="layout" :options="[{ value: 'carousel', label: 'Carousel' }, { value: 'stack', label: 'Stack' }]" />
  <MCardWallet v-model="teamCard" :cards="team" :layout="layout" class="w-full" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/data-display/MCardWallet.vue and https://m3ui.dev/components/data-display/mcardwallet
