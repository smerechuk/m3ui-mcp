---
name: MFunctionPlot
category: math
entry: "@m3ui-vue/m3ui-vue/math"
m3: null
since: "1.19.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFunctionPlot }
related: [MSlider, MTextField]
keywords: [function, plot, math, plotter, curves, parametric, polar, typed, expressions, sin, given, functions]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MFunctionPlot.vue"
  - "docs@e5c48b9:src/pages/components/math/MFunctionPlot.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A function plotter: curves y = f(x), parametric and polar, typed as expressions (`x^2 - 2`, `sin(3t)`) or given as functions, on a grid you pan with a drag (one finger on a phone), zoom with two fingers, Ctrl + wheel and the buttons, and move with the arrow keys (+ / − zoom, 0 resets). Hovering (or tapping) a curve traces it with its coordinates; `keyPoints` marks roots, extremes and intersections. Curves can shade an area (with its integral), draw a tangent, and take parameters for sliders; points can be dragged. Axes are kept equal (a circle stays round) unless `equalAxes` is off. Plain SVG, no dependencies: from the `/math` entry point. Not an M3 spec component.

## Examples

### Typed by the User

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MTextField } from '@m3ui-vue/m3ui-vue'
import { MFunctionPlot, type PlotFunction } from '@m3ui-vue/m3ui-vue/math'

// Typed by the user
const typed = ref('x^3/6 - x')
const typedFns = computed<PlotFunction[]>(() => [{ fn: typed.value, label: `y = ${typed.value}` }])
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <MTextField v-model="typed" label="y =" class="font-mono" />
    <MFunctionPlot :functions="typedFns" key-points class="w-full" />
  </div>
</template>
```

### Parameters

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'
import { MFunctionPlot, type PlotFunction } from '@m3ui-vue/m3ui-vue/math'

// Parameters
const a = ref(1)
const k = ref(1)
const params = computed<PlotFunction[]>(() => [
  { fn: 'a sin(k x)', scope: { a: a.value, k: k.value }, label: `y = ${a.value} sin(${k.value}x)` },
])
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <MSlider v-model="a" :min="-3" :max="3" :step="0.5" label="a" show-value />
      <MSlider v-model="k" :min="0.5" :max="4" :step="0.5" label="k" show-value />
    </div>
    <MFunctionPlot :functions="params" pi-ticks :default-viewport="{ xMin: -2 * Math.PI, xMax: 2 * Math.PI, yMin: -4, yMax: 4 }" class="w-full" />
  </div>
</template>
```

### Area and Tangent

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'
import { MFunctionPlot, type PlotFunction } from '@m3ui-vue/m3ui-vue/math'

// Area and tangent
const t0 = ref(1)
const calculus = computed<PlotFunction[]>(() => [
  { fn: 'x^3/8 - x/2 + 1', area: [-2, 2], tangentAt: t0.value, label: 'f(x) = x³/8 − x/2 + 1' },
])
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <MSlider v-model="t0" :min="-4" :max="4" :step="0.1" label="Tangent at x" show-value />
    <MFunctionPlot :functions="calculus" :default-viewport="{ xMin: -5, xMax: 5, yMin: -3, yMax: 4 }" class="w-full" />
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/math/MFunctionPlot.vue and https://m3ui.dev/components/math/mfunctionplot
