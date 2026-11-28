---
name: identifyFeatures
kind: function
entry: "@m3ui-vue/m3ui-vue/map"
nuxt: { autoImport: false, name: null }
ssr: client-only
since: "1.0.3"
related: [MMapIdentify, MMapFeatureInfo, useMap, useMapLayers, orvianAdapter, genericAdapter, formatFieldValue, fieldLabel]
keywords: [identify, feature info, click on map, query rendered features, feature properties, popup content, own identify ui, queryrenderedfeatures, identyfikacja obiektu, informacje o obiekcie, kliknięcie w mapę, właściwości obiektu, własny panel informacji, okno informacyjne]
sources:
  - "pkg:src/composables/mapAdapters.ts"
  - "pkg:src/components/MMapIdentify.vue"
  - "pkg:src/composables/useMap.ts"
  - "pkg:src/__tests__/MMapLayers.test.ts"
  - "pkg:src/map.ts"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/examples/orvian/OrvianExample.vue"
  - "https://m3ui.dev/composables/usemaplayers.md"
verified: { by: "v04-map-media-pdf", at: "2026-11-28", method: "test-read" }
---

## Summary

Given a MapLibre map, a point and a layer model, returns the features of the model's identify layers under that point (topmost first) with their properties formatted as label/value pairs: exactly what `MMapIdentify` lists on click, for a UI of your own (source: pkg:src/composables/mapAdapters.ts:190-208).

## Usage

