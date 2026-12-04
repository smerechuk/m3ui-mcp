---
name: MMapDraw
category: map
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.6.1"
ssr: ok
peerDependencies: [maplibre-gl]
nuxt: { autoImport: true, name: MMapDraw }
related: [MMap, MMapCluster, MMapRoute]
keywords: [map draw, geojson, draw shapes, polygon, line, point, map editor, vector edit, rysowanie na mapie, kształty, wielokąt, linia, punkt, edytor mapy]
sources:
  - "pkg:src/components/MMapDraw.vue:1-602"
  - "pkg:dist/api.json"
  - "pkg:src/components/MMap.vue:396"
  - "pkg:src/components/MMapIdentify.vue:47"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MMapDraw` lets users draw and edit points, lines, and polygons on an `MMap` as a GeoJSON `FeatureCollection` (the `v-model`). Drawing: click to add vertices (a live preview follows the pointer), then double-click, Enter, or Escape to finish; click the first vertex to close a polygon; Backspace removes the last vertex. Editing: click a shape to select it, drag a vertex to move it, drag a midpoint to add a new vertex, double-click a vertex to delete it, or press Delete to remove the whole shape. While drawing or dragging, `MMapIdentify` suspends its click handling. Features keep their `properties`; those without an `id` get one automatically. Available from the `/map` entry point (requires `maplibre-gl`).

## Usage

### When to use

- Drawing zones, boundaries, or areas of interest on a map (delivery zones, service areas, geofences).
- Collecting point locations from a user (pick-up points, landmarks).
- Editing GeoJSON data stored in a database.

### When not to use

- Displaying (not editing) GeoJSON data: use `MMap` with native MapLibre layers.
- Route drawing: use `MMapRoute`.

## Anatomy and variants

- Renders a single `div.hidden` with an `MMapControl` (group of buttons: one per entry of `modes`, then a delete button when `editable`, disabled while nothing is selected). `inheritAttrs` is not disabled, so `class`/`style` on `<MMapDraw>` go to that hidden div and have no visible effect (source: pkg:src/components/MMapDraw.vue:574-601).
- Map sources/layers are prefixed `m3-draw-<useId()>`: `-shapes` (fill, line, point layers), `-draft`, `-handles` (vertex, midpoint). Clicks within 6px of a shape select it (source: pkg:src/components/MMapDraw.vue:79-86).
- Shapes are plain GeoJSON features; the editable vertices of a polygon are its outer ring without the closing point. Multi-geometries are not reshapeable (source: pkg:src/components/MMapDraw.vue:121-128).

## Behavior
`modelValue`: `MapDrawCollection` (a GeoJSON FeatureCollection, default null/empty). `mode`: `MapDrawMode | null` (v-model:mode): `'point'`, `'line'`, `'polygon'`, or null — set it programmatically to start drawing from an external button. `modes`: which modes the built-in control offers (default all three). `control`: `boolean | MapControlPosition` (default top-right). `color`: theme color (`'primary'`, etc.). `editable` (default true): allow selecting and reshaping existing shapes.

Events: `update:modelValue(collection)`, `select(feature | null)`, `update:mode(mode)`. Exposed: `start(mode)`, `finish()`, `select(id)`, `remove(id?)`, `clear()`.

## Styling

- `color` is a theme role (`primary` default, `secondary`, `tertiary`); the layer paints are resolved from the theme tokens and follow palette and dark mode (source: pkg:src/components/MMapDraw.vue:61-62; pkg:src/components/MMapDraw.vue:77).

## Accessibility

- Control buttons have `aria-label`, a tooltip and `aria-pressed` for the active mode. Drawing and vertex editing are pointer-only; only Enter, Backspace, Delete and Escape are keyboard-driven (source: pkg:src/components/MMapDraw.vue:577-599; pkg:src/components/MMapDraw.vue:344-364).

## SSR / Nuxt

- Client-only: `MMap` mounts its slot after `load`, so nothing is rendered on the server (source: pkg:src/components/MMap.vue:396).

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMap, MMapDraw } from '@m3ui-vue/m3ui-vue/map'

const shapes = ref<{ type: 'FeatureCollection'; features: any[] }>({ type: 'FeatureCollection', features: [] })
</script>

<template>
  <MMap style="height: 500px" :map-style="'https://demotiles.maplibre.org/style.json'">
    <MMapDraw v-model="shapes" color="secondary" @select="console.log($event)" />
  </MMap>
  <pre>{{ JSON.stringify(shapes, null, 2) }}</pre>
</template>
```

### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
const features = ref<{ type: 'FeatureCollection'; features: any[] }>({ type: 'FeatureCollection', features: [] })
</script>
<template>
  <MMap style="height:400px" :map-style="'https://demotiles.maplibre.org/style.json'">
    <MMapDraw v-model="features" />
  </MMap>
</template>
```

### Restricted to polygon mode only

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMap, MMapDraw } from '@m3ui-vue/m3ui-vue/map'

const polygons = ref<{ type: 'FeatureCollection'; features: any[] } | undefined>(undefined)
</script>
<template>
  <MMap style="height:400px" :map-style="'https://demotiles.maplibre.org/style.json'">
    <MMapDraw v-model="polygons" :modes="['polygon']" />
  </MMap>
</template>
```

## Pitfalls
- **`control="false"` is a string, not a boolean**: write `:control="false"` to hide the built-in buttons. The plain attribute passes the truthy string `'false'`, which the component then uses as a corner name (source: pkg:src/components/MMapDraw.vue:60; pkg:src/components/MMapDraw.vue:556).
- **Delete/Backspace act on the whole document**: a `keydown` listener on `document` deletes the selected shape (and `preventDefault`s) whenever focus is on `<body>` or inside the map, and Enter finishes a draft. Focus in an `input`, `textarea`, `select` or contenteditable outside the map is ignored. Two `MMapDraw` on one page both react (source: pkg:src/components/MMapDraw.vue:337-362; pkg:src/components/MMapDraw.vue:508).
- **The v-model is cloned**: `load()` deep-clones `modelValue` (JSON), so mutating the object you passed has no effect and shapes without an `id` get `shape-<n>` ids generated inside the component; use the emitted collection as the source of truth (source: pkg:src/components/MMapDraw.vue:101-117).
- **Escape goes through the library's escape stack**: it finishes a draft, else clears the selection, and does not close a surrounding dialog while a drawing or selection is active (source: pkg:src/components/MMapDraw.vue:363-364).
- **Other tools**: while a mode is active `activeTool` is set, which `MMapIdentify` respects; `MMap` `@click` and other layers' click handlers still fire (source: pkg:src/components/MMapIdentify.vue:47).
- Drive the mode from outside (a custom toolbar, a step in a wizard) with `v-model:mode`; set `:control="false"` to hide the built-in buttons.
- Multi-geometries (MultiPoint, MultiLineString, MultiPolygon) are shown and can be selected/deleted, but not reshaped vertex by vertex.
- `editable: false` lets users draw new shapes only, without being able to modify existing ones.
- Features are immutable after creation except through the draw interaction — to programmatically update a feature, replace the whole `modelValue` FeatureCollection.

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/map/MMapDraw.vue and https://m3ui.dev/components/map/mmapdraw