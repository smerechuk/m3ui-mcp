---
name: itemBox
kind: function
entry: "@m3ui-vue/m3ui-vue/draw"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [unionBox, textBox, hitItem, toDrawSvg, transformItem, MDrawCanvas]
keywords: [bounding box, bounds, item bounds, selection box, rectangle, stroke bounds, fit view, crop, export area, ramka, obwiednia, granice elementu, zaznaczenie, prostokąt otaczający, kadrowanie, obszar eksportu]
sources:
  - "pkg:src/composables/drawGeometry.ts:50"
  - "pkg:src/composables/drawGeometry.ts:206-229"
  - "pkg:src/components/MDrawCanvas.vue:192-204"
  - "pkg:src/components/MDrawCanvas.vue:515-520"
  - "pkg:src/__tests__/drawGeometry.test.ts:39-44"
  - "lib@5999b7c:CHANGELOG.md:412"
  - "docs@b784151:src/pages/components/draw/MDrawCanvas.vue"
  - "nuxt:dist/module.mjs:63-70"
verified: { by: "v07-draw", at: "2026-11-28", method: "test-read" }
---

## Summary

The bounds of one drawing item as `{ x, y, width, height }` (`DrawBox`): points of a stroke or the two corners of a shape, padded by half the line width; for text, an estimated box (source: pkg:src/composables/drawGeometry.ts:213-229).

## Usage

- Use it for selection frames, "fit to content", export areas, thumbnails and culling. The canvas uses it for `fitView` on an infinite canvas and for the selection frame (source: pkg:src/components/MDrawCanvas.vue:192-204; pkg:src/components/MDrawCanvas.vue:515-520).
- For several items combine boxes with `unionBox(items.map(itemBox))` (source: pkg:src/composables/drawGeometry.ts:230-237).
- Text is delegated to `textBox`, so it is an estimate, not a measurement (source: pkg:src/composables/drawGeometry.ts:215).

## Returns

A `DrawBox`: `x` and `y` of the top-left corner, `width` and `height`, in drawing units (source: pkg:src/composables/drawGeometry.ts:50).

## Lifecycle and SSR

Pure, no Vue, no DOM; safe on the server. Not auto-imported in Nuxt: import from `@m3ui-vue/m3ui-vue/draw` (source: pkg:src/composables/drawGeometry.ts:1-3; nuxt:dist/module.mjs:63-70).

## Behavior

- Stroke: min/max of the point coordinates, padded by `size / 2` on each side (`size` is the width at full pressure) (source: pkg:src/composables/drawGeometry.ts:216-228).
- Shape: the box of `from` and `to` padded by `size / 2`; an arrow head wider than the shaft sticks out of this box (inferred from source: pkg:src/composables/drawGeometry.ts:175-187; pkg:src/composables/drawGeometry.ts:216-228).
- Text: `textBox`, whose size comes from the character count (source: pkg:src/composables/drawGeometry.ts:208-211).
- A scaled stroke has a bigger `size`, so the padding grows with it: the test moves a 4-wide line from 0-10 by `dx: 5` and scales it x2, which gives `size` 8 and a box starting at `x = 1` (5 minus 4) (source: pkg:src/__tests__/drawGeometry.test.ts:39-44).
- A stroke with no points has non-finite results (min/max of an empty list are `Infinity`/`-Infinity`); guard against empty strokes (inferred from source: pkg:src/composables/drawGeometry.ts:217-228).
- Does not take layer visibility or page offset into account: in `mode="pages"` coordinates are relative to the item's page; add the page offset yourself (source: pkg:src/composables/drawGeometry.ts:10-15; pkg:src/components/MDrawCanvas.vue:515-520).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { itemBox, type DrawShape } from '@m3ui-vue/m3ui-vue/draw'

const rect: DrawShape = { id: 'r1', type: 'shape', shape: 'rect', from: [10, 10], to: [110, 60], color: '#000000', size: 4 }
const box = itemBox(rect) // { x: 8, y: 8, width: 104, height: 54 }
</script>

<template>
  <pre>{{ box }}</pre>
</template>
```

### Typical: a selection frame around an item

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { itemBox, strokePath, type DrawStroke } from '@m3ui-vue/m3ui-vue/draw'

const stroke: DrawStroke = {
  id: 's1', type: 'stroke', pen: 'pen', color: '#1d1b20', size: 8,
  points: [[20, 60, 0.5], [60, 20, 0.9], [100, 60, 0.9], [140, 30, 0.5]],
}
const frame = computed(() => itemBox(stroke))
</script>

<template>
  <svg viewBox="0 0 160 80" class="w-64">
    <path :d="strokePath(stroke)" class="fill-on-surface" />
    <rect
      :x="frame.x"
      :y="frame.y"
      :width="frame.width"
      :height="frame.height"
      fill="none"
      class="stroke-primary"
      stroke-dasharray="4 3"
    />
  </svg>
</template>
```

### Advanced: fit a viewBox to the content

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { itemBox, itemSvg, unionBox, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const props = defineProps<{ items: DrawItem[] }>()

const viewBox = computed(() => {
  const box = unionBox(props.items.map(itemBox))
  if (!box) return '0 0 100 100'
  const pad = 12
  return `${box.x - pad} ${box.y - pad} ${box.width + pad * 2} ${box.height + pad * 2}`
})
const markup = computed(() => props.items.map((i) => itemSvg(i)).join(''))
</script>

<template>
  <svg :viewBox="viewBox" class="w-full" v-html="markup" />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { itemBox, type DrawText } from '@m3ui-vue/m3ui-vue/draw'

const note: DrawText = { id: 't1', type: 'text', at: [10, 10], text: 'Uwaga', size: 16, color: '#000000' }
const box = computed(() => itemBox(note))
</script>

<template>
  <pre>{{ box }}</pre>
</template>
```

## Pitfalls

- The padding is half the line width, but a hit test uses `size / 2 + tolerance`; the box is for layout, not for precise picking: use `hitItem` for clicks.
- Item size is in drawing units, not pixels; at zoom 2 the box is 2x bigger on screen.
- `itemSvg` escapes colors, text and font but writes a shape's or text's `size` and a text's `at` as they are, so `v-html` of items from an untrusted source needs a check that those fields are numbers; do not add unescaped user strings next to it (source: pkg:src/composables/drawGeometry.ts:342; pkg:src/composables/drawGeometry.ts:347-356).
- Empty strokes give infinite boxes; filter them out first.

## Demo

- No page of its own; see https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/draw/MDrawCanvas.vue ; site: https://m3ui.dev/components/draw/mdrawcanvas. Added in 1.3.0 (source: lib@5999b7c:CHANGELOG.md:412).
