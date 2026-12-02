---
name: MMapFilter
category: map
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.0.3"
ssr: caveats
peerDependencies:
  - maplibre-gl
nuxt: { autoImport: true, name: MMapFilter }
related: [MMap, MMapGeoJson, MMapLayers, MMapControl, MChip, useMapFilter, useMap]
keywords: [map filter, filter chips, layer filter, attribute filter, property filter, filtrowanie mapy, filtr warstwy, chipy filtra]
sources:
  - "pkg:src/components/MMapGeoJson.vue:54-61"
  - "pkg:src/components/MMapFilter.vue:1-83"
  - "pkg:src/composables/useMapFilter.ts:1-46"
  - "pkg:src/composables/useMap.ts:58-80"
  - "pkg:src/components/MChip.vue:1-121"
  - "pkg:src/__tests__/MMapLayers.test.ts:192-228"
  - "pkg:src/__tests__/MMapTools.test.ts:185-196"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:15"
  - "nuxt:dist/module.mjs:56-61"
  - "lib@5999b7c:CHANGELOG.md:471"
  - "lib@5999b7c:CHANGELOG.md:592"
  - "docs@b784151:src/pages/components/map/MMapFilter.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MMapFilter` renders a wrapping row of M3 filter `MChip` toggles for a single property of one `MMap` layer, combining selected values with the layer's original MapLibre filter via `useMapFilter()`, auto-discovering distinct values from loaded features when `values` is omitted, and working either inside `<MMap>` or externally via `map` (source: pkg:src/components/MMapFilter.vue:3-8; pkg:src/components/MMapFilter.vue:31-82; pkg:src/composables/useMapFilter.ts:14-45).

## Usage

### When to use

- Filtering a vector or GeoJSON map layer by discrete categories (e.g. zone status, facility type, priority) with multi-select filter chips (source: pkg:src/components/MMapFilter.vue:3-5; pkg:src/components/MMapFilter.vue:71-82).
- Filtering layers that already have a base MapLibre filter in the style without overwriting it (source: pkg:src/components/MMapFilter.vue:5; pkg:src/composables/useMapFilter.ts:9-26; pkg:src/__tests__/MMapTools.test.ts:186-195).

### When not to use

- Numeric ranges, date intervals, or text search filters: build your own UI on top of `useMapFilter()` (`setFilter`, `valuesOf`) (source: pkg:src/components/MMapFilter.vue:5-6; pkg:src/composables/useMapFilter.ts:11).
- Toggling entire layers on or off: use `MMapLayers` or `MMapBaseLayers`.

## Anatomy and variants

- Root wrapper: `<div class="flex flex-wrap gap-2">` containing one `<MChip type="filter" clickable>` per option (source: pkg:src/components/MMapFilter.vue:71-82).
- `values` and `labels`: pass explicit `(string | number)[]` options (and optional `Record<string, string>` `labels`), or omit `values` to populate options from `valuesOf(layer, property)` sorted ascending (source: pkg:src/components/MMapFilter.vue:19-22; pkg:src/components/MMapFilter.vue:34-35; pkg:src/composables/useMapFilter.ts:32-43).
- `modelValue`: `v-model` array of selected `(string | number)[]` values; works uncontrolled with internal `local` state when `modelValue` is not bound (source: pkg:src/components/MMapFilter.vue:24; pkg:src/components/MMapFilter.vue:36-48).
- `map`: optional `MapSource` (`MMap` template ref or `MapContext`) for mounting `MMapFilter` in a sidebar or panel outside `<MMap>` (source: pkg:src/components/MMapFilter.vue:25-26; pkg:src/__tests__/MMapLayers.test.ts:192-228).

## Behavior

- Filter composition: when one or more values are selected, calls `setFilter(layer, ['in', ['get', property], ['literal', values]])`, which `useMapFilter()` wraps with `['all', original, filter]` if the style layer already had a filter; when no values are selected, passes `null` to restore the style's original filter (source: pkg:src/components/MMapFilter.vue:39-42; pkg:src/composables/useMapFilter.ts:18-26; pkg:src/__tests__/MMapTools.test.ts:186-195).
- Auto-discovery: when `values` is omitted, calls `valuesOf(layer, property)` on `onReady` and once again on the map's `idle` event so vector tiles that load after the style still populate chips (source: pkg:src/components/MMapFilter.vue:50-60).
- Re-applies the active filter whenever `selected` or `styleVersion` changes; when `layer` or `property` changes, re-applies the filter, and when the `layer` id itself changes it first clears the filter on the previous layer (a `property` change alone does not refresh the auto-discovered chips); clears the filter on unmount (source: pkg:src/components/MMapFilter.vue:61-67).

## Styling

- Each chip uses the filter type of `MChip` (M3 filter chip colors, checkmark on `selected`, elevation/outline tokens) inside a `flex flex-wrap gap-2` container (source: pkg:src/components/MMapFilter.vue:71-81).
- Single-root `<div>`: extra classes (e.g. spacing, padding, background) fall through to the chip container (inferred from source: pkg:src/components/MMapFilter.vue:71).

## Accessibility

- Delegates button semantics, keyboard focus, and selected state to `MChip` (`clickable`, `selected`) (source: pkg:src/components/MMapFilter.vue:72-78).
- When `MMapFilter` sits in a panel next to other controls, precede it with a visible label or heading describing which layer/attribute the chips filter, as the component itself renders no heading (inferred from source: pkg:src/components/MMapFilter.vue:71-82).

## SSR / Nuxt

