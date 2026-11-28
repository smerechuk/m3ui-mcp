---
name: smoothStepPoints
kind: function
entry: "@m3ui-vue/m3ui-vue/flow"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: [getSmoothStepPath, getStepPath, routePoints, pointsToRoute, getRoutedPath, MFlow]
keywords: [corners, polyline, orthogonal route, step points, edge geometry, hit test, bend points, narożniki, łamana, punkty załamania, trasa ortogonalna, geometria krawędzi, punkty krawędzi]
sources:
  - "pkg:src/composables/flowPaths.ts"
  - "pkg:src/components/MFlow.vue"
  - "pkg:src/__tests__/flowLayout.test.ts"
  - "pkg:src/flow.ts"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md"
  - "https://m3ui.dev/llms-full.txt"
verified: { by: "v05-flow", at: "2026-11-28", method: "test-read" }
---

## Summary

`smoothStepPoints(params)` returns the corner points `[x, y][]` of the orthogonal route that `getSmoothStepPath` and `getStepPath` draw: from the source, through the turns, to the target, with repeated and collinear points removed. Use it when you need the geometry (to draw your own corners, to measure, to hit-test) instead of the SVG string (source: pkg:src/composables/flowPaths.ts:92-138).

## Usage

- Use it to build a custom orthogonal edge (a different corner style, a jump-over marker at crossings), to place a label on a chosen segment, or to turn the default route into a `route` for editing with `pointsToRoute` (source: pkg:src/composables/flowPaths.ts:92-138; pkg:src/composables/flowPaths.ts:205-227).
- Same parameters as `getSmoothStepPath` minus `borderRadius`: the two ends, the sides (`sourcePosition` default `'bottom'`, `targetPosition` default `'top'`), `offset` (default 20), `centerX`, `centerY` (source: pkg:src/composables/flowPaths.ts:84-96).
- Inside `MFlow` the same function gives the corners used for hit-testing and for the grips of `edgesReroutable` (source: pkg:src/components/MFlow.vue:725-732).
- `centerX` / `centerY` were added in 1.3.8 (source: lib@9a05736:CHANGELOG.md:119).
- Import from `@m3ui-vue/m3ui-vue/flow`.

## Returns

`Pt[]`, that is `[number, number][]`: the ends are first and last; between them 0 to 4 turns. Collinear neighbours collapse, so a straight run is just two points (source: pkg:src/composables/flowPaths.ts:80; pkg:src/composables/flowPaths.ts:140-154).

## Lifecycle and SSR

- A pure function, safe on the server (source: pkg:src/composables/flowPaths.ts:1-3).
- Nuxt: not auto-imported; import from `@m3ui-vue/m3ui-vue/flow` (source: nuxt:dist/module.mjs:62-64).

## Behavior

Results from running the function (not rounded; ends `(0,0)` to `(200,100)` unless noted) (inferred from source: pkg:src/composables/flowPaths.ts:92-138):

| Sides (source to target) | Points |
|---|---|
| `right` to `left` (room between) | `[0,0] [100,0] [100,100] [200,100]` (pinned by the test) |
| `right` to `top` | `[0,0] [200,0] [200,100]` (pinned by the test) |
| `bottom` to `top` (the defaults) | `[0,0] [0,50] [200,50] [200,100]` |
| `right` to `right` | `[0,0] [220,0] [220,100] [200,100]`: round past the farther side |
| `right` to `left`, target behind (`200,0` to `0,100`) | `[200,0] [220,0] [220,50] [-20,50] [-20,100] [0,100]` |
| `bottom` to `top`, too close (`0,0` to `30,10`) | `[0,0] [0,20] [15,20] [15,-10] [30,-10] [30,10]`: out by `offset`, across, back |

- The test pins the first two rows and the "behind" case through `pts[1]`, `pts.at(-2)` and `pts.at(-1)` (source: pkg:src/__tests__/flowLayout.test.ts:90-106).
- A "room" case needs the ends at least `2 * offset` apart along the facing axis; closer than that the path detours (source: pkg:src/composables/flowPaths.ts:105; pkg:src/composables/flowPaths.ts:119).
- `centerX` moves the vertical middle run, `centerY` the horizontal one; each only where such a run exists (for `right` to `left` with room, `centerX`: `[0,0] [60,0] [60,100] [200,100]` for `centerX: 60`) (inferred from source: pkg:src/composables/flowPaths.ts:107; pkg:src/composables/flowPaths.ts:115; pkg:src/composables/flowPaths.ts:120-127).
- `MFlow` adds `centerX` / `centerY` itself when `edgeSpacing` separates parallel runs (source: pkg:src/components/MFlow.vue:722; lib@9a05736:CHANGELOG.md:116).

