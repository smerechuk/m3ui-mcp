---
name: inLasso
kind: function
entry: "@m3ui-vue/m3ui-vue/draw"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [hitItem, itemBox, transformItem, MDrawCanvas, useDrawing]
keywords: [lasso, select by area, polygon selection, free selection, multi select, point in polygon, marquee, lasso select, zaznaczanie obszarem, wielokąt, zaznaczanie wielu, zaznaczenie odręczne, punkt w wielokącie, wybór elementów]
sources:
  - "pkg:src/composables/drawGeometry.ts:246-257"
  - "pkg:src/composables/drawGeometry.ts:308-329"
  - "pkg:src/components/MDrawCanvas.vue:428-436"
  - "pkg:src/__tests__/drawGeometry.test.ts:34-38"
  - "lib@5999b7c:CHANGELOG.md:410"
  - "lib@5999b7c:CHANGELOG.md:412"
  - "docs@b784151:src/pages/components/draw/MDrawCanvas.vue"
  - "nuxt:dist/module.mjs:63-70"
verified: { by: "v07-draw", at: "2026-11-28", method: "test-read" }
---

## Summary

Decides whether a lasso (a closed polygon drawn by the user) selects a drawing item: it does when at least half of the item's sample points lie inside the polygon (source: pkg:src/composables/drawGeometry.ts:317-329).

## Usage

- Signature: `inLasso(item, poly: [number, number][]): boolean`. The polygon is closed implicitly (last point joins the first) and needs at least 3 points, otherwise the answer is `false` (source: pkg:src/composables/drawGeometry.ts:318-319).
- Filter the drawing with it when the lasso ends: `items.filter((i) => inLasso(i, poly))`. In `mode="pages"` subtract the page offset from the polygon's y per item, as the canvas does (source: pkg:src/components/MDrawCanvas.vue:434).
- Skip hidden and locked layers before calling; the function does not know about layers (source: pkg:src/components/MDrawCanvas.vue:434).
- For clicking one item use `hitItem`.

## Returns

`boolean`.

## Lifecycle and SSR

Pure, no Vue, no DOM; safe on the server. Not auto-imported in Nuxt: import from `@m3ui-vue/m3ui-vue/draw` (source: pkg:src/composables/drawGeometry.ts:1-3; nuxt:dist/module.mjs:63-70).

## Behavior

- Sample points: all points of a stroke; the outline points of a shape (rect: 5 points of the closed outline, ellipse: 33 points, line and arrow: the two ends); four corners of a text's estimated box (source: pkg:src/composables/drawGeometry.ts:246-257; pkg:src/composables/drawGeometry.ts:321-326).
- A point counts when it is inside the polygon by the even-odd (ray casting) rule, so self-intersecting lassos leave "holes" (source: pkg:src/composables/drawGeometry.ts:308-316).
- The item is taken when `inside >= max(1, points * 0.5)`: half or more of its points (source: pkg:src/composables/drawGeometry.ts:327-328).
- Test: a lasso (x from -10 to 60) that encloses a whole 50-unit line takes it; the same lasso covers only the left part of a 200-unit line and does not take it (source: pkg:src/__tests__/drawGeometry.test.ts:34-38).
- Only the outline is sampled, so a big filled rectangle is selected by its edges, not its area (inferred from source: pkg:src/composables/drawGeometry.ts:247-251).
- The canvas passes the drawn points of the lasso, supports adding to a selection (`Shift`) and writes the result to `selection` (source: pkg:src/components/MDrawCanvas.vue:428-436).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { inLasso, type DrawStroke } from '@m3ui-vue/m3ui-vue/draw'

const stroke: DrawStroke = {
  id: 's', type: 'stroke', pen: 'marker', color: '#000000', size: 4,
  points: Array.from({ length: 11 }, (_, i): [number, number, number] => [i * 5, 0, 1]),
}
const poly: [number, number][] = [[-10, -10], [60, -10], [60, 10], [-10, 10]]
const taken = inLasso(stroke, poly) // true
</script>

<template>
  <p>{{ taken }}</p>
</template>
```

### Typical: select by dragging a freehand loop

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { inLasso, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const props = defineProps<{ items: DrawItem[] }>()
const selection = defineModel<string[]>({ default: () => [] })

const poly = ref<[number, number][]>([])
const active = ref(false)

function pt(e: PointerEvent): [number, number] {
  const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect()
  return [e.clientX - r.left, e.clientY - r.top]
}
function end() {
  active.value = false
  selection.value = props.items.filter((i) => inLasso(i, poly.value)).map((i) => i.id)
  poly.value = []
}
const points = computed(() => poly.value.map((p) => p.join(',')).join(' '))
</script>

<template>
  <svg
    class="h-64 w-full touch-none"
    @pointerdown="(e) => { active = true; poly = [pt(e)] }"
    @pointermove="(e) => active && poly.push(pt(e))"
    @pointerup="end"
  >
    <slot />
    <polygon :points="points" fill="none" class="stroke-primary" stroke-dasharray="4 3" />
  </svg>
</template>
```

### Advanced: add to the selection and respect locked layers

```vue
<script setup lang="ts">
import { inLasso, type DrawItem, type DrawLayer } from '@m3ui-vue/m3ui-vue/draw'

const props = defineProps<{ items: DrawItem[]; layers: DrawLayer[] }>()
const selection = defineModel<string[]>({ default: () => [] })

function selectable(item: DrawItem) {
  const layer = props.layers.find((l) => l.id === (item.layer ?? props.layers[0]?.id))
  return layer?.visible !== false && !layer?.locked
}

function finish(poly: [number, number][], add: boolean) {
  const taken = props.items.filter((i) => selectable(i) && inLasso(i, poly)).map((i) => i.id)
  selection.value = add ? [...new Set([...selection.value, ...taken])] : taken
}

defineExpose({ finish })
</script>

<template>
  <slot />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { inLasso, type DrawShape } from '@m3ui-vue/m3ui-vue/draw'

const box: DrawShape = { id: 'b', type: 'shape', shape: 'rect', from: [10, 10], to: [30, 30], color: '#000000', size: 2 }
const inside = computed(() => inLasso(box, [[0, 0], [50, 0], [50, 50], [0, 50]]))
</script>

<template>
  <span>{{ inside }}</span>
</template>
```

## Pitfalls

- A lasso with fewer than 3 points selects nothing and returns `false`; treat a plain click as "clear selection" (as the canvas does) (source: pkg:src/components/MDrawCanvas.vue:428-432).
- A long stroke is taken only when half of it is inside; a lasso that grazes a long line will miss it.
- A lasso that crosses itself uses even-odd filling: the doubly covered area counts as outside.
- Text is judged by its estimated corners (see `textBox`), not by the real glyph box.
- Remember that coordinates are item coordinates: in `mode="pages"` shift the polygon by the item's page offset (source: pkg:src/components/MDrawCanvas.vue:434).

## Demo

- No page of its own; see https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/draw/MDrawCanvas.vue ; site: https://m3ui.dev/components/draw/mdrawcanvas. The lasso tool is part of the 1.3.0 canvas (source: lib@5999b7c:CHANGELOG.md:410).
