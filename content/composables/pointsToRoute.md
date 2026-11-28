---
name: pointsToRoute
kind: function
entry: "@m3ui-vue/m3ui-vue/flow"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.4"
related: [routePoints, getRoutedPath, smoothStepPoints, getStepPath, MFlow]
keywords: [route, corners to route, polyline to route, edge route, reroute, import wires, convert points, trasa, punkty na trasę, konwersja, łamana, przewód, import trasy]
sources:
  - "pkg:src/composables/flowPaths.ts"
  - "pkg:src/composables/useFlow.ts"
  - "pkg:src/components/MFlow.vue"
  - "pkg:src/__tests__/MFlow.test.ts"
  - "pkg:src/flow.ts"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md"
  - "https://m3ui.dev/llms-full.txt"
verified: { by: "v05-flow", at: "2026-11-28", method: "test-read" }
---

## Summary

`pointsToRoute(points, sourcePosition?, targetPosition?)` is the inverse of `routePoints`: given the corners of an orthogonal edge (its ends first and last) it returns the `route` array that `FlowEdge.route` stores. Use it to import wires from another editor or to save a path you computed with `smoothStepPoints` (source: pkg:src/composables/flowPaths.ts:205-227).

## Usage

- Use it when you have corner points and want an `MFlow` edge to keep that shape: `edge.route = pointsToRoute(points, sourcePosition, targetPosition)` (source: pkg:src/composables/useFlow.ts:100-105).
- `sourcePosition` (default `'bottom'`) decides whether the first leg is horizontal (`left` / `right`) or vertical. Pass the side the edge really leaves from, or the axes come out swapped (source: pkg:src/composables/flowPaths.ts:206-209).
- `targetPosition` is optional. With it, a last corner that only exists to arrive square to the target's side is **not** kept, because `routePoints` rebuilds it as the nodes move. Without it the last corner is kept (source: pkg:src/composables/flowPaths.ts:220-221).
- The input is cleaned first (repeated and collinear points removed), so extra points on a straight run do no harm (source: pkg:src/composables/flowPaths.ts:207).
- `MFlow` uses the same conversion when you drag a segment and when a branch splits an edge into two halves (the `routes` of the `branch` event) (source: pkg:src/components/MFlow.vue:1359; pkg:src/components/MFlow.vue:1972-1973; lib@9a05736:CHANGELOG.md:190).
- Import from `@m3ui-vue/m3ui-vue/flow`.

## Returns

`number[]`: the positions of the segments after the first, alternately x and y, starting with where the leg leaving the source ends. An empty array for fewer than three points (source: pkg:src/composables/flowPaths.ts:206-226).

## Lifecycle and SSR

- A pure function, safe on the server (source: pkg:src/composables/flowPaths.ts:1-3).
- Nuxt: not auto-imported; import from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:62-64).

## Behavior

