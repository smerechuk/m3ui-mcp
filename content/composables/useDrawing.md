---
name: useDrawing
kind: composable
entry: "@m3ui-vue/m3ui-vue/draw"
nuxt: { autoImport: true, name: useM3Drawing }
ssr: caveats
since: "1.3.0"
related: [MDrawCanvas, MDrawToolbar, MDrawLayers, toDrawSvg, svgToPng, drawId]
keywords: [drawing, draw context, canvas state, custom toolbar, tool, undo, redo, layers, export svg, export png, pages, zoom, rysowanie, kontekst rysowania, własny pasek narzędzi, narzędzie, cofnij, ponów, warstwy, eksport]
sources:
  - "pkg:src/composables/useDrawing.ts:1-53"
  - "pkg:src/composables/drawGeometry.ts:381-388"
  - "pkg:src/components/MDrawCanvas.vue:622-682"
  - "pkg:src/draw.ts:1-25"
  - "pkg:src/__tests__/MDrawCanvas.test.ts"
  - "nuxt:dist/module.mjs:63-70"
  - "nuxt:README.md:92"
  - "lib@63e26b0:CHANGELOG.md:416"
  - "docs@a6d865f:src/pages/composables/useDrawing.vue"
  - "https://m3ui.dev/composables/usedrawing.md"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

Returns the state and actions of the enclosing `MDrawCanvas` (tool, color, size, items, selection, layers, pages, zoom, undo/redo, export) so a toolbar or panel of your own, placed inside the canvas, can drive it. `MDrawToolbar` and `MDrawLayers` are built the same way (source: pkg:src/composables/useDrawing.ts:48-53; pkg:src/components/MDrawCanvas.vue:654-679; docs@a6d865f:src/pages/composables/useDrawing.vue).

## Usage

- Call it in `<script setup>` of a component rendered **inside** `<MDrawCanvas>` (its default slot or any descendant). It is an `inject`, so the component that renders `MDrawCanvas` itself cannot use it (inferred from source: pkg:src/composables/useDrawing.ts:46-52; pkg:src/components/MDrawCanvas.vue:654).
- Outside the canvas use a template ref instead: `MDrawCanvas` exposes `undo`, `redo`, `clear`, `deleteSelection`, `fitView`, `zoomIn`, `zoomOut`, `exportSvg`, `exportPng` and `toContent` (source: pkg:src/components/MDrawCanvas.vue:681).
- Reach for your own panel when `MDrawToolbar` is too wide for the layout (a vertical rail, a bottom bar on a phone) or you need a single action (a "Zapisz" button). For the stock toolbar and layer list use `MDrawToolbar` and `MDrawLayers`.
- Import from the `draw` entry point, not from the main one: `@m3ui-vue/m3ui-vue/draw` (source: pkg:src/draw.ts:4-5).

## Returns

The object is a plain (non-reactive) container of refs and functions (`DrawContext`); in a template read refs with `.value` (source: pkg:src/composables/useDrawing.ts:17-44; docs@a6d865f:src/pages/composables/useDrawing.vue).

| Field | Meaning |
|---|---|
| `tool`, `color`, `size`, `fill` | Writable refs; the canvas follows them and its `v-model:tool`, `color`, `size`, `fill` update (source: pkg:src/components/MDrawCanvas.vue:97-102; pkg:src/components/MDrawCanvas.vue:655-658) |
| `items`, `selection` | The drawing (`DrawItem[]`, read-only computed) and the ids of selected items (a ref) |
| `layers`, `setLayers(layers)`, `layer` | Layers bottom first; replace them with `setLayers`; `layer` is a writable computed for the layer new items go on (source: pkg:src/components/MDrawCanvas.vue:661-663) |
| `mode`, `pages`, `addPage()` | `'infinite'` or `'pages'`; the page count (ref) and a function that adds one |
| `zoom`, `zoomIn()`, `zoomOut()`, `fitView()` | The current zoom (computed) and view actions; steps are x1.25 and x0.8 (source: pkg:src/components/MDrawCanvas.vue:667-669) |
| `canUndo`, `canRedo`, `undo()`, `redo()`, `clear()`, `deleteSelection()` | History and editing |
| `exportSvg(opts?)`, `exportPng(opts?)` | The drawing or one page as SVG text or a PNG `Blob` (`DrawExportOptions`: `page`, `scale`, `background`) |

Type names: `DrawContext`, `DrawTool`, `DrawExportOptions`, all exported from `@m3ui-vue/m3ui-vue/draw` (source: pkg:src/draw.ts:5). `DrawTool` is `'pen' | 'brush' | 'marker' | 'highlighter' | 'eraser' | 'stroke-eraser' | 'line' | 'arrow' | 'rect' | 'ellipse' | 'text' | 'select' | 'pan'` (source: pkg:src/composables/useDrawing.ts:5).

