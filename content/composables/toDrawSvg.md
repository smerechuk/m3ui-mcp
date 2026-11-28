---
name: toDrawSvg
kind: function
entry: "@m3ui-vue/m3ui-vue/draw"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.3.0"
related: [itemSvg, sortByLayer, unionBox, itemBox, svgToPng, MDrawCanvas, useDrawing]
keywords: [export svg, drawing to svg, svg document, thumbnail, page export, background, padding, hidden layers, serialize drawing, save drawing, download, print, eksport svg, rysunek do svg, dokument svg, miniatura, eksport strony, tło, marginesy, ukryte warstwy]
sources:
  - "pkg:src/composables/drawGeometry.ts:360-388"
  - "pkg:src/components/MDrawCanvas.vue:621-634"
  - "pkg:src/__tests__/drawGeometry.test.ts:50-57"
  - "lib@9a05736:CHANGELOG.md:272"
  - "lib@9a05736:CHANGELOG.md:274"
  - "docs@51b7fdc:src/pages/components/draw/MDrawCanvas.vue"
  - "docs@51b7fdc:src/examples/sketchbook/SketchbookExample.vue"
  - "nuxt:dist/module.mjs:58-65"
verified: { by: "v07-draw", at: "2026-11-28", method: "test-read" }
---

## Summary

Turns a drawing (`DrawItem[]`) into a standalone SVG document, optionally one page of it, with a background, padding, hidden layers and layer order. It works without the canvas, on the server too (source: pkg:src/composables/drawGeometry.ts:380-388).

## Usage

- Signature: `toDrawSvg(items, opts: DrawSvgOptions = {}): string`. Options: `box`, `padding` (16), `background`, `page`, `hiddenLayers`, `layers`, `fontFamily` (source: pkg:src/composables/drawGeometry.ts:360-373; pkg:src/composables/drawGeometry.ts:383).
- On a canvas screen prefer `exportSvg()` from `useDrawing()` or the template ref: it fills these options from the canvas (paper colour, hidden layers, layer order, page size, computed font) (source: pkg:src/components/MDrawCanvas.vue:621-634).
- Use `toDrawSvg` directly for thumbnails in a list, for server-side export of saved JSON, and for tests. The sketchbook example uses it for document thumbnails (source: docs@51b7fdc:src/examples/sketchbook/SketchbookExample.vue:7).
- For a PNG pass the result to `svgToPng`.
- Option details:
  - `box`: the exact area to export, used **as is** (no padding added); default is the union of the items' boxes plus `padding`.
  - `page`: only items of this page (items without `page` count as page 0); coordinates are page-relative, so pair it with `box: { x: 0, y: 0, ...pageSize }`.
  - `layers`: layer ids bottom first, for the painting order.
  - `hiddenLayers`: layer ids to leave out.
  - `background`: a fill colour behind everything (default: none, transparent).

## Returns

A string `<svg xmlns=... viewBox="x y w h" width=... height=...>...</svg>`. `width` and `height` are the box size rounded up, so the file has a natural size in drawing units (source: pkg:src/composables/drawGeometry.ts:387).

## Lifecycle and SSR

Pure, no Vue, no DOM, deterministic: safe on the server, in API routes and in tests. Not auto-imported in Nuxt: import from `@m3ui-vue/m3ui-vue/draw` (source: pkg:src/composables/drawGeometry.ts:1-3; nuxt:dist/module.mjs:58-65).

## Behavior

