---
name: MMapIdentify
category: map
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.0.3"
ssr: caveats
peerDependencies:
  - maplibre-gl
nuxt: { autoImport: true, name: MMapIdentify }
related: [MMap, MMapFeatureInfo, MMapPopup, MMapMarker, MMapHover, MMapMeasure, identifyFeatures, genericAdapter, orvianAdapter]
keywords: [identify, click feature, map query, feature attributes, inspect map, popup, identyfikacja, kliknięcie obiektu, inspekcja mapy, atrybuty]
sources:
  - "pkg:src/components/MMap.vue:565-605"
  - "pkg:src/components/MMap.vue:201"
  - "pkg:src/components/MMap.vue:396"
  - "pkg:src/components/MMap.vue:122-125"
  - "pkg:src/components/MMapIdentify.vue:1-104"
  - "pkg:src/components/MMapFeatureInfo.vue:1-41"
  - "pkg:src/composables/mapAdapters.ts:179-208"
  - "pkg:src/composables/useMap.ts:38-42"
  - "pkg:src/composables/_mapPin.ts:14-25"
  - "pkg:src/__tests__/MMapLayers.test.ts:236-272"
  - "pkg:src/__tests__/MMapTools.test.ts:155-164"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:15"
  - "nuxt:dist/module.mjs:56-61"
  - "lib@5999b7c:CHANGELOG.md:578"
  - "lib@5999b7c:CHANGELOG.md:589"
  - "lib@5999b7c:CHANGELOG.md:591"
  - "docs@b784151:src/pages/components/map/MMapIdentify.vue"
  - "docs@b784151:src/examples/orvian/OrvianExample.vue:82"
  - "docs@b784151:src/examples/registry.ts:126"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MMapIdentify` adds click-to-identify inspection to an `MMap` with an `adapter`: clicking the map queries all identifiable layers at the clicked point via `identifyFeatures()`, drops an optional `MMapMarker`, opens an optional `MMapPopup` displaying `MMapFeatureInfo` (or a custom default slot), changes the pointer cursor over identifiable layers, and pauses automatically while another tool such as `MMapMeasure` owns map clicks (source: pkg:src/components/MMapIdentify.vue:3-10; pkg:src/components/MMapIdentify.vue:45-103; pkg:src/__tests__/MMapLayers.test.ts:253-271).

## Usage

### When to use

- Letting users click vector or GeoJSON features in a styled `MMap` to inspect formatted attributes in a popup (`popup: true`) or external panel (`:popup="false"` with `@identify` + `MMapFeatureInfo`) (source: pkg:src/components/MMapIdentify.vue:3-6; docs@b784151:src/examples/orvian/OrvianExample.vue:82-103).
- Respecting `MMap`'s `activeTool` coordination so inspecting features automatically yields while drawing or measuring (source: pkg:src/components/MMapIdentify.vue:27; pkg:src/components/MMapIdentify.vue:46-47; pkg:src/__tests__/MMapTools.test.ts:155-164).

### When not to use

- Pointer-following hover summaries: use `MMapHover`.
- Identifying a single `MMapGeoJson` source without an `adapter`: listen directly to `MMapGeoJson`'s `click` event.

## Anatomy and variants

- Portal wrapper: renders `<div class="hidden">` containing an optional `<MMapMarker>` (`marker && open`) and `<MMapPopup>` (`popup && results.length`, `maxWidth: "360px"`, `offset: marker ? PIN_POPUP_OFFSET : undefined`) (source: pkg:src/components/MMapIdentify.vue:93-103).
- Popup content (`#default` slot, receiving `{ results, lngLat, close }`): wrapped in `<div class="max-h-80 overflow-y-auto" v-bind="$attrs">` (`inheritAttrs: false`) and defaults to `<MMapFeatureInfo :results="results" />` (source: pkg:src/components/MMapIdentify.vue:21-22; pkg:src/components/MMapIdentify.vue:97-101).
- Modes: `popup` (default `true`) and `marker` (default `true`) can be turned off independently—for instance `:popup="false"` with or without `:marker="false"` when displaying `MMapFeatureInfo` inside an `MWindow` or `MSideSheet` (source: pkg:src/components/MMapIdentify.vue:28-31; pkg:src/components/MMapIdentify.vue:95-96).

## Behavior

