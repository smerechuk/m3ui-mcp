---
name: MDrawLayers
category: draw
entry: "@m3ui-vue/m3ui-vue/draw"
m3: null
since: "1.3.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDrawLayers }
related: [MDrawCanvas, MDrawToolbar, useDrawing]
keywords: [draw layers, layers panel, visibility, lock, reorder, drawing, warstwy, widoczność, blokada, rysowanie]
sources:
  - "pkg:src/components/MDrawLayers.vue:1-114"
  - "pkg:src/composables/useDrawing.ts:46-53"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:56-61"
  - "lib@5999b7c:CHANGELOG.md:411"
  - "docs@b784151:src/pages/components/draw/MDrawLayers.vue"
  - "pkg:src/composables/drawGeometry.ts:53"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MDrawLayers` is a floating layers panel for `MDrawCanvas` (placed in its default slot) that lets users select the active drawing layer, toggle visibility and locking, double-click to rename, reorder stacking order, and add or delete layers (source: pkg:src/components/MDrawLayers.vue:1-114).

## Usage

### When to use

- Multi-layer `MDrawCanvas` workflows such as tracing over a locked background layer, separating annotations from base sketches, or toggling overlays cleanly (source: pkg:src/components/MDrawLayers.vue:19-42; docs@b784151:src/pages/components/draw/MDrawLayers.vue).

### When not to use

- Outside `<MDrawCanvas>`: `MDrawLayers` injects `DRAW_KEY` directly and throws `MDrawLayers must be inside <MDrawCanvas>` if no canvas ancestor exists (source: pkg:src/components/MDrawLayers.vue:14-15).
- Single-layer quick signatures or simple markups where layer management adds unnecessary UI clutter.

## Anatomy and variants

- **Panel container**: `<div role="group">` (`w-64 rounded-xl bg-surface-container p-2 shadow-elevation-2`), positioned at `top: 16px; right: 16px` inside `@layer base` (source: pkg:src/components/MDrawLayers.vue:65; pkg:src/components/MDrawLayers.vue:106-114).
- **Header and rows**: title with an `add` icon button at the top, followed by layers listed top-first (reversed from `MDrawCanvas.layers`, which stores bottom-first) (source: pkg:src/components/MDrawLayers.vue:21; pkg:src/components/MDrawLayers.vue:66-70).
- **Row actions**: layer name button (`aria-pressed` when active, double-click opens inline `<input>` rename), visibility toggle (`visibility`/`visibility_off`), lock toggle (`lock`/`lock_open`), hover/focus up-down reorder arrows, and delete button (hidden when only one layer exists) (source: pkg:src/components/MDrawLayers.vue:70-103).

## Behavior

- When `MDrawCanvas.layers` is empty, `MDrawLayers` displays one virtual layer (`layer-1`); the first edit materializes it into `MDrawCanvas.layers` (source: pkg:src/components/MDrawLayers.vue:19-23).
- Deleting a layer first removes all `DrawItem`s belonging to it via `d.selection` and `d.deleteSelection()`, then updates `layers` and switches `layer` if the active layer was deleted (source: pkg:src/components/MDrawLayers.vue:30-42).
- `move(id, by)` swaps adjacent layers in the underlying bottom-first array (`by: 1` moves toward the top of the visual list, `by: -1` toward the bottom) (source: pkg:src/components/MDrawLayers.vue:21; pkg:src/components/MDrawLayers.vue:43-50).

## Styling

- Root `.m3-draw-layers` rules (`position: absolute; top: 16px; right: 16px`) live in `@layer base`, so passing utility classes like `top-3 left-3` overrides placement without CSS specificity fights (source: pkg:src/components/MDrawLayers.vue:106-114).

## Accessibility

- Root has `role="group"` and localized `aria-label` (`drawLayers`); active layer buttons expose `aria-pressed`; inline rename input and every action button use localized `aria-label` strings (`drawLayerName`, `drawAddLayer`, `drawShowLayer`, `drawHideLayer`, `drawLockLayer`, `drawUnlockLayer`, `drawLayerUp`, `drawLayerDown`, `drawDeleteLayer`) (source: pkg:src/components/MDrawLayers.vue:65-102).

## SSR / Nuxt

- Renders cleanly on SSR inside `<MDrawCanvas>` with no browser-only APIs in setup (source: pkg:src/components/MDrawLayers.vue:14-62).
- Auto-imported in Nuxt as `<MDrawLayers>` from `@m3ui-vue/m3ui-vue/draw` (source: nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDrawCanvas, MDrawLayers, type DrawItem } from '@m3ui-vue/m3ui-vue/draw'

const items = ref<DrawItem[]>([])
</script>

<template>
  <MDrawCanvas v-model="items" class="h-80 rounded-xl border border-outline-variant">
    <MDrawLayers />
  </MDrawCanvas>
</template>
```