- Order: `sortByLayer(items, opts.layers)`, then filter by page and by `hiddenLayers` (source: pkg:src/composables/drawGeometry.ts:381-382).
- Page filter: `(item.page ?? 0) === opts.page` when `page` is given; without the option all pages are drawn into one picture (source: pkg:src/composables/drawGeometry.ts:382).
- Hidden layers are matched with `item.layer ?? ''`, so an item with no `layer` is never excluded, even when the first layer (its implicit home) is listed in `hiddenLayers` (inferred from source: pkg:src/composables/drawGeometry.ts:382; pkg:src/composables/drawGeometry.ts:377).
- Box: `opts.box` as given; else the union of the shown items' boxes expanded by `padding` on all sides; with nothing to show the base box is `0 0 1 1` (so a 33x33 image with the default padding) (source: pkg:src/composables/drawGeometry.ts:383-385).
- Background: when set, a `<rect>` covering the box is the first element (test: `fill="#fff"`) (source: pkg:src/composables/drawGeometry.ts:386; pkg:src/__tests__/drawGeometry.test.ts:56).
- Items are `itemSvg(item, fontFamily)` strings, concatenated in order (source: pkg:src/composables/drawGeometry.ts:387).
- The picture is not clipped to the box in markup; the `viewBox` crops it when rendered, and items outside simply stay unseen (inferred from source: pkg:src/composables/drawGeometry.ts:387).
- Test: with `page: 1` only the page-1 stroke and the page-1 text are drawn (one `<path>`), and `a<b` is escaped to `a&lt;b` (source: pkg:src/__tests__/drawGeometry.test.ts:50-57).
- Numbers in `viewBox` are rounded to 2 decimals; the `background` rect uses the unrounded box (source: pkg:src/composables/drawGeometry.ts:386-387).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { toDrawSvg, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const items: DrawItem[] = [
  { id: 'a', type: 'shape', shape: 'ellipse', from: [0, 0], to: [80, 50], color: '#006a6a', size: 3, fill: null },
]
const svg = toDrawSvg(items, { padding: 8 })
</script>

<template>
  <div class="w-48" v-html="svg" />
</template>
```

### Typical: download the drawing as a file

```vue
<script setup lang="ts">
import { MButton } from '@m3ui-vue/m3ui-vue'
import { toDrawSvg, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const props = defineProps<{ items: DrawItem[] }>()

function download() {
  const svg = toDrawSvg(props.items, { background: '#ffffff', padding: 24 })
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'rysunek.svg'
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <MButton icon="download" @click="download">Pobierz SVG</MButton>
</template>
```

### Advanced: one page of a notebook with layers

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { toDrawSvg, type DrawItem, type DrawLayer } from '@m3ui-vue/m3ui-vue/draw'

const props = defineProps<{
  items: DrawItem[]
  layers: DrawLayer[]
  page: number
  pageSize: { width: number; height: number }
}>()

const svg = computed(() =>
  toDrawSvg(props.items, {
    page: props.page,
    box: { x: 0, y: 0, ...props.pageSize }, // the whole page, no padding added
    background: '#ffffff',
    layers: props.layers.map((l) => l.id),
    hiddenLayers: props.layers.filter((l) => l.visible === false).map((l) => l.id),
    fontFamily: 'system-ui, sans-serif',
  }),
)
</script>

<template>
  <div class="w-40 overflow-hidden rounded shadow" v-html="svg" />
</template>
```

### Server: render saved JSON without a canvas

```vue
<!-- nuxt -->
<script setup lang="ts">
import { toDrawSvg, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const props = defineProps<{ json: string }>()
// plain JSON in, SVG out: renders the same on the server and the client; validate JSON that users can write (numbers must be numbers) before v-html
const svg = computed(() => toDrawSvg(JSON.parse(props.json) as DrawItem[], { padding: 12 }))
</script>

<template>
  <div v-html="svg" />
</template>
```

## Pitfalls

- Only render markup from drawings you trust: it escapes colours, fill, font family and text, but writes a shape's or text's `size` and a text's `at` without escaping or a type check, so JSON from outside with a string in one of those fields can inject an attribute (tested on 1.6.0). Validate the items before `v-html`, and `v-html` of a document you assemble yourself is on you (source: pkg:src/composables/drawGeometry.ts:342; pkg:src/composables/drawGeometry.ts:347-356).
- With `page` and no `box` the export bounds come from item coordinates, which are page-relative: the picture is cropped to the content, not to the paper. Pass the page box for a full sheet.
- `box` is used without padding; `padding` only applies to the computed box (source: pkg:src/composables/drawGeometry.ts:385).
- Items without `layer` stay visible even if you hide the first layer id; give items an explicit `layer` when you use hiding.
- Empty drawings give a tiny 33 x 33 SVG unless you pass `box`.
- Colours with CSS variables survive in inline SVG but not in an exported file or PNG; store real colours in the items (inferred from source: pkg:src/composables/drawGeometry.ts:347).

## Demo

- No page of its own; see https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/draw/MDrawCanvas.vue ; site: https://m3ui.dev/components/draw/mdrawcanvas ; the `sketchbook` example uses it for thumbnails (https://m3ui.dev/examples/sketchbook). Added in 1.3.0 (source: lib@9a05736:CHANGELOG.md:274).