- On map `click`, returns immediately if `!props.enabled` or `activeTool.value` is non-null; otherwise calls `identifyFeatures(map, e.point, model.value)`, updates `lngLat`, sets `open = results.value.length > 0`, and emits `identify(results, lngLat)` (even when empty, so external panels can clear) (source: pkg:src/components/MMapIdentify.vue:45-53; pkg:src/__tests__/MMapLayers.test.ts:253-271).
- `identifyFeatures()` queries `map.queryRenderedFeatures(point)` restricted to `model.layers` where `l.identify` is truthy and currently present in the map, skips MapLibre internal keys (coordinates, layer ID, and layer metadata), `exclude` keys, and `hidden` fields, and formats remaining properties with `fieldLabel()` and `formatFieldValue()` (source: pkg:src/composables/mapAdapters.ts:188-208).
- Cursor feedback: binds `mouseenter` / `mouseleave` on every identifiable layer ID whenever `model` updates, setting `cursor = 'pointer'` only when `enabled && !activeTool.value` (source: pkg:src/components/MMapIdentify.vue:60-87).
- Setting `enabled` to `false` closes any open popup; `close()` is exposed on the template ref and passed to the default slot scope (source: pkg:src/components/MMapIdentify.vue:55-58; pkg:src/components/MMapIdentify.vue:89; pkg:src/components/MMapIdentify.vue:98).

## Styling

- Inherits `MMapPopup`'s M3 surface styling (`surface-container-high`, 16px corners, elevation 2) and `MMapFeatureInfo`'s card list inside a `max-h-80 overflow-y-auto` scroll container (source: pkg:src/components/MMapIdentify.vue:96-102; pkg:src/components/MMap.vue:565-605).
- Fallthrough attributes (`class`, `style`) land on the scrollable inner container inside the popup (source: pkg:src/components/MMapIdentify.vue:21-22; pkg:src/components/MMapIdentify.vue:97).

## Accessibility

- Popup dismissal and localized close button (`t.close`) are handled by `MMapPopup`; keyboard users cannot trigger a canvas click at a specific coordinate without an accompanying list/search control such as `MMapSearch` (inferred from source: pkg:src/components/MMapIdentify.vue:96; pkg:src/components/MMap.vue:201).
- Turning cursor to `pointer` over identifiable layers gives mouse users clear click affordance, suppressed automatically while `MMapMeasure` is active (source: pkg:src/components/MMapIdentify.vue:63-64).

## SSR / Nuxt

- Must be placed inside `<MMap>`: `MMapIdentify` calls `useMap()` and `useMapLayers()` without arguments, which throw outside `<MMap>`, while inside `<MMap>` it never mounts during SSR because `<MMap>` gates its slot on a v-if over the map instance (source: pkg:src/components/MMapIdentify.vue:38-39; pkg:src/components/MMap.vue:396; pkg:src/composables/useMap.ts:98-100).
- Nuxt auto-imports `<MMapIdentify>` when `maplibre-gl` is installed (source: nuxt:dist/module.mjs:15; nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapIdentify, genericAdapter } from '@m3ui-vue/m3ui-vue/map'
</script>

<template>
  <MMap
    map-style="https://demotiles.maplibre.org/style.json"
    :adapter="genericAdapter"
    class="h-96 w-full"
  >
    <MMapIdentify />
  </MMap>
</template>
```

### Typical: external side panel (`:popup="false"`) with `MMapFeatureInfo`

```vue
<script setup lang="ts">
import { ref, shallowRef } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MButton, MEmptyState } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapFeatureInfo, MMapIdentify, orvianAdapter, type MapIdentifyResult } from '@m3ui-vue/m3ui-vue/map'

const adapter = orvianAdapter()
const identifyRef = ref<{ close: () => void }>()
const results = shallowRef<MapIdentifyResult[]>([])

function clearSelection() {
  results.value = []
  identifyRef.value?.close()
}
</script>

<template>
  <div class="grid h-[460px] grid-cols-[1fr_20rem] gap-4">
    <MMap
      map-style="https://tiles.example.com/services/styles/city"
      :adapter="adapter"
      class="h-full w-full rounded-2xl"
    >
      <MMapIdentify ref="identifyRef" :popup="false" @identify="(found) => { results = found }" />
    </MMap>
    <aside class="flex flex-col gap-3 overflow-y-auto rounded-2xl border border-outline-variant p-3">
      <div v-if="results.length" class="flex items-center justify-between">
        <span class="text-title-small">Obiekty ({{ results.length }})</span>
        <MButton size="xs" variant="text" @click="clearSelection">Wyczyść</MButton>
      </div>
      <MMapFeatureInfo v-if="results.length" :results="results" />
      <MEmptyState v-else icon="ads_click" title="Brak wyboru" description="Kliknij warstwę na mapie." />
    </aside>
  </div>