### Typical: locked background layer and active ink layer

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDrawCanvas, MDrawLayers, MDrawToolbar, type DrawItem, type DrawLayer } from '@m3ui-vue/m3ui-vue/draw'

const items = ref<DrawItem[]>([
  { id: 'box', type: 'shape', shape: 'rect', from: [40, 40], to: [260, 160], color: '#1e88e5', size: 2, fill: null, layer: 'plan' },
])
const layers = ref<DrawLayer[]>([
  { id: 'plan', name: 'Podkład', locked: true },
  { id: 'notes', name: 'Uwagi' },
])
const activeLayer = ref('notes')
</script>

<template>
  <MDrawCanvas v-model="items" v-model:layers="layers" v-model:layer="activeLayer" class="h-96 rounded-xl border border-outline-variant">
    <MDrawToolbar />
    <MDrawLayers />
  </MDrawCanvas>
</template>
```

### Advanced: repositioned layers panel in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const items = ref([])
const layers = ref([
  { id: 'photo', name: 'Szkic bazowy', locked: true },
  { id: 'damage', name: 'Uszkodzenia' },
])
</script>

<template>
  <MDrawCanvas v-model="items" v-model:layers="layers" class="h-96 rounded-xl border border-outline-variant">
    <MDrawToolbar />
    <MDrawLayers class="top-3 left-3 right-auto" />
  </MDrawCanvas>
</template>
```

## Pitfalls

- **Reorder arrows are hover-only**: the up/down buttons sit in `div.hidden.group-hover:flex.group-focus-within:flex`. A `display: none` button cannot receive focus, so `group-focus-within` never triggers from the keyboard unless focus is already inside the row (for example on the layer name button); on touch there is no hover. Reordering is effectively pointer-only; rename is also only by double-click (source: pkg:src/components/MDrawLayers.vue:93; pkg:src/components/MDrawLayers.vue:97-100).
- **Fixed 16rem width and absolute placement**: root is `w-64` (256px) and `position: absolute; top/right: 16px` (in `@layer base`), so the parent (usually `MDrawCanvas`) must be positioned; two panels (`MDrawToolbar`, `MFloorPlanInspector`-style) in the same corner overlap. `class` falls through to the root (source: pkg:src/components/MDrawLayers.vue:65; pkg:src/components/MDrawLayers.vue:106-114).
- **Layer names are truncated** (`truncate` in a `min-w-0 flex-1` button) and the last remaining layer cannot be deleted (the delete button is hidden for a single layer; `remove` returns early) (source: pkg:src/components/MDrawLayers.vue:30-31; pkg:src/components/MDrawLayers.vue:89; pkg:src/components/MDrawLayers.vue:101).
- **New layer ids are time-based**: `drawId()` is `d<Date.now() in base 36><counter>`, generated only on click, so there is no SSR/hydration issue, but ids are not stable across sessions (source: pkg:src/components/MDrawLayers.vue:25; pkg:src/composables/drawGeometry.ts:53).
- Rendering `MDrawLayers` outside `<MDrawCanvas>` throws `MDrawLayers must be inside <MDrawCanvas>` (source: pkg:src/components/MDrawLayers.vue:14-15).
- Deleting a layer immediately deletes all items on that layer (and modifies `selection` in the process) (source: pkg:src/components/MDrawLayers.vue:30-37).
- `MDrawLayers` accepts no props and defines no slots (`props: []`, `slots: []` in `api.json`); customize its position via `class` on the root element (source: pkg:dist/api.json; pkg:src/components/MDrawLayers.vue:106-114).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/draw/MDrawLayers.vue; site: https://m3ui.dev/components/draw/mdrawlayers.
- Example apps that use it: `sketchbook` (https://m3ui.dev/examples).
