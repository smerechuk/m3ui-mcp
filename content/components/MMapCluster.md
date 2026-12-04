---
name: MMapCluster
category: map
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.6.1"
ssr: ok
peerDependencies: [maplibre-gl]
nuxt: { autoImport: true, name: MMapCluster }
related: [MMap, MMapDraw, MMapRoute, MMapGeoJson]
keywords: [map cluster, cluster, points, geojson, heatmap, bubbles, zoom, group, mapa skupiska, skupianie punktów, bąbelki, grupowanie]
sources:
  - "pkg:src/components/MMapCluster.vue:1-295"
  - "pkg:src/composables/useLocale.ts:1151"
  - "pkg:dist/api.json"
  - "pkg:src/components/MMap.vue:325-330"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MMapCluster` groups many GeoJSON point features on an `MMap` into M3 count bubbles using MapLibre's built-in clustering. Bubbles grow with their count (32, 40, 48, 56 px) and split as you zoom in; clicking or pressing Enter on one zooms in until it splits. Unclustered single points are drawn as circles of the same theme color (or with custom `pointLayers`). Bubbles are HTML `<button>` elements rendered through `<Teleport>` into MapLibre `Marker` elements, in the app's type scale, Tab-reachable, no glyph font needed in the map style. The `#cluster` slot replaces the whole bubble; `cluster-click` gives `{ id, count, lngLat, zoomIn, leaves }`. Available from the `/map` entry point (requires `maplibre-gl`) (source: pkg:src/components/MMapCluster.vue:2-12; pkg:src/components/MMapCluster.vue:89-98; pkg:src/components/MMapCluster.vue:272-294).

## Usage

### When to use

- Displaying hundreds or thousands of map points without visual clutter (store locations, incidents, assets).
- When users need to zoom in to individual points from a high-level cluster view.

### When not to use

- When every point must always be visible at every zoom level: use MapLibre layers directly (or `MMapGeoJson`).
- When you need heat-density coloring: use a MapLibre heatmap layer instead.

## Anatomy and variants

- The component renders no element in place (`inheritAttrs: false`, so `class`/`style` passed to it go nowhere). Its template is only one `<Teleport v-for="b in shown" :to="b.el">` per visible cluster; `b.el` is the `div.m3-map-cluster` element handed to `new maplibregl.Marker({ element, anchor: 'center' })` (source: pkg:src/components/MMapCluster.vue:37-38; pkg:src/components/MMapCluster.vue:149-152; pkg:src/components/MMapCluster.vue:273).
- Default bubble: `button.m3-map-cluster__bubble`, `rounded-full border-2 border-surface`, `bg-<color> text-on-<color>`, inline `width`/`height` of 32 px (<10 points), 40 (<100), 48 (<1000), 56 px; text is the compact count (`1.2K`, via `Intl.NumberFormat` with `notation: 'compact'`, using `<html lang>`), `aria-label` is `M3Locale.mapClusterZoom` with `{count}` replaced (`'{count} places, zoom in'` in English) (source: pkg:src/components/MMapCluster.vue:96-103; pkg:src/components/MMapCluster.vue:245; pkg:src/components/MMapCluster.vue:283-292; pkg:src/composables/useLocale.ts:1151).
- Single points: a MapLibre `circle` layer (radius 6, stroke 2 px in the `surface` color) filtered with `['!', ['has', 'point_count']]`; layer ids are `<sourceId>-point-<index>` (source: pkg:src/components/MMapCluster.vue:76-86).
- `color` is `'primary' | 'secondary' | 'tertiary'` only (default `'primary'`) (source: pkg:src/components/MMapCluster.vue:47; pkg:src/components/MMapCluster.vue:89-93).

## Behavior

