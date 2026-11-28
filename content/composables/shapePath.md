---
name: shapePath
kind: function
entry: "@m3ui-vue/m3ui-vue/draw"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [strokePath, constrain, itemSvg, toDrawSvg, itemBox, MDrawCanvas]
keywords: [shape, svg path, line, arrow, arrowhead, rectangle, ellipse, outline, diagram, kształt, ścieżka svg, linia, strzałka, grot, prostokąt, elipsa, kontur, rysowanie]
sources:
  - "pkg:src/composables/drawGeometry.ts:8-9"
  - "pkg:src/composables/drawGeometry.ts:25-33"
  - "pkg:src/composables/drawGeometry.ts:158-191"
  - "pkg:src/composables/drawGeometry.ts:349-353"
  - "pkg:src/components/MDrawCanvas.vue:593-600"
  - "lib@9a05736:CHANGELOG.md:274"
  - "docs@51b7fdc:src/pages/components/draw/MDrawCanvas.vue"
  - "nuxt:dist/module.mjs:58-65"
verified: { by: "v07-draw", at: "2026-11-28", method: "source-read" }
---

## Summary

Returns the SVG path of a drawing shape (`line`, `arrow`, `rect`, `ellipse`) given its two corner points and size: `d` is to be **stroked**, and an arrow also gets a `head` path to be **filled** (source: pkg:src/composables/drawGeometry.ts:158-191).

## Usage

- Input is `{ shape, from, to, size }` (a `Pick<DrawShape, ...>`): `shape` is a `DrawShapeKind`, `from`/`to` are `[x, y]`, `size` is the line width (and sets the arrow head size) (source: pkg:src/composables/drawGeometry.ts:8-9; pkg:src/composables/drawGeometry.ts:159).
- It does not need `color`, `fill` or `id`. The fill of a rect or ellipse is not in the path: set `fill` on the `<path>` yourself (`itemSvg` does so only for `rect` and `ellipse`) (source: pkg:src/composables/drawGeometry.ts:349-353).
- To render whole items use `itemSvg` / `toDrawSvg`; use `shapePath` when you draw with your own SVG attributes or components (source: pkg:src/composables/drawGeometry.ts:349-353).
- While the user drags a new shape, run `constrain` on the end point when Shift is held (source: pkg:src/components/MDrawCanvas.vue:369).

## Returns

`{ d: string; head?: string }`. `head` exists only for `arrow` (source: pkg:src/composables/drawGeometry.ts:159; pkg:src/composables/drawGeometry.ts:183-186).

## Lifecycle and SSR

Pure, no Vue, no DOM; safe on the server. Not auto-imported in Nuxt: import from `@m3ui-vue/m3ui-vue/draw` (source: pkg:src/composables/drawGeometry.ts:1-3; nuxt:dist/module.mjs:58-65).

## Behavior

- `rect`: normalised with the smallest x and y as the corner, so `from` and `to` can be any two opposite corners; closed with `Z` (source: pkg:src/composables/drawGeometry.ts:163-167).
- `ellipse`: centred between the points, radii are half of the width and height, drawn as two arcs; a circle when width equals height (source: pkg:src/composables/drawGeometry.ts:168-174).
- `arrow`: the shaft runs from `from` to the base of the head; head length is `min(length * 0.6, max(10, size * 4))` and its half-width (each side of the axis, so the full width is 1.1 of the length) is 0.55 of the length. Zero length is treated as 1 to avoid division by zero (source: pkg:src/composables/drawGeometry.ts:175-187).
- `line` (the `default` branch) is `M from L to`. Any unknown `shape` value also falls into this branch (inferred from source: pkg:src/composables/drawGeometry.ts:188-189).
- Numbers are rounded to 2 decimals (source: pkg:src/composables/drawGeometry.ts:63).
- `itemSvg` strokes `d` with `stroke-width` = `size`, round caps and joins, and fills `head` with the item colour (source: pkg:src/composables/drawGeometry.ts:352).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { shapePath } from '@m3ui-vue/m3ui-vue/draw'

const { d } = shapePath({ shape: 'rect', from: [10, 10], to: [110, 60], size: 3 })
</script>

<template>
  <svg viewBox="0 0 120 70" class="w-48">
    <path :d="d" fill="none" class="stroke-primary" stroke-width="3" />
  </svg>
</template>
```

### Typical: an arrow with its head

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { shapePath } from '@m3ui-vue/m3ui-vue/draw'

const path = computed(() => shapePath({ shape: 'arrow', from: [10, 80], to: [160, 20], size: 4 }))
</script>

<template>
  <svg viewBox="0 0 170 100" class="w-56">
    <path :d="path.d" fill="none" class="stroke-error" stroke-width="4" stroke-linecap="round" />
    <path v-if="path.head" :d="path.head" class="fill-error" />
  </svg>
</template>
```

### Advanced: a live preview that snaps with Shift

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { constrain, shapePath, type DrawShapeKind } from '@m3ui-vue/m3ui-vue/draw'

const kind = ref<DrawShapeKind>('ellipse')
const from = ref<[number, number]>([0, 0])
const to = ref<[number, number]>([0, 0])
const dragging = ref(false)

function pos(e: PointerEvent): [number, number] {
  const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect()
  return [e.clientX - r.left, e.clientY - r.top]
}
function down(e: PointerEvent) {
  dragging.value = true
  from.value = to.value = pos(e)
}
function move(e: PointerEvent) {
  if (!dragging.value) return
  const p = pos(e)
  to.value = e.shiftKey ? constrain(kind.value, from.value, p) : p
}

const preview = computed(() => shapePath({ shape: kind.value, from: from.value, to: to.value, size: 3 }))
</script>

<template>
  <svg class="h-64 w-full touch-none bg-surface-container" @pointerdown="down" @pointermove="move" @pointerup="dragging = false">
    <path :d="preview.d" fill="none" class="stroke-tertiary" stroke-width="3" stroke-linecap="round" />
    <path v-if="preview.head" :d="preview.head" class="fill-tertiary" />
  </svg>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { shapePath } from '@m3ui-vue/m3ui-vue/draw'

const line = shapePath({ shape: 'line', from: [0, 0], to: [80, 20], size: 2 })
</script>

<template>
  <svg viewBox="0 0 90 30"><path :d="line.d" class="stroke-on-surface" stroke-width="2" /></svg>
</template>
```

## Pitfalls

- Stroke `d`, fill `head`. Filling an arrow's `d` draws nothing visible; stroking `head` thickens the point.
- The path does not include the shape's fill: set `fill` yourself for filled rect or ellipse; lines and arrows are never filled (source: pkg:src/composables/drawGeometry.ts:351).
- The returned path is not the item's bounding box: for selection and export use `itemBox` (which adds `size / 2`, but ignores the arrow head width) (source: pkg:src/composables/drawGeometry.ts:213-229).
- A zero-size shape yields a degenerate path; the canvas keeps a dragged shape only when its length is more than 2 units (source: pkg:src/components/MDrawCanvas.vue:418).

## Demo

- No page of its own; see https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/draw/MDrawCanvas.vue ; site: https://m3ui.dev/components/draw/mdrawcanvas. Added in 1.3.0 (source: lib@9a05736:CHANGELOG.md:274).
