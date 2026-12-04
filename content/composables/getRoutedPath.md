---
name: getRoutedPath
kind: function
entry: "@m3ui-vue/m3ui-vue/flow"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.4"
related: [routePoints, pointsToRoute, getSmoothStepPath, getStepPath, smoothStepPoints, MFlow]
keywords: [routed path, edge route, orthogonal, custom route, rounded corners, wire, edges reroutable, reroute, trasa krawędzi, ścieżka przez punkty, zaokrąglone narożniki, przewód, własna trasa]
sources:
  - "pkg:src/composables/flowPaths.ts"
  - "pkg:src/composables/useFlow.ts"
  - "pkg:src/components/MFlow.vue"
  - "pkg:src/__tests__/MFlow.test.ts"
  - "pkg:src/flow.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md"
  - "https://m3ui.dev/llms-full.txt"
  - "pkg:src/components/_MFlowEdge.vue"
verified: { by: "v05-flow", at: "2026-11-28", method: "source-read" }
---

## Summary

`getRoutedPath({ ...ends, route, borderRadius? })` returns the SVG path (with label position and end angles) of an orthogonal edge that runs through a given `route`, with corners rounded like `getSmoothStepPath`. It is what `MFlow` draws for a `smoothstep` edge that has a `FlowEdge.route` (source: pkg:src/composables/flowPaths.ts:229-232; pkg:src/components/MFlow.vue:722).

## Usage

- Use it in a `#edge-<type>` slot or export code for an edge that stores a `route` (set by the user's segment dragging with `edgesReroutable`, or by you with `pointsToRoute`) (source: pkg:src/composables/useFlow.ts:100-107).
- `borderRadius` defaults to 8; `0` gives sharp corners (`getStepPath` with `route` calls it with `0`) (source: pkg:src/composables/flowPaths.ts:230-232; pkg:src/composables/flowPaths.ts:304-306).
- It is `roundedPath(routePoints(p), radius)`; for the corner points alone use `routePoints` (source: pkg:src/composables/flowPaths.ts:231).
- Import from `@m3ui-vue/m3ui-vue/flow`.

## Returns

`FlowEdgePath`: `{ path, labelX, labelY, sourceAngle, targetAngle }`; the label sits at the middle of the path's length, the angles follow the first and the last segment (source: pkg:src/composables/flowPaths.ts:239-262).

## Lifecycle and SSR

- A pure function, safe on the server (source: pkg:src/composables/flowPaths.ts:1-3).
- Nuxt: not auto-imported; import from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:67-69).

## Behavior

- Run once for `(0,0) right` to `(200,100) left`, `route: [60, 40, 140]`: `M0,0 L52,0 Q60,0 60,8 L60,32 Q60,40 68,40 L132,40 Q140,40 140,48 L140,92 Q140,100 148,100 L200,100`, label `(110, 40)` (inferred from source: pkg:src/composables/flowPaths.ts:239-262).
- The corner radius is `min(borderRadius, half of the previous segment, half of the next)`, so short legs round less (source: pkg:src/composables/flowPaths.ts:249).
- Points are cleaned first: repeated and collinear points are dropped, so a route number equal to the current coordinate adds no corner (source: pkg:src/composables/flowPaths.ts:140-154).
- Like `routePoints`, the end legs stretch with the nodes: pass the real current handle positions on every render (source: pkg:src/__tests__/MFlow.test.ts:543-544).
- In `MFlow`, a dragged route (`rerouting`) takes precedence over the stored one while the pointer is down (source: pkg:src/components/MFlow.vue:690-692).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { getRoutedPath } from '@m3ui-vue/m3ui-vue/flow'

const { path } = getRoutedPath({
  sourceX: 0, sourceY: 0, sourcePosition: 'right',
  targetX: 200, targetY: 100, targetPosition: 'left',
  route: [60, 40, 140],
})
</script>

<template>
  <svg viewBox="-10 -10 220 120" class="h-32 w-full text-primary">
    <path :d="path" fill="none" stroke="currentColor" stroke-width="2" />
  </svg>