- Round trip: the test builds corners with `routePoints({ route: [60, 40, 140] })` and gets `[60, 40, 140]` back with `pointsToRoute(pts, 'right', 'left')`. Without a target side the same call returns `[60, 40, 140, 100]` (the final vertical leg, which is the target's y) (source: pkg:src/__tests__/MFlow.test.ts:537-542).
- If a segment runs on the "wrong" axis for where the walk is, a zero-length leg keeps the axes alternating: it pushes the current coordinate (source: pkg:src/composables/flowPaths.ts:214-219).
- Only the points between the ends are read; the ends themselves give the start and are otherwise implied by the nodes (source: pkg:src/composables/flowPaths.ts:210-213).
- Run once: `[[0,0],[0,40],[100,40],[100,100]]` with the default `bottom` source gives `[40, 100]`; two points `[[0,0],[200,100]]` give `[]` (inferred from source: pkg:src/composables/flowPaths.ts:206-226).
- For `smoothStepPoints` of the default case (`right` to `left`, `[0,0] [100,0] [100,100] [200,100]`), `pointsToRoute(points, 'right', 'left')` gives `[100]` (run once; inferred from source: pkg:src/composables/flowPaths.ts:212-225).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { pointsToRoute } from '@m3ui-vue/m3ui-vue/flow'

const route = pointsToRoute(
  [[0, 0], [60, 0], [60, 40], [140, 40], [140, 100], [200, 100]],
  'right',
  'left',
)
// [60, 40, 140]
</script>

<template>
  <code>{{ route }}</code>
</template>
```

### Typical: freeze the automatic route of an edge into `route`

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MFlow, pointsToRoute, smoothStepPoints, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'a', type: 'input', position: { x: 0, y: 0 }, data: { label: 'A' } },
  { id: 'b', type: 'output', position: { x: 400, y: 160 }, data: { label: 'B' } },
])
const edges = ref<FlowEdge[]>([{ id: 'e1', source: 'a', target: 'b', type: 'smoothstep' }])

// Handle centres of default 180 x 60 nodes with handles on the right/left sides (an approximation)
function freeze() {
  const pts = smoothStepPoints({
    sourceX: 180, sourceY: 30, sourcePosition: 'right',
    targetX: 400, targetY: 190, targetPosition: 'left',
  })
  edges.value = edges.value.map((e) => (e.id === 'e1' ? { ...e, route: pointsToRoute(pts, 'right', 'left') } : e))
}
</script>

<template>
  <MButton variant="tonal" @click="freeze">Zapisz trasę</MButton>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" edges-reroutable fit-view class="h-80" />
</template>
```

### Advanced: import wires drawn as point lists

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MFlow, pointsToRoute, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

// A foreign format: each wire is a list of corner points in flow coordinates
const wires = [
  { id: 'w1', from: 'a', to: 'b', side: 'right', points: [[180, 30], [260, 30], [260, 130], [340, 130]] },
] as const

const nodes: FlowNode[] = [
  { id: 'a', position: { x: 0, y: 0 }, data: { label: 'A' } },
  { id: 'b', position: { x: 340, y: 100 }, data: { label: 'B' } },
]

const edges = computed<FlowEdge[]>(() =>
  wires.map((w) => ({
    id: w.id,
    source: w.from,
    target: w.to,
    type: 'step',
    // sides: the wire leaves the right side of A and arrives at the left side of B
    route: pointsToRoute(w.points.map((p) => [...p] as [number, number]), 'right', 'left'),
  })),
)
</script>

<template>
  <MFlow :nodes="nodes" :edges="edges" fit-view class="h-72" />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { pointsToRoute } from '@m3ui-vue/m3ui-vue/flow'

const route = pointsToRoute([[0, 0], [50, 0], [50, 80], [100, 80]], 'right', 'left')
</script>

<template>
  <code>{{ route }}</code>
</template>
```

## Pitfalls

- The side arguments matter: with the default `sourcePosition` `'bottom'`, a horizontal start is read as a zero-length vertical leg, so a route for a `right` source comes out with an extra leading number (source: pkg:src/composables/flowPaths.ts:206-219).
- Pass `targetPosition` when the points come from `routePoints` or `smoothStepPoints`; otherwise the last corner is kept and the stored route no longer follows the target when it moves vertically (source: pkg:src/composables/flowPaths.ts:220-221; pkg:src/__tests__/MFlow.test.ts:541-544).
- Points are `[x, y]` arrays and must form an orthogonal polyline; diagonal segments are read by comparing y only (a segment counts as horizontal when its y differs by under 0.01) (source: pkg:src/composables/flowPaths.ts:214).
- The ends are never stored: the stored route is relative to the nodes' handles, which is what makes it survive moving them (source: pkg:src/composables/flowPaths.ts:170-176).

## Demo

- No demo page of its own; see `edgesReroutable` on the MFlow page: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/flow/MFlow.vue; site: https://m3ui.dev/components/flow/mflow. Function reference: https://m3ui.dev/llms-full.txt.
