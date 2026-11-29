---
name: MMapDraw
category: undocumented
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.6.1"
ssr: ok
peerDependencies: [maplibre-gl]
nuxt: { autoImport: true, name: MMapDraw }
related: [MMap, MMapCluster, MMapRoute]
keywords: [map draw, geojson, draw shapes, polygon, line, point, map editor, vector edit, rysowanie na mapie, kształty, wielokąt, linia, punkt, edytor mapy]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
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

## Behavior
`modelValue`: `MapDrawCollection` (a GeoJSON FeatureCollection, default null/empty). `mode`: `MapDrawMode | null` (v-model:mode): `'point'`, `'line'`, `'polygon'`, or null — set it programmatically to start drawing from an external button. `modes`: which modes the built-in control offers (default all three). `control`: `boolean | MapControlPosition` (default top-right). `color`: theme color (`'primary'`, etc.). `editable` (default true): allow selecting and reshaping existing shapes.

Events: `update:modelValue(collection)`, `select(feature | null)`, `update:mode(mode)`. Exposed: `start(mode)`, `finish()`, `select(id)`, `remove(id?)`, `clear()`.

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
- Drive the mode from outside (a custom toolbar, a step in a wizard) with `v-model:mode`; set `control="false"` to hide the built-in buttons.
- Multi-geometries (MultiPoint, MultiLineString, MultiPolygon) are shown and can be selected/deleted, but not reshaped vertex by vertex.
- `editable: false` lets users draw new shapes only, without being able to modify existing ones.
- Features are immutable after creation except through the draw interaction — to programmatically update a feature, replace the whole `modelValue` FeatureCollection.

## Demo

Component added in a recent release; demo page not yet available on m3ui.dev.