- Safe inside `<MMap>` (deferred until client `map` mount) and outside `<MMap>` with `:map="mapRef"`: when `values` is provided, chips render on the server; when `values` is omitted, `valuesOf()` returns `[]` on the server until the map loads and emits `idle` in the browser (source: pkg:src/components/MMapFilter.vue:34-35; pkg:src/components/MMapFilter.vue:50-58; pkg:src/composables/useMapFilter.ts:32-35).
- Nuxt auto-imports `<MMapFilter>` when `maplibre-gl` is installed (source: nuxt:dist/module.mjs:15; nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapControl, MMapFilter } from '@m3ui-vue/m3ui-vue/map'
</script>

<template>
  <MMap map-style="https://demotiles.maplibre.org/style.json" class="h-96 w-full">
    <MMapControl position="top-left" :group="false" class="bg-surface-container p-2 rounded-xl">
      <MMapFilter layer="poi" property="kind" :values="['dock', 'yard']" />
    </MMapControl>
  </MMap>
</template>
```

### Typical: bound `v-model` with Polish labels and GeoJSON layer

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapFilter, MMapGeoJson } from '@m3ui-vue/m3ui-vue/map'

const mapRef = ref()
const selectedStatuses = ref<(string | number)[]>([])

const shipments = {
  type: 'FeatureCollection' as const,
  features: [
    { type: 'Feature' as const, geometry: { type: 'Point' as const, coordinates: [21.0, 52.23] }, properties: { status: 'ready' } },
    { type: 'Feature' as const, geometry: { type: 'Point' as const, coordinates: [21.03, 52.24] }, properties: { status: 'delayed' } },
  ],
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <MMapFilter
      v-model="selectedStatuses"
      :map="mapRef"
      layer="shipments-circle"
      property="status"
      :values="['ready', 'delayed']"
      :labels="{ ready: 'Gotowe', delayed: 'Opóźnione' }"
    />
    <MMap ref="mapRef" map-style="https://demotiles.maplibre.org/style.json" :center="[21.01, 52.235]" :zoom="12" class="h-96 w-full rounded-xl">
      <MMapGeoJson id="shipments" :data="shipments" />
    </MMap>
  </div>
</template>
```

### Advanced: auto-discovered values from loaded features with external panel

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapFilter } from '@m3ui-vue/m3ui-vue/map'

const mapRef = ref()
const activeZones = ref<(string | number)[]>([])
</script>

<template>
  <div class="grid h-[460px] grid-cols-[18rem_1fr] gap-4">
    <aside class="flex flex-col gap-3 rounded-2xl border border-outline-variant p-4">
      <div class="flex items-center justify-between">
        <span class="text-title-small">Strefy</span>
        <MButton v-if="activeZones.length" size="xs" variant="text" @click="activeZones = []">
          Wyczyść
        </MButton>
      </div>
      <MMapFilter v-model="activeZones" :map="mapRef" layer="zones-fill" property="zone_type" />
    </aside>
    <MMap
      ref="mapRef"
      map-style="https://tiles.example.com/services/styles/city"
      class="h-full w-full rounded-2xl"
    />
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'

const mapRef = ref()
const selected = ref<(string | number)[]>(['dock'])
</script>

<template>
  <div class="flex flex-col gap-3">
    <MMapFilter
      v-model="selected"
      :map="mapRef"
      layer="docks-circle"
      property="kind"
      :values="['dock', 'gate', 'parking']"
      :labels="{ dock: 'Rampa', gate: 'Brama', parking: 'Parking' }"
    />
    <MMap ref="mapRef" map-style="https://demotiles.maplibre.org/style.json" class="h-96 w-full rounded-2xl" />
  </div>
</template>
```

## Pitfalls

- **Auto-discovered `values` only read tiles currently loaded in view**: when `values` is omitted, `valuesOf()` queries `map.querySourceFeatures()` once on ready and once on `idle`; features outside the initial viewport or unloaded zoom levels will not appear as chips (source: pkg:src/components/MMapFilter.vue:50-54; pkg:src/composables/useMapFilter.ts:28-43).
- **`MMapGeoJson` default layer IDs include geometry suffixes**: when filtering a default `MMapGeoJson` with `id="zones"`, pass the specific layer ID such as `zones-fill`, `zones-line`, or `zones-circle` (only one layer ID per `MMapFilter`) (source: pkg:src/components/MMapGeoJson.vue:54-61; pkg:src/components/MMapFilter.vue:16).
- **Chips are not refreshed when the data changes**: auto-discovered options are read once on ready and once on the next `idle`. Replacing an `MMapGeoJson`'s `data`, changing `property`, or panning to new tiles does not re-read them (only a `layer` id change re-applies the filter, not the chips), and a selected value that is no longer an option stays in the filter without a chip to clear it. Pass `values` explicitly for data that changes (source: pkg:src/components/MMapFilter.vue:34-35; pkg:src/components/MMapFilter.vue:50-66).
- **Matching is typed**: the expression is `['in', ['get', property], ['literal', values]]`, so a numeric property needs `number` values and a string property `string` values; `labels` are looked up by `String(value)` (source: pkg:src/components/MMapFilter.vue:41; pkg:src/components/MMapFilter.vue:80).
- **It owns the layer's filter while mounted**: on unmount it calls `setFilter(layer, null)`, and `valuesOf` is empty on the server, so without `values` the server renders no chips and the row appears after the map's `idle` (a layout shift, no hydration mismatch) (source: pkg:src/components/MMapFilter.vue:50-67).
- **A bound `v-model` must be updated by the parent**: the selection in effect is `modelValue` whenever it is passed (`props.modelValue ?? local`), so a toggle only takes effect after the parent stores the emitted array from `update:modelValue`; the internal `local` copy is still written on every toggle but is ignored while `modelValue` is bound (source: pkg:src/components/MMapFilter.vue:36-48).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/map/MMapFilter.vue and https://m3ui.dev/components/map/mmapfilter
