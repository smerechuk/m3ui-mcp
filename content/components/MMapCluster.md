---
name: MMapCluster
category: undocumented
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.6.1"
ssr: ok
peerDependencies: [maplibre-gl]
nuxt: { autoImport: true, name: MMapCluster }
related: [MMap, MMapDraw, MMapRoute]
keywords: [map cluster, cluster, points, geojson, heatmap, bubbles, zoom, group, mapa skupiska, skupianie punktów, bąbelki, grupowanie]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
---

## Summary

`MMapCluster` groups many GeoJSON point features on an `MMap` into M3 count bubbles using MapLibre's built-in clustering. Bubbles grow with their count and split as you zoom in; clicking or pressing Enter on one zooms in until it splits. Unclustered single points are drawn as circles of the same theme color (or with custom `pointLayers`). Bubbles are HTML `<button>` elements in the app's type scale — Tab-reachable, no glyph font needed in the map style. The `#cluster` slot replaces bubble content; `cluster-click` gives `{ id, count, lngLat, zoomIn, leaves }` for custom behavior. Available from the `/map` entry point (requires `maplibre-gl`).

## Usage

### When to use

- Displaying hundreds or thousands of map points without visual clutter (store locations, incidents, assets).
- When users need to zoom in to individual points from a high-level cluster view.

### When not to use

- When every point must always be visible at every zoom level: use MapLibre layers directly.
- When you need heat-density coloring: use a MapLibre heatmap layer instead.

## Behavior
`data` (required): a GeoJSON `FeatureCollection` object or a URL to one — replace the object reference to update it. `color`: theme role (`'primary'` default). `radius` (default 50): clustering radius in pixels. `maxZoom` (default 14): nothing is clustered above this zoom. `zoomOnClick` (default true): a click zooms in. `pointLayers`: `MapGeoJsonLayer[]` to replace the default circle for single points. `before`: insert layers below this MapLibre layer id. `interactive`: show pointer cursor on single points when you handle `click`. `sourceOptions`: extra GeoJSON source options (`clusterProperties`, `clusterMinPoints`, `promoteId`…).

Events: `click(event)` on a single point, `cluster-click(cluster)` on a bubble. Exposed: `sourceId`, `layerIds()`, `clusters()`.

## Examples

### Example 1

```vue
<script setup lang="ts">
import { MMap, MMapCluster } from '@m3ui-vue/m3ui-vue/map'

const data = {
  type: 'FeatureCollection' as const,
  features: Array.from({ length: 500 }, (_, i) => ({
    type: 'Feature' as const,
    geometry: { type: 'Point' as const, coordinates: [16.9 + Math.random() * 0.4, 52.4 + Math.random() * 0.3] },
    properties: { id: i },
  })),
}
</script>

<template>
  <MMap style="height: 400px" :map-style="'https://demotiles.maplibre.org/style.json'">
    <MMapCluster :data="data" color="secondary" @cluster-click="console.log($event)" />
  </MMap>
</template>
```


### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
const data = ref({
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', geometry: { type: 'Point', coordinates: [21.01, 52.23] }, properties: {} },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [21.02, 52.22] }, properties: {} },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [21.03, 52.24] }, properties: {} },
  ],
})
</script>
<template>
  <MMap :map-style="'https://demotiles.maplibre.org/style.json'">
    <MMapCluster :data="data" />
  </MMap>
</template>
```


### Custom cluster and marker slots

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMap, MMapCluster } from '@m3ui-vue/m3ui-vue/map'

const data = ref({
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', geometry: { type: 'Point', coordinates: [18.65, 54.35] }, properties: { label: 'Gdańsk' } },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [21.01, 52.23] }, properties: { label: 'Warsaw' } },
  ],
})
</script>
<template>
  <MMap style="height:400px" :map-style="'https://demotiles.maplibre.org/style.json'">
    <MMapCluster :data="data">
      <template #cluster="{ count }">
        <div class="cluster-badge">{{ count }}</div>
      </template>
    </MMapCluster>
  </MMap>
</template>
```

## Pitfalls
- Replace `data` with a new object reference when points update — MapLibre requires an object identity change to re-read the GeoJSON source.
- Use `cluster-click`'s `zoomIn()` async method to zoom without the default automatic behavior (`zoomOnClick: false`).
- `leaves(limit?)` on the cluster object resolves to the individual point features inside that cluster (useful for a "show list" popover).
- For custom bubble styles use the `#cluster { id, count, label, lngLat, zoomIn, leaves }` slot.

## Demo

Component added in a recent release; demo page not yet available on m3ui.dev.
