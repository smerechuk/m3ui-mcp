---
name: MDrawCanvas
category: draw
entry: "@m3ui-vue/m3ui-vue/draw"
m3: null
since: "1.3.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MDrawCanvas }
related: [MDrawToolbar, MDrawLayers, useDrawing, toDrawSvg, svgToPng, MSignaturePad]
keywords: [draw, canvas, sketch, stylus, pressure, pen, eraser, lasso, svg, png, rysowanie, płótno, szkicownik, rysik, gumka, warstwy]
sources:
  - "pkg:src/components/MDrawCanvas.vue:1-123"
  - "pkg:src/components/MDrawCanvas.vue:124-238"
  - "pkg:src/components/MDrawCanvas.vue:239-462"
  - "pkg:src/components/MDrawCanvas.vue:464-682"
  - "pkg:src/components/MDrawCanvas.vue:684-819"
  - "pkg:src/composables/useDrawing.ts:1-53"
  - "pkg:src/__tests__/MDrawCanvas.test.ts:28-118"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:56-61"
  - "lib@5999b7c:CHANGELOG.md:410"
  - "docs@b784151:src/pages/components/draw/MDrawCanvas.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MDrawCanvas` is an interactive vector drawing surface supporting pressure-sensitive pens, stroke-splitting and whole-item erasers, geometric shapes, inline multi-line text, lasso selection with move/scale transforms, layered visibility/locking, pan and pinch zoom, and SVG/PNG export (source: pkg:src/components/MDrawCanvas.vue:1-16; pkg:src/components/MDrawCanvas.vue:620-682).

## Usage

### When to use

- Annotations on warehouse photos or damage reports, freehand inspection sketches, multi-page notebooks (`mode="pages"`), or diagram markups over a `backgroundImage` (source: pkg:src/components/MDrawCanvas.vue:46-60; docs@b784151:src/pages/components/draw/MDrawCanvas.vue).
- Apps that persist drawings as plain JSON (`v-model` `DrawItem[]`) and optionally export static SVG or PNG snapshots via `exportSvg` / `exportPng` (source: pkg:src/components/MDrawCanvas.vue:96; pkg:src/components/MDrawCanvas.vue:622-634).

### When not to use

- Simple single-stroke signature capture on forms: `MSignaturePad` is much smaller and lives in the main entry.
- Structured node-and-edge diagrams or restaurant/warehouse floor layouts: use `MFlow` or `MFloorPlan`.

## Anatomy and variants

- **Root container**: `<div role="application">` with `tabindex="0"`, `[touch-action:none]`, `select-none`, and dynamic cursor matching the active tool/gesture (source: pkg:src/components/MDrawCanvas.vue:612-618; pkg:src/components/MDrawCanvas.vue:685-701).
- **SVG scene**: `<svg>` with pattern definitions (`none`, `grid`, `dots`, `lines` scaled by `backgroundSize`), optional `pages` clip paths (`mode="pages"`, `pageSize`, `pages`), background image, items sorted by `layers` and filtered by visibility, live stroke/shape preview, lasso polygon, and selection bounding box with corner scale handles (source: pkg:src/components/MDrawCanvas.vue:702-783).
- **Text editor and overlays**: an overlaid `<textarea>` appears while creating or double-clicking text items (`text` tool or double-click in `select` mode), and `#default` renders overlays such as `MDrawToolbar` and `MDrawLayers` over the canvas (source: pkg:src/components/MDrawCanvas.vue:540-589; pkg:src/components/MDrawCanvas.vue:785-799).

## Behavior