## Examples

### Minimal: print the corners

```vue
<script setup lang="ts">
import { smoothStepPoints } from '@m3ui-vue/m3ui-vue/flow'

const points = smoothStepPoints({
  sourceX: 0, sourceY: 0, sourcePosition: 'right',
  targetX: 200, targetY: 100, targetPosition: 'left',
})
</script>

<template>
  <pre class="text-body-small">{{ JSON.stringify(points) }}</pre>
</template>
```

### Typical: your own corner style (a chamfer instead of a round corner)

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { smoothStepPoints } from '@m3ui-vue/m3ui-vue/flow'

const ends = {
  sourceX: 10, sourceY: 10, sourcePosition: 'right' as const,
  targetX: 210, targetY: 100, targetPosition: 'left' as const,
}

const d = computed(() => {
  const pts = smoothStepPoints(ends)
  const cut = 8
  let out = `M${pts[0]![0]},${pts[0]![1]}`
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1]!
    const [x, y] = pts[i]!
    const [nx, ny] = pts[i + 1]!
    const k1 = Math.min(cut, Math.hypot(x - px, y - py) / 2) / (Math.hypot(x - px, y - py) || 1)
    const k2 = Math.min(cut, Math.hypot(nx - x, ny - y) / 2) / (Math.hypot(nx - x, ny - y) || 1)
    out += ` L${x - (x - px) * k1},${y - (y - py) * k1} L${x + (nx - x) * k2},${y + (ny - y) * k2}`
  }
  const last = pts[pts.length - 1]!
  return `${out} L${last[0]},${last[1]}`
})
</script>

<template>
  <svg viewBox="0 0 220 110" class="h-32 w-full text-primary">
    <path :d="d" fill="none" stroke="currentColor" stroke-width="2" />
  </svg>
</template>
```

### Advanced: label on the longest segment and a stored route

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { getSmoothStepPath, pointsToRoute, smoothStepPoints } from '@m3ui-vue/m3ui-vue/flow'

const ends = {
  sourceX: 0, sourceY: 0, sourcePosition: 'right' as const,
  targetX: 300, targetY: 140, targetPosition: 'left' as const,
}
const pts = computed(() => smoothStepPoints(ends))

// the middle of the longest segment
const label = computed(() => {
  let best = { len: -1, x: 0, y: 0 }
  for (let i = 1; i < pts.value.length; i++) {
    const [ax, ay] = pts.value[i - 1]!
    const [bx, by] = pts.value[i]!
    const len = Math.hypot(bx - ax, by - ay)
    if (len > best.len) best = { len, x: (ax + bx) / 2, y: (ay + by) / 2 }
  }
  return best
})

// the same corners as an editable route (what FlowEdge.route holds)
const route = computed(() => pointsToRoute(pts.value, ends.sourcePosition, ends.targetPosition))
const d = computed(() => getSmoothStepPath(ends).path)
</script>

<template>
  <svg viewBox="-10 -10 320 160" class="h-44 w-full text-primary">
    <path :d="d" fill="none" stroke="currentColor" stroke-width="2" />
    <text :x="label.x" :y="label.y - 6" text-anchor="middle" class="fill-on-surface text-label-small">route {{ route.join(', ') }}</text>
  </svg>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { smoothStepPoints } from '@m3ui-vue/m3ui-vue/flow'

const points = smoothStepPoints({ sourceX: 0, sourceY: 0, targetX: 100, targetY: 80 })
</script>

<template>
  <code>{{ points.length }} punktów</code>
</template>
```

## Pitfalls

- The `centerX` / `centerY` you pass are used only for the middle run of the matching case; for a perpendicular pair (a side to a top) there is no middle run and they are ignored (source: pkg:src/composables/flowPaths.ts:129-136).
- The result is a polyline for the shape **without** the user's `route`. For an edge that has one use `routePoints`; `MFlow` itself picks one or the other the same way (source: pkg:src/components/MFlow.vue:725-732).
- Points are plain arrays `[x, y]`, not `{ x, y }` objects (source: pkg:src/composables/flowPaths.ts:80).
- `since` is `null` because the changelog never announces the function: the 1.3.0 entry lists the other path helpers, and 1.3.8 only mentions it as taking `centerX` / `centerY` (source: lib@9a05736:CHANGELOG.md:259; lib@9a05736:CHANGELOG.md:119).

## Demo

- No demo page of its own; used by `MFlow`'s step edges: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/flow/MFlow.vue; site: https://m3ui.dev/components/flow/mflow. Function reference: https://m3ui.dev/llms-full.txt.
