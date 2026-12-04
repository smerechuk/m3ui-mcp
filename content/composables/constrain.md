---
name: constrain
kind: function
entry: "@m3ui-vue/m3ui-vue/draw"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [shapePath, MDrawCanvas, useDrawing, hitItem]
keywords: [constrain, snap, shift, 45 degrees, square, circle, aspect ratio, straight line, angle snapping, ograniczenie, przyciąganie, kąt 45, kwadrat, koło, prosta linia, klawisz shift, rysowanie kształtów]
sources:
  - "pkg:src/composables/drawGeometry.ts:193-204"
  - "pkg:src/components/MDrawCanvas.vue:369"
  - "pkg:src/__tests__/drawGeometry.test.ts:45-49"
  - "lib@63e26b0:CHANGELOG.md:415"
  - "lib@63e26b0:CHANGELOG.md:417"
  - "docs@a6d865f:src/pages/components/draw/MDrawCanvas.vue"
  - "nuxt:dist/module.mjs:63-70"
verified: { by: "v07-draw", at: "2026-11-28", method: "test-read" }
---

## Summary

The Shift behaviour of the shape tools as a function: given a shape kind, its start and the current pointer, it returns the end point that makes lines and arrows snap to multiples of 45 degrees and rectangles and ellipses become squares and circles (source: pkg:src/composables/drawGeometry.ts:193-204).

## Usage

- Call it while dragging out a shape, with the raw pointer as `to`, and use the returned point as the shape's end: `to = e.shiftKey ? constrain(kind, from, pointer) : pointer` (the canvas does exactly this) (source: pkg:src/components/MDrawCanvas.vue:369).
- Signature: `constrain(kind: DrawShapeKind, from: [number, number], to: [number, number]): [number, number]`.
- Useful beyond Shift: on touch there is no Shift, so an "aligned" toggle in your own toolbar can call it always (inferred from source: pkg:src/composables/drawGeometry.ts:194).

## Returns

A new `[x, y]` end point; `from` is unchanged.

## Lifecycle and SSR

Pure, no Vue, no DOM; safe on the server. Not auto-imported in Nuxt: import from `@m3ui-vue/m3ui-vue/draw` (source: pkg:src/composables/drawGeometry.ts:1-3; nuxt:dist/module.mjs:63-70).

## Behavior

- `rect` and `ellipse`: the side becomes `max(|dx|, |dy|)` in both axes, with the direction of the drag kept; a zero offset counts as positive (so it goes right or down) (source: pkg:src/composables/drawGeometry.ts:197-200; pkg:src/__tests__/drawGeometry.test.ts:48).
- `line` and `arrow` (any other kind): the angle is rounded to the nearest multiple of 45 degrees and the length is kept (source: pkg:src/composables/drawGeometry.ts:201-203; pkg:src/__tests__/drawGeometry.test.ts:46-47).
- The longer side wins for squares, so the shape grows to the larger of the two drag distances, never shrinks (inferred from source: pkg:src/composables/drawGeometry.ts:198-199).
- `from` equal to `to` returns `from` (length 0) for lines; for rect it returns `[from.x + m, from.y + m]` with `m = 0` (inferred from source: pkg:src/composables/drawGeometry.ts:198-203).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { constrain } from '@m3ui-vue/m3ui-vue/draw'

const end = constrain('rect', [0, 0], [120, 40]) // [120, 120]
</script>

<template>
  <p>Kwadrat kończy się w {{ end.join(', ') }}</p>
</template>
```

### Typical: Shift while dragging a line

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { constrain, shapePath } from '@m3ui-vue/m3ui-vue/draw'

const from = ref<[number, number]>([20, 20])
const to = ref<[number, number]>([20, 20])
const down = ref(false)

function onMove(e: PointerEvent) {
  if (!down.value) return
  const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect()
  const p: [number, number] = [e.clientX - r.left, e.clientY - r.top]
  to.value = e.shiftKey ? constrain('line', from.value, p) : p
}

const d = computed(() => shapePath({ shape: 'line', from: from.value, to: to.value, size: 2 }).d)
</script>

<template>
  <svg class="h-48 w-full bg-surface-container" @pointerdown="down = true" @pointermove="onMove" @pointerup="down = false">
    <path :d="d" fill="none" class="stroke-primary" stroke-width="2" stroke-linecap="round" />
  </svg>
</template>
```

### Advanced: an "aligned" toggle that works on touch

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSwitch } from '@m3ui-vue/m3ui-vue'
import { constrain, shapePath, type DrawShapeKind } from '@m3ui-vue/m3ui-vue/draw'

const kind = ref<DrawShapeKind>('rect')
const aligned = ref(true)
const from: [number, number] = [30, 30]
const raw = ref<[number, number]>([160, 90])

const end = computed(() => (aligned.value ? constrain(kind.value, from, raw.value) : raw.value))
const path = computed(() => shapePath({ shape: kind.value, from, to: end.value, size: 3 }))

function drag(e: PointerEvent) {
  if (e.buttons !== 1) return
  const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect()
  raw.value = [e.clientX - r.left, e.clientY - r.top]
}
</script>

<template>
  <MSwitch v-model="aligned" label="Równo (kwadrat, 45°)" />
  <svg class="h-64 w-full touch-none bg-surface-container" @pointermove="drag">
    <path :d="path.d" fill="none" class="stroke-secondary" stroke-width="3" />
  </svg>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { constrain } from '@m3ui-vue/m3ui-vue/draw'

const snapped = computed(() => constrain('line', [0, 0], [100, 38]))
</script>

<template>
  <span>{{ snapped.map((n) => n.toFixed(1)).join(' / ') }}</span>
</template>
```

## Pitfalls

- It returns the end point only; you still pass the result into `shapePath` or store it as `DrawShape.to`.
- For `ellipse` the result is a circle's bounding square, not a point on the circle.
- Do not use it for freehand strokes (no kind for them); it would treat them as lines (inferred from source: pkg:src/composables/drawGeometry.ts:196-203).
- `kind` is not validated at runtime: a wrong string takes the line branch.

## Demo

- No page of its own; see https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/draw/MDrawCanvas.vue ; site: https://m3ui.dev/components/draw/mdrawcanvas. Shift snapping is part of the canvas shape tools (source: lib@63e26b0:CHANGELOG.md:415).
