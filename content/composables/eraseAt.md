---
name: eraseAt
kind: function
entry: "@m3ui-vue/m3ui-vue/draw"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [hitItem, drawId, transformItem, MDrawCanvas, useDrawing]
keywords: [eraser, erase, cut stroke, split stroke, partial erase, pixel eraser, stroke eraser, remove, gumka, wymazywanie, przecinanie linii, dzielenie śladu, częściowe usuwanie, usuń fragment, rysowanie]
sources:
  - "pkg:src/composables/drawGeometry.ts:52-53"
  - "pkg:src/composables/drawGeometry.ts:239-245"
  - "pkg:src/composables/drawGeometry.ts:281-306"
  - "pkg:src/components/MDrawCanvas.vue:352-363"
  - "pkg:src/components/MDrawCanvas.vue:439-463"
  - "pkg:src/__tests__/drawGeometry.test.ts:14-27"
  - "lib@9a05736:CHANGELOG.md:272"
  - "lib@9a05736:CHANGELOG.md:274"
  - "docs@51b7fdc:src/pages/components/draw/MDrawCanvas.vue"
  - "nuxt:dist/module.mjs:58-65"
verified: { by: "v07-draw", at: "2026-11-28", method: "test-read" }
---

## Summary

The stroke-cutting eraser as a pure function: for one item and an eraser circle `(x, y, r)`, it returns the items that remain. A stroke is cut where the circle passes and may split into several strokes; shapes and text disappear whole when touched (source: pkg:src/composables/drawGeometry.ts:281-306).

## Usage

- Signature: `eraseAt(item, x, y, r): DrawItem[]`. Call it for every item on every eraser move and `flatMap` the results back into the drawing (source: pkg:src/components/MDrawCanvas.vue:439-463).
- Result values mean: `[item]` (the same object) = untouched; `[]` = gone; two or more = a stroke was cut. Comparing `kept.length === 1 && kept[0] === item` tells whether anything changed without a deep comparison (source: pkg:src/composables/drawGeometry.ts:281-284; pkg:src/__tests__/drawGeometry.test.ts:24-27; pkg:src/components/MDrawCanvas.vue:457-458).
- `r` is in drawing units: the canvas passes `eraserSize / zoom`, and moves the eraser in steps of half a radius so a fast swipe does not skip over strokes (source: pkg:src/components/MDrawCanvas.vue:352-363; pkg:src/components/MDrawCanvas.vue:440).
- For whole-item erasing (no cutting) use `hitItem` on each item instead (the canvas `stroke-eraser` tool) (source: pkg:src/components/MDrawCanvas.vue:451-455).

## Returns

`DrawItem[]` (source: pkg:src/composables/drawGeometry.ts:285).

## Lifecycle and SSR

Pure, no Vue, no DOM; safe on the server and in tests. Not auto-imported in Nuxt: import from `@m3ui-vue/m3ui-vue/draw` (source: pkg:src/composables/drawGeometry.ts:1-3; nuxt:dist/module.mjs:58-65).

## Behavior

- Not a stroke: `hitItem(item, x, y, r)` decides; hit gives `[]`, otherwise `[item]` (source: pkg:src/composables/drawGeometry.ts:286).
- Stroke: `reach = r + size / 2`. A point is erased when it is within `reach` of `(x, y)`; a segment whose closest point is within `reach` also cuts the stroke between its two samples (source: pkg:src/composables/drawGeometry.ts:287-302).
- The remaining runs of points become separate strokes with all other fields copied. The first run keeps the original `id`, the others get new ids from `drawId()` (source: pkg:src/composables/drawGeometry.ts:305; pkg:src/__tests__/drawGeometry.test.ts:17-18).
- A leftover run of a single point is dropped, not kept as a dot (inferred from source: pkg:src/composables/drawGeometry.ts:299; pkg:src/composables/drawGeometry.ts:303).
- A one-point stroke is removed when within `reach`, otherwise returned as is (source: pkg:src/composables/drawGeometry.ts:289).
- Everything within reach: `[]` (the test erases a 4-unit line with radius 10) (source: pkg:src/__tests__/drawGeometry.test.ts:21-22).
- Untouched strokes return the same object, so references (and `WeakMap` caches keyed by item) survive (source: pkg:src/__tests__/drawGeometry.test.ts:24-27).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { eraseAt, type DrawStroke } from '@m3ui-vue/m3ui-vue/draw'

