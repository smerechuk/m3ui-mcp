---
name: MUnitCircle
category: math
entry: "@m3ui-vue/m3ui-vue/math"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MUnitCircle }
related: []
keywords: [unit, circle, math, drag, point, keyboard, set, angle, v-model, degrees, radians, see]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MUnitCircle.vue"
  - "docs@e5c48b9:src/pages/components/math/MUnitCircle.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The unit circle: drag the point (or use the keyboard) to set an angle (v-model, in degrees or radians) and see its sine, cosine and tangent as segments, with the special angles marked and their exact values (`√3/2`) in the readout. Dragging is drawn to the special angles when it comes close (`magnet`). The point is a slider for keyboards and screen readers: arrows step by `step` degrees (Shift for 15°), Page Up/Down jump between special angles, Home goes back to 0. Always counterclockwise from the positive x axis, also in right-to-left pages. From the `/math` entry point. Not an M3 spec component.

## Examples

### Sine, Cosine and Tangent

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MUnitCircle } from '@m3ui-vue/m3ui-vue/math'

const angle = ref(60)
</script>

<template>
  <MUnitCircle v-model="angle" :projections="['sin', 'cos', 'tan']" />
</template>
```

### In Radians

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MUnitCircle } from '@m3ui-vue/m3ui-vue/math'

const theta = ref(Math.PI / 4)
</script>

<template>
  <MUnitCircle v-model="theta" unit="rad" labels="rad" />
  <p>θ = {{ theta.toFixed(4) }} rad</p>
</template>
```

### Your Own Readout

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MUnitCircle } from '@m3ui-vue/m3ui-vue/math'

const plain = ref(150)
</script>

<template>
  <MUnitCircle v-model="plain" labels="none" :projections="['cos']" :size="240" :step="5">
    <template #readout="{ degrees, cos }">
      <p class="col-span-full text-center text-title-medium">cos {{ degrees }}° = {{ cos.toFixed(3) }}</p>
    </template>
  </MUnitCircle>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/math/MUnitCircle.vue and https://m3ui.dev/components/math/munitcircle
