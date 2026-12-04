---
name: orvianAdapter
kind: function
entry: "@m3ui-vue/m3ui-vue/map"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.0.3"
related: [MMap, MMapLayers, MMapBaseLayers, MMapIdentify, MMapHover, MMapFeatureInfo, genericAdapter, useMapLayers, identifyFeatures, formatFieldValue]
keywords: [orvian, adapter, mvt-rs, style metadata, layer alias, layer groups, base layer, identify fields, hover fields, legend, number mask, adapter orvian, metadane stylu, alias warstwy, grupy warstw, warstwa bazowa, pola identyfikacji, legenda]
sources:
  - "pkg:src/composables/mapAdapters.ts"
  - "pkg:src/components/MMap.vue"
  - "pkg:src/__tests__/MMapLayers.test.ts"
  - "pkg:src/map.ts"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/examples/orvian/README.md"
  - "docs@a6d865f:src/examples/orvian/OrvianExample.vue"
  - "https://m3ui.dev/composables/usemaplayers.md"
verified: { by: "v04-map-media-pdf", at: "2026-11-28", method: "test-read" }
---

## Summary

Factory returning a `MapAdapter` that reads the Orvian viewers' conventions from the style's `metadata` (layer aliases, groups, base layers, identify and hover fields, number masks, legends, downloads) into the layer model that `MMapLayers`, `MMapBaseLayers`, `MMapIdentify`, `MMapHover` and `useMapLayers` use (source: pkg:src/composables/mapAdapters.ts:93-101).

## Usage

- Pass `orvianAdapter()` (the call, not the function) as `MMap`'s `adapter` when your style is written with these `metadata` keys, for example one served by an mvt-rs server (source: pkg:src/composables/mapAdapters.ts:93-111; pkg:src/components/MMap.vue:84-86).
- Metadata keys it reads on each layer: `alias`, `description`, `group`, `show_in_layerlist`, `isbaselayer` and `image`, `childs`, `identify`, `fields`, `hover`, `legend` (`show`, `wmslegend`), `download`. On the style: `groups` as `{ name, alias }` in order (source: pkg:src/composables/mapAdapters.ts:93-100; pkg:src/composables/mapAdapters.ts:119-145).
- Option `legend(layer, styleUrl)` replaces how a legend image URL is found; by default a style served from `.../services/styles/<style>` gets `.../services/legends/<style>?has_label=false&include_raster=true&layer_id=<id>` (source: pkg:src/composables/mapAdapters.ts:102-109; pkg:src/__tests__/MMapLayers.test.ts:77-80).
- For styles without those keys use `genericAdapter`; for other conventions write your own adapter.

## Returns

A `MapAdapter`, `(style, { styleUrl }) => MapLayerModel` (source: pkg:src/composables/mapAdapters.ts:58-59). How the keys map (source: pkg:src/composables/mapAdapters.ts:111-149; pkg:src/__tests__/MMapLayers.test.ts:54-86):

| Metadata | Layer model |
|---|---|
| `alias` | `title` (else the layer id) |
| `group` + style `groups` | `group`; the style's `groups[].alias` becomes the group `title` |
| `isbaselayer: true` on a raster layer, `image` | `base: { image }`, and `listed: false` |
| `show_in_layerlist: false` | `listed: false` (and no `base` either) |
| `childs: [ids]` | `children` (toggled and faded with the layer) |
| `identify: true` | `identify: { format, exclude }`; otherwise `false` |
| `fields` | `format[key] = { label: alias, prefix, suffix, mask, hidden: show === false }`; `fields.exclude` is the list of properties to leave out |
| `hover: { enable, fields: [{ prop: { alias, prefix, suffix, mask } }] }` | `hover.fields` flattened to `{ key, label, prefix, suffix, mask }` in order; `false` unless `enable` is truthy |
| `legend`, `download` | `legend` (see Usage), `download` only for non-raster layers |

## Lifecycle and SSR

Pure function: no DOM access, safe on the server (source: pkg:src/composables/mapAdapters.ts:101-150). `MMap` calls it on every `style.load` and when the `adapter` prop changes; the option is fixed when you create the adapter, so create it once (in a constant or `setup`), not inline in the template on each render, because a new function on every render makes `MMap` read the model again (source: pkg:src/components/MMap.vue:307-311) (inferred from source: pkg:src/components/MMap.vue:360).

## Behavior

