---
name: MMapGeoJson
category: map
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.0.3"
ssr: caveats
peerDependencies:
  - maplibre-gl
nuxt: { autoImport: true, name: MMapGeoJson }
related: [MMap, MMapFilter, MMapIdentify, MMapHover, MMapPopup, useMap, useThemeTokens]
keywords: [geojson, map layer, vector layer, polygon, polyline, points, cluster, theme colors, warstwa geojson, poligony, trasy, punkty, dane przestrzenne]
sources:
  - "pkg:src/composables/_mapStyle.ts:8-10"
  - "pkg:src/components/MMapIdentify.vue:49"
  - "pkg:src/composables/useMapFilter.ts:18-26"
  - "pkg:src/components/MMapGeoJson.vue:1-136"
  - "pkg:src/components/MMap.vue:41-45"
  - "pkg:src/components/MMap.vue:361-372"
  - "pkg:src/composables/useMap.ts:98-121"
  - "pkg:src/composables/useThemeTokens.ts:59-108"
  - "pkg:src/__tests__/MMap.test.ts:246-292"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:15"
  - "nuxt:dist/module.mjs:56-61"
  - "lib@63e26b0:CHANGELOG.md:486"
  - "lib@63e26b0:CHANGELOG.md:593"
  - "docs@a6d865f:src/pages/components/map/MMapGeoJson.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MMapGeoJson` registers a MapLibre `geojson` source (from an inline object or URL) and its layers inside an `MMap`, generating default theme-colored `fill`, `line`, and `circle` layers that update on palette or light/dark theme changes, or accepting custom `layers` definitions, with reactive `data` updates, click events, layer ordering (`before`), and automatic restoration after style switches (source: pkg:src/components/MMapGeoJson.vue:3-9; pkg:src/components/MMapGeoJson.vue:50-119; pkg:src/__tests__/MMap.test.ts:246-292).

## Usage

### When to use

- Drawing polygons, delivery zones, routes, or point datasets from GeoJSON objects or URLs on an `MMap` (source: pkg:src/components/MMapGeoJson.vue:3-6; pkg:src/components/MMapGeoJson.vue:26-31).
- Visualizing dynamic spatial data where `data` updates reactively via `GeoJSONSource.setData()` without rebuilding the source (source: pkg:src/components/MMapGeoJson.vue:5; pkg:src/components/MMapGeoJson.vue:115).
- Configuring clustered GeoJSON sources (`sourceOptions: { cluster: true, ... }`) or custom MapLibre paint/layout expressions (`layers`) (source: pkg:src/components/MMapGeoJson.vue:30-37).

### When not to use

- A handful of draggable DOM pins or HTML badges: use `MMapMarker`.
- Interactive distance/area measurement drawings: use `MMapMeasure`.
- Vector tiles already defined inside the `MMap`'s `mapStyle`: use `MMap`'s `adapter` with `MMapLayers`, `MMapIdentify`, `MMapHover`, and `MMapFilter`.

## Anatomy and variants

- Renderless component: `defineOptions({ inheritAttrs: false })` and an empty `<template></template>`; nothing is added to the DOM, and fallthrough attributes are ignored (source: pkg:src/components/MMapGeoJson.vue:21-22; pkg:src/components/MMapGeoJson.vue:135-136).
- Source ID (`id`): defaults to `` `m3-geojson-${useId()}` `` if omitted; `sourceOptions` spreads extra GeoJSON source options (`cluster`, `promoteId`, `tolerance`, etc.) (source: pkg:src/components/MMapGeoJson.vue:28-37; pkg:src/components/MMapGeoJson.vue:44; pkg:src/components/MMapGeoJson.vue:103).
- Default layers (when `layers` is omitted): creates three layers filtered by `geometry-type`: `<sourceId>-fill` (`Polygon`/`MultiPolygon`, `fill-color: primary`, `fill-opacity: 0.24`), `<sourceId>-line` (`Polygon`/`MultiPolygon`/`LineString`/`MultiLineString`, `line-color: primary`, `line-width: 2`), and `<sourceId>-circle` (`Point`/`MultiPoint`, `circle-color: primary`, `circle-radius: 6`, `circle-stroke-color: surface`, `circle-stroke-width: 2`) (source: pkg:src/components/MMapGeoJson.vue:48-63; pkg:src/__tests__/MMap.test.ts:261-262).
- Custom `layers`: accepts `MapGeoJsonLayer[]` (MapLibre layer specs without `source` and with optional `id`, defaulting to `<sourceId>-<index>`), optionally inserted beneath an existing layer via `before` (source: pkg:src/components/MMapGeoJson.vue:19; pkg:src/components/MMapGeoJson.vue:30-33; pkg:src/components/MMapGeoJson.vue:65-67; pkg:src/components/MMapGeoJson.vue:91).