- Use it in your own click handler when `MMapIdentify` (popup) or `MMapIdentify :popup="false"` with `MMapFeatureInfo` does not give the layout you need (source: pkg:src/components/MMapIdentify.vue:1-9; pkg:src/composables/mapAdapters.ts:190-193).
- Arguments: `map` (the MapLibre `Map`, from `useMap().map` or `MMap`'s `ready` event), `point` (a `PointLike`, usually `e.point` of a click), `model` (from `useMapLayers().model`) (source: pkg:src/composables/mapAdapters.ts:194; pkg:src/components/MMapIdentify.vue:45-50).
- Returns `[]` when `model` is `undefined` (no adapter), when no layer has `identify`, or when nothing is under the point (source: pkg:src/composables/mapAdapters.ts:195-196; pkg:src/composables/mapAdapters.ts:205).

## Returns

A `MapIdentifyResult[]`; each item is `{ layer, feature, fields }` where `layer` is the `MapLayerInfo`, `feature` the MapLibre `MapGeoJSONFeature`, and `fields` the list of `{ key, label, value }` (source: pkg:src/composables/mapAdapters.ts:179-185).

## Lifecycle and SSR

Needs a real map: it calls `map.getLayer` and `map.queryRenderedFeatures`, so call it only from event handlers or after `onReady`, never during setup or on the server (source: pkg:src/composables/mapAdapters.ts:195-198; pkg:src/composables/useMap.ts:108-121).

## Behavior

- Only layers with `identify` set in the model and present in the style (`map.getLayer`) are queried, through `queryRenderedFeatures(point, { layers })` (source: pkg:src/composables/mapAdapters.ts:195-198).
- Properties are filtered: MapLibre's or earlier internal keys (`coordinates`, `mapCoordinates`, `layerId`, `__layerMetadata`), the layer's `exclude` list and any property with `hidden` format are dropped (source: pkg:src/composables/mapAdapters.ts:187-205).
- Each remaining property gets `label = fieldLabel(key, format)` and `value = formatFieldValue(raw, format)` (source: pkg:src/composables/mapAdapters.ts:204).
- A feature with no remaining fields is skipped, so a result always has at least one field (source: pkg:src/composables/mapAdapters.ts:205).
- Order is the order of `queryRenderedFeatures`: topmost feature first (source: pkg:src/composables/mapAdapters.ts:190-193).
- The test: only `parcels` (identify on) appears, with `Area` formatted `1,500.00 m²` and `Owner` kept; `secret` (hidden), `gid` (excluded), `layerId` (internal) are gone; the `roads` feature is dropped because that layer does not identify (source: pkg:src/__tests__/MMapLayers.test.ts:236-251).
- `MMapIdentify` ignores clicks while another tool owns them (`activeTool`); your handler must check that itself if it should pause during measuring (source: pkg:src/components/MMapIdentify.vue:45-47).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { identifyFeatures, useMap, useMapLayers, type MapIdentifyResult } from '@m3ui-vue/m3ui-vue/map'

// Rendered inside an MMap that has an adapter (orvian or generic)
const { on } = useMap()
const { model } = useMapLayers()
const found = ref<MapIdentifyResult[]>([])

on('click', (e) => {
  found.value = identifyFeatures(e.target, e.point, model.value)
})
</script>

<template>
  <p v-if="!found.length">Kliknij obiekt na mapie.</p>
  <dl v-for="r in found" :key="r.layer.id">
    <dt class="font-medium">{{ r.layer.title }}</dt>
    <dd v-for="f in r.fields" :key="f.key">{{ f.label }}: {{ f.value }}</dd>
  </dl>
</template>
```

### Typical: a side sheet instead of a popup

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { ref } from 'vue'
import { MSideSheet } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapIdentify, orvianAdapter, type MapIdentifyResult } from '@m3ui-vue/m3ui-vue/map'

const adapter = orvianAdapter()
const open = ref(false)
const results = ref<MapIdentifyResult[]>([])

// MMapIdentify does the query; its event carries the same array identifyFeatures returns
function onIdentify(found: MapIdentifyResult[]) {
  results.value = found
  open.value = found.length > 0
}
</script>

<template>
  <MMap map-style="https://tiles.example.test/services/styles/public:city" :adapter="adapter" class="h-96">
    <MMapIdentify :popup="false" @identify="onIdentify" />
  </MMap>
  <MSideSheet v-model="open" title="Obiekty">
    <section v-for="r in results" :key="r.feature.id ?? r.layer.id" class="mb-4">
      <h3 class="font-medium">{{ r.layer.title }}</h3>
      <p v-for="f in r.fields" :key="f.key">{{ f.label }}: {{ f.value }}</p>
    </section>
  </MSideSheet>
</template>
```

### Advanced: identify at a point you choose (a search result)

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { identifyFeatures, useMap, useMapLayers, type MapIdentifyResult } from '@m3ui-vue/m3ui-vue/map'

const { map, on } = useMap()
const { model } = useMapLayers()
const found = ref<MapIdentifyResult[]>([])

// Query the middle of the current view, once the map is there
function identifyCenter() {
  const m = map.value
  if (!m) return
  const { x, y } = m.project(m.getCenter())
  found.value = identifyFeatures(m, [x, y], model.value)
}

// Identify again after each move so the list follows the view (removed when the component unmounts)
on('moveend', identifyCenter)
</script>

<template>
  <MButton variant="tonal" @click="identifyCenter">Co jest na środku?</MButton>
  <ul>
    <li v-for="r in found" :key="r.layer.id">{{ r.layer.title }} ({{ r.fields.length }})</li>
  </ul>
</template>
```

## Pitfalls

- Needs an `adapter` on `MMap`: with no model it returns `[]` quietly (source: pkg:src/composables/mapAdapters.ts:195-196).
- A layer must be both in the model with `identify` and in the style; a layer removed from the style is skipped silently (source: pkg:src/composables/mapAdapters.ts:195).
- Features come from rendered tiles: a layer hidden with `setVisible(id, false)` or outside the zoom range is not rendered, so it gives nothing (inferred from source: pkg:src/composables/mapAdapters.ts:198).
- Values are text: numbers are formatted in the page's `<html lang>`, so the same data reads `1,500.00` in `en` and `1.500,00` in `es` (source: pkg:src/composables/mapAdapters.ts:161-172; pkg:src/__tests__/MMapLayers.test.ts:97-103).
- `point` is in pixels of the map container (`e.point`), not `[lng, lat]`; project a coordinate first with `map.project` (inferred from source: pkg:src/components/MMapIdentify.vue:45-50).

## Demo

- Reference page (shared with the layers composable): https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/composables/useMapLayers.vue ; site: https://m3ui.dev/composables/usemaplayers.
- Example app `orvian` shows identify with `MMapIdentify` and a panel: https://m3ui.dev/examples/orvian.
