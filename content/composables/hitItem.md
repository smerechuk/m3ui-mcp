---
name: hitItem
kind: function
entry: "@m3ui-vue/m3ui-vue/draw"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [eraseAt, inLasso, itemBox, textBox, MDrawCanvas]
keywords: [hit test, hit detection, pick, click on item, select item, point in shape, tolerance, eraser, stroke eraser, test trafienia, wykrywanie kliknięcia, wybór elementu, punkt w kształcie, tolerancja, gumka, zaznaczanie]
sources:
  - "pkg:src/composables/drawGeometry.ts:239-279"
  - "pkg:src/components/MDrawCanvas.vue:439-473"
  - "pkg:src/__tests__/drawGeometry.test.ts:28-33"
  - "lib@9a05736:CHANGELOG.md:274"
  - "docs@51b7fdc:src/pages/components/draw/MDrawCanvas.vue"
  - "nuxt:dist/module.mjs:58-65"
verified: { by: "v07-draw", at: "2026-11-28", method: "test-read" }
---

## Summary

Tells whether a point `(x, y)`, with a tolerance, touches a drawing item: strokes and shape outlines by distance to their segments, filled rects and ellipses also inside, text by its estimated box (source: pkg:src/composables/drawGeometry.ts:259-279).

## Usage

- Signature: `hitItem(item, x, y, tolerance = 4): boolean`. Coordinates are in the item's own space (drawing units; in `mode="pages"` relative to the item's page).
- Use it for picking (tap to select), the whole-item eraser and hover effects. The canvas calls it with `6 / zoom` for picking and with the eraser radius for `stroke-eraser`, so the touch area stays constant on screen at any zoom (source: pkg:src/components/MDrawCanvas.vue:465-473; pkg:src/components/MDrawCanvas.vue:439-455).
- To pick the topmost item iterate from the end of the drawing-order list (`sortByLayer`) and stop at the first hit (source: pkg:src/components/MDrawCanvas.vue:465-473).
- To cut strokes instead of picking them use `eraseAt`; to select by an area use `inLasso`.

## Returns

`boolean`.

## Lifecycle and SSR

Pure, no Vue, no DOM; safe on the server and in tests. Not auto-imported in Nuxt: import from `@m3ui-vue/m3ui-vue/draw` (source: pkg:src/composables/drawGeometry.ts:1-3; nuxt:dist/module.mjs:58-65).

## Behavior

- Text: inside its `textBox` expanded by `tolerance` (source: pkg:src/composables/drawGeometry.ts:261-264).
- Shape with a `fill` that is a `rect` or `ellipse`: a point inside the filled area counts (for the ellipse, inside the ellipse equation of its padded box) (source: pkg:src/composables/drawGeometry.ts:265-273; pkg:src/__tests__/drawGeometry.test.ts:32).
- Otherwise the item's points are walked as segments (a stroke's points, a shape's outline: rect as four sides, ellipse as 33 points, line and arrow as two points) and the point hits when the distance to a segment is at most `size / 2 + tolerance` (source: pkg:src/composables/drawGeometry.ts:246-257; pkg:src/composables/drawGeometry.ts:274-277).
- An unfilled rect is hit only on its outline: the middle returns `false` (source: pkg:src/__tests__/drawGeometry.test.ts:30-31).
- A single-point stroke (a dot) uses plain distance to that point (source: pkg:src/composables/drawGeometry.ts:276).
- A stroke with no points never hits (the loop does not run) (inferred from source: pkg:src/composables/drawGeometry.ts:274-278).
- It ignores layers, locking and visibility: filter with your own rules first (the canvas does so before calling) (source: pkg:src/components/MDrawCanvas.vue:470).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { hitItem, type DrawShape } from '@m3ui-vue/m3ui-vue/draw'

const rect: DrawShape = { id: 'r', type: 'shape', shape: 'rect', from: [0, 0], to: [100, 50], color: '#000000', size: 2 }
const onEdge = hitItem(rect, 50, 0) // true
const inside = hitItem(rect, 50, 25) // false: not filled
</script>

<template>
  <p>{{ onEdge }} / {{ inside }}</p>
</template>
```

### Typical: tap to select the topmost item

```vue
<script setup lang="ts">
import { hitItem, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const props = defineProps<{ items: DrawItem[]; zoom: number }>()
const selected = defineModel<string | null>({ default: null })

function pick(e: PointerEvent) {
  const box = (e.currentTarget as SVGSVGElement).getBoundingClientRect()
  const x = (e.clientX - box.left) / props.zoom
  const y = (e.clientY - box.top) / props.zoom
  const tolerance = 8 / props.zoom // a finger-sized target, whatever the zoom
  for (let i = props.items.length - 1; i >= 0; i--) {
    if (hitItem(props.items[i]!, x, y, tolerance)) {
      selected.value = props.items[i]!.id
      return
    }
  }
  selected.value = null
}
</script>

<template>
  <svg class="h-64 w-full" @pointerdown="pick">
    <slot />
  </svg>
</template>
```

### Advanced: erase whole items with a swept eraser

```vue
<script setup lang="ts">
import { hitItem, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const items = defineModel<DrawItem[]>({ required: true })
const radius = 10

function eraseAt(x: number, y: number) {
  const kept = items.value.filter((i) => !hitItem(i, x, y, radius))
  if (kept.length !== items.value.length) items.value = kept // one new array, so one change
}
</script>

<template>
  <svg
    class="h-64 w-full touch-none"
    @pointermove="(e) => e.buttons === 1 && eraseAt(e.offsetX, e.offsetY)"
  >
    <slot />
  </svg>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { hitItem, type DrawText } from '@m3ui-vue/m3ui-vue/draw'

const label: DrawText = { id: 't', type: 'text', at: [10, 10], text: 'Paleta 12', size: 16, color: '#000000' }
const hit = computed(() => hitItem(label, 20, 20))
</script>

<template>
  <span>{{ hit }}</span>
</template>
```

## Pitfalls

- Tolerance is in drawing units, not pixels: divide a pixel target by the zoom (the canvas uses `6 / zoom`).
- It ignores `visible` and `locked` layers; check them before calling or hidden items will be picked (source: pkg:src/components/MDrawCanvas.vue:470).
- An unfilled rectangle or ellipse has no inside; users who tap the middle will miss. Give shapes a `fill`, or use a larger tolerance.
- For a `fill` of `null` or an empty string the shape counts as unfilled (source: pkg:src/composables/drawGeometry.ts:265).
- Complexity is linear in the number of points: for thousands of strokes prefilter by `itemBox` first (inferred from source: pkg:src/composables/drawGeometry.ts:274-277).

## Demo

- No page of its own; see https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/draw/MDrawCanvas.vue ; site: https://m3ui.dev/components/draw/mdrawcanvas. Added in 1.3.0 (source: lib@9a05736:CHANGELOG.md:274).
