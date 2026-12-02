---
name: getStraightPath
kind: function
entry: "@m3ui-vue/m3ui-vue/flow"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [getBezierPath, getSmoothStepPath, getStepPath, arrowPath, MFlow]
keywords: [straight line, edge path, direct connector, line between nodes, graph, network, linia prosta, krawędź, ścieżka, połączenie bezpośrednie, graf, sieć]
sources:
  - "pkg:src/composables/flowPaths.ts"
  - "pkg:src/components/MFlow.vue"
  - "pkg:src/__tests__/flowLayout.test.ts"
  - "pkg:src/flow.ts"
  - "nuxt:dist/module.mjs"
  - "https://m3ui.dev/llms-full.txt"
  - "pkg:src/composables/useFlow.ts"
verified: { by: "v05-flow", at: "2026-11-28", method: "test-read" }
---

## Summary

`getStraightPath(params)` returns the SVG path of a straight line between two points, with the label position at its middle and the angle for an arrowhead. It is the shape of an `MFlow` edge with `type: 'straight'` and the default for edges that touch `circle` nodes (source: pkg:src/composables/flowPaths.ts:40-45; pkg:src/components/MFlow.vue:645; pkg:src/components/MFlow.vue:685).

## Usage

- Use it for network graphs and mind maps where direction matters more than sides, or for the plain line in an exported SVG. In a plain `MFlow` set `type: 'straight'` (source: pkg:src/composables/useFlow.ts:73).
- It reads only the two points: `sourcePosition` and `targetPosition` of the params are accepted (the type is shared) and ignored (source: pkg:src/composables/flowPaths.ts:41-45).
- Edges that touch a `circle` node run center to center as straight lines unless they have a `type`, and are cut at the circles' rims (source: pkg:src/components/MFlow.vue:660-686).
- Import from `@m3ui-vue/m3ui-vue/flow`.

## Returns

`FlowEdgePath`: `{ path, labelX, labelY, sourceAngle, targetAngle }` with `path` = `M<sx>,<sy> L<tx>,<ty>` (rounded to 2 decimals) and both angles equal to the direction of the line, `atan2(dy, dx)` (source: pkg:src/composables/flowPaths.ts:41-45; pkg:src/composables/flowPaths.ts:37-38).

## Lifecycle and SSR

- A pure function, safe on the server (source: pkg:src/composables/flowPaths.ts:1-3).
- Nuxt: not auto-imported; import from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:67-69).

## Behavior

- Test: `(0,0)` to `(200,100)` gives `M0,0 L200,100` (source: pkg:src/__tests__/flowLayout.test.ts:108-110).
- The label sits at the midpoint of the two ends, `(100, 50)` for that case, and the angle is 0.4636 rad (about 26.6 degrees; run once) (inferred from source: pkg:src/composables/flowPaths.ts:43-44).
- Zero length (both ends equal) gives angle `atan2(0, 0) = 0` and a path `M x,y L x,y` (inferred from source: pkg:src/composables/flowPaths.ts:43).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { getStraightPath } from '@m3ui-vue/m3ui-vue/flow'

const { path } = getStraightPath({ sourceX: 10, sourceY: 10, targetX: 210, targetY: 90 })
</script>

<template>
  <svg viewBox="0 0 220 100" class="h-28 w-full text-primary">
    <path :d="path" fill="none" stroke="currentColor" stroke-width="2" />
  </svg>
</template>
```

### Typical: a network of circle nodes with straight edges

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'hub', type: 'circle', position: { x: 160, y: 80 }, data: { label: 'Hub', color: 'primary', size: 72 } },
  { id: 'a', type: 'circle', position: { x: 0, y: 0 }, data: { label: 'A' } },
  { id: 'b', type: 'circle', position: { x: 320, y: 0 }, data: { label: 'B' } },
  { id: 'c', type: 'circle', position: { x: 160, y: 240 }, data: { label: 'C', badge: 3 } },
])
const edges = ref<FlowEdge[]>([
  { id: 'e1', source: 'hub', target: 'a' },
  { id: 'e2', source: 'hub', target: 'b' },
  { id: 'e3', source: 'hub', target: 'c', width: 3, color: 'tertiary' },
])
</script>

<template>
  <!-- edges that touch a circle node are straight by default -->
  <MFlow v-model:nodes="nodes" v-model:edges="edges" fit-view class="h-80" />
</template>
```

### Advanced: straight slot edge with a label and an arrowhead

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, arrowPath, getStraightPath, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'a', position: { x: 0, y: 0 }, data: { label: 'Magazyn' } },
  { id: 'b', position: { x: 360, y: 140 }, data: { label: 'Klient' } },
])
const edges = ref<FlowEdge[]>([{ id: 'e1', source: 'a', target: 'b', type: 'line', pathType: 'straight', label: '2 dni' }])
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" fit-view class="h-80">
    <template #edge-line="{ sourceX, sourceY, targetX, targetY, selected }">
      <g :class="selected ? 'text-primary' : 'text-outline'">
        <path :d="getStraightPath({ sourceX, sourceY, targetX, targetY }).path" fill="none" stroke="currentColor" stroke-width="2" />
        <path
          :d="arrowPath(targetX, targetY, getStraightPath({ sourceX, sourceY, targetX, targetY }).targetAngle, 10, true)"
          fill="currentColor"
          stroke="currentColor"
        />
      </g>
    </template>
  </MFlow>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { getStraightPath } from '@m3ui-vue/m3ui-vue/flow'

const d = getStraightPath({ sourceX: 0, sourceY: 0, targetX: 120, targetY: 80 }).path
</script>

<template>
  <svg viewBox="0 0 120 80" class="h-20"><path :d="d" fill="none" stroke="currentColor" /></svg>
</template>
```

## Pitfalls

- A straight edge ignores node sides: it can run through the node it leaves or arrives at, because the points are the handles' positions, not the nodes' edges (inferred from source: pkg:src/composables/flowPaths.ts:41-45).
- In a `#edge-<type>` slot the hit area follows `pathType`; set `pathType: 'straight'` for a straight slot edge (source: pkg:src/composables/useFlow.ts:75-79).
- Opposite edges between the same two circles are drawn side by side with a 6 px offset; a single straight line would overlap (source: pkg:src/components/MFlow.vue:671-673).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/flow/MFlow.vue; site: https://m3ui.dev/components/flow/mflow. Function reference: https://m3ui.dev/llms-full.txt.
