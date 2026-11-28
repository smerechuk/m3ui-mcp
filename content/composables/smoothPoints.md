---
name: smoothPoints
kind: function
entry: "@m3ui-vue/m3ui-vue/draw"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [simulatePressure, strokePath, MDrawCanvas, useDrawing]
keywords: [smooth, smoothing, stroke, points, jitter, low pass, stylus, ink, freehand, pointer samples, wygładzanie, wygładzić linię, punkty, drżenie ręki, odręczne, rysik, ślad, próbki wskaźnika]
sources:
  - "pkg:src/composables/drawGeometry.ts:65-86"
  - "pkg:src/components/MDrawCanvas.vue:231-236"
  - "pkg:src/draw.ts:6-24"
  - "lib@9a05736:CHANGELOG.md:274"
  - "docs@51b7fdc:src/pages/components/draw/MDrawCanvas.vue"
  - "https://m3ui.dev/components/draw/mdrawcanvas.md"
  - "nuxt:dist/module.mjs:58-65"
verified: { by: "v07-draw", at: "2026-11-28", method: "source-read" }
---

## Summary

A pure function that smooths raw pointer samples (`[x, y, pressure]` points): every sample moves part of the way toward the pointer, samples that end up too close together are dropped, pressure is kept, and the line still ends exactly where the pointer did. It is the smoothing step `MDrawCanvas` runs before a stroke is stored (source: pkg:src/composables/drawGeometry.ts:65-86; pkg:src/components/MDrawCanvas.vue:231-236).

## Usage

- Use it when you capture pointer input yourself (a custom drawing surface, replaying a recorded stroke) and want the same look as `MDrawCanvas`. For an ordinary drawing screen just use `MDrawCanvas` and its `smoothing` prop (0-1, default 0.5) (source: pkg:src/components/MDrawCanvas.vue:66; pkg:src/components/MDrawCanvas.vue:86).
- Arguments: `points: DrawPoint[]`, `smoothing = 0.5`, `size = 4`. `smoothing` 0 keeps points as they are, 1 is the laziest; `size` is the pen width and only sets how close two kept points may be (source: pkg:src/composables/drawGeometry.ts:65-69).
- Order in the canvas: raw points → `simulatePressure` (only for a mouse or finger on pens that thin with pressure) → `smoothPoints` → rounding to two decimals → stored in the item (source: pkg:src/components/MDrawCanvas.vue:231-236).

## Returns

A new `DrawPoint[]`. With fewer than two input points it returns a copy of the input (`slice()`) (source: pkg:src/composables/drawGeometry.ts:70).

## Lifecycle and SSR

Pure, no Vue, no DOM: runs on the server and in tests. No cleanup (source: pkg:src/composables/drawGeometry.ts:1-3). Import from `@m3ui-vue/m3ui-vue/draw`; in Nuxt it is **not** auto-imported (only `use*` are), so import it explicitly (source: nuxt:dist/module.mjs:58-65).

## Behavior

- The follow factor is `t = 1 - min(0.9, max(0, smoothing) * 0.85)`; each sample moves `t` of the way from the previous smoothed position toward the new raw sample. `smoothing: 0` gives `t = 1` (no lag); `smoothing: 1` gives `t = 0.15`, and values above 1 are not clamped, down to the floor `t = 0.1` (from about 1.06 up) (source: pkg:src/composables/drawGeometry.ts:71-78).
- A smoothed point is kept only if it is at least `max(0.5, size * 0.1)` away from the last kept one; the last sample is always kept (source: pkg:src/composables/drawGeometry.ts:72; pkg:src/composables/drawGeometry.ts:80).
- The pressure of each kept point is the pressure of the raw sample it came from; only x and y are smoothed (source: pkg:src/composables/drawGeometry.ts:80).
- The final point is overwritten with the raw last sample, so a stroke ends under the pointer instead of lagging behind it (source: pkg:src/composables/drawGeometry.ts:82-84).
- The first output point is the same array object as the first input point (not a copy); later ones are new arrays (inferred from source: pkg:src/composables/drawGeometry.ts:73).
- Not idempotent: running it twice smooths twice and drops more points (inferred from source: pkg:src/composables/drawGeometry.ts:69-86).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { smoothPoints, type DrawPoint } from '@m3ui-vue/m3ui-vue/draw'

