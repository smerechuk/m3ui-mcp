---
name: MDrawToolbar
category: draw
entry: "@m3ui-vue/m3ui-vue/draw"
m3: null
since: "1.3.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDrawToolbar }
related: [MDrawCanvas, MDrawLayers, useDrawing, MColorPickerModal]
keywords: [draw toolbar, tools, colors, sizes, undo, redo, drawing, pasek narzędzi, kolory, rozmiary, rysowanie]
sources:
  - "pkg:src/components/MDrawToolbar.vue:1-171"
  - "pkg:src/composables/useDrawing.ts:46-53"
  - "pkg:src/__tests__/MDrawCanvas.test.ts:95-109"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:56-61"
  - "lib@63e26b0:CHANGELOG.md:416"
  - "docs@a6d865f:src/pages/components/draw/MDrawToolbar.vue"
  - "pkg:src/components/MMenu.vue:390"
  - "pkg:src/components/MTooltip.vue:79"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MDrawToolbar` is a floating M3 pill toolbar for `MDrawCanvas` (placed in its default slot) with grouped tool buttons and dropdowns (select, pan, pens, erasers, shapes with fill toggle, text), color swatches, an optional `MColorPickerModal` button, stroke sizes, undo/redo, and contextual delete (source: pkg:src/components/MDrawToolbar.vue:1-171).

## Usage

### When to use

- Standard drawing/annotation toolbars inside `MDrawCanvas`, optionally restricted to a subset of `tools`, custom `colors` swatches, or custom `sizes` with extra actions in `#default` and `#end` (source: pkg:src/components/MDrawToolbar.vue:20-37; docs@a6d865f:src/pages/components/draw/MDrawToolbar.vue).

### When not to use

- Outside `<MDrawCanvas>`: `MDrawToolbar` injects `DRAW_KEY` and throws `MDrawToolbar must be inside <MDrawCanvas>` if no canvas ancestor is present (source: pkg:src/components/MDrawToolbar.vue:39-40).

## Anatomy and variants

- **Toolbar pill**: `<div role="toolbar">` (`rounded-full bg-surface-container px-2 py-1 shadow-elevation-3 overflow-x-auto`), centered at `bottom: 16px; left: 50%; transform: translateX(-50%)` inside `@layer base` (source: pkg:src/components/MDrawToolbar.vue:76; pkg:src/components/MDrawToolbar.vue:162-170).
- **Tool groups**: pens (`pen`, `brush`, `marker`, `highlighter`), erasers (`eraser`, `stroke-eraser`), and shapes (`line`, `arrow`, `rect`, `ellipse`) each collapse into one button with an `MMenu` dropdown when more than one tool from that group is included in `tools` (source: pkg:src/components/MDrawToolbar.vue:59-104).
- **Shape fill, swatches, sizes, history**: displays a fill toggle button (`format_color_fill`) whenever `rect` or `ellipse` is active, swatch circles for `colors`, an optional rainbow custom color button opening `MColorPickerModal` (`customColor`), dot size buttons (`sizes`), undo/redo (`history`), contextual delete when `selection` is non-empty, plus `#default` and `#end` slots (source: pkg:src/components/MDrawToolbar.vue:105-159).

## Behavior

- Each multi-tool group button remembers the last active tool chosen from that group and reactivates it on click (source: pkg:src/components/MDrawToolbar.vue:61-67; pkg:src/components/MDrawToolbar.vue:88-94).
- When `d.color` does not match any swatch in `colors` (case-insensitive), the `customColor` button displays the active color directly and sets `aria-pressed="true"` (source: pkg:src/components/MDrawToolbar.vue:72; pkg:src/components/MDrawToolbar.vue:129-136; pkg:src/__tests__/MDrawCanvas.test.ts:105-108).
- All controls bind directly to `MDrawCanvas`'s `DRAW_KEY` context refs (`tool`, `color`, `size`, `fill`, `undo`, `redo`, `deleteSelection`) (source: pkg:src/components/MDrawToolbar.vue:39-41; pkg:src/components/MDrawToolbar.vue:85-157).

## Styling

- Placement rules on `.m3-draw-toolbar` sit in `@layer base`, so utility classes on `<MDrawToolbar class="top-4 bottom-auto">` move the toolbar cleanly (source: pkg:src/components/MDrawToolbar.vue:162-170).
- Horizontally scrolls with hidden scrollbar (`[scrollbar-width:none]`) and `max-w-[calc(100%-16px)]` on narrow screens (source: pkg:src/components/MDrawToolbar.vue:76).

