---
name: MComplexPlane
category: math
entry: "@m3ui-vue/m3ui-vue/math"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MComplexPlane }
related: [MSegmentedButton, MTextField]
keywords: [complex, plane, math, numbers, points, vectors, origin, draggable, moved, arrow, keys, sums]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MComplexPlane.vue"
  - "docs@e5c48b9:src/pages/components/math/MComplexPlane.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The complex plane: numbers as points or vectors from the origin, draggable (or moved with the arrow keys), with sums, differences, products, quotients and conjugates drawn with their construction, live while you drag. A `domainColoring` expression f(z) paints the plane by its value (hue = argument, lightness = modulus). The plane pans, zooms and takes keys like MFunctionPlot; hovering shows z (and f(z)). SVG plus a canvas for the domain coloring, no dependencies: from the `/math` entry point. Not an M3 spec component.

## Examples

### Operations

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSegmentedButton } from '@m3ui-vue/m3ui-vue'
import { MComplexPlane, type ComplexOperation, type ComplexPoint } from '@m3ui-vue/m3ui-vue/math'

const pts = ref<ComplexPoint[]>([
  { re: 2, im: 1, label: 'z', draggable: true },
  { re: 0.5, im: 1.5, label: 'w', draggable: true },
])
const op = ref<'add' | 'sub' | 'mul' | 'div'>('add')
const ops = [
  { value: 'add', label: 'z + w' },
  { value: 'sub', label: 'z − w' },
  { value: 'mul', label: 'z · w' },
  { value: 'div', label: 'z / w' },
]
const operations = computed<ComplexOperation[]>(() => [
  { op: op.value, a: 'z', b: 'w', label: ops.find((o) => o.value === op.value)!.label, color: 'tertiary' },
])
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <MSegmentedButton v-model="op" :options="ops" />
    <MComplexPlane v-model:points="pts" :operations="operations" :snap="0.25" :default-viewport="{ xMin: -3, xMax: 5, yMin: -1.5, yMax: 4 }" class="w-full" />
  </div>
</template>
```

### Polar Form

```vue
<script setup lang="ts">
import { MComplexPlane, type ComplexPoint } from '@m3ui-vue/m3ui-vue/math'

const roots = Array.from({ length: 5 }, (_, k): ComplexPoint => ({
  re: Math.cos((2 * Math.PI * k) / 5), im: Math.sin((2 * Math.PI * k) / 5), label: `ω${'₀₁₂₃₄'[k]}`, color: 'primary',
}))
</script>

<template>
  <MComplexPlane :points="roots.map((p) => ({ ...p, vector: false }))" format="polar" :default-viewport="{ xMin: -2, xMax: 2, yMin: -1.5, yMax: 1.5 }" class="w-full" />
</template>
```

### Domain Coloring

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTextField } from '@m3ui-vue/m3ui-vue'
import { MComplexPlane } from '@m3ui-vue/m3ui-vue/math'

const fz = ref('(z^2 - 1)/(z^2 + 1)')
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <MTextField v-model="fz" label="f(z) =" class="font-mono" />
    <MComplexPlane :domain-coloring="fz" :unit-circle="false" class="h-[380px] w-full" />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/math/MComplexPlane.vue and https://m3ui.dev/components/math/mcomplexplane