</template>
```

### Typical: a slot edge that honours the stored route

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, getRoutedPath, getSmoothStepPath, type FlowEdge, type FlowNode, type FlowPosition } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'a', position: { x: 0, y: 0 }, data: { label: 'A' } },
  { id: 'b', position: { x: 380, y: 140 }, data: { label: 'B' } },
])
const edges = ref<FlowEdge[]>([
  { id: 'e1', source: 'a', target: 'b', type: 'cable', pathType: 'smoothstep', route: [240] },
])

function pathOf(
  edge: FlowEdge,
  ends: { sourceX: number; sourceY: number; sourcePosition: FlowPosition; targetX: number; targetY: number; targetPosition: FlowPosition },
) {
  return edge.route
    ? getRoutedPath({ ...ends, route: edge.route, borderRadius: 14 }).path
    : getSmoothStepPath({ ...ends, borderRadius: 14 }).path
}
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" edges-reroutable fit-view class="h-80">
    <template #edge-cable="{ edge, sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition, selected }">
      <path
        :d="pathOf(edge, { sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition })"
        fill="none"
        stroke-width="3"
        :class="selected ? 'stroke-primary' : 'stroke-secondary'"
      />
    </template>
  </MFlow>
</template>
```

### Advanced: export an `MFlow` edge as SVG with the same route

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { getRoutedPath, type FlowEdge } from '@m3ui-vue/m3ui-vue/flow'

// For a picture of one edge outside the canvas. Inside MFlow, the canvas context's `getEdgePath(id)` returns the
// path as drawn right now (including edgeSpacing), which is simpler when the canvas exists.
const props = defineProps<{
  edge: FlowEdge
  from: { x: number; y: number }
  to: { x: number; y: number }
}>()

const d = computed(() =>
  getRoutedPath({
    sourceX: props.from.x, sourceY: props.from.y, sourcePosition: 'right',
    targetX: props.to.x, targetY: props.to.y, targetPosition: 'left',
    route: props.edge.route ?? [],
  }).path,
)
</script>

<template>
  <svg class="h-24 w-full text-primary" viewBox="0 0 400 200">
    <path :d="d" fill="none" stroke="currentColor" stroke-width="2" />
  </svg>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { getRoutedPath } from '@m3ui-vue/m3ui-vue/flow'

const d = getRoutedPath({ sourceX: 0, sourceY: 0, sourcePosition: 'right', targetX: 100, targetY: 80, targetPosition: 'left', route: [40] }).path
</script>

<template>
  <svg viewBox="0 0 100 80" class="h-20"><path :d="d" fill="none" stroke="currentColor" /></svg>
</template>
```

## Pitfalls

- An empty `route: []` is not "automatic": it draws a path with one jog halfway, which differs from `getSmoothStepPath` for the same ends. Branch on `edge.route` as in the typical example (source: pkg:src/composables/flowPaths.ts:189-201).
- The route stays orthogonal but the **side** you pass decides which axis the first number is on; match the `sourcePosition` used by the handle (source: pkg:src/composables/flowPaths.ts:180-187).
- A slot edge with a stored `route` also needs `pathType: 'smoothstep'` or `'step'`; otherwise `MFlow` hits and reroutes it as a bezier and ignores `route` (source: pkg:src/components/MFlow.vue:687-688; pkg:src/composables/useFlow.ts:75-79).
- The slot's `sourceX`, `targetX`... are handle centres; `MFlow` pulls its own arrowheads back by `targetInset` so they stop at a handle's rim. If you draw an arrowhead yourself, do the same with the slot's `targetInset` (source: pkg:src/components/MFlow.vue:42; pkg:src/components/_MFlowEdge.vue:80-90).

## Demo

- No demo page of its own; see `edgesReroutable` on the MFlow page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/flow/MFlow.vue; site: https://m3ui.dev/components/flow/mflow. Function reference: https://m3ui.dev/llms-full.txt.
