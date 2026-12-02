---
name: strokePath
kind: function
entry: "@m3ui-vue/m3ui-vue/draw"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [shapePath, smoothPoints, simulatePressure, itemSvg, toDrawSvg, MDrawCanvas]
keywords: [stroke, path, svg path, outline, freehand, pressure, variable width, ink, pen, brush, marker, highlighter, ślad, ścieżka svg, kontur, odręczne, nacisk, zmienna grubość, pióro, pędzel]
sources:
  - "pkg:src/composables/drawGeometry.ts:5-24"
  - "pkg:src/composables/drawGeometry.ts:55-61"
  - "pkg:src/composables/drawGeometry.ts:100-156"
  - "pkg:src/composables/drawGeometry.ts:344-348"
  - "pkg:src/components/MDrawCanvas.vue:593-600"
  - "pkg:src/__tests__/drawGeometry.test.ts:10-13"
  - "lib@5999b7c:CHANGELOG.md:412"
  - "docs@b784151:src/pages/components/draw/MDrawCanvas.vue"
  - "nuxt:dist/module.mjs:63-70"
verified: { by: "v07-draw", at: "2026-11-28", method: "test-read" }
---

## Summary

Turns a freehand stroke (points with pressure, a width and a pen type) into the SVG `d` string of its **filled outline**: width follows pressure, ends taper, caps are round. Fill the path (do not stroke it) (source: pkg:src/composables/drawGeometry.ts:117-156).

## Usage

- Input is only `{ points, size, pen }` (a `Pick<DrawStroke, ...>`), so you can call it on a bare object without `id`/`color`. `points` are `DrawPoint = [x, y, pressure]` with pressure 0-1; `size` is the width at full pressure in drawing units; `pen` is `'pen' | 'brush' | 'marker' | 'highlighter'` (source: pkg:src/composables/drawGeometry.ts:5-8; pkg:src/composables/drawGeometry.ts:18-24; pkg:src/composables/drawGeometry.ts:118).
- Use it to render saved drawings without `MDrawCanvas` (a thumbnail, a read-only view, a print page). To render whole items (strokes, shapes, text) use `itemSvg` or `toDrawSvg`, which call it for you (source: pkg:src/composables/drawGeometry.ts:344-348).
- Opacity is not part of the path: the highlighter's 0.35 opacity is applied as `fill-opacity` by `itemSvg` and the canvas, so set it yourself when you render a bare path (source: pkg:src/composables/drawGeometry.ts:55-61; pkg:src/composables/drawGeometry.ts:346-347).
- Pen table: `pen` thinning 0.6 / taper 0.4, `brush` 0.85 / 1, `marker` 0 / 0, `highlighter` 0 / 0 (source: pkg:src/composables/drawGeometry.ts:56-61).

## Returns

A path string; `''` for no points (source: pkg:src/composables/drawGeometry.ts:119-120).

## Lifecycle and SSR

Pure, no Vue, no DOM: safe on the server and in tests. Not auto-imported in Nuxt: import from `@m3ui-vue/m3ui-vue/draw` (source: pkg:src/composables/drawGeometry.ts:1-3; nuxt:dist/module.mjs:63-70).

## Behavior

- Radius at each point: `size / 2 * (1 - thinning * (1 - pressure))`, at least 0.25. With `thinning: 0` the width is constant whatever the pressure (source: pkg:src/composables/drawGeometry.ts:107-108; pkg:src/composables/drawGeometry.ts:113).
- Taper: each end eases in/out over `min(total_length / 3, size * 3 * taper)`; the radius never drops below 15% of full in the taper (source: pkg:src/composables/drawGeometry.ts:105-112).
- A single point, or points all within 0.5 units of the first, becomes a circle with the largest radius (a dot) built from two arcs (source: pkg:src/composables/drawGeometry.ts:122-126; pkg:src/__tests__/drawGeometry.test.ts:10-13).
- Otherwise the outline is built from a left and a right offset of the points (normal from the neighbouring points), each side as quadratic curves through midpoints, joined by two round-cap arcs: the path matches `M...A...A...Z` (source: pkg:src/composables/drawGeometry.ts:127-155; pkg:src/__tests__/drawGeometry.test.ts:11).
- Numbers are rounded to 2 decimals, so paths stay short and deterministic (source: pkg:src/composables/drawGeometry.ts:63).
- The canvas caches the result per item object in a `WeakMap`; if you mutate an item in place, create a new object so the cache (and your own memoisation) is invalidated (source: pkg:src/components/MDrawCanvas.vue:593-600).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { strokePath, type DrawPoint } from '@m3ui-vue/m3ui-vue/draw'