## Behavior

- On `onReady`, adds the GeoJSON source (if absent) and layers, binding `click`, `mouseenter`, and `mouseleave` listeners to every layer ID (source: pkg:src/components/MMapGeoJson.vue:87-112).
- Updating `data` calls `source.setData(data)` directly; updating `layers` (deep-compared via `JSON.stringify`) or `before` removes and re-adds the component's layers while keeping the source (source: pkg:src/components/MMapGeoJson.vue:115-118).
- Theme reactivity: `useThemeTokens(['primary', 'surface'])` resolves the active CSS color tokens for the default layers and triggers `addLayers()` whenever the palette, contrast, or light/dark theme changes (source: pkg:src/components/MMapGeoJson.vue:46; pkg:src/components/MMapGeoJson.vue:51-63; pkg:src/components/MMapGeoJson.vue:117; pkg:src/composables/useThemeTokens.ts:59-108).
- Style changes: watches `styleVersion` and calls `add()` on `style.load`, re-creating missing sources/layers if `MMap` dropped them (e.g. when `MMap` is told not to keep layers), or leaving them intact when `MMap` carried them over (source: pkg:src/components/MMapGeoJson.vue:99-114; pkg:src/composables/_mapStyle.ts:8-10; pkg:src/__tests__/MMap.test.ts:282-287).
- `interactive`: shows a `pointer` cursor on `mouseenter` and resets it on `mouseleave` across its layers; `click` emits the `MapLayerMouseEvent` containing `features` (source: pkg:src/components/MMapGeoJson.vue:35; pkg:src/components/MMapGeoJson.vue:72-74; pkg:src/__tests__/MMap.test.ts:278-281).
- Cleanup: `onBeforeUnmount` unregisters all layer listeners, removes each layer, and removes the source (source: pkg:src/components/MMapGeoJson.vue:120-125; pkg:src/__tests__/MMap.test.ts:288-290).
- Exposes `{ sourceId, layerIds }` (where `layerIds()` returns a copy of added layer IDs) (source: pkg:src/components/MMapGeoJson.vue:127-132).

## Styling

- Default layers automatically track `--color-primary` and `--color-surface` from the active M3 palette and dark mode via `useThemeTokens` (source: pkg:src/components/MMapGeoJson.vue:46; pkg:src/components/MMapGeoJson.vue:51-63).
- When supplying custom `layers`, you are responsible for providing explicit MapLibre `paint` and `layout` values (MapLibre canvas layers do not parse CSS variables like `var(--color-primary)`) (inferred from source: pkg:src/components/MMapGeoJson.vue:65-67).

## Accessibility

- Canvas-rendered GeoJSON layers are not exposed to the DOM or keyboard navigation directly; for critical interactive locations or screen-reader access, pair `MMapGeoJson` with `MMapFeatureInfo`, a companion list (`MList`), or `MMapMarker` controls (inferred from source: pkg:src/components/MMapGeoJson.vue:135-136).
- Set `interactive` when handling `click` so pointer users get a clear `pointer` affordance over clickable features (source: pkg:src/components/MMapGeoJson.vue:34-35; pkg:src/components/MMapGeoJson.vue:73-74).

