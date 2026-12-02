---
name: genericAdapter
kind: function
entry: "@m3ui-vue/m3ui-vue/map"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.0.3"
related: [MMap, MMapLayers, MMapIdentify, MMapHover, orvianAdapter, useMapLayers, identifyFeatures]
keywords: [adapter, map adapter, generic style, any maplibre style, layer model, layer list, identify, layers by id, metadata title, default adapter, adapter mapy, dowolny styl, model warstw, lista warstw, identyfikacja, adapter domyślny]
sources:
  - "pkg:src/composables/mapAdapters.ts"
  - "pkg:src/components/MMap.vue"
  - "pkg:src/composables/useMapLayers.ts"
  - "pkg:src/__tests__/MMapLayers.test.ts"
  - "pkg:src/map.ts"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/composables/useMapLayers.vue"
  - "https://m3ui.dev/composables/usemaplayers.md"
verified: { by: "v04-map-media-pdf", at: "2026-11-28", method: "test-read" }
---

## Summary

A ready-made `MapAdapter` that turns any MapLibre style into the layer model the map UI components read: every layer except `background` is listed under its id (or `metadata.title`), vector layers identify all their properties, and nothing is a base layer or has hover fields (source: pkg:src/composables/mapAdapters.ts:65-82).

## Usage

- Pass it as `MMap`'s `adapter` prop (the function itself, not a call) to get a working `MMapLayers` list and `MMapIdentify` popup on a style that has no special metadata (source: pkg:src/composables/mapAdapters.ts:58-59; pkg:src/components/MMap.vue:84-86).
- Use `orvianAdapter()` instead when the style carries Orvian `metadata` (aliases, groups, base layers, hover, formats) (source: pkg:src/composables/mapAdapters.ts:93-100).
- Write your own `MapAdapter` when your style has other conventions: it is `(style, { styleUrl }) => MapLayerModel`, with `MapLayerModel` described by `title`, `groups` and `layers` (source: pkg:src/composables/mapAdapters.ts:42-59).
- You can call it yourself: `genericAdapter(style, {})` returns the model without a map (source: pkg:src/__tests__/MMapLayers.test.ts:88-94).

## Returns

A `MapLayerModel`: `title` is the style's `name`; `groups` is always `[]`; each non-background layer gives `{ id, title, listed: true, children: [], identify, hover: false }` (source: pkg:src/composables/mapAdapters.ts:69-82).

| Layer field | Value from `genericAdapter` |
|---|---|
| `title` | `metadata.title` if it is set, else the layer id (source: pkg:src/composables/mapAdapters.ts:76) |
| `listed` | always `true` (source: pkg:src/composables/mapAdapters.ts:77) |
| `identify` | `{ format: {}, exclude: [] }` for `fill`, `line`, `circle`, `symbol`, `fill-extrusion`, `heatmap`; `false` for raster, hillshade and the rest (source: pkg:src/composables/mapAdapters.ts:63; pkg:src/composables/mapAdapters.ts:79) |
| `hover` | always `false` (source: pkg:src/composables/mapAdapters.ts:80) |
| `base`, `group`, `legend`, `download`, `description` | never set (source: pkg:src/composables/mapAdapters.ts:72-81) |

## Lifecycle and SSR

Pure function over a style object: no DOM, no side effects, safe anywhere (source: pkg:src/composables/mapAdapters.ts:69-82). In Nuxt it is not auto-imported (it is not a `use*` composable): import from `@m3ui-vue/m3ui-vue/map`.

## Behavior

- Runs when the style loads and again when the `adapter` prop changes (`MMap` watches it), with `styleUrl` set only when `mapStyle` is a string (source: pkg:src/components/MMap.vue:307-311; pkg:src/components/MMap.vue:360).
- The test confirms: a `line` layer `roads` is listed under `roads` with identify enabled and no hover; a raster base layer does not identify (source: pkg:src/__tests__/MMapLayers.test.ts:89-94).
- Because `listed` is always true and there are no groups, `MMapLayers` shows one flat list in style order (inferred from source: pkg:src/composables/mapAdapters.ts:69-82; pkg:src/composables/useMapLayers.ts:88-90).
- Identify on every property includes everything the tile carries, apart from MapLibre's internal keys; to hide internal columns, use `orvianAdapter` formats or write an adapter (source: pkg:src/composables/mapAdapters.ts:187-205).

## Examples

### Minimal

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapLayers, genericAdapter } from '@m3ui-vue/m3ui-vue/map'
</script>

<template>
  <MMap map-style="https://tiles.example.test/style.json" :adapter="genericAdapter" class="h-96">
    <MMapLayers />
  </MMap>
</template>
```

### Typical: click-to-identify on any style

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapIdentify, genericAdapter } from '@m3ui-vue/m3ui-vue/map'
</script>

<template>
  <MMap map-style="https://tiles.example.test/style.json" :adapter="genericAdapter" class="h-96">
    <MMapIdentify />
  </MMap>
</template>
```

### Advanced: wrap it to rename layers and hide noise

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapLayers, genericAdapter, type MapAdapter } from '@m3ui-vue/m3ui-vue/map'

const titles: Record<string, string> = { 'roads-major': 'Drogi główne', 'roads-minor': 'Drogi lokalne' }

// Start from the generic model, then adjust it
const adapter: MapAdapter = (style, context) => {
  const model = genericAdapter(style, context)
  return {
    ...model,
    layers: model.layers
      .filter((l) => !l.id.startsWith('label-'))
      .map((l) => ({ ...l, title: titles[l.id] ?? l.title })),
  }
}
</script>

<template>
  <MMap map-style="https://tiles.example.test/style.json" :adapter="adapter" class="h-96">
    <MMapLayers />
  </MMap>
</template>
```

## Pitfalls

- It has no base layers, groups, hover or legends; a UI that needs them gets nothing from it (source: pkg:src/composables/mapAdapters.ts:65-68).
- Pass the function (`:adapter="genericAdapter"`), not `genericAdapter()`; only `orvianAdapter` is a factory (source: pkg:src/composables/mapAdapters.ts:69; pkg:src/composables/mapAdapters.ts:101).
- Identify lists every property of vector layers, including technical ids; the user sees them all (source: pkg:src/composables/mapAdapters.ts:79; pkg:src/composables/mapAdapters.ts:202-205).

## Demo

- GitHub (demo of the layer composable): https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/composables/useMapLayers.vue ; site: https://m3ui.dev/composables/usemaplayers.
