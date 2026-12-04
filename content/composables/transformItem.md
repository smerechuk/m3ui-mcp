---
name: transformItem
kind: function
entry: "@m3ui-vue/m3ui-vue/draw"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [itemBox, unionBox, inLasso, MDrawCanvas, useDrawing]
keywords: [transform, move, translate, scale, resize, drag selection, origin, flip, mirror, immutable update, przesuwanie, skalowanie, zmiana rozmiaru, transformacja, odbicie lustrzane, zaznaczenie, element rysunku, punkt odniesienia]
sources:
  - "pkg:src/composables/drawGeometry.ts:331-340"
  - "pkg:src/components/MDrawCanvas.vue:376-392"
  - "pkg:src/__tests__/drawGeometry.test.ts:39-44"
  - "lib@63e26b0:CHANGELOG.md:415"
  - "lib@63e26b0:CHANGELOG.md:417"
  - "docs@a6d865f:src/pages/components/draw/MDrawCanvas.vue"
  - "nuxt:dist/module.mjs:63-70"
verified: { by: "v07-draw", at: "2026-11-28", method: "test-read" }
---

## Summary

Returns a **new** drawing item moved by `(dx, dy)` and scaled by `(sx, sy)` around the origin `(ox, oy)`. It is what the canvas runs when a selection is dragged or resized by its corner (source: pkg:src/composables/drawGeometry.ts:331-340; pkg:src/components/MDrawCanvas.vue:384; pkg:src/components/MDrawCanvas.vue:391).

## Usage

- Signature: `transformItem(item, { dx?, dy?, sx?, sy?, ox?, oy? }): DrawItem`; all numbers default to the identity (`dx = dy = ox = oy = 0`, `sx = sy = 1`) (source: pkg:src/composables/drawGeometry.ts:333).
- Move: `transformItem(item, { dx: 20, dy: -5 })`. Scale around a point: `transformItem(item, { sx: 2, sy: 2, ox: cx, oy: cy })`, with `ox, oy` the fixed point of the scaling. The canvas uses the corner of the selection's box opposite to the handle being dragged (the top-left only when the bottom-right handle is dragged) and a uniform factor (source: pkg:src/components/MDrawCanvas.vue:300-306; pkg:src/components/MDrawCanvas.vue:388-391).
- Apply it to every selected item with the **same** origin so the group scales as one (source: pkg:src/components/MDrawCanvas.vue:388-391).
- To commit, put the results in the `v-model` array in one assignment (one undo step); while dragging keep a draft copy (as the canvas does) (source: pkg:src/components/MDrawCanvas.vue:384).

## Returns

A copy of the item of the same type. The input item is not mutated (source: pkg:src/composables/drawGeometry.ts:337-339).

## Lifecycle and SSR

Pure, no Vue, no DOM; safe on the server. Not auto-imported in Nuxt: import from `@m3ui-vue/m3ui-vue/draw` (source: pkg:src/composables/drawGeometry.ts:1-3; nuxt:dist/module.mjs:63-70).

## Behavior

- Each coordinate becomes `o + (v - o) * s + d`, so scaling happens around the origin first and the translation is added after (source: pkg:src/composables/drawGeometry.ts:334-335).
- Size (stroke width, shape line width, font size) is multiplied by `sqrt(|sx * sy|)`, so uniform scaling scales the width by the same factor and a non-uniform one by the geometric mean (source: pkg:src/composables/drawGeometry.ts:336-339; pkg:src/__tests__/drawGeometry.test.ts:40-42).
- Strokes: each `[x, y, pressure]` keeps its pressure; shapes: `from` and `to` are transformed; text: only `at` (its top-left) is transformed, the box grows through the new `size` (source: pkg:src/composables/drawGeometry.ts:337-339).
- Test: a line of 11 points from 0 to 10, `{ dx: 5, sx: 2, sy: 2 }` gives last point x = 25 and size 8 (4 x 2) (source: pkg:src/__tests__/drawGeometry.test.ts:40-43).
- Negative `sx` or `sy` mirrors the item. The size factor uses the absolute value, so it stays positive (inferred from source: pkg:src/composables/drawGeometry.ts:336).
- `sx = 0` collapses coordinates to the origin; the canvas keeps a floor of 0.05 on the scale factor it drags with (source: pkg:src/components/MDrawCanvas.vue:389-391).
- In `mode="pages"` the canvas passes `oy` minus the item's page offset because item y is page-relative (source: pkg:src/components/MDrawCanvas.vue:391).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { transformItem, type DrawShape } from '@m3ui-vue/m3ui-vue/draw'