</template>
```

### Advanced: custom popup slot alongside `MMapMeasure`

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MButton, MSwitch } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapFeatureInfo, MMapIdentify, MMapMeasure, genericAdapter } from '@m3ui-vue/m3ui-vue/map'

const identifyEnabled = ref(true)
</script>

<template>
  <div class="flex flex-col gap-3">
    <label class="flex items-center gap-2 text-body-medium">
      <MSwitch v-model="identifyEnabled" />
      <span>Inspekcja kliknięciem</span>
    </label>
    <MMap
      map-style="https://demotiles.maplibre.org/style.json"
      :adapter="genericAdapter"
      class="h-[440px] w-full rounded-2xl"
    >
      <MMapMeasure />
      <MMapIdentify :enabled="identifyEnabled" :marker="true">
        <template #default="{ results, lngLat, close }">
          <div class="flex flex-col gap-2">
            <p class="text-label-small text-on-surface-variant">
              {{ lngLat[0].toFixed(4) }}, {{ lngLat[1].toFixed(4) }}
            </p>
            <MMapFeatureInfo :results="results" />
            <MButton size="xs" variant="tonal" @click="close">Zamknij</MButton>
          </div>
        </template>
      </MMapIdentify>
    </MMap>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { orvianAdapter, type MapIdentifyResult } from '@m3ui-vue/m3ui-vue/map'

const adapter = orvianAdapter()
const results = shallowRef<MapIdentifyResult[]>([])
const showInfo = ref(false)

function onIdentify(found: MapIdentifyResult[]) {
  results.value = found
  showInfo.value = found.length > 0
}
</script>

<template>
  <div class="relative h-[480px] w-full">
    <MMap
      map-style="https://tiles.example.com/services/styles/warehouse"
      :adapter="adapter"
      class="h-full w-full rounded-2xl"
    >
      <MMapIdentify :popup="false" @identify="onIdentify" />
    </MMap>
    <MWindow v-model="showInfo" title="Informacje o obiekcie" class="w-80">
      <MMapFeatureInfo :results="results" />
    </MWindow>
  </div>
</template>
```

## Pitfalls

- **Requires an `adapter` on `MMap`**: without `adapter` (e.g. `genericAdapter` or `orvianAdapter()`), `model` is `undefined` and `identifyFeatures()` always returns `[]` (source: pkg:src/components/MMap.vue:122-125; pkg:src/composables/mapAdapters.ts:194-196).
- **With `:popup="false"` the marker stays until you call `close()`**: `open` becomes `true` when a click finds results and is reset only by an empty click, `enabled` going false, the popup's own close, or the exposed `close()`. When your `MWindow`/`MSideSheet` closes, call `identifyRef.value?.close()` or the pin remains on the map (source: pkg:src/components/MMapIdentify.vue:43-58; pkg:src/components/MMapIdentify.vue:89; pkg:src/components/MMapIdentify.vue:95).
- **`class`/`style` land on the scrolling content div, not on the popup**: the popup content is `div.max-h-80.overflow-y-auto` (320px, scrolls) with `$attrs` bound to it (`inheritAttrs: false`), inside a popup whose `max-width` is `360px`; a `class="max-h-none"` removes the cap. The root `div.hidden` itself gets nothing (source: pkg:src/components/MMapIdentify.vue:21-22; pkg:src/components/MMapIdentify.vue:94-97).
- **Other click handlers still run**: `MMapIdentify` listens to the map's generic `click`, so `MMapGeoJson` `@click`, `MMap` `@click` and the popup all fire on the same click; only `activeTool` (for example while `MMapMeasure` measures) or `enabled: false` pause it (source: pkg:src/components/MMapIdentify.vue:45-47).
- **Pointer only**: the trigger is a map click at pixel coordinates; there is no keyboard way to identify a place (source: pkg:src/components/MMapIdentify.vue:45-53).
- **Features with empty properties are skipped**: `identifyFeatures()` omits any feature whose formatted `fields` list ends up empty after `INTERNAL_KEYS`, `exclude`, and `hidden` filtering (source: pkg:src/composables/mapAdapters.ts:201-206).
- **Must sit inside `<MMap>`**: rendering `MMapIdentify` outside `<MMap>` throws from `useMap()` (source: pkg:src/components/MMapIdentify.vue:38; pkg:src/composables/useMap.ts:100).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/map/MMapIdentify.vue and https://m3ui.dev/components/map/mmapidentify
- Used by example app: `orvian` (https://m3ui.dev/examples/orvian)