- **Tools and models**: exposes two-way models for `modelValue` (`DrawItem[]`), `tool` (`pen`, `brush`, `marker`, `highlighter`, `eraser`, `stroke-eraser`, `line`, `arrow`, `rect`, `ellipse`, `text`, `select`, `pan`), `color`, `size`, `fill`, `layers`, `layer`, `pages`, `selection`, and `viewport` (source: pkg:src/components/MDrawCanvas.vue:96-114).
- **Pens, pressure, and shapes**: stylus pressure (or velocity-simulated pressure when `pressure` is off or using mouse/touch) feeds stroke smoothing (`smoothing`); hardware pen eraser ends (`button === 5` or `buttons & 32`) switch to `eraser` regardless of the active tool; Shift constrains `line`/`arrow` angles and `rect`/`ellipse` proportions (source: pkg:src/components/MDrawCanvas.vue:229-237; pkg:src/components/MDrawCanvas.vue:274-275; pkg:src/components/MDrawCanvas.vue:367-372; pkg:src/__tests__/MDrawCanvas.test.ts:52-57).
- **Erasing and layers**: `eraser` interpolates pointer samples across fast swipes to split strokes cleanly, while `stroke-eraser` deletes whole hit items; items on hidden or locked layers are skipped during editing and erasing (source: pkg:src/components/MDrawCanvas.vue:131-132; pkg:src/components/MDrawCanvas.vue:356-365; pkg:src/components/MDrawCanvas.vue:439-462; pkg:src/__tests__/MDrawCanvas.test.ts:42-51; pkg:src/__tests__/MDrawCanvas.test.ts:84-94).
- **Palm rejection and navigation**: with `penOnly="auto"` (default), once a stylus touches the canvas, single fingers pan instead of drawing; two fingers pinch-zoom and cancel any in-progress finger stroke; Space + drag, middle-click drag, or wheel / Ctrl + wheel pan and zoom between `minZoom` and `maxZoom` (source: pkg:src/components/MDrawCanvas.vue:221-223; pkg:src/components/MDrawCanvas.vue:252-272; pkg:src/components/MDrawCanvas.vue:475-486; pkg:src/__tests__/MDrawCanvas.test.ts:72-77).
- **Pages and history**: in `mode="pages"`, strokes and shapes store coordinates relative to their target page index; `history` tracks up to `historySize` (default `100`) undo/redo steps (`Ctrl+Z`, `Ctrl+Shift+Z` / `Ctrl+Y`, `Delete`/`Backspace`, `Escape`, `Ctrl+A`) and emits `change` alongside `update:modelValue` (source: pkg:src/components/MDrawCanvas.vue:135-184; pkg:src/components/MDrawCanvas.vue:488-511; pkg:src/__tests__/MDrawCanvas.test.ts:78-83).

## Styling

- `.m3-draw-canvas` defines `position: relative`, `overflow: hidden`, `min-height: 240px`, and `background-color: var(--color-surface-container)` inside `@layer base`, so utility classes like `h-[480px]` or `rounded-xl` override them cleanly (source: pkg:src/components/MDrawCanvas.vue:805-812).
- `paper` defaults to `"#ffffff"` (for the infinite sheet or each page) regardless of dark mode, mimicking physical paper (source: pkg:src/components/MDrawCanvas.vue:52; pkg:src/components/MDrawCanvas.vue:81; docs@b784151:src/pages/components/draw/MDrawCanvas.vue:58).
- **Wheel and touch are captured**: the non-passive `wheel` listener calls `preventDefault()` for every wheel event over the canvas (plain wheel pans, Ctrl/Meta zooms), and the root has `touch-action: none`, `select-none`, `role="application"`, `tabindex="0"` and a suppressed context menu, so the page cannot scroll while the pointer is over the canvas (source: pkg:src/components/MDrawCanvas.vue:475-486; pkg:src/components/MDrawCanvas.vue:640; pkg:src/components/MDrawCanvas.vue:685-700).
- The root is a single element without `inheritAttrs: false`, so `class`/`style` merge onto it; its inline `cursor` style follows the active tool (source: pkg:src/components/MDrawCanvas.vue:685-688).

## Accessibility

- Root element carries `role="application"`, `tabindex="0"`, and `aria-label` defaulting to the locale `drawCanvas` string (`label` overrides it); the active inline `<textarea>` receives `aria-label` from `locale.drawText` (source: pkg:src/components/MDrawCanvas.vue:689-691; pkg:src/components/MDrawCanvas.vue:792).
- SVG pattern and clip-path IDs use Vue's `useId()` for SSR-stable identifiers (source: pkg:src/components/MDrawCanvas.vue:609-610).

## SSR / Nuxt

