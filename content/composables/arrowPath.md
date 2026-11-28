---
name: arrowPath
kind: function
entry: "@m3ui-vue/m3ui-vue/flow"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [getBezierPath, getSmoothStepPath, getStepPath, getStraightPath, MFlow]
keywords: [arrow, arrowhead, marker, edge end, svg path, closed arrow, open arrow, target angle, strzałka, grot, znacznik, koniec krawędzi, kąt]
sources:
  - "pkg:src/composables/flowPaths.ts"
  - "pkg:src/components/_MFlowEdge.vue"
  - "pkg:src/components/MFlow.vue"
  - "pkg:src/__tests__/flowLayout.test.ts"
  - "pkg:src/flow.ts"
  - "nuxt:dist/module.mjs"
  - "https://m3ui.dev/llms-full.txt"
  - "pkg:src/composables/useFlow.ts"
verified: { by: "v05-flow", at: "2026-11-28", method: "test-read" }
---

## Summary

`arrowPath(x, y, angle, size = 10, closed = false)` returns the SVG path of an arrowhead whose tip is at `(x, y)` pointing along `angle` (radians): two strokes when open, the outline of a filled triangle when closed. Pair it with the `targetAngle` / `sourceAngle` that the path functions return (source: pkg:src/composables/flowPaths.ts:308-318).

## Usage

- Use it for the arrowheads of your own edges in a `#edge-<type>` slot, or to mark the end of any SVG line. `MFlow`'s own markers (`markerEnd`, `markerStart`: `'arrow'`, `'arrow-closed'`, `'none'`) are drawn with it, size 9 (source: pkg:src/components/_MFlowEdge.vue:80-90; pkg:src/composables/useFlow.ts:64).
- `angle` 0 points right, π/2 down (the SVG y axis grows down). For an end of an edge use the `targetAngle` of the `FlowEdgePath`; for a start arrow use `sourceAngle + Math.PI` (source: pkg:src/composables/flowPaths.ts:25-27; pkg:src/components/_MFlowEdge.vue:88-90).
- `size` is the length of each barb in px (default 10). The barbs are spread by 0.45 rad (about 26 degrees) to either side of the line (source: pkg:src/composables/flowPaths.ts:309-314).
- In the open form give the path `fill="none"`; in the closed form fill it with the line's colour (source: pkg:src/components/_MFlowEdge.vue:141).
- Import from `@m3ui-vue/m3ui-vue/flow`.

## Returns

A `string` for the `d` attribute. Open: `M<ax>,<ay> L<x>,<y> L<bx>,<by>`; closed: `M<x>,<y> L<ax>,<ay> L<bx>,<by> Z`, numbers rounded to 2 decimals (source: pkg:src/composables/flowPaths.ts:315-317).

## Lifecycle and SSR

- A pure function, safe on the server (source: pkg:src/composables/flowPaths.ts:1-3).
- Nuxt: not auto-imported; import from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:62-64).

## Behavior

- Test: `arrowPath(10, 0, 0, 10, true)` matches `^M10,0 L.+ Z$` (source: pkg:src/__tests__/flowLayout.test.ts:111).
- Run once: `arrowPath(100, 50, Math.PI / 2)` gives `M95.65,41 L100,50 L104.35,41`; `arrowPath(100, 50, 0, 6, true)` gives `M100,50 L94.6,52.61 L94.6,47.39 Z` (inferred from source: pkg:src/composables/flowPaths.ts:309-317).
- `MFlow` backs the tip off by the handle's inset along the angle, so the head stops at the rim of the handle rather than under it (source: pkg:src/components/_MFlowEdge.vue:80-83; pkg:src/components/MFlow.vue:638-639).
- The built-in head takes the line's colour and fills only for `arrow-closed` (source: pkg:src/components/_MFlowEdge.vue:133-141).

## Examples

### Minimal: closed and open heads