const line: DrawStroke = {
  id: 's',
  type: 'stroke',
  pen: 'marker',
  color: '#000000',
  size: 4,
  points: Array.from({ length: 11 }, (_, i): [number, number, number] => [i * 10, 0, 1]),
}
const parts = eraseAt(line, 50, 0, 3) // two strokes: left and right of x = 50
</script>

<template>
  <p>{{ parts.length }} części</p>
</template>
```

### Typical: apply the eraser to the whole drawing

```vue
<script setup lang="ts">
import { eraseAt, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const items = defineModel<DrawItem[]>({ required: true })
const radius = 8

function erase(x: number, y: number) {
  let changed = false
  const next: DrawItem[] = []
  for (const item of items.value) {
    const kept = eraseAt(item, x, y, radius)
    if (kept.length !== 1 || kept[0] !== item) changed = true
    next.push(...kept)
  }
  if (changed) items.value = next
}
</script>

<template>
  <svg class="h-64 w-full touch-none" @pointermove="(e) => e.buttons === 1 && erase(e.offsetX, e.offsetY)">
    <slot />
  </svg>
</template>
```

### Advanced: erase along a swipe without skipping strokes

```vue
<script setup lang="ts">
import { eraseAt, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const items = defineModel<DrawItem[]>({ required: true })
const radius = 10
let last: { x: number; y: number } | null = null

function eraseAlong(x: number, y: number) {
  const from = last ?? { x, y }
  const step = radius / 2 // as in MDrawCanvas: samples at most half a radius apart
  const dist = Math.hypot(x - from.x, y - from.y)
  const n = Math.max(1, Math.ceil(dist / step))
  let next = items.value
  for (let k = 1; k <= n; k++) {
    const px = from.x + ((x - from.x) * k) / n
    const py = from.y + ((y - from.y) * k) / n
    next = next.flatMap((item) => eraseAt(item, px, py, radius))
  }
  last = { x, y }
  if (next.length !== items.value.length || next.some((it, i) => it !== items.value[i])) items.value = next
}
</script>

<template>
  <svg
    class="h-64 w-full touch-none"
    @pointerdown="last = null"
    @pointermove="(e) => e.buttons === 1 && eraseAlong(e.offsetX, e.offsetY)"
    @pointerup="last = null"
  >
    <slot />
  </svg>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { eraseAt, type DrawShape } from '@m3ui-vue/m3ui-vue/draw'

const arrow: DrawShape = { id: 'a', type: 'shape', shape: 'arrow', from: [0, 0], to: [50, 0], color: '#000000', size: 3 }
const left = computed(() => eraseAt(arrow, 25, 0, 5).length) // 0: shapes go whole
</script>

<template>
  <span>{{ left }}</span>
</template>
```

## Pitfalls

- Shapes and text are removed whole, not cut: "partial erase" only exists for strokes (source: pkg:src/composables/drawGeometry.ts:283).
- Sampling matters: with a fast pointer the eraser circle jumps over thin strokes. The function covers the gap *inside* one stroke between samples but not between two eraser positions, so interpolate the eraser path as in the advanced example (source: pkg:src/components/MDrawCanvas.vue:352-363).
- New ids come from `drawId()`, which is not stable between runs: do not use a cut stroke's id for anything persistent before you commit the result.
- It ignores layers and locks; skip locked or hidden items before calling (the canvas does) (source: pkg:src/components/MDrawCanvas.vue:445-449).
- Undo: apply the whole sweep to a draft and commit once when the pointer is released, so one undo restores the whole swipe (source: pkg:src/components/MDrawCanvas.vue:436-463).

## Demo

- No page of its own; see https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/draw/MDrawCanvas.vue ; site: https://m3ui.dev/components/draw/mdrawcanvas. The cutting eraser is described in the 1.3.0 notes (source: lib@9a05736:CHANGELOG.md:272).
