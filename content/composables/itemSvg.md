---
name: itemSvg
kind: function
entry: "@m3ui-vue/m3ui-vue/draw"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [toDrawSvg, strokePath, shapePath, textBox, svgToPng, MDrawCanvas]
keywords: [svg markup, item to svg, render item, export item, thumbnail, stroke svg, shape svg, text svg, escape, serialize drawing, znaczniki svg, element do svg, eksport elementu, miniatura, serializacja rysunku, tekst svg, rysowanie]
sources:
  - "pkg:src/composables/drawGeometry.ts:55-61"
  - "pkg:src/composables/drawGeometry.ts:342-358"
  - "pkg:src/composables/drawGeometry.ts:381-388"
  - "pkg:src/__tests__/drawGeometry.test.ts:50-57"
  - "lib@9a05736:CHANGELOG.md:274"
  - "docs@51b7fdc:src/pages/components/draw/MDrawCanvas.vue"
  - "nuxt:dist/module.mjs:58-65"
  - "pkg:src/components/MDrawCanvas.vue:622-624"
verified: { by: "v07-draw", at: "2026-11-28", method: "test-read" }
---

## Summary

One drawing item (stroke, shape or text) as an SVG markup string, with colours, opacity and text escaped. It is the building block of `toDrawSvg` (source: pkg:src/composables/drawGeometry.ts:342-358; pkg:src/composables/drawGeometry.ts:387).

## Usage

- Signature: `itemSvg(item, fontFamily = 'sans-serif'): string`. The result is a fragment (`<path>`, `<path><path>` or `<text>`), not a standalone document: put it inside an `<svg>` (source: pkg:src/composables/drawGeometry.ts:344-357).
- Use it for thumbnails, custom exports, or to render selected items differently. To produce a whole file use `toDrawSvg`.
- Pass the CSS font family that the text should use (the canvas passes the computed `font-family` of its root); `sans-serif` is the default (source: pkg:src/components/MDrawCanvas.vue:622-624).

## Returns

A markup string. Insert it with `v-html` inside an `<svg>` or concatenate it into a document (source: pkg:src/composables/drawGeometry.ts:344).

## Lifecycle and SSR

Pure, no Vue, no DOM; safe on the server and during SSR. Not auto-imported in Nuxt: import from `@m3ui-vue/m3ui-vue/draw` (source: pkg:src/composables/drawGeometry.ts:1-3; nuxt:dist/module.mjs:58-65).

## Behavior

- Stroke: `<path d="..." fill="color">` using `strokePath`; `fill-opacity` is added when the pen's opacity is below 1 (the highlighter: 0.35) (source: pkg:src/composables/drawGeometry.ts:345-348; pkg:src/composables/drawGeometry.ts:55-61).
- Shape: `<path>` with `stroke` = colour, `stroke-width` = size, round caps and joins; `fill` is the item's fill only for `rect` and `ellipse`, otherwise `none`. An arrow adds a second path for its head, filled with the colour (source: pkg:src/composables/drawGeometry.ts:349-353).
- Text: `<text>` at `at`, `font-size` = size, one `<tspan>` per line; the first line is `size * 0.95` below `at.y`, the next ones `size * 1.25` apart; an empty line becomes a space (source: pkg:src/composables/drawGeometry.ts:354-357).
- Escaping: `&`, `<`, `>` and `"` in colours, fill, font family and text are replaced by entities (test: `a<b` becomes `a&lt;b`). A shape's `size` and a text's `size` and `at` are written as they are, without escaping or a type check (points and corners go through `Math.round` and become `NaN` instead) (source: pkg:src/composables/drawGeometry.ts:342; pkg:src/composables/drawGeometry.ts:347-356; pkg:src/__tests__/drawGeometry.test.ts:55).
- It ignores `layer` and `page`; filtering and ordering is the caller's job (`toDrawSvg` does it) (source: pkg:src/composables/drawGeometry.ts:381-388).
- Text newlines use `tspan`; there is no wrapping. Leading and repeated spaces collapse in SVG unless `xml:space` or CSS `white-space` is set on the outer element (inferred from source: pkg:src/composables/drawGeometry.ts:355-357).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { itemSvg, type DrawShape } from '@m3ui-vue/m3ui-vue/draw'

const arrow: DrawShape = { id: 'a', type: 'shape', shape: 'arrow', from: [10, 40], to: [110, 10], color: '#b3261e', size: 3 }
const markup = itemSvg(arrow)
</script>

<template>
  <svg viewBox="0 0 120 50" class="w-48" v-html="markup" />
</template>
```

### Typical: a thumbnail of one saved drawing

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { itemBox, itemSvg, unionBox, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const props = defineProps<{ items: DrawItem[] }>()

const viewBox = computed(() => {
  const b = unionBox(props.items.map(itemBox))
  return b ? `${b.x - 8} ${b.y - 8} ${b.width + 16} ${b.height + 16}` : '0 0 100 100'
})
const inner = computed(() => props.items.map((i) => itemSvg(i)).join(''))
</script>

<template>
  <svg :viewBox="viewBox" class="h-16 w-24 rounded bg-surface-container" preserveAspectRatio="xMidYMid meet" v-html="inner" />
</template>
```

### Advanced: highlight the selected items and use the page font

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { itemSvg, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const props = defineProps<{ items: DrawItem[]; selection: string[] }>()
const root = ref<SVGSVGElement | null>(null)

const markup = computed(() => {
  // the same font the page uses, read after mount (server renders the default)
  const font = root.value ? getComputedStyle(root.value).fontFamily : 'sans-serif'
  const picked = new Set(props.selection)
  return props.items
    .map((i) => (picked.has(i.id) ? `<g opacity="0.6">${itemSvg(i, font)}</g>` : itemSvg(i, font)))
    .join('')
})
</script>

<template>
  <svg ref="root" viewBox="0 0 400 300" class="w-full" v-html="markup" />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { itemSvg, type DrawText } from '@m3ui-vue/m3ui-vue/draw'

const label: DrawText = { id: 't', type: 'text', at: [4, 4], text: 'A & B', size: 14, color: '#1d1b20' }
const markup = itemSvg(label) // "A &amp; B" is escaped
</script>

<template>
  <svg viewBox="0 0 80 30" class="w-32" v-html="markup" />
</template>
```

## Pitfalls

- Colours, fill, font family and text are escaped, but a shape's or text's `size` and a text's `at` are not: an item whose `size` or `at` is a string such as `1" onmouseover="...` (JSON from outside is not type-checked at runtime) puts an attribute into the markup. Before `v-html` on drawings that users or other systems can write, check that those fields are numbers; escape your own strings too.
- Colours are copied as written: CSS variables (`var(--color-primary)`) work in inline SVG but not when the SVG is later turned into an image (`svgToPng`, a file); store concrete colours in items meant for export (inferred from source: pkg:src/composables/drawGeometry.ts:347; pkg:src/composables/drawGeometry.ts:391-405).
- Text is placed by `at` as top-left; a manual `<text y=at.y>` would put the baseline there instead (source: pkg:src/composables/drawGeometry.ts:355-356).
- Highlighter opacity is applied per item, so overlapping highlighter strokes darken where they cross.

## Demo

- No page of its own; see https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/draw/MDrawCanvas.vue ; site: https://m3ui.dev/components/draw/mdrawcanvas. Added in 1.3.0 (source: lib@9a05736:CHANGELOG.md:274).