const rect: DrawShape = { id: 'r', type: 'shape', shape: 'rect', from: [0, 0], to: [10, 10], color: '#000000', size: 2 }
const moved = transformItem(rect, { dx: 20, dy: 5 }) as DrawShape // from [20, 5], to [30, 15]
</script>

<template>
  <pre>{{ moved.from }} → {{ moved.to }}</pre>
</template>
```

### Typical: move the selected items by a drag

```vue
<script setup lang="ts">
import { transformItem, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const items = defineModel<DrawItem[]>({ required: true })
const props = defineProps<{ selection: string[] }>()

let start: { x: number; y: number } | null = null

function down(e: PointerEvent) {
  start = { x: e.clientX, y: e.clientY }
}
function up(e: PointerEvent) {
  if (!start) return
  const dx = e.clientX - start.x
  const dy = e.clientY - start.y
  start = null
  const ids = new Set(props.selection)
  items.value = items.value.map((i) => (ids.has(i.id) ? transformItem(i, { dx, dy }) : i))
}
</script>

<template>
  <svg class="h-64 w-full touch-none" @pointerdown="down" @pointerup="up">
    <slot />
  </svg>
</template>
```

### Advanced: scale a group around its top-left corner

```vue
<script setup lang="ts">
import { itemBox, transformItem, unionBox, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'
import { MButton } from '@m3ui-vue/m3ui-vue'

const items = defineModel<DrawItem[]>({ required: true })
const props = defineProps<{ selection: string[] }>()

function scaleSelection(k: number) {
  const ids = new Set(props.selection)
  const frame = unionBox(items.value.filter((i) => ids.has(i.id)).map(itemBox))
  if (!frame) return
  // the same origin for every item keeps the group together
  items.value = items.value.map((i) => (ids.has(i.id) ? transformItem(i, { sx: k, sy: k, ox: frame.x, oy: frame.y }) : i))
}

function mirrorHorizontally() {
  const ids = new Set(props.selection)
  const frame = unionBox(items.value.filter((i) => ids.has(i.id)).map(itemBox))
  if (!frame) return
  // sx = -1 around the frame's vertical middle; for text only its anchor moves
  items.value = items.value.map((i) => (ids.has(i.id) ? transformItem(i, { sx: -1, ox: frame.x + frame.width / 2 }) : i))
}
</script>

<template>
  <div class="flex gap-2">
    <MButton variant="tonal" @click="scaleSelection(1.25)">Powiększ</MButton>
    <MButton variant="tonal" @click="scaleSelection(0.8)">Pomniejsz</MButton>
    <MButton variant="outlined" @click="mirrorHorizontally">Odbij</MButton>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { transformItem, type DrawText } from '@m3ui-vue/m3ui-vue/draw'

const note: DrawText = { id: 't', type: 'text', at: [10, 10], text: 'Uwaga', size: 12, color: '#000000' }
const bigger = computed(() => transformItem(note, { sx: 2, sy: 2 }))
</script>

<template>
  <span>{{ bigger.size }}</span>
</template>
```

## Pitfalls

- The result type is `DrawItem`: narrow it (`as DrawShape`) to read type-specific fields.
- Always create a new array: `items.value = items.value.map(...)`. Mutating items in place bypasses history and the `v-model` update.
- Text does not mirror: only its anchor point moves when `sx` is negative (inferred from source: pkg:src/composables/drawGeometry.ts:339).
- Scaling does not clamp: a very small factor can make strokes thinner than the minimum radius `strokePath` enforces (0.25) (source: pkg:src/composables/drawGeometry.ts:113).
- Moving an item across pages in `mode="pages"` also needs a new `page` value; this function only changes coordinates (source: pkg:src/composables/drawGeometry.ts:10-15).

## Demo

- No page of its own; see https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/draw/MDrawCanvas.vue ; site: https://m3ui.dev/components/draw/mdrawcanvas. Move and scale of a selection belong to the 1.3.0 canvas (source: lib@63e26b0:CHANGELOG.md:415).
