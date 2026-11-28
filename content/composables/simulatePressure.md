---
name: simulatePressure
kind: function
entry: "@m3ui-vue/m3ui-vue/draw"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [smoothPoints, strokePath, MDrawCanvas, useDrawing]
keywords: [pressure, simulate pressure, speed, mouse, finger, touch, ink width, thinning, stroke width, nacisk, symulacja nacisku, prędkość, mysz, palec, grubość linii, rysowanie, pędzel]
sources:
  - "pkg:src/composables/drawGeometry.ts:88-98"
  - "pkg:src/composables/drawGeometry.ts:55-61"
  - "pkg:src/components/MDrawCanvas.vue:229-236"
  - "pkg:src/draw.ts:6-24"
  - "lib@9a05736:CHANGELOG.md:272"
  - "lib@9a05736:CHANGELOG.md:274"
  - "docs@51b7fdc:src/pages/components/draw/MDrawCanvas.vue"
  - "nuxt:dist/module.mjs:58-65"
verified: { by: "v07-draw", at: "2026-11-28", method: "source-read" }
---

## Summary

Makes up a pressure value (0.2-1) for every point from how fast the pointer moved: slow is heavy, fast is light. It gives a mouse or a finger the varying line width a stylus produces natively; the canvas uses it when there is no real pressure (source: pkg:src/composables/drawGeometry.ts:88-98; pkg:src/components/MDrawCanvas.vue:231-234).

## Usage

- Use it when you record strokes without a pen (mouse, touch) and want the same look as `MDrawCanvas`: run it **before** `smoothPoints` and then draw with `strokePath` (source: pkg:src/components/MDrawCanvas.vue:231-236).
- Arguments: `points: DrawPoint[]` and the pen `size`. The size sets what counts as "fast": a step of `2 * size` units or more between two samples is full speed (source: pkg:src/composables/drawGeometry.ts:94).
- It only matters for pens that thin with pressure. In `PENS`, `pen` thins by 0.6 and `brush` by 0.85, while `marker` and `highlighter` do not thin at all, so the canvas skips the call for them (source: pkg:src/composables/drawGeometry.ts:55-61; pkg:src/components/MDrawCanvas.vue:234).
- With a real stylus (and the canvas `pressure` prop on, the default) the canvas keeps the hardware pressure and does not call it (source: pkg:src/components/MDrawCanvas.vue:229; pkg:src/components/MDrawCanvas.vue:234).

## Returns

A new array of the same length with `[x, y, pressure]`. Input pressure is ignored and replaced (source: pkg:src/composables/drawGeometry.ts:89-97).

## Lifecycle and SSR

Pure, no Vue, no DOM: usable on the server and in tests. Not auto-imported in Nuxt (only `use*` names are): import it from `@m3ui-vue/m3ui-vue/draw` (source: pkg:src/composables/drawGeometry.ts:1-3; nuxt:dist/module.mjs:58-65).

## Behavior

- The first point always gets pressure `0.5` (source: pkg:src/composables/drawGeometry.ts:92).
- For each next point: `speed = min(1, distance_from_previous / (size * 2))`; the running pressure moves 30% of the way toward `1 - speed`; the result is clamped to `[0.2, 1]` (source: pkg:src/composables/drawGeometry.ts:93-96).
- Steady slow movement tends to 1, steady fast movement to the floor of 0.2; the 0.3 factor makes it change gradually over a few samples (inferred from source: pkg:src/composables/drawGeometry.ts:95).
- It uses the distance between consecutive input samples, so the result depends on the sampling rate of the device, not on real time (inferred from source: pkg:src/composables/drawGeometry.ts:93-94).
- The effect on the line is made by `strokePath`: radius is `size / 2 * (1 - thinning * (1 - pressure))` (source: pkg:src/composables/drawGeometry.ts:107-108).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { simulatePressure, type DrawPoint } from '@m3ui-vue/m3ui-vue/draw'

const points: DrawPoint[] = [[0, 0, 1], [2, 0, 1], [4, 0, 1], [40, 0, 1], [80, 0, 1]]
const withPressure = simulatePressure(points, 6)
</script>

<template>
  <ul>
    <li v-for="(p, i) in withPressure" :key="i">{{ p[0] }}: {{ p[2].toFixed(2) }}</li>
  </ul>
</template>
```

### Typical: a mouse stroke with a brush-like width

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { simulatePressure, strokePath, type DrawPoint } from '@m3ui-vue/m3ui-vue/draw'

const raw = ref<DrawPoint[]>([])
const down = ref(false)

function at(e: PointerEvent): DrawPoint {
  const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect()
  return [e.clientX - r.left, e.clientY - r.top, 0.5]
}

const d = computed(() => strokePath({ points: simulatePressure(raw.value, 10), size: 10, pen: 'brush' }))
</script>

<template>
  <svg
    class="h-64 w-full touch-none rounded-lg bg-surface-container"
    @pointerdown="(e) => { down = true; raw = [at(e)] }"
    @pointermove="(e) => { if (down) raw = [...raw, at(e)] }"
    @pointerup="down = false"
  >
    <path :d="d" class="fill-on-surface" />
  </svg>
</template>
```

### Advanced: use hardware pressure when there is one

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { simulatePressure, smoothPoints, type DrawPoint } from '@m3ui-vue/m3ui-vue/draw'

const size = 6
const finished = ref<DrawPoint[]>([])
let collected: DrawPoint[] = []
let hasPen = false

function sample(e: PointerEvent) {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  hasPen = e.pointerType === 'pen' && e.pressure > 0
  collected.push([e.clientX - r.left, e.clientY - r.top, hasPen ? e.pressure : 0.5])
}

function end() {
  // like MDrawCanvas: made-up pressure only without a stylus
  const pts = hasPen ? collected : simulatePressure(collected, size)
  finished.value = smoothPoints(pts, 0.5, size)
  collected = []
}
</script>

<template>
  <div class="h-48 touch-none rounded-lg bg-surface-container" @pointerdown="collected = []" @pointermove="sample" @pointerup="end">
    {{ finished.length }} punktów
  </div>
</template>
```

## Pitfalls

- Do not call it on shapes or on strokes that already carry real pressure: it overwrites every pressure value.
- Pens without thinning (`marker`, `highlighter`) ignore pressure in `strokePath`, so the call is wasted work for them.
- The same gesture on a 60 Hz and a 240 Hz pointer gives different pressure curves because it is based on distance per sample, not per millisecond (inferred from source: pkg:src/composables/drawGeometry.ts:93-94).
- Pressure stays at or above 0.2, so a stroke never vanishes completely; the minimum radius in `strokePath` is 0.25 (source: pkg:src/composables/drawGeometry.ts:96; pkg:src/composables/drawGeometry.ts:113).

## Demo

- No page of its own: see https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/draw/MDrawCanvas.vue ; site: https://m3ui.dev/components/draw/mdrawcanvas. The canvas' pen behaviour is described in https://m3ui.dev/components/draw/mdrawcanvas.md (source: lib@9a05736:CHANGELOG.md:272).