## Lifecycle and SSR

- Throws `Error('useDrawing() must be called inside <MDrawCanvas>')` when there is no canvas above the caller, so a stray call fails at setup, not silently (source: pkg:src/composables/useDrawing.ts:50-52).
- No own cleanup: the state belongs to the canvas and goes away with it.
- SSR: the composable only injects, so it is safe wherever `MDrawCanvas` renders; the canvas measures its size in `onMounted` and `fitView()` does nothing until it has a size, so call view actions after mount (inferred from source: pkg:src/components/MDrawCanvas.vue:636-649; pkg:src/components/MDrawCanvas.vue:192-194). `exportPng` needs a browser (see `svgToPng`).
- Nuxt: auto-imported as `useM3Drawing` (module option `composables`, default on, prefix `M3`). The `draw` entry point has no optional peer dependency, so nothing else is needed (source: nuxt:dist/module.mjs:7-18; nuxt:dist/module.mjs:63-70; nuxt:README.md:92).

## Behavior

- `undo()` / `redo()` act on a history of up to `historySize` steps (default 100) and only when the canvas has `history` on; `canUndo` / `canRedo` follow that stack (source: pkg:src/components/MDrawCanvas.vue:88-89; pkg:src/components/MDrawCanvas.vue:137-143; pkg:src/components/MDrawCanvas.vue:671-672; pkg:src/__tests__/MDrawCanvas.test.ts).
- `exportSvg()` uses the canvas' `paper` colour as background unless `background: false`, leaves out hidden layers, orders items by the layers and, in `mode="pages"`, exports one page (default 0) at exactly `pageSize` (source: pkg:src/components/MDrawCanvas.vue:622-634).
- `exportPng()` is `svgToPng(exportSvg(opts), opts.scale ?? 2)` (source: pkg:src/components/MDrawCanvas.vue:634).
- Items without a `layer` (imported or made before layers existed) belong to the first layer on screen, but `exportSvg()` only leaves out items whose `layer` id is in the hidden list, so such items still appear in the export when the first layer is hidden; give imported items an explicit `layer` (inferred from source: pkg:src/components/MDrawCanvas.vue:130-131; pkg:src/components/MDrawCanvas.vue:621; pkg:src/composables/drawGeometry.ts:382).
- Setting `tool.value = 'select'` etc. is the same as `v-model:tool`; the canvas does not validate the value (inferred from source: pkg:src/components/MDrawCanvas.vue:655).

## Examples

### Minimal: one button of your own

`DrawUndo.vue`, used inside the canvas' default slot.

```vue
<script setup lang="ts">
import { MIconButton } from '@m3ui-vue/m3ui-vue'
import { useDrawing } from '@m3ui-vue/m3ui-vue/draw'

const draw = useDrawing()
</script>

<template>
  <MIconButton icon="undo" label="Cofnij" :disabled="!draw.canUndo.value" @click="draw.undo()" />
</template>
```

### Typical: a strip of tools instead of MDrawToolbar

`DrawStrip.vue` shows four tools in a row and marks the active one; the parent places it in the slot.

```vue
<script setup lang="ts">
import { MIconButton } from '@m3ui-vue/m3ui-vue'
import { useDrawing, type DrawTool } from '@m3ui-vue/m3ui-vue/draw'

const draw = useDrawing()

// [tool, icon, label]
const choices: [DrawTool, string, string][] = [
  ['marker', 'edit', 'Marker'],
  ['highlighter', 'ink_highlighter', 'Zakreślacz'],
  ['line', 'horizontal_rule', 'Linia'],
  ['select', 'highlight_alt', 'Zaznaczanie'],
]
</script>

<template>
  <div role="toolbar" aria-label="Narzędzia rysowania" class="absolute inset-x-4 top-4 flex justify-center gap-1">
    <MIconButton
      v-for="[tool, icon, label] in choices"
      :key="tool"
      :icon="icon"
      :label="label"
      :variant="draw.tool.value === tool ? 'filled' : 'tonal'"
      @click="draw.tool.value = tool"
    />
  </div>
</template>
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDrawCanvas, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'
import DrawStrip from './DrawStrip.vue'

const items = ref<DrawItem[]>([])
</script>

<template>
  <MDrawCanvas v-model="items" class="h-[70dvh]" label="Szkic">
    <DrawStrip />
  </MDrawCanvas>
</template>
```

### Advanced: layers and a download button from the context