## SSR / Nuxt

- Must be placed inside `<MMap>`: `MMapGeoJson` calls `useMap()`, which throws outside `<MMap>`, while inside `<MMap>` it never executes during SSR because `<MMap>` waits for client `map` readiness before mounting its default slot (source: pkg:src/components/MMapGeoJson.vue:45; pkg:src/components/MMap.vue:396; pkg:src/composables/useMap.ts:98-100).
- Nuxt auto-imports `<MMapGeoJson>` when `maplibre-gl` is installed (source: nuxt:dist/module.mjs:15; nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapGeoJson } from '@m3ui-vue/m3ui-vue/map'

const routeData = {
  type: 'FeatureCollection' as const,
  features: [
    {
      type: 'Feature' as const,
      geometry: {
        type: 'LineString' as const,
        coordinates: [[20.99, 52.22], [21.02, 52.23], [21.04, 52.25]],
      },
      properties: { name: 'Trasa #12' },
    },
  ],
}
</script>

<template>
  <MMap map-style="https://demotiles.maplibre.org/style.json" :center="[21.01, 52.23]" :zoom="12" class="h-96 w-full">
    <MMapGeoJson :data="routeData" />
  </MMap>
</template>
```

### Typical: interactive GeoJSON polygons with click details

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapGeoJson, MMapPopup } from '@m3ui-vue/m3ui-vue/map'

const sectors = {
  type: 'FeatureCollection' as const,
  features: [
    {
      type: 'Feature' as const,
      geometry: {
        type: 'Polygon' as const,
        coordinates: [[[19.92, 50.05], [19.95, 50.05], [19.95, 50.07], [19.92, 50.07], [19.92, 50.05]]],
      },
      properties: { sector: 'Sektor A', capacity: 120 },
    },
  ],
}

const selected = ref<{ sector: string; capacity: number } | null>(null)
const popupPos = ref<[number, number]>([19.935, 50.06])

function onSectorClick(e: { lngLat: { lng: number; lat: number }; features?: Array<{ properties?: Record<string, unknown> }> }) {
  const props = e.features?.[0]?.properties
  if (!props) return
  popupPos.value = [e.lngLat.lng, e.lngLat.lat]
  selected.value = { sector: String(props.sector ?? ''), capacity: Number(props.capacity ?? 0) }
}
</script>

<template>
  <MMap map-style="https://demotiles.maplibre.org/style.json" :center="[19.935, 50.06]" :zoom="13" class="h-96 w-full rounded-xl">
    <MMapGeoJson id="sectors" :data="sectors" interactive @click="onSectorClick" />
    <MMapPopup v-if="selected" :open="true" :lng-lat="popupPos" @update:open="selected = null">
      <p class="font-medium">{{ selected.sector }}</p>
      <p class="text-body-small text-on-surface-variant">Pojemność: {{ selected.capacity }} palet</p>
    </MMapPopup>
  </MMap>
</template>
```

### Advanced: custom layers with clustering and live data updates

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapGeoJson } from '@m3ui-vue/m3ui-vue/map'

// `MapGeoJsonLayer` is exported by the /map entry point (dist/map.d.ts) but absent from api.json; the prop's own type does the same job
type CustomLayers = NonNullable<InstanceType<typeof MMapGeoJson>['$props']['layers']>

const points = ref({
  type: 'FeatureCollection' as const,
  features: [
    { type: 'Feature' as const, geometry: { type: 'Point' as const, coordinates: [21.0, 52.23] }, properties: { status: 'ready' } },
    { type: 'Feature' as const, geometry: { type: 'Point' as const, coordinates: [21.02, 52.24] }, properties: { status: 'delayed' } },
  ],
})