const raw: DrawPoint[] = [
  [0, 0, 1],
  [10, 8, 1],
  [20, -6, 1],
  [30, 7, 1],
  [40, 0, 1],
]
const smooth = smoothPoints(raw, 0.5, 4)
</script>

<template>
  <p>{{ raw.length }} → {{ smooth.length }} punktów</p>
</template>
```

### Typical: capture a stroke with pointer events and draw it

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { smoothPoints, strokePath, type DrawPoint } from '@m3ui-vue/m3ui-vue/draw'

const raw = ref<DrawPoint[]>([])
const active = ref(false)

function at(e: PointerEvent): DrawPoint {
  const box = (e.currentTarget as SVGSVGElement).getBoundingClientRect()
  return [e.clientX - box.left, e.clientY - box.top, 0.5]
}
function down(e: PointerEvent) {
  ;(e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId)
  active.value = true
  raw.value = [at(e)]
}
function move(e: PointerEvent) {
  if (active.value) raw.value = [...raw.value, at(e)]
}

const d = computed(() => strokePath({ points: smoothPoints(raw.value, 0.7, 4), size: 4, pen: 'marker' }))
</script>

<template>
  <svg class="h-64 w-full touch-none rounded-lg bg-surface-container" @pointerdown="down" @pointermove="move" @pointerup="active = false">
    <path :d="d" class="fill-on-surface" />
  </svg>
</template>
```

### Advanced: the canvas' own pipeline with a smoothing slider

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'
import { simulatePressure, smoothPoints, strokePath, type DrawPoint, type DrawStroke } from '@m3ui-vue/m3ui-vue/draw'

const recorded: DrawPoint[] = Array.from({ length: 60 }, (_, i) => [
  i * 4,
  60 + Math.sin(i / 4) * 30 + (i % 2 ? 3 : -3),
  0.5,
])
const smoothing = ref(0.5)
const size = 8

const stroke = computed<Pick<DrawStroke, 'points' | 'size' | 'pen'>>(() => {
  const withPressure = simulatePressure(recorded, size)
  const points = smoothPoints(withPressure, smoothing.value, size).map(
    ([x, y, p]): DrawPoint => [Math.round(x * 100) / 100, Math.round(y * 100) / 100, Math.round(p * 100) / 100],
  )
  return { points, size, pen: 'pen' }
})
</script>

<template>
  <MSlider v-model="smoothing" :min="0" :max="1" :step="0.05" label="Wygładzanie" />
  <svg viewBox="0 0 240 120" class="w-full">
    <path :d="strokePath(stroke)" class="fill-on-surface" />
  </svg>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { smoothPoints, type DrawPoint } from '@m3ui-vue/m3ui-vue/draw'

const points = ref<DrawPoint[]>([[0, 0, 1], [5, 5, 1], [10, 0, 1]])
const smooth = computed(() => smoothPoints(points.value))
</script>

<template>
  <pre>{{ smooth }}</pre>
</template>
```

## Pitfalls

- It smooths, it does not resample: a very slow hand with many events keeps many points; a very fast one keeps few (inferred from source: pkg:src/composables/drawGeometry.ts:75-81).
- Pass the real pen `size`: with the default 4 the minimum spacing is 0.5 units; with a 20-unit pen it is 2 units.
- Smoothing changes the geometry, so do not use it on shapes (`line`, `rect`...); shapes have only two points.
- Round the result before storing it (the canvas keeps two decimals) so saved JSON stays small (source: pkg:src/components/MDrawCanvas.vue:235).

## Demo

- No page of its own: see the drawing demo https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/draw/MDrawCanvas.vue ; site: https://m3ui.dev/components/draw/mdrawcanvas. Part of the geometry functions added in 1.3.0 (source: lib@9a05736:CHANGELOG.md:274).