```vue
<script setup lang="ts">
import { arrowPath } from '@m3ui-vue/m3ui-vue/flow'

const closed = arrowPath(60, 20, 0, 12, true)
const open = arrowPath(60, 60, 0, 12)
</script>

<template>
  <svg viewBox="0 0 80 80" class="h-20 text-primary">
    <path d="M0,20 L60,20" stroke="currentColor" stroke-width="2" />
    <path :d="closed" fill="currentColor" stroke="currentColor" stroke-linejoin="round" />
    <path d="M0,60 L60,60" stroke="currentColor" stroke-width="2" />
    <path :d="open" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
  </svg>
</template>
```

### Typical: arrowheads on both ends of a custom edge

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, arrowPath, getBezierPath, type FlowEdge, type FlowNode, type FlowPosition } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'a', position: { x: 0, y: 0 }, data: { label: 'Magazyn A' } },
  { id: 'b', position: { x: 360, y: 120 }, data: { label: 'Magazyn B' } },
])
const edges = ref<FlowEdge[]>([{ id: 'e1', source: 'a', target: 'b', type: 'both', pathType: 'bezier' }])

function geometry(g: { sourceX: number; sourceY: number; sourcePosition: FlowPosition; targetX: number; targetY: number; targetPosition: FlowPosition }) {
  const p = getBezierPath(g)
  return {
    line: p.path,
    end: arrowPath(g.targetX, g.targetY, p.targetAngle, 9, true),
    start: arrowPath(g.sourceX, g.sourceY, p.sourceAngle + Math.PI, 9, true),
  }
}
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" fit-view class="h-80">
    <template #edge-both="{ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition }">
      <g class="text-outline">
        <path :d="geometry({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition }).line" fill="none" stroke="currentColor" stroke-width="2" />
        <path :d="geometry({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition }).end" fill="currentColor" stroke="currentColor" />
        <path :d="geometry({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition }).start" fill="currentColor" stroke="currentColor" />
      </g>
    </template>
  </MFlow>
</template>
```

### Advanced: arrowhead stopping at a handle's rim

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { arrowPath, getSmoothStepPath, type FlowPosition } from '@m3ui-vue/m3ui-vue/flow'

// Values as an `#edge-<type>` slot gives them: `targetInset` is how far the end sits inside a handle
const props = defineProps<{
  sourceX: number; sourceY: number; sourcePosition: FlowPosition
  targetX: number; targetY: number; targetPosition: FlowPosition
  targetInset: number
}>()

const edge = computed(() => getSmoothStepPath(props))
const head = computed(() => {
  const a = edge.value.targetAngle
  // pull the tip back along the line, as MFlow does for its own markers
  return arrowPath(props.targetX - props.targetInset * Math.cos(a), props.targetY - props.targetInset * Math.sin(a), a, 9, true)
})
</script>

<template>
  <g class="text-primary">
    <path :d="edge.path" fill="none" stroke="currentColor" stroke-width="2" />
    <path :d="head" fill="currentColor" stroke="currentColor" stroke-linejoin="round" />
  </g>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { arrowPath } from '@m3ui-vue/m3ui-vue/flow'

const head = arrowPath(40, 20, 0, 10, true)
</script>

<template>
  <svg viewBox="0 0 50 40" class="h-10"><path :d="head" fill="currentColor" /></svg>
</template>
```

## Pitfalls

- The angle is in **radians**, not degrees, and 0 is right (source: pkg:src/composables/flowPaths.ts:308).
- A start arrow must point backwards: add `Math.PI` to `sourceAngle` (source: pkg:src/components/_MFlowEdge.vue:88-90).
- Forgetting `fill="none"` on the open form fills the two barbs as a triangle in the default black; the closed form needs `fill` to look solid (source: pkg:src/composables/flowPaths.ts:315-317).
- The angles from `getBezierPath` are the side normals, not the tangent at the tip; for a curve that arrives at an angle the head still points straight into the side (source: pkg:src/composables/flowPaths.ts:75-76).
- For an `MFlow` edge you usually do not need this: set `markerEnd` / `markerStart` on the edge instead (source: pkg:src/composables/useFlow.ts:91-93).

## Demo

- No demo page of its own; see the edge options on the MFlow page: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/flow/MFlow.vue; site: https://m3ui.dev/components/flow/mflow. Function reference: https://m3ui.dev/llms-full.txt.