- `data` (required): a GeoJSON `FeatureCollection` object or a URL. A watch on `props.data` calls `setData` (shallow, by reference), so replace the object to update (source: pkg:src/components/MMapCluster.vue:42-43; pkg:src/components/MMapCluster.vue:230-233).
- `radius` (default 50, pixels), `maxZoom` (default 14, nothing is clustered above it), `sourceOptions` (`clusterProperties`, `clusterMinPoints`, `promoteId`...): changing any of them removes and re-adds the source and layers (`rebuild`) (source: pkg:src/components/MMapCluster.vue:63; pkg:src/components/MMapCluster.vue:197-199; pkg:src/components/MMapCluster.vue:212-218; pkg:src/components/MMapCluster.vue:234).
- `id`: the source id and layer-id prefix; generated as `m3-cluster-<useId()>` when omitted. It is read once at setup, so it cannot change later (source: pkg:src/components/MMapCluster.vue:44; pkg:src/components/MMapCluster.vue:71).
- `pointLayers`: `MapGeoJsonLayer[]` for the single points; set `filter: ['!', ['has', 'point_count']]` yourself or the layers also try to draw cluster points. Compared by value (JSON), so an inline array does not re-add layers each render. `before` inserts them below a layer id (if that layer exists) (source: pkg:src/components/MMapCluster.vue:54-57; pkg:src/components/MMapCluster.vue:185-195; pkg:src/components/MMapCluster.vue:235-237).
- `interactive`: only switches the canvas cursor to `pointer` over single points; the `click` event is emitted either way (source: pkg:src/components/MMapCluster.vue:170-172).
- Bubbles are HTML, not map layers: they are rebuilt from `map.querySourceFeatures(sourceId, { filter: ['has','point_count'] })` on `sourcedata`, `move` and `moveend`, throttled with `requestAnimationFrame`. Only clusters in loaded tiles in view are present, and `clusters()` returns exactly those (source: pkg:src/components/MMapCluster.vue:132-168; pkg:src/components/MMapCluster.vue:220-227).
- Events: `click(MapLayerMouseEvent)` for single points (`e.features`), `cluster-click(cluster)` for bubbles. The default button handles the click with `@click.stop` and then calls `zoomIn()` unless `zoomOnClick` is `false` (default `true`) (source: pkg:src/components/MMapCluster.vue:66-69; pkg:src/components/MMapCluster.vue:239-243; pkg:src/components/MMapCluster.vue:289).
- `zoomIn()` eases to `getClusterExpansionZoom(id)` capped at the map's max zoom; `leaves(limit?)` resolves the cluster's point features (all by default) (source: pkg:src/components/MMapCluster.vue:118-130).
- Exposed: `sourceId`, `layerIds()`, `clusters()` (source: pkg:src/components/MMapCluster.vue:261-268).
- Source and layers are re-added after a style change (`styleVersion` watch) and removed on unmount (source: pkg:src/components/MMapCluster.vue:201-210; pkg:src/components/MMapCluster.vue:229; pkg:src/components/MMapCluster.vue:247-259).

## Styling

- Bubble colors come from `bg-primary|secondary|tertiary` classes; single-point circles take the same role's value from `useThemeTokens`, so both follow palette and dark mode. Size is the inline pixel size above and is not configurable except through the `#cluster` slot (source: pkg:src/components/MMapCluster.vue:74-93; pkg:src/components/MMapCluster.vue:285-287).
- The wrapper element `.m3-map-cluster` has no styling of its own; MapLibre positions it with a `translate` and `anchor: 'center'` (source: pkg:src/components/MMapCluster.vue:149-151).

## Accessibility

- The default bubble is a real `<button type="button">` with an `aria-label` from the locale and a visible `focus-visible` ring, so it is Tab-reachable and Enter/Space activate it (source: pkg:src/components/MMapCluster.vue:283-290).
- The `#cluster` slot replaces the button: the label, focus ring and click handling go away with it (see Pitfalls).

## SSR / Nuxt

