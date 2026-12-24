---
name: MPlot3D
category: math
entry: "@m3ui-vue/m3ui-vue/math"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MPlot3D }
related: [MSegmentedButton, MSlider]
keywords: [plot3, math, surface, plot, typed, expression, sin, cos, given, function, parametric, drawn]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MPlot3D.vue"
  - "docs@e5c48b9:src/pages/components/math/MPlot3D.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A 3D surface plot: z = f(x, y) typed as an expression (`sin(x) cos(y)`) or given as a function, or a parametric surface of (u, v), drawn shaded with an M3 color ramp by height (or as a wireframe) inside a box with its numbers. Drag (one finger) orbits it, two fingers or Ctrl + wheel zoom, the arrow keys turn it, + / − zoom and 0 resets; hovering (or tapping) the surface shows the point's coordinates. Its own small projection on a canvas (painter's algorithm, a fixed light), no WebGL or three.js: from the `/math` entry point. Not an M3 spec component.

## Examples

### Surface

```vue
<script setup lang="ts">
import { MPlot3D } from '@m3ui-vue/m3ui-vue/math'
</script>

<template>
  <MPlot3D fn="sin(x) cos(y)" class="w-full" />
</template>
```

### Wireframe and Parameters

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSegmentedButton, MSlider } from '@m3ui-vue/m3ui-vue'
import { MPlot3D } from '@m3ui-vue/m3ui-vue/math'

const mode = ref<'shaded' | 'wireframe'>('shaded')
const k = ref(1.5)
const modes = [{ value: 'shaded', label: 'Shaded' }, { value: 'wireframe', label: 'Wireframe' }]
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <div class="flex flex-wrap items-center gap-4">
      <MSegmentedButton v-model="mode" :options="modes" />
      <MSlider v-model="k" :min="0.5" :max="3" :step="0.1" label="k" show-value class="min-w-48 flex-1" />
    </div>
    <MPlot3D fn="exp(-(x^2 + y^2)/4) cos(k sqrt(x^2 + y^2))" :scope="{ k }" :mode="mode" :resolution="48" class="w-full" />
  </div>
</template>
```

### Parametric Surface

```vue
<script setup lang="ts">
import { MPlot3D, type Plot3DSurface } from '@m3ui-vue/m3ui-vue/math'

const torus: Plot3DSurface = {
  x: '(2 + cos(v)) cos(u)',
  y: '(2 + cos(v)) sin(u)',
  z: 'sin(v)',
}
</script>

<template>
  <MPlot3D :surface="torus" :v-range="[0, 2 * Math.PI]" :colors="['tertiary', 'primary']" auto-rotate class="w-full" />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/math/MPlot3D.vue and https://m3ui.dev/components/math/mplot3d
