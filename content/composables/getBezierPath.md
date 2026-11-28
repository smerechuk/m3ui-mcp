---
name: getBezierPath
kind: function
entry: "@m3ui-vue/m3ui-vue/flow"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [getSmoothStepPath, getStepPath, getStraightPath, arrowPath, useFlow, MFlow]
keywords: [bezier, curve, edge path, svg path, cubic, connector, custom edge, edge slot, curvature, krzywa, ścieżka krawędzi, połączenie, krawędź, własna krawędź, zakrzywienie, linia łącząca]
sources:
  - "pkg:src/composables/flowPaths.ts"
  - "pkg:src/components/MFlow.vue"
  - "pkg:src/components/_MFlowEdge.vue"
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

`getBezierPath(params)` returns an SVG cubic-curve path between two points that leaves the source and arrives at the target square to the sides of their nodes, together with the label position and the end angles. It is the shape of the default `bezier` edge of `MFlow` and the one to call in a `#edge-<type>` slot of your own (source: pkg:src/composables/flowPaths.ts:61-78; pkg:src/components/MFlow.vue:642-647).

## Usage

- Use it when you draw edges yourself (a `#edge-<type>` slot, an exported SVG, a connector between two DOM elements that are not an `MFlow`). In the plain `MFlow` the default edge already is this curve; you only set `type`, `color`, `width` on the edge (source: pkg:src/composables/useFlow.ts:73-91).
- Pass the two ends in flow coordinates and the side of each node they come from (`sourcePosition` default `'bottom'`, `targetPosition` default `'top'`). For a horizontal flow pass `'right'` and `'left'` (source: pkg:src/composables/flowPaths.ts:8-17).
- `curvature` (default `0.25`) matters only when the target lies **behind** the source's side; then the control points reach out further so the curve loops around (source: pkg:src/composables/flowPaths.ts:47-51; pkg:src/composables/flowPaths.ts:61-66).
- Other shapes with the same parameters: `getSmoothStepPath` (rounded right angles), `getStepPath` (sharp), `getStraightPath`. Inside `MFlow` the shape is chosen by the edge's `type` or, for a slot edge, by `pathType` (source: pkg:src/components/MFlow.vue:642-653).
- Import from `@m3ui-vue/m3ui-vue/flow`.

## Returns

`FlowEdgePath`: `{ path, labelX, labelY, sourceAngle, targetAngle }`.

| Field | Meaning |
|---|---|
| `path` | The SVG `d` string: `M<sx>,<sy> C<c1x>,<c1y> <c2x>,<c2y> <tx>,<ty>`, numbers rounded to 2 decimals |
| `labelX`, `labelY` | The curve's midpoint (t = 0.5) |
| `sourceAngle` | Direction the curve leaves the source in, radians (0 = right, π/2 = down) |
| `targetAngle` | Direction it arrives in: the way an arrowhead points |

(source: pkg:src/composables/flowPaths.ts:19-29; pkg:src/composables/flowPaths.ts:71-77). The angles are the side normals, not the tangent at the very end of the curve (source: pkg:src/composables/flowPaths.ts:75-76).

## Lifecycle and SSR

- A pure function, no Vue, no DOM, no state: safe on the server and in workers (source: pkg:src/composables/flowPaths.ts:1-3).
- Nuxt: not auto-imported (only `use*` values are). Import it from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:62-64).

## Behavior

- Control points: from each end along the side's direction by half the distance to the other end when the other end is in front (`0.5 * distance`), else `curvature * 25 * sqrt(-distance)` when it is behind (source: pkg:src/composables/flowPaths.ts:47-51).
- Test: from `(0,0)` leaving `right` to `(200,100)` arriving at `left` gives `M0,0 C100,0 100,100 200,100`, label `(100, 50)`, `targetAngle` 0 (source: pkg:src/__tests__/flowLayout.test.ts:81-87).
- With the defaults (`bottom` to `top`) the same ends give `M0,0 C0,50 200,50 200,100` and both angles π/2 (verified by running the function: inferred from source: pkg:src/composables/flowPaths.ts:64-77).
- With the target behind the source (`sourceX 200` to `targetX 0`, `right` to `left`) and `curvature: 0.5` the control points go to about `x = 376.78` and `x = -176.78`: a loop that grows with the square root of the distance (inferred from source: pkg:src/composables/flowPaths.ts:49-51).
- `MFlow` draws its arrowheads from `targetAngle` with `arrowPath(..., 9, closed)`, backed off by the handle's inset (source: pkg:src/components/_MFlowEdge.vue:80-90).

## Examples

### Minimal: a path in a plain SVG

