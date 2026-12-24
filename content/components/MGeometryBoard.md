---
name: MGeometryBoard
category: math
entry: "@m3ui-vue/m3ui-vue/math"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MGeometryBoard }
related: [MButton]
keywords: [geometry, board, math, dynamic, geogebra, style, points, segments, lines, rays, circles, polygons]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MGeometryBoard.vue"
  - "docs@e5c48b9:src/pages/components/math/MGeometryBoard.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A dynamic geometry board, GeoGebra style: points, segments, lines, rays, circles and polygons, plus intersections, midpoints, and perpendicular / parallel lines that stay true while you drag the free points they hang from. Pick a tool in the palette and tap: tapping empty space makes a new point, tapping a point uses it. The construction is plain JSON (v-model), so it can be saved, undone or built from code. The plane pans and zooms like MFunctionPlot; a focused point moves with the arrow keys, Enter uses it for the current tool, Delete removes it, Escape cancels. SVG, no dependencies: from the `/math` entry point (with `solveGeometry`, the engine). Not an M3 spec component.

## Examples

### Build

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MGeometryBoard, type GeoObject, type GeoTool } from '@m3ui-vue/m3ui-vue/math'

const board = ref<GeoObject[]>([])
const tool = ref<GeoTool>('point')
const history = ref<GeoObject[][]>([])
function onChange(next: GeoObject[]) {
  history.value.push(board.value)
  board.value = next
}
function undo() {
  const prev = history.value.pop()
  if (prev) board.value = prev
}
</script>

<template>
  <div class="flex w-full flex-col gap-2">
    <MGeometryBoard :model-value="board" v-model:tool="tool" :snap="0.5" measure class="w-full" @update:model-value="onChange" />
    <div class="flex gap-2">
      <MButton variant="tonal" icon="undo" :disabled="!history.length" @click="undo">Undo</MButton>
      <MButton variant="text" :disabled="!board.length" @click="onChange([])">Clear</MButton>
    </div>
  </div>
</template>
```

### Built From Code

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MGeometryBoard, type GeoObject } from '@m3ui-vue/m3ui-vue/math'

const triangle = ref<GeoObject[]>([
  { id: 'A', type: 'point', x: -4, y: -2, label: 'A' },
  { id: 'B', type: 'point', x: 4, y: -2.5, label: 'B' },
  { id: 'C', type: 'point', x: 1, y: 3.5, label: 'C' },
  { id: 'abc', type: 'polygon', points: ['A', 'B', 'C'], color: 'primary' },
  { id: 'ab', type: 'segment', points: ['A', 'B'] },
  { id: 'bc', type: 'segment', points: ['B', 'C'] },
  { id: 'Mab', type: 'midpoint', of: ['A', 'B'] },
  { id: 'Mbc', type: 'midpoint', of: ['B', 'C'] },
  { id: 'p1', type: 'perpendicular', line: 'ab', point: 'Mab', color: 'tertiary' },
  { id: 'p2', type: 'perpendicular', line: 'bc', point: 'Mbc', color: 'tertiary' },
  { id: 'O', type: 'intersection', of: ['p1', 'p2'], label: 'O', color: 'error' },
  { id: 'circ', type: 'circle', center: 'O', through: 'A', color: 'secondary' },
])
const json = computed(() => JSON.stringify(triangle.value.filter((o) => o.type === 'point')))
</script>

<template>
  <div class="flex w-full flex-col gap-2">
    <MGeometryBoard v-model="triangle" :tools="['move', 'point', 'segment', 'circle', 'delete']" class="w-full" />
    <p class="font-mono text-body-small text-on-surface-variant break-all">{{ json }}</p>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/math/MGeometryBoard.vue and https://m3ui.dev/components/math/mgeometryboard