const points: DrawPoint[] = [[10, 40, 0.4], [40, 20, 0.9], [80, 40, 0.9], [110, 20, 0.4]]
const d = strokePath({ points, size: 10, pen: 'pen' })
</script>

<template>
  <svg viewBox="0 0 120 60" class="w-48">
    <path :d="d" class="fill-on-surface" />
  </svg>
</template>
```

### Typical: render a saved drawing read-only

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { strokePath, shapePath, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const props = defineProps<{ items: DrawItem[] }>()

const strokes = computed(() =>
  props.items
    .filter((i) => i.type === 'stroke')
    .map((s) => ({ id: s.id, d: strokePath(s), color: s.color, opacity: s.pen === 'highlighter' ? 0.35 : 1 })),
)
const shapes = computed(() =>
  props.items.filter((i) => i.type === 'shape').map((s) => ({ id: s.id, ...shapePath(s), color: s.color, width: s.size })),
)
</script>

<template>
  <svg viewBox="0 0 400 300" class="w-full">
    <path v-for="s in strokes" :key="s.id" :d="s.d" :fill="s.color" :fill-opacity="s.opacity" />
    <g v-for="s in shapes" :key="s.id">
      <path :d="s.d" fill="none" :stroke="s.color" :stroke-width="s.width" stroke-linecap="round" />
      <path v-if="s.head" :d="s.head" :fill="s.color" />
    </g>
  </svg>
</template>
```

### Advanced: compare the four pens on the same line

```vue
<script setup lang="ts">
import { strokePath, type DrawPen, type DrawPoint } from '@m3ui-vue/m3ui-vue/draw'

const pens: DrawPen[] = ['pen', 'brush', 'marker', 'highlighter']
// pressure rises then falls along the stroke
const line: DrawPoint[] = Array.from({ length: 24 }, (_, i) => [8 + i * 10, 20, Math.sin((i / 23) * Math.PI)])

function pathFor(pen: DrawPen) {
  return strokePath({ points: line, size: 14, pen })
}
function opacityFor(pen: DrawPen) {
  return pen === 'highlighter' ? 0.35 : 1
}
</script>

<template>
  <svg viewBox="0 0 250 160" class="w-full">
    <path
      v-for="(pen, i) in pens"
      :key="pen"
      :d="pathFor(pen)"
      :transform="`translate(0 ${i * 38})`"
      :fill-opacity="opacityFor(pen)"
      class="fill-primary"
    />
  </svg>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { strokePath } from '@m3ui-vue/m3ui-vue/draw'

const d = strokePath({ points: [[5, 5, 1], [60, 30, 1]], size: 6, pen: 'marker' })
</script>

<template>
  <svg viewBox="0 0 70 40"><path :d="d" class="fill-on-surface" /></svg>
</template>
```

## Pitfalls

- Use `fill`, not `stroke`: the path is already the outline. Stroking it doubles the width.
- A highlighter looks opaque unless you add `fill-opacity` (0.35 in the library).
- Pressure is not clamped: for `pen` and `brush` (thinning above 0) a value above 1 widens the line past `size`, and below 0 thins it further; `marker` and `highlighter` ignore pressure (inferred from source: pkg:src/composables/drawGeometry.ts:56-61; pkg:src/composables/drawGeometry.ts:108; pkg:src/composables/drawGeometry.ts:113).
- Duplicate points are harmless: the direction at a point comes from its two neighbours (the previous and the next point, the point itself at an end). When those coincide the length is 0, it falls back to 1, the normal is a zero vector (not NaN) and the outline has no width offset at that sample (source: pkg:src/composables/drawGeometry.ts:130-136).
- Draw very long strokes (thousands of points) sparingly: the path is rebuilt on every call; memoise per item (as the canvas does).

## Demo

- No page of its own; see https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/draw/MDrawCanvas.vue ; site: https://m3ui.dev/components/draw/mdrawcanvas. Added in 1.3.0 (source: lib@5999b7c:CHANGELOG.md:412).