- Marked `ssr: caveats`: `useId()` stabilizes SVG IDs and `ResizeObserver` / `wheel` listeners run only on mount, but canvas dimensions start at `0×0` until mounted (so infinite-mode background rects have zero size on SSR and initial `fitView()` runs client-side) (source: pkg:src/components/MDrawCanvas.vue:119; pkg:src/components/MDrawCanvas.vue:605-610; pkg:src/components/MDrawCanvas.vue:638-648).
- Auto-imported in Nuxt as `<MDrawCanvas>` from `@m3ui-vue/m3ui-vue/draw` with no external peer dependencies (source: nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDrawCanvas, MDrawToolbar, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const items = ref<DrawItem[]>([])
</script>

<template>
  <MDrawCanvas v-model="items" class="h-80 rounded-xl border border-outline-variant">
    <MDrawToolbar />
  </MDrawCanvas>
</template>
```

### Typical: pages mode with ruled lines, layers, and SVG/PNG export

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MDrawCanvas, MDrawLayers, MDrawToolbar, type DrawItem, type DrawLayer } from '@m3ui-vue/m3ui-vue/draw'

const canvasRef = ref<{ exportSvg: () => string; exportPng: () => Promise<Blob> } | null>(null)
const items = ref<DrawItem[]>([])
const layers = ref<DrawLayer[]>([
  { id: 'bg', name: 'Szkic', locked: false },
  { id: 'notes', name: 'Adnotacje' },
])
const pages = ref(2)

function downloadSvg() {
  if (!canvasRef.value) return
  const blob = new Blob([canvasRef.value.exportSvg()], { type: 'image/svg+xml' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'protokol.svg'
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex gap-2">
      <MButton variant="tonal" icon="note_add" @click="pages++">Dodaj stronę</MButton>
      <MButton variant="outlined" icon="download" @click="downloadSvg">Zapisz SVG</MButton>
    </div>
    <MDrawCanvas
      ref="canvasRef"
      v-model="items"
      v-model:layers="layers"
      v-model:pages="pages"
      mode="pages"
      background="lines"
      class="h-[460px] rounded-xl border border-outline-variant"
    >
      <MDrawToolbar />
      <MDrawLayers />
    </MDrawCanvas>
  </div>
</template>
```

### Advanced: damage photo annotation in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const items = ref([])
const tool = ref<'arrow' | 'rect' | 'text' | 'pen'>('arrow')
const color = ref('#e53935')
</script>

<template>
  <MDrawCanvas
    v-model="items"
    v-model:tool="tool"
    v-model:color="color"
    background-image="/images/sample-pallet.jpg"
    :background-image-box="{ x: 0, y: 0, width: 800, height: 600 }"
    :pen-only="false"
    class="h-[420px] rounded-xl border border-outline-variant"
  >
    <MDrawToolbar
      :tools="['select', 'pan', 'pen', 'eraser', 'arrow', 'rect', 'text']"
      :colors="['#e53935', '#fb8c00', '#1e88e5', '#1d1b20']"
    />
  </MDrawCanvas>
</template>
```

## Pitfalls

- When `backgroundImage` is used in `mode="infinite"`, pass `backgroundImageBox` so both `<image>` sizing and `fitView()` know the image bounds; without it, the image sits at `(0, 0)` at its natural dimensions and `fitView()` ignores it (source: pkg:src/components/MDrawCanvas.vue:197; pkg:src/components/MDrawCanvas.vue:720).
- Switching `tool` away from `'select'` clears `selection` automatically (source: pkg:src/components/MDrawCanvas.vue:537).
- `size` represents stroke width for pens/shapes, while `text` multiplies `size` by 4 (minimum 12px) when creating a text box (source: pkg:src/components/MDrawCanvas.vue:544).
- **Initial fit happens after mount**: `fitView()` runs in `onMounted` only if the viewport is still the default (`x=0, y=0, zoom=1`), so a viewport you bind with a non-default value is respected, and the SSR/first render shows the unfitted default (source: pkg:src/components/MDrawCanvas.vue:638-648).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/draw/MDrawCanvas.vue; site: https://m3ui.dev/components/draw/mdrawcanvas.
- Example apps that use it: `sketchbook` (https://m3ui.dev/examples).
