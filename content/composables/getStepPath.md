---
name: getStepPath
kind: function
entry: "@m3ui-vue/m3ui-vue/flow"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [getSmoothStepPath, getRoutedPath, smoothStepPoints, routePoints, getStraightPath, getBezierPath, MFlow]
keywords: [step edge, sharp corners, orthogonal, right angle, elbow, circuit, wire, edge path, schemat elektryczny, ostre narożniki, kąty proste, przewód, łącznik, ścieżka krawędzi]
sources:
  - "pkg:src/composables/flowPaths.ts"
  - "pkg:src/components/MFlow.vue"
  - "pkg:src/__tests__/MFlow.test.ts"
  - "pkg:src/flow.ts"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md"
  - "https://m3ui.dev/llms-full.txt"
  - "pkg:src/composables/useFlow.ts"
  - "docs@51b7fdc:src/examples/circuits/CircuitsExample.vue"
verified: { by: "v05-flow", at: "2026-11-28", method: "test-read" }
---

## Summary

`getStepPath(params)` is `getSmoothStepPath` with sharp corners: right-angled steps between two points that leave and arrive square to the nodes' sides. With a `route` it runs through the corners you choose. It is the shape of an `MFlow` edge with `type: 'step'` (source: pkg:src/composables/flowPaths.ts:303-306; pkg:src/components/MFlow.vue:644).

## Usage

- Use it for wire-like, schematic edges where rounded corners add noise (circuits, pipelines) in a `#edge-<type>` slot or an exported SVG. In a plain `MFlow` use `type: 'step'` (source: pkg:src/composables/useFlow.ts:73).
- Same parameters as `getSmoothStepPath` except `borderRadius` (fixed at 0): `offset` (default 20), `centerX`, `centerY`, plus an optional `route` (source: pkg:src/composables/flowPaths.ts:303-306).
- Without `route` it calls `getSmoothStepPath({ ...p, borderRadius: 0 })`. With `route` it calls `getRoutedPath({ ...p, route, borderRadius: 0 })`; see `routePoints` for what `route` means (source: pkg:src/composables/flowPaths.ts:304-306).
- Import from `@m3ui-vue/m3ui-vue/flow`.

## Returns

`FlowEdgePath`: `{ path, labelX, labelY, sourceAngle, targetAngle }`, the path using only `M` and `L` commands. The label is at the middle of the path's length (source: pkg:src/composables/flowPaths.ts:239-262).

## Lifecycle and SSR

- A pure function, safe on the server (source: pkg:src/composables/flowPaths.ts:1-3).
- Nuxt: not auto-imported; import from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:62-64).

## Behavior

- With facing sides, 200 apart horizontally and 100 vertically: `M0,0 L100,0 L100,100 L200,100` (run once, `right` to `left`) (inferred from source: pkg:src/composables/flowPaths.ts:104-109; pkg:src/composables/flowPaths.ts:239-255).
- With `route: [60, 40, 140]` for `(0,0) right` to `(200,100) left`: `M0,0 L60,0 L60,40 L140,40 L140,100 L200,100`. The test pins the same corners for `routePoints` (source: pkg:src/__tests__/MFlow.test.ts:537-541).
- When the edge has a `route`, `MFlow` calls `getRoutedPath` with `borderRadius: 0` for `step` and `8` for `smoothstep` (source: pkg:src/components/MFlow.vue:722).
- The result of `getStepPath` without `route` equals `getSmoothStepPath` with `borderRadius: 0`: for `0` the loop emits `L` only (source: pkg:src/composables/flowPaths.ts:241-246).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { getStepPath } from '@m3ui-vue/m3ui-vue/flow'

const { path } = getStepPath({
  sourceX: 10, sourceY: 10, sourcePosition: 'right',
  targetX: 210, targetY: 90, targetPosition: 'left',
})
</script>

<template>
  <svg viewBox="0 0 220 100" class="h-28 w-full text-primary">
    <path :d="path" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="miter" />
  </svg>
</template>
```

### Typical: step edges in an `MFlow` with a stored route

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'a', type: 'input', position: { x: 0, y: 0 }, data: { label: 'Wejście' } },
  { id: 'b', type: 'output', position: { x: 360, y: 120 }, data: { label: 'Wyjście' } },
])
// `route` is the position of each segment after the first, alternately x then y (see routePoints)
const edges = ref<FlowEdge[]>([{ id: 'e1', source: 'a', target: 'b', type: 'step', route: [220] }])
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" edges-reroutable fit-view class="h-80" />
</template>
```

### Advanced: a slot edge drawn from a stored route

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, getStepPath, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'a', position: { x: 0, y: 0 }, data: { label: 'A' } },
  { id: 'b', position: { x: 360, y: 160 }, data: { label: 'B' } },
])
const edges = ref<FlowEdge[]>([
  { id: 'e1', source: 'a', target: 'b', type: 'wire', pathType: 'step', route: [120, 80, 280] },
])
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" fit-view class="h-80">
    <template #edge-wire="{ edge, sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition, selected }">
      <path
        :d="getStepPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition, route: edge.route }).path"
        fill="none"
        stroke-width="3"
        :class="selected ? 'stroke-primary' : 'stroke-secondary'"
      />
    </template>
  </MFlow>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { getStepPath } from '@m3ui-vue/m3ui-vue/flow'

const d = getStepPath({ sourceX: 0, sourceY: 0, targetX: 120, targetY: 80 }).path
</script>

<template>
  <svg viewBox="0 0 120 80" class="h-20"><path :d="d" fill="none" stroke="currentColor" /></svg>
</template>
```

## Pitfalls

- `route` is meaningful only for orthogonal paths; in `MFlow` it is ignored for `bezier` and `straight` edges and for edges that touch a `circle` node (source: pkg:src/components/MFlow.vue:687-688; pkg:src/composables/useFlow.ts:100-105).
- Do not mix up `route` with the corner list: `route` holds only the positions of the inner segments (x, y, x...), ends excluded; `pointsToRoute` converts from corners (source: pkg:src/composables/flowPaths.ts:170-176; pkg:src/composables/flowPaths.ts:205).
- The path is plain `M`/`L` segments, so corners take the SVG `stroke-linejoin` (`miter` by default, which shows pointed outer corners on a thick line); set `stroke-linejoin="round"` or `"bevel"` for a softer corner (inferred from source: pkg:src/composables/flowPaths.ts:239-247).
- For a slot edge set `pathType: 'step'`, otherwise the click target follows a bezier (source: pkg:src/composables/useFlow.ts:75-79).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/flow/MFlow.vue; site: https://m3ui.dev/components/flow/mflow. The `circuits` example draws wires in an `#edge-wire` slot routed with `pathType: 'smoothstep'` and `edges-reroutable` (source: docs@51b7fdc:src/examples/circuits/CircuitsExample.vue:643-648).
