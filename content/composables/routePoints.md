---
name: routePoints
kind: function
entry: "@m3ui-vue/m3ui-vue/flow"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.4"
related: [pointsToRoute, getRoutedPath, smoothStepPoints, getStepPath, getSmoothStepPath, MFlow]
keywords: [route, orthogonal route, edge route, reroute, segments, bend points, wire routing, edges reroutable, trasa krawędzi, segmenty, punkty załamania, przeciąganie segmentu, przewód, trasa ortogonalna]
sources:
  - "pkg:src/composables/flowPaths.ts"
  - "pkg:src/composables/useFlow.ts"
  - "pkg:src/components/MFlow.vue"
  - "pkg:src/__tests__/MFlow.test.ts"
  - "pkg:src/flow.ts"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md"
  - "https://m3ui.dev/llms-full.txt"
  - "docs@51b7fdc:src/examples/circuits/CircuitsExample.vue"
verified: { by: "v05-flow", at: "2026-11-28", method: "test-read" }
---

## Summary

`routePoints({ ...ends, route })` turns an edge's `route` (the positions of its inner segments, alternately x and y) into the corner points of an orthogonal path. The end legs stretch to wherever the nodes are, and a corner is added before the target when needed to arrive square to its side, so a stored route stays orthogonal as nodes move (source: pkg:src/composables/flowPaths.ts:170-203; lib@9a05736:CHANGELOG.md:189).

## Usage

- Use it to read or draw an edge that has a `FlowEdge.route`: a custom slot edge, a measurement, an exported picture. The edge's `route` is written by `MFlow` when the user drags segments of a selected `smoothstep` / `step` edge with `edgesReroutable` (source: pkg:src/composables/useFlow.ts:100-107; lib@9a05736:CHANGELOG.md:189).
- How to read `route`: the first number is where the leg leaving the source ends (an **x** when the source's side is `left` or `right`, a **y** for `top` / `bottom`), then the next segment's position on the other axis, and so on, alternating. The first and last legs are not stored: they run from the nodes (source: pkg:src/composables/flowPaths.ts:170-188).
- Params: the same ends as the other path functions (`sourceX`, `sourceY`, `sourcePosition` default `'bottom'`, `targetX`, `targetY`, `targetPosition` default `'top'`) plus `route: number[]` (source: pkg:src/composables/flowPaths.ts:8-17; pkg:src/composables/flowPaths.ts:176).
- The inverse is `pointsToRoute`; to get an SVG path use `getRoutedPath` (rounded) or `getStepPath` with `route` (sharp) (source: pkg:src/composables/flowPaths.ts:205-232; pkg:src/composables/flowPaths.ts:303-306).
- Added in 1.3.4 with `edgesReroutable` (source: lib@9a05736:CHANGELOG.md:189).
- Import from `@m3ui-vue/m3ui-vue/flow`.

## Returns

`[number, number][]`: all corners including both ends, collinear points dropped (source: pkg:src/composables/flowPaths.ts:140-154; pkg:src/composables/flowPaths.ts:202).

## Lifecycle and SSR

- A pure function, safe on the server (source: pkg:src/composables/flowPaths.ts:1-3).
- Nuxt: not auto-imported; import from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:62-64).

## Behavior

- The path starts horizontal when the source side is `left` or `right`, vertical otherwise; each route number moves along the current axis, then the axis flips (source: pkg:src/composables/flowPaths.ts:180-187).
- After the last route number, if the next leg already runs the target's way (horizontal for a `left` / `right` target) and the current line is level with the target, it goes straight in. If not level, a jog halfway is inserted. If the leg runs the other way, one corner is added that lines up with the target (source: pkg:src/composables/flowPaths.ts:189-201).
- Test: ends `(0,0) right` to `(200,100) left`, `route: [60, 40, 140]` gives `[[0,0],[60,0],[60,40],[140,40],[140,100],[200,100]]`, and `pointsToRoute` returns `[60, 40, 140]` again (source: pkg:src/__tests__/MFlow.test.ts:537-541).
- When the target moves up (`targetY: -20`) the last leg still arrives level with it: the second to last point is `[140, -20]` (source: pkg:src/__tests__/MFlow.test.ts:543-544).
- Run once for the same ends: `route: []` gives `[[0,0],[100,0],[100,100],[200,100]]` (a jog halfway); `[60]` gives `[[0,0],[60,0],[60,100],[200,100]]`; `[60, 40]` gives `[[0,0],[60,0],[60,40],[130,40],[130,100],[200,100]]` (jog at half of the remaining distance) (inferred from source: pkg:src/composables/flowPaths.ts:189-201).
- When both ends of an edge are dragged together `MFlow` shifts the route (x's by dx, y's by dy), so the shape comes along; reconnecting an end drops it (source: pkg:src/components/MFlow.vue:690-706; lib@9a05736:CHANGELOG.md:189).
- `MFlow` uses it only for `smoothstep` and `step` edges that do not touch circle nodes (source: pkg:src/components/MFlow.vue:687-688; pkg:src/components/MFlow.vue:725-732).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { routePoints } from '@m3ui-vue/m3ui-vue/flow'

