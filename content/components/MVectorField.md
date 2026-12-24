---
name: MVectorField
category: math
entry: "@m3ui-vue/m3ui-vue/math"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MVectorField }
related: [MSlider, MSwitch]
keywords: [vector, field, math, arrows, grid, colored, strength, ramp, optional, streamlines, seeds, people]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MVectorField.vue"
  - "docs@e5c48b9:src/pages/components/math/MVectorField.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A vector field F(x, y) = (u, v): arrows on a grid colored by strength (an M3 ramp), optional streamlines through seeds people can drag, and optional particles flowing along the field. The plane pans, zooms and takes keys like MFunctionPlot (same grid, axes and buttons); hovering (or tapping) shows the vector at that point. SVG plus a canvas for the particles, no dependencies: from the `/math` entry point. Not an M3 spec component.

## Examples

### Arrows

```vue
<script setup lang="ts">
import { MVectorField } from '@m3ui-vue/m3ui-vue/math'
</script>

<template>
  <MVectorField fx="y" fy="sin(x)" class="w-full" />
</template>
```

### Streamlines

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MVectorField, type VectorFieldSeed } from '@m3ui-vue/m3ui-vue/math'

const seeds = ref<VectorFieldSeed[]>([
  { x: 1, y: 0, draggable: true, color: 'primary' },
  { x: 2.5, y: 0, draggable: true, color: 'tertiary' },
])
</script>

<template>
  <MVectorField v-model:streamlines="seeds" fx="-y" fy="x" :normalize="false" class="w-full" />
</template>
```

### Particles

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSlider, MSwitch } from '@m3ui-vue/m3ui-vue'
import { MVectorField } from '@m3ui-vue/m3ui-vue/math'

const flow = ref(true)
const mu = ref(1)
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <div class="flex flex-wrap items-center gap-6">
      <label class="flex items-center gap-3 text-body-large"><MSwitch v-model="flow" /> Particles</label>
      <MSlider v-model="mu" :min="0" :max="3" :step="0.1" label="μ" show-value class="min-w-48 flex-1" />
    </div>
    <MVectorField fx="y" fy="mu (1 - x^2) y - x" :scope="{ mu }" :particles="flow && 600" :arrows="!flow" class="h-[380px] w-full" />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/math/MVectorField.vue and https://m3ui.dev/components/math/mvectorfield
