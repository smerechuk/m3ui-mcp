---
name: MQuantityStepper
category: commerce
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.2.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MQuantityStepper }
related: []
keywords: [quantity, stepper, commerce, compact, pill, cart, lines, product, cards]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MQuantityStepper.vue"
  - "docs@e5c48b9:src/pages/components/commerce/MQuantityStepper.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A compact quantity stepper, "− 2 +" in a pill, for cart lines and product cards. The number can be typed (it's a spinbutton: arrows step, Page Up / Down step ten, Home / End go to the limits), and with `removable` the − turns into a delete button at the minimum, which emits `remove`. Not an M3 spec component: icon buttons on a tonal, outlined or filled pill.

## Examples

### Variants and Sizes

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MQuantityStepper } from '@m3ui-vue/m3ui-vue'

const a = ref(2)
const b = ref(1)
const c = ref(3)
</script>

<template>
  <div class="flex flex-wrap items-center gap-4">
    <MQuantityStepper v-model="a" />
    <MQuantityStepper v-model="b" variant="outlined" />
    <MQuantityStepper v-model="c" variant="filled" :max="5" />
    <MQuantityStepper v-model="a" size="sm" />
  </div>
</template>
```

### Removing at the Minimum

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MQuantityStepper } from '@m3ui-vue/m3ui-vue'

const line = ref(1)
const removed = ref(0)
</script>

<template>
  <div class="flex items-center gap-4">
    <MQuantityStepper v-model="line" removable label="Stoneware mug" @remove="removed++" />
    <span class="text-body-medium text-on-surface-variant">Removed {{ removed }} times</span>
  </div>
</template>
```

### By Weight

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MQuantityStepper } from '@m3ui-vue/m3ui-vue'

const kg = ref(0.5)
</script>

<template>
  <div class="flex items-center gap-3">
    <MQuantityStepper v-model="kg" :min="0.1" :step="0.1" :max="5" label="Kilograms" />
    <span class="text-body-large">kg</span>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/commerce/MQuantityStepper.vue and https://m3ui.dev/components/commerce/mquantitystepper
