---
name: unionBox
kind: function
entry: "@m3ui-vue/m3ui-vue/draw"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [itemBox, textBox, toDrawSvg, MDrawCanvas]
keywords: [union, bounding box, merge boxes, combined bounds, selection bounds, fit content, group frame, suma ramek, obwiednia, połączone granice, zaznaczenie grupy, dopasuj do zawartości, prostokąt zbiorczy]
sources:
  - "pkg:src/composables/drawGeometry.ts:50"
  - "pkg:src/composables/drawGeometry.ts:230-237"
  - "pkg:src/composables/drawGeometry.ts:381-388"
  - "pkg:src/components/MDrawCanvas.vue:192-204"
  - "pkg:src/components/MDrawCanvas.vue:515-520"
  - "lib@9a05736:CHANGELOG.md:274"
  - "docs@51b7fdc:src/pages/components/draw/MDrawCanvas.vue"
  - "nuxt:dist/module.mjs:58-65"
verified: { by: "v07-draw", at: "2026-11-28", method: "source-read" }
---

## Summary

The smallest box that contains a list of boxes, or `null` when the list is empty (source: pkg:src/composables/drawGeometry.ts:230-237).

## Usage

- Typical use: `unionBox(items.map(itemBox))`, to get the frame of a selection, the area to export or the view to fit (source: pkg:src/components/MDrawCanvas.vue:197; pkg:src/components/MDrawCanvas.vue:515-520).
- Always handle `null`: the canvas falls back to a centred empty view, `toDrawSvg` falls back to a 1x1 box (source: pkg:src/components/MDrawCanvas.vue:198-201; pkg:src/composables/drawGeometry.ts:384).
- The input is any `DrawBox[]`, so you can add your own boxes (the canvas adds the background image box this way) (source: pkg:src/components/MDrawCanvas.vue:197).

## Returns

`DrawBox | null` (source: pkg:src/composables/drawGeometry.ts:230).

## Lifecycle and SSR

Pure, no Vue, no DOM; safe on the server. Not auto-imported in Nuxt: import from `@m3ui-vue/m3ui-vue/draw` (source: pkg:src/composables/drawGeometry.ts:1-3; nuxt:dist/module.mjs:58-65).

## Behavior

- Computes min x, min y, max right edge and max bottom edge over all boxes, then returns `{ x, y, width, height }` (source: pkg:src/composables/drawGeometry.ts:232-236).
- Empty list: `null` (source: pkg:src/composables/drawGeometry.ts:231).
- It spreads the values into `Math.min` / `Math.max`, so a very large list (tens of thousands of boxes) can exceed the engine's argument limit (inferred from source: pkg:src/composables/drawGeometry.ts:232-235).
- Boxes with negative width or height are not normalised (inferred from source: pkg:src/composables/drawGeometry.ts:232-236).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { unionBox } from '@m3ui-vue/m3ui-vue/draw'

const box = unionBox([
  { x: 0, y: 0, width: 10, height: 10 },
  { x: 20, y: 5, width: 10, height: 10 },
]) // { x: 0, y: 0, width: 30, height: 15 }
</script>

<template>
  <pre>{{ box }}</pre>
</template>
```

### Typical: frame around the selected items

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { itemBox, unionBox, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const props = defineProps<{ items: DrawItem[]; selection: string[] }>()

const frame = computed(() => unionBox(props.items.filter((i) => props.selection.includes(i.id)).map(itemBox)))
</script>

<template>
  <rect
    v-if="frame"
    :x="frame.x"
    :y="frame.y"
    :width="frame.width"
    :height="frame.height"
    fill="none"
    class="stroke-primary"
    stroke-dasharray="6 4"
  />
</template>
```

Place it inside the `<svg>` that draws the items.

### Advanced: center a view on the content

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { itemBox, unionBox, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const props = defineProps<{ items: DrawItem[]; width: number; height: number }>()

// pan and zoom that show everything with a margin, like fitView on an infinite canvas
const view = computed(() => {
  const b = unionBox(props.items.map(itemBox))
  if (!b) return { x: props.width / 2, y: props.height / 2, zoom: 1 }
  const pad = 24
  const zoom = Math.min((props.width - pad * 2) / b.width, (props.height - pad * 2) / b.height, 2)
  return { zoom, x: (props.width - b.width * zoom) / 2 - b.x * zoom, y: (props.height - b.height * zoom) / 2 - b.y * zoom }
})
</script>

<template>
  <g :transform="`translate(${view.x} ${view.y}) scale(${view.zoom})`">
    <slot />
  </g>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { unionBox } from '@m3ui-vue/m3ui-vue/draw'

const merged = computed(() => unionBox([{ x: 0, y: 0, width: 5, height: 5 }, { x: 10, y: 10, width: 5, height: 5 }]))
</script>

<template>
  <pre>{{ merged }}</pre>
</template>
```

## Pitfalls

- `null` for an empty list: `unionBox([])!.width` throws.
- It takes boxes, not items: map items through `itemBox` first (passing items compiles in JS but gives NaN) (inferred from source: pkg:src/composables/drawGeometry.ts:232-236).
- The result is in drawing units; in `mode="pages"` item coordinates are page-relative.

## Demo

- No page of its own; see https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/draw/MDrawCanvas.vue ; site: https://m3ui.dev/components/draw/mdrawcanvas. Added in 1.3.0 (source: lib@9a05736:CHANGELOG.md:274).