- Safe on the server: `MMap` renders its default slot only after the client's map `load` event, and this component fills `shown` only from the map's `update()`, so the `<Teleport>` list is empty until the browser has a map. There is no Teleport at SSR time, no `Intl` formatting during render, and no hydration mismatch (source: pkg:src/components/MMap.vue:325-330; pkg:src/components/MMap.vue:396; pkg:src/components/MMapCluster.vue:114; pkg:src/components/MMapCluster.vue:133-160).
- In Nuxt, `<MMapCluster>` is auto-imported when `maplibre-gl` is resolvable (see `MMap`). Generate sample data in `onMounted` or with seeded values rather than `Math.random()` in `<script setup>` if the cluster data is also rendered elsewhere in SSR markup, because that code runs on server and client.

## Examples

### Example 1

```vue
<script setup lang="ts">
import { MMap, MMapCluster } from '@m3ui-vue/m3ui-vue/map'

// Deterministic points: the same data on server and client
const data = {
  type: 'FeatureCollection' as const,
  features: Array.from({ length: 500 }, (_, i) => ({
    type: 'Feature' as const,
    geometry: {
      type: 'Point' as const,
      coordinates: [16.9 + ((i * 37) % 100) / 250, 52.4 + ((i * 53) % 100) / 330],
    },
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
  <MMap style="height: 400px" :map-style="'https://demotiles.maplibre.org/style.json'">
    <MMapCluster :data="data" />
  </MMap>
</template>
```

### Custom cluster slot (you own the click)

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMap, MMapCluster } from '@m3ui-vue/m3ui-vue/map'

const data = ref({
  type: 'FeatureCollection' as const,
  features: [
    { type: 'Feature' as const, geometry: { type: 'Point' as const, coordinates: [18.65, 54.35] }, properties: { label: 'Gdańsk' } },
    { type: 'Feature' as const, geometry: { type: 'Point' as const, coordinates: [21.01, 52.23] }, properties: { label: 'Warsaw' } },
  ],
})
</script>
<template>
  <MMap style="height:400px" :map-style="'https://demotiles.maplibre.org/style.json'">
    <MMapCluster :data="data">
      <template #cluster="{ count, label, zoomIn }">
        <button type="button" class="cluster-badge" :aria-label="`${count} places`" @click="zoomIn()">
          {{ label }}
        </button>
      </template>
    </MMapCluster>
  </MMap>
</template>
```

## Pitfalls

- Replace `data` with a new object reference when points update. The watcher is shallow, so mutating the same object in place does nothing (source: pkg:src/components/MMapCluster.vue:230-233).
- **`#cluster` replaces the button, so `cluster-click` and `zoomOnClick` no longer fire.** The click handler (`onBubbleClick`) is attached only to the default `<button>`. With a custom slot, call the slot's `zoomIn()` yourself (and `leaves()` for a list) from your own `@click`, and add your own `aria-label` and focus style (source: pkg:src/components/MMapCluster.vue:239-243; pkg:src/components/MMapCluster.vue:274-293).
- The slot gets `{ id, count, label, lngLat, zoomIn, leaves }`; `label` is the compact string (`1.2K`), `count` the raw number. The `cluster-click` payload has no `label` (source: pkg:src/components/MMapCluster.vue:274-281; pkg:src/components/MMapCluster.vue:23-35).
- Use `zoomOnClick: false` with `cluster-click`'s `zoomIn()` when you want to decide yourself whether to zoom (for example to open a list from `leaves()` first) (source: pkg:src/components/MMapCluster.vue:239-243).
- `pointLayers` need an explicit `filter: ['!', ['has', 'point_count']]`, otherwise the layer also tries to draw the cluster centers (source: pkg:src/components/MMapCluster.vue:54).
- Clusters only exist after the source's tiles have loaded; `clusters()` is empty right after `ready`, and bubbles appear on the next `sourcedata` or `moveend` (source: pkg:src/components/MMapCluster.vue:133-168).
- `class` / `style` on `<MMapCluster>` go nowhere (`inheritAttrs: false`, no root element). Style the bubble through the `#cluster` slot or the `.m3-map-cluster` wrapper in CSS (source: pkg:src/components/MMapCluster.vue:37-38).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/map/MMapCluster.vue and https://m3ui.dev/components/map/mmapcluster