```vue
<script setup lang="ts">
import { getBezierPath } from '@m3ui-vue/m3ui-vue/flow'

const edge = getBezierPath({
  sourceX: 20, sourceY: 20, sourcePosition: 'right',
  targetX: 220, targetY: 100, targetPosition: 'left',
})
</script>

<template>
  <svg viewBox="0 0 240 120" class="h-32 w-full text-primary">
    <path :d="edge.path" fill="none" stroke="currentColor" stroke-width="2" />
    <circle :cx="edge.labelX" :cy="edge.labelY" r="3" class="fill-tertiary" />
  </svg>
</template>
```

### Typical: an `#edge-<type>` slot with a custom curvature and label

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlow, getBezierPath, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref<FlowNode[]>([
  { id: 'a', position: { x: 0, y: 0 }, data: { label: 'Przyjęcie' } },
  { id: 'b', position: { x: 320, y: 120 }, data: { label: 'Wydanie' } },
])
const edges = ref<FlowEdge[]>([{ id: 'e1', source: 'a', target: 'b', type: 'loose', label: 'przesunięcie' }])
</script>

<template>
  <MFlow v-model:nodes="nodes" v-model:edges="edges" fit-view class="h-80">
    <template #edge-loose="{ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, selected }">
      <!-- the slot receives a ready-made `path`; call getBezierPath to change its shape -->
      <path
        :d="getBezierPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition, curvature: 0.6 }).path"
        fill="none"
        :class="selected ? 'stroke-primary' : 'stroke-outline'"
        stroke-width="2"
        stroke-dasharray="6 4"
      />
    </template>
  </MFlow>
</template>
```

### Advanced: a connector between two DOM elements with an arrowhead

```vue
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { arrowPath, getBezierPath } from '@m3ui-vue/m3ui-vue/flow'

const from = ref<HTMLElement>()
const to = ref<HTMLElement>()
const box = ref<HTMLElement>()
const ends = ref({ sx: 0, sy: 0, tx: 0, ty: 0 })

function measure() {
  if (!from.value || !to.value || !box.value) return
  const o = box.value.getBoundingClientRect()
  const a = from.value.getBoundingClientRect()
  const b = to.value.getBoundingClientRect()
  ends.value = { sx: a.right - o.left, sy: a.top + a.height / 2 - o.top, tx: b.left - o.left, ty: b.top + b.height / 2 - o.top }
}
onMounted(measure)

const edge = computed(() => getBezierPath({
  sourceX: ends.value.sx, sourceY: ends.value.sy, sourcePosition: 'right',
  targetX: ends.value.tx, targetY: ends.value.ty, targetPosition: 'left',
}))
const head = computed(() => arrowPath(ends.value.tx, ends.value.ty, edge.value.targetAngle, 10, true))
</script>

<template>
  <div ref="box" class="relative flex h-40 items-center justify-between p-4">
    <div ref="from" class="rounded-lg bg-surface-container p-3">Skąd</div>
    <div ref="to" class="mt-16 rounded-lg bg-surface-container p-3">Dokąd</div>
    <svg class="pointer-events-none absolute inset-0 size-full text-primary" aria-hidden="true">
      <path :d="edge.path" fill="none" stroke="currentColor" stroke-width="2" />
      <path :d="head" fill="currentColor" stroke="currentColor" stroke-linejoin="round" />
    </svg>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
// functions are not auto-imported: import from the flow entry
import { getBezierPath } from '@m3ui-vue/m3ui-vue/flow'

const d = getBezierPath({ sourceX: 0, sourceY: 0, targetX: 120, targetY: 80 }).path
</script>

<template>
  <svg viewBox="0 0 120 80" class="h-20"><path :d="d" fill="none" stroke="currentColor" /></svg>
</template>
```

## Pitfalls

- Defaults are `bottom` to `top`; for a left-to-right layout forgetting `sourcePosition: 'right'` and `targetPosition: 'left'` draws a vertical S curve (source: pkg:src/composables/flowPaths.ts:64-65).
- Coordinates are **flow coordinates** (the same space as `node.position`), not page pixels; inside an `MFlow` slot use the `sourceX`... props the slot gives you (source: pkg:src/composables/flowPaths.ts:1-3; pkg:src/components/MFlow.vue:42).
- `curvature` has no visible effect when the target is in front of the source: the control points then are at half the distance (source: pkg:src/composables/flowPaths.ts:49-51).
- In a `#edge-<type>` slot the edge's hit area follows `pathType` (default `bezier`), not whatever you draw; set `pathType` to match your shape or clicks will miss the line (source: pkg:src/composables/useFlow.ts:75-79; lib@9a05736:CHANGELOG.md:262).
- Edges that touch a `circle` node are drawn center to center (a `straight` unless the edge has a type) and do not go through this function's side logic (source: pkg:src/components/MFlow.vue:660-686).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/flow/MFlow.vue (edge types); site: https://m3ui.dev/components/flow/mflow. The function itself is listed in https://m3ui.dev/llms-full.txt.