```vue
<script setup lang="ts">
import { MButton } from '@m3ui-vue/m3ui-vue'
import { useDrawing } from '@m3ui-vue/m3ui-vue/draw'

const draw = useDrawing()

function initLayers() {
  draw.setLayers([
    { id: 'tlo', name: 'Tło' },
    { id: 'uwagi', name: 'Uwagi' },
  ])
  draw.layer.value = 'uwagi'
}

function downloadSvg() {
  // current page (pages mode) or the whole drawing (infinite mode), with the paper colour
  const svg = draw.exportSvg({ page: 0 })
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'szkic.svg'
  a.click()
  URL.revokeObjectURL(url)
}

async function downloadPng() {
  const blob = await draw.exportPng({ scale: 1, background: false })
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank')
}
</script>

<template>
  <div class="absolute right-4 bottom-4 flex gap-2">
    <MButton variant="outlined" @click="initLayers">Warstwy</MButton>
    <MButton variant="tonal" @click="downloadSvg">SVG</MButton>
    <MButton @click="downloadPng">PNG</MButton>
  </div>
</template>
```

### Outside the canvas: template ref

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MDrawCanvas, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const items = ref<DrawItem[]>([])
const canvas = ref<InstanceType<typeof MDrawCanvas> | null>(null)
</script>

<template>
  <MButton variant="text" @click="canvas?.undo()">Cofnij</MButton>
  <MDrawCanvas ref="canvas" v-model="items" class="h-96" />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const draw = useM3Drawing()
</script>

<template>
  <MIconButton icon="redo" label="Ponów" :disabled="!draw.canRedo.value" @click="draw.redo()" />
</template>
```

### Scenario: bottom bar for a phone

On mobile screens, use large thumb-friendly targets with one main action: undo on the left and a primary button that exports and hands the sketch on.

```vue
<script setup lang="ts">
import { MButton, MIconButton } from '@m3ui-vue/m3ui-vue'
import { useDrawing } from '@m3ui-vue/m3ui-vue/draw'

const emit = defineEmits<{ done: [png: Blob] }>()
const draw = useDrawing()

async function finish() {
  emit('done', await draw.exportPng({ scale: 1 }))
}
</script>

<template>
  <div class="absolute inset-x-0 bottom-0 flex items-center gap-2 p-3">
    <MIconButton icon="undo" label="Cofnij" size="lg" variant="tonal" :disabled="!draw.canUndo.value" @click="draw.undo()" />
    <MButton class="ml-auto" size="lg" icon="check" @click="finish">Gotowe</MButton>
  </div>
</template>
```

## Pitfalls

- Outside a canvas it throws; do not call it in the parent that renders `MDrawCanvas`, only in a child.
- `DrawContext` is not reactive as a whole: destructuring refs is fine, but in templates remember `.value` (`draw.tool.value`).
- `items` is read-only (computed). Change the drawing through the canvas' `v-model` (or `clear()`, `undo()`).
- `exportPng` returns a `Blob` and needs a browser; check `svgToPng` for what can fail.
- `exportSvg()` without `mode="pages"` crops to the bounds of the items plus 16 units of padding, and an empty drawing gives a 1 x 1 SVG; `exportPng()` renders that SVG through an `<img>` and a canvas, so web fonts of the page are not available to text items (they use the computed `font-family` string of the canvas root, with the browser's fallback inside the image) (inferred from source: pkg:src/composables/drawGeometry.ts:381-405; pkg:src/components/MDrawCanvas.vue:622-634).
- The canvas root is `div.m3-draw-canvas` with `select-none` and `touch-action: none` and no size of its own: it takes its size from the parent, and with zero width or height `fitView()` silently does nothing (source: pkg:src/components/MDrawCanvas.vue:192-194; pkg:src/components/MDrawCanvas.vue:684-691).
- With `history` set to `false` the context's `canUndo` and `canRedo` stay `false` and `undo()` does nothing (source: pkg:src/components/MDrawCanvas.vue:137-143; pkg:src/components/MDrawCanvas.vue:671-672).
- `clear()` removes only items that are editable: items on a hidden or locked layer stay, so a "clear all" button can leave a drawing that is not empty (source: pkg:src/components/MDrawCanvas.vue:131-132; pkg:src/components/MDrawCanvas.vue:160-163).
- `DRAW_KEY` is not exported from the public entry point; do not inject it yourself (source: pkg:src/draw.ts:4-5).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/composables/useDrawing.vue ; site: https://m3ui.dev/composables/usedrawing. Added in 1.3.0 with the drawing family (source: lib@63e26b0:CHANGELOG.md:416). Full app using the canvas: `sketchbook` example (https://m3ui.dev/examples/sketchbook).