- Background layers are dropped from the model (source: pkg:src/composables/mapAdapters.ts:116).
- Only a raster layer with `isbaselayer: true` becomes a base layer; the same key on a vector layer is ignored (source: pkg:src/composables/mapAdapters.ts:128-135).
- `identify` must be literally `true` to turn on identify for the layer (source: pkg:src/composables/mapAdapters.ts:137).
- `fields.exclude` is removed from `fields` before the formats are built, so it never becomes a format entry (source: pkg:src/composables/mapAdapters.ts:120-126).
- A property with `show: false` becomes `hidden: true` and is left out of the identify list (source: pkg:src/composables/mapAdapters.ts:125; pkg:src/composables/mapAdapters.ts:203).
- Legend: `metadata.legend.show === false` gives none; `legend.wmslegend` wins; otherwise the mvt-rs legend URL if `styleUrl` contains `/services/styles/`; base layers get no legend (source: pkg:src/composables/mapAdapters.ts:102-109; pkg:src/composables/mapAdapters.ts:144; pkg:src/__tests__/MMapLayers.test.ts:77-86).
- Number masks are applied later, by `formatFieldValue`, in the page's language (source: pkg:src/composables/mapAdapters.ts:161-177).

## Examples

### Minimal

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapLayers, orvianAdapter } from '@m3ui-vue/m3ui-vue/map'

const adapter = orvianAdapter()
</script>

<template>
  <MMap map-style="https://tiles.example.test/services/styles/public:city" :adapter="adapter" class="h-96">
    <MMapLayers />
  </MMap>
</template>
```

### Typical: style metadata for groups, identify and a base layer

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import type { StyleSpecification } from 'maplibre-gl'
import { MMap, MMapBaseLayers, MMapIdentify, MMapLayers, orvianAdapter } from '@m3ui-vue/m3ui-vue/map'

const adapter = orvianAdapter()

const style: StyleSpecification = {
  version: 8,
  name: 'Mapa',
  metadata: { groups: [{ name: 'land', alias: 'Użytkowanie terenu' }] },
  sources: {
    osm: { type: 'raster', tiles: ['https://tiles.example.test/{z}/{x}/{y}.png'], tileSize: 256 },
    parcels: { type: 'geojson', data: '/parcels.geojson' },
  },
  layers: [
    { id: 'osm', type: 'raster', source: 'osm', metadata: { isbaselayer: true, alias: 'Mapa podstawowa', image: '/thumbs/osm.png' } },
    {
      id: 'parcels',
      type: 'fill',
      source: 'parcels',
      paint: { 'fill-color': '#3b82f6', 'fill-opacity': 0.4 },
      metadata: {
        alias: 'Działki',
        group: 'land',
        identify: true,
        fields: {
          area: { alias: 'Powierzchnia', suffix: 'm²', mask: '#,###.00' },
          internal_id: { show: false },
          exclude: ['gid'],
        },
      },
    },
  ],
}
</script>

<template>
  <MMap :map-style="style" :adapter="adapter" class="h-96">
    <MMapBaseLayers />
    <MMapLayers />
    <MMapIdentify />
  </MMap>
</template>
```

### Advanced: your own legend source and a panel beside the map

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { ref } from 'vue'
import { MMap, MMapLayers, orvianAdapter } from '@m3ui-vue/m3ui-vue/map'

const mapRef = ref()

// Legend images from your own service instead of the mvt-rs default
const adapter = orvianAdapter({
  legend: (layer) => `https://legends.example.test/${encodeURIComponent(layer.id)}.svg`,
})
</script>

<template>
  <div class="flex gap-4">
    <aside class="w-72 shrink-0">
      <MMapLayers :map="mapRef" />
    </aside>
    <MMap ref="mapRef" map-style="https://tiles.example.test/style.json" :adapter="adapter" class="h-96 flex-1" />
  </div>
</template>
```

## Pitfalls

- It is a factory: `:adapter="orvianAdapter()"` (or a constant); `:adapter="orvianAdapter"` passes the factory as an adapter and breaks the model (source: pkg:src/composables/mapAdapters.ts:101).
- Keys are the Orvian spellings, not camelCase: `show_in_layerlist`, `isbaselayer`, `childs` (source: pkg:src/composables/mapAdapters.ts:93-100).
- A base layer must be a `raster` layer; `show_in_layerlist: false` also removes it from the base layer switcher (source: pkg:src/composables/mapAdapters.ts:128-135).
- The mvt-rs legend URL needs the style URL as a string (`mapStyle` as a URL); with a style object there is no `styleUrl`, so no default legend (source: pkg:src/components/MMap.vue:123-125; pkg:src/composables/mapAdapters.ts:106).
- `hover` fields are a list of one-key objects, in display order, not a single object (source: pkg:src/composables/mapAdapters.ts:127; pkg:src/composables/mapAdapters.ts:138-143).

## Demo

- Example app `orvian` (a full viewer using this adapter): https://github.com/SrWither/m3ui-vue-docs/tree/a6d865f2c4f235613d39352357f1f063cdc67640/src/examples/orvian ; site: https://m3ui.dev/examples/orvian.
- Reference composable page: https://m3ui.dev/composables/usemaplayers.