// The annotation types the MapLibre expressions (a plain array literal would widen to string[])
const customLayers: CustomLayers = [
  {
    id: 'shipments-clusters',
    type: 'circle',
    filter: ['has', 'point_count'],
    paint: { 'circle-color': '#006a6a', 'circle-radius': 16 },
  },
  {
    id: 'shipments-points',
    type: 'circle',
    filter: ['!', ['has', 'point_count']],
    paint: {
      'circle-color': ['match', ['get', 'status'], 'delayed', '#ba1a1a', '#1b6d2f'],
      'circle-radius': 7,
      'circle-stroke-width': 2,
      'circle-stroke-color': '#ffffff',
    },
  },
]

function addStop() {
  points.value = {
    type: 'FeatureCollection',
    features: [
      ...points.value.features,
      { type: 'Feature', geometry: { type: 'Point', coordinates: [21.04, 52.22] }, properties: { status: 'ready' } },
    ],
  }
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <div>
      <MButton size="sm" variant="tonal" @click="addStop">Dodaj punkt dostawy</MButton>
    </div>
    <MMap map-style="https://demotiles.maplibre.org/style.json" :center="[21.02, 52.23]" :zoom="12" class="h-[420px] w-full rounded-2xl">
      <MMapGeoJson
        id="shipments"
        :data="points"
        :layers="customLayers"
        :source-options="{ cluster: true, clusterRadius: 40 }"
        interactive
      />
    </MMap>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'

const geojsonUrl = '/api/warehouse-zones.geojson'
</script>

<template>
  <MMap map-style="https://demotiles.maplibre.org/style.json" :center="[19.94, 50.06]" :zoom="12" class="h-96 w-full rounded-xl">
    <MMapGeoJson id="zones" :data="geojsonUrl" interactive />
  </MMap>
</template>
```

## Pitfalls

- **`click` fires once per layer under the pointer**: it is registered with `map.on('click', layerId, ...)` for every layer, so with the default fill + line layers a click on a polygon edge can emit twice (one event per layer; `e.features` holds only that layer's features). Debounce, or pass one `layers` entry to receive a single event (inferred from MapLibre's layer-scoped listeners) (source: pkg:src/components/MMapGeoJson.vue:72; pkg:src/components/MMapGeoJson.vue:90-96).
- **A `source` in your `layers` is overwritten**: every entry is spread and then forced to `source: <sourceId>` and gets the id `<sourceId>-<index>` when it has none; the type excludes `background` layers (source: pkg:src/components/MMapGeoJson.vue:19; pkg:src/components/MMapGeoJson.vue:65-67).
- **No SSR concern, but it is client-only**: the template is empty and `MMap` mounts it only after `load`, so server HTML has nothing; any element you want in SSR markup must live outside `<MMap>` (source: pkg:src/components/MMapGeoJson.vue:135-136; pkg:src/components/MMap.vue:396).
- **Replace `data` instead of mutating in place**: the watcher tracks `() => props.data` by reference (not deep), so mutating `features.push(...)` without assigning a new GeoJSON object will not call `setData()` (source: pkg:src/components/MMapGeoJson.vue:5; pkg:src/components/MMapGeoJson.vue:115).
- **`id` and `sourceOptions` are mount-only**: changing `id` or `sourceOptions` after mount does not recreate the MapLibre source (source: pkg:src/components/MMapGeoJson.vue:44; pkg:src/components/MMapGeoJson.vue:102-105).
- **Working with `MMapFilter` or `MMapIdentify`**: `MMapGeoJson` registers sources directly on MapLibre rather than into `MMap`'s `adapter` model; `MMapIdentify` and `MMapLayers` only inspect layers listed in `model`, whereas `MMapGeoJson` handles its own `click` event and `MMapFilter` can filter its layer IDs directly (inferred from source: pkg:src/components/MMapGeoJson.vue:72-96; pkg:src/components/MMapIdentify.vue:49; pkg:src/composables/useMapFilter.ts:18-26).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/map/MMapGeoJson.vue and https://m3ui.dev/components/map/mmapgeojson
