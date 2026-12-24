---
name: MNumberLine
category: math
entry: "@m3ui-vue/m3ui-vue/math"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MNumberLine }
related: []
keywords: [number, line, math, teaching, picking, values, ticks, labeled, app, language, intl, fixed]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MNumberLine.vue"
  - "docs@e5c48b9:src/pages/components/math/MNumberLine.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A number line for teaching and for picking values: ticks labeled in the app's language (Intl), fixed points, open and closed intervals and rays (`intervals`), and points you drag along it (v-model: a number, or an array for several), snapping to the ticks or to `snap`. With two points and `range` the stretch between them is drawn as an interval and the points can't cross. Each draggable point is a slider for keyboards and screen readers: arrows step by `snap`, Page Up/Down by a major tick, Home/End to the ends. Always left to right, also in right-to-left pages, as number lines are drawn in Arabic and Hebrew math too. From the `/math` entry point. Not an M3 spec component.

## Examples

### Drag a Point

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MNumberLine } from '@m3ui-vue/m3ui-vue/math'

const x = ref(3)
</script>

<template>
  <MNumberLine v-model="x" :min="-10" :max="10" :step="2" :minor-ticks="3" class="w-full" />
  <p>x = {{ x }}</p>
</template>
```

### Intervals and Rays

```vue
<script setup lang="ts">
import { MNumberLine } from '@m3ui-vue/m3ui-vue/math'
</script>

<template>
  <MNumberLine
    :min="-6"
    :max="6"
    :intervals="[
      { from: -4, to: 1, openStart: true, label: '(−4, 1]' },
      { from: 3, to: Infinity, color: 'tertiary', label: 'x ≥ 3' },
    ]"
    :points="[{ value: -5, label: 'a', color: 'error', open: true }]"
    class="w-full"
  />
</template>
```

### A Range

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MNumberLine } from '@m3ui-vue/m3ui-vue/math'

const range = ref([-1, 2])
const inequality = computed(() => `${range.value[0]} < x ≤ ${range.value[1]}`)
</script>

<template>
  <MNumberLine v-model="range" range :open="[true, false]" color="secondary" class="w-full" />
  <p>{{ inequality }}</p>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/math/MNumberLine.vue and https://m3ui.dev/components/math/mnumberline
