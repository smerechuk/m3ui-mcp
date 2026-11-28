---
name: getSmoothStepPath
kind: function
entry: "@m3ui-vue/m3ui-vue/flow"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [getStepPath, smoothStepPoints, getRoutedPath, getBezierPath, getStraightPath, routePoints, MFlow]
keywords: [smoothstep, step edge, orthogonal, right angle, rounded corners, border radius, elbow connector, edge path, schemat, kąty proste, zaokrąglone narożniki, łącznik kolankowy, krawędź schodkowa, ścieżka krawędzi, promień zaokrąglenia]
sources:
  - "pkg:src/composables/flowPaths.ts"
  - "pkg:src/components/MFlow.vue"
  - "pkg:src/__tests__/flowLayout.test.ts"
  - "pkg:src/flow.ts"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/components/flow/MFlow.vue"
  - "https://m3ui.dev/llms-full.txt"
  - "pkg:src/composables/useFlow.ts"
verified: { by: "v05-flow", at: "2026-11-28", method: "test-read" }
---

## Summary

`getSmoothStepPath(params)` returns an SVG path made of right-angled steps with rounded corners between two points, leaving and arriving square to the nodes' sides, plus the label position and end angles. It is the shape of an `MFlow` edge with `type: 'smoothstep'` (source: pkg:src/composables/flowPaths.ts:234-237; pkg:src/components/MFlow.vue:642-644).

## Usage

- Use it for orthogonal diagrams (workflows, circuits, org charts) in a `#edge-<type>` slot or an exported SVG. For a plain `MFlow` set `type: 'smoothstep'` on the edge or in `defaultEdgeOptions` (source: pkg:src/composables/useFlow.ts:73; pkg:src/components/MFlow.vue:649).
- Options on top of the ends: `borderRadius` (default 8, `0` gives sharp corners), `offset` (default 20, how far the path leaves a node before turning) and `centerX` / `centerY` (move the middle run off the halfway point, for example to keep two edges apart) (source: pkg:src/composables/flowPaths.ts:84-90; pkg:src/composables/flowPaths.ts:234-237).
- `getStepPath` is the same with sharp corners. To run through chosen corners use `getRoutedPath`; for the corner points alone use `smoothStepPoints` (source: pkg:src/composables/flowPaths.ts:303-306; pkg:src/composables/flowPaths.ts:229-232).
- Import from `@m3ui-vue/m3ui-vue/flow`.

## Returns

`FlowEdgePath`: `{ path, labelX, labelY, sourceAngle, targetAngle }`. The label sits at the **middle of the path's length** (not at the middle run); the angles follow the first and last segment (source: pkg:src/composables/flowPaths.ts:156-168; pkg:src/composables/flowPaths.ts:256-261).

## Lifecycle and SSR

- A pure function, safe on the server (source: pkg:src/composables/flowPaths.ts:1-3).
- Nuxt: not auto-imported; import from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:62-64).

## Behavior

- The corner points come from `smoothStepPoints`; repeated and collinear points are dropped, then each corner is rounded with a quadratic curve whose radius is at most half of each adjacent segment (source: pkg:src/composables/flowPaths.ts:92-154; pkg:src/composables/flowPaths.ts:239-255).
- Facing sides with room (for example `right` to `left`, at least `2 * offset` apart): one run halfway. Sides looking the same way: goes round past the farther one. Target behind: out by `offset`, across halfway, back in (source: pkg:src/composables/flowPaths.ts:104-117).
- Perpendicular sides (a side to a top or bottom) use a single corner when both legs go the right way (each at least `offset`), else a detour through `offset` points (source: pkg:src/composables/flowPaths.ts:129-136).
- Test: `(0,0)` leaving `right` to `(200,100)` arriving at `left` gives points `[[0,0],[100,0],[100,100],[200,100]]`, the path contains `Q100,0 100,8`, label `(100, 50)`; `right` to `top` gives `[[0,0],[200,0],[200,100]]` (source: pkg:src/__tests__/flowLayout.test.ts:89-106).
- Exact output for that case (run once): `M0,0 L92,0 Q100,0 100,8 L100,92 Q100,100 108,100 L200,100` (inferred from source: pkg:src/composables/flowPaths.ts:239-255).
- Target behind a `right` source (`200,0` to `0,100`, `offset: 20`): the path passes `[220,0]` and `[-20,100]` before arriving (source: pkg:src/__tests__/flowLayout.test.ts:97-102).
- `MFlow` uses `borderRadius` 8 for `smoothstep` and 0 for `step`; an edge with its own `route` is drawn by `getRoutedPath` instead, and `edgeSpacing` feeds `centerX` / `centerY` (source: pkg:src/components/MFlow.vue:722; lib@9a05736:CHANGELOG.md:116-119).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { getSmoothStepPath } from '@m3ui-vue/m3ui-vue/flow'