const points = routePoints({
  sourceX: 0, sourceY: 0, sourcePosition: 'right',
  targetX: 200, targetY: 100, targetPosition: 'left',
  route: [60, 40, 140],
})
// [[0,0],[60,0],[60,40],[140,40],[140,100],[200,100]]
</script>

<template>
  <svg viewBox="-10 -10 220 120" class="h-32 w-full text-primary">
    <polyline :points="points.map((p) => p.join(',')).join(' ')" fill="none" stroke="currentColor" stroke-width="2" />
  </svg>
</template>
```

### Typical: a route stored on the edge, nodes keep it square when moved

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'a', type: 'input', position: { x: 0, y: 0 }, data: { label: 'Start' } },
  { id: 'b', type: 'output', position: { x: 420, y: 160 }, data: { label: 'Koniec' } },
])
const edges = ref<FlowEdge[]>([{ id: 'e1', source: 'a', target: 'b', type: 'smoothstep', route: [260] }])

function onReroute(edge: FlowEdge) {
  // MFlow also updates v-model:edges; use the event to persist elsewhere
  console.log(edge.id, edge.route)
}
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" edges-reroutable fit-view class="h-80" @reroute="onReroute" />
</template>
```

### Advanced: measure the length of an edge that has a route

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { routePoints, useFlow, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

// Rendered inside <MFlow>; assumes the edge leaves the right side and arrives at the left side
const props = defineProps<{ edgeId: string }>()
const flow = useFlow()

const length = computed(() => {
  const edge: FlowEdge | undefined = flow.edges.value.find((e) => e.id === props.edgeId)
  if (!edge?.route) return null
  const a: FlowNode | undefined = flow.getNode(edge.source)
  const b: FlowNode | undefined = flow.getNode(edge.target)
  if (!a || !b) return null
  const sa = flow.getSize(a.id)
  const pa = flow.getAbsolutePosition(a.id)
  const pb = flow.getAbsolutePosition(b.id)
  const pts = routePoints({
    sourceX: pa.x + sa.width, sourceY: pa.y + sa.height / 2, sourcePosition: 'right',
    targetX: pb.x, targetY: pb.y + flow.getSize(b.id).height / 2, targetPosition: 'left',
    route: edge.route,
  })
  let total = 0
  for (let i = 1; i < pts.length; i++) total += Math.abs(pts[i]![0] - pts[i - 1]![0]) + Math.abs(pts[i]![1] - pts[i - 1]![1])
  return Math.round(total)
})
</script>

<template>
  <span v-if="length !== null" class="text-label-medium">{{ length }} px</span>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { routePoints } from '@m3ui-vue/m3ui-vue/flow'

const corners = routePoints({ sourceX: 0, sourceY: 0, sourcePosition: 'right', targetX: 100, targetY: 60, targetPosition: 'left', route: [40] })
</script>

<template>
  <code>{{ corners.length }} narożników</code>
</template>
```

## Pitfalls

- `route` entries are positions on **alternating axes**, not coordinate pairs; for a `bottom` source the first entry is a y, for a `right` source an x (source: pkg:src/composables/flowPaths.ts:170-188).
- A `route` that does not fit the sides (too many entries, wrong axis) still returns points, with the extra legs inserted by the "stay orthogonal" rule; it never throws (inferred from source: pkg:src/composables/flowPaths.ts:176-203).
- Mind which sides you pass: the same `route` read with `bottom` / `top` swaps its axes and gives a different shape (source: pkg:src/composables/flowPaths.ts:180-181).
- `FlowEdge.route` is honoured only on `smoothstep` / `step` edges (`pathType` for slot edges); on others it is silently unused (source: pkg:src/components/MFlow.vue:687-688; pkg:src/composables/useFlow.ts:100-105).
- Store the number array as-is (it is plain JSON); `MFlow` may write a new one on every drag, so treat edges as immutable (source: pkg:src/composables/useFlow.ts:10-14; pkg:src/composables/useFlow.ts:105).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/flow/MFlow.vue (see `edgesReroutable`); site: https://m3ui.dev/components/flow/mflow. The `circuits` example reroutes wires with it: https://m3ui.dev/examples (source: docs@51b7fdc:src/examples/circuits/CircuitsExample.vue:648).