## Accessibility

- Root has `role="toolbar"` and localized `aria-label` (`drawTools`); tool, fill, color swatch, custom color, and size buttons all carry localized `aria-label` and `aria-pressed` states plus `MTooltip` hints (source: pkg:src/components/MDrawToolbar.vue:76-157).

## SSR / Nuxt

- Renders cleanly on SSR inside `<MDrawCanvas>` (`MColorPickerModal` starts closed because `picking` defaults to `false`) (source: pkg:src/components/MDrawToolbar.vue:70; pkg:src/components/MDrawToolbar.vue:138).
- Auto-imported in Nuxt as `<MDrawToolbar>` from `@m3ui-vue/m3ui-vue/draw` (source: nuxt:dist/module.mjs:56-61).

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

### Typical: restricted toolset, custom swatches, and Fit button

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MIconButton } from '@m3ui-vue/m3ui-vue'
import { MDrawCanvas, MDrawToolbar, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const canvasRef = ref<{ fitView: () => void } | null>(null)
const items = ref<DrawItem[]>([])
</script>

<template>
  <MDrawCanvas ref="canvasRef" v-model="items" background="grid" class="h-96 rounded-xl border border-outline-variant">
    <MDrawToolbar
      :tools="['pen', 'highlighter', 'eraser', 'arrow', 'rect', 'text']"
      :colors="['#1d1b20', '#e53935', '#1e88e5']"
      :sizes="[2, 6, 12]"
      :custom-color="false"
    >
      <template #end>
        <MIconButton icon="fit_screen" label="Dopasuj widok" @click="canvasRef?.fitView()" />
      </template>
    </MDrawToolbar>
  </MDrawCanvas>
</template>
```

### Advanced: top-mounted compact annotation bar in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const items = ref([])
</script>

<template>
  <MDrawCanvas v-model="items" background="dots" class="h-80 rounded-xl border border-outline-variant">
    <MDrawToolbar
      :tools="['select', 'pen', 'eraser', 'arrow']"
      :sizes="[4, 8]"
      :history="true"
      class="top-4 bottom-auto"
    />
  </MDrawCanvas>
</template>
```

## Pitfalls

- **It scrolls sideways with the scrollbar hidden on narrow canvases**: the pill is `max-w-[calc(100%-16px)] overflow-x-auto` with `[scrollbar-width:none]` and every item `shrink-0`; with the default 13 tools, 8 swatches, 4 sizes and history it is wider than a phone screen, and the cut-off items are reachable only by swiping. Trim `tools`, `colors` and `sizes` for small canvases (source: pkg:src/components/MDrawToolbar.vue:32-34; pkg:src/components/MDrawToolbar.vue:76).
- **Swatch matching is by lower-cased string**: a color is "selected" only when `d.color` equals the swatch string ignoring case; `rgb()` or named colors never match and show on the custom button (source: pkg:src/components/MDrawToolbar.vue:72; pkg:src/components/MDrawToolbar.vue:119).
- **Placement is absolute in `@layer base`** (`bottom: 16px; left: 50%; transform: translateX(-50%)`), so the parent (`MDrawCanvas`) must be positioned; to move it use utilities such as `top-4 bottom-auto`, and note that a Tailwind `-translate-x-1/2` class adds to, not replaces, the base `transform` (source: pkg:src/components/MDrawToolbar.vue:162-170).
- **Group dropdowns and tooltips are teleported to `<body>`** (`MMenu`, `MTooltip`), so the pill's `overflow` does not clip them (source: pkg:src/components/MMenu.vue:390; pkg:src/components/MTooltip.vue:79).
- Rendering `MDrawToolbar` outside `<MDrawCanvas>` throws `MDrawToolbar must be inside <MDrawCanvas>` (source: pkg:src/components/MDrawToolbar.vue:39-40).
- If `MDrawCanvas` is `readonly`, `MDrawToolbar` still renders enabled tool/color buttons; hide the toolbar yourself when in read-only mode (inferred from source: pkg:src/components/MDrawToolbar.vue:76-159).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/draw/MDrawToolbar.vue; site: https://m3ui.dev/components/draw/mdrawtoolbar.
- Example apps that use it: `sketchbook` (https://m3ui.dev/examples).