const { path } = getSmoothStepPath({
  sourceX: 10, sourceY: 10, sourcePosition: 'right',
  targetX: 210, targetY: 90, targetPosition: 'left',
})
</script>

<template>
  <svg viewBox="0 0 220 100" class="h-28 w-full text-primary">
    <path :d="path" fill="none" stroke="currentColor" stroke-width="2" />
  </svg>
</template>
```

### Typical: slot edge with bigger corners and its own label

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, getSmoothStepPath, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'a', position: { x: 0, y: 0 }, data: { label: 'Zbieranie' } },
  { id: 'b', position: { x: 320, y: 140 }, data: { label: 'Pakowanie' } },
])
const edges = ref<FlowEdge[]>([
  // pathType makes the click target follow the same orthogonal route
  { id: 'e1', source: 'a', target: 'b', type: 'round', pathType: 'smoothstep' },
])
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" direction="horizontal" fit-view class="h-80">
    <template #edge-round="{ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition, selected }">
      <path
        :d="getSmoothStepPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition, borderRadius: 20, offset: 32 }).path"
        fill="none"
        stroke-width="2"
        :class="selected ? 'stroke-primary' : 'stroke-outline'"
      />
    </template>
  </MFlow>
</template>
```

### Advanced: keep two parallel edges apart with `centerX`

```vue
<script setup lang="ts">
import { getSmoothStepPath } from '@m3ui-vue/m3ui-vue/flow'

// Two wires from the same column to the same column would share their vertical run.
// Give each its own x for the middle run.
const ends = { sourcePosition: 'right', targetPosition: 'left' } as const
const a = getSmoothStepPath({ ...ends, sourceX: 0, sourceY: 0, targetX: 200, targetY: 100, centerX: 80 })
const b = getSmoothStepPath({ ...ends, sourceX: 0, sourceY: 20, targetX: 200, targetY: 120, centerX: 120 })
</script>

<template>
  <svg viewBox="-10 -10 220 150" class="h-40 w-full">
    <path :d="a.path" fill="none" class="stroke-primary" stroke-width="2" />
    <path :d="b.path" fill="none" class="stroke-tertiary" stroke-width="2" />
  </svg>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { getSmoothStepPath } from '@m3ui-vue/m3ui-vue/flow'

const props = defineProps<{ from: [number, number]; to: [number, number] }>()
const d = computed(() =>
  getSmoothStepPath({ sourceX: props.from[0], sourceY: props.from[1], targetX: props.to[0], targetY: props.to[1] }).path,
)
</script>

<template>
  <path :d="d" fill="none" stroke="currentColor" />
</template>
```

## Pitfalls

- `borderRadius` is capped by the segment lengths: a tight step shows smaller corners than asked (source: pkg:src/composables/flowPaths.ts:249).
- `centerX` applies to the case where the run is vertical (sides left/right facing each other with room); `centerY` to the horizontal run. A value for the wrong axis is ignored (source: pkg:src/composables/flowPaths.ts:104-128).
- With default sides (`bottom` to `top`) a left-to-right layout produces vertical steps; pass `right` and `left` explicitly (source: pkg:src/composables/flowPaths.ts:93-96).
- A slot edge's hit area follows `pathType`; set `pathType: 'smoothstep'` or the click target is a bezier (source: pkg:src/composables/useFlow.ts:75-79).
- `route` on an edge is honoured only for `smoothstep` and `step` edges not touching circle nodes (source: pkg:src/components/MFlow.vue:643-644; pkg:src/components/MFlow.vue:687-688).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/flow/MFlow.vue; site: https://m3ui.dev/components/flow/mflow. Function reference: https://m3ui.dev/llms-full.txt.
