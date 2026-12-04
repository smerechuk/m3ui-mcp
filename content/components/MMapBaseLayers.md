---
name: MMapBaseLayers
category: map
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.0.3"
ssr: caveats
peerDependencies:
  - maplibre-gl
nuxt: { autoImport: true, name: MMapBaseLayers }
related: [MMap, MMapLayers, MMapControl, useMapLayers, orvianAdapter, genericAdapter]
keywords: [base layers, basemap, satellite, tile switcher, thumbnail, map style, warstwy bazowe, podkład mapowy, mapa satelitarna, przełącznik]
sources:
  - "pkg:src/components/MMapBaseLayers.vue:1-71"
  - "pkg:src/components/MMap.vue:452-459"
  - "pkg:src/composables/useMap.ts:58-80"
  - "pkg:src/composables/useMapLayers.ts:103-110"
  - "pkg:src/composables/mapAdapters.ts:128-136"
  - "pkg:src/composables/useLocale.ts:247"
  - "pkg:src/__tests__/MMapLayers.test.ts:179-190"
  - "pkg:src/__tests__/MMapLayers.test.ts:192-228"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:15"
  - "nuxt:dist/module.mjs:56-61"
  - "lib@63e26b0:CHANGELOG.md:476"
  - "lib@63e26b0:CHANGELOG.md:594"
  - "docs@a6d865f:src/pages/components/map/MMapBaseLayers.vue"
  - "docs@a6d865f:src/examples/registry.ts:126"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MMapBaseLayers` renders a mutually exclusive radio group of circular base-map thumbnails (plus an optional "No base layer" button) derived from `MMap`'s `adapter` model via `useMapLayers()`, working inside an `MMap` container (`MMapControl` or `MFab`) or externally via the `map` prop (source: pkg:src/components/MMapBaseLayers.vue:3-7; pkg:src/components/MMapBaseLayers.vue:28-64; pkg:src/composables/useMapLayers.ts:103-110).

## Usage

### When to use

- Letting users switch between mutually exclusive raster base maps (e.g. street map, aerial orthophoto, blank background) defined in the style's `adapter` model (source: pkg:src/components/MMapBaseLayers.vue:3-6; pkg:src/composables/mapAdapters.ts:128-135).
- Placing a compact horizontal or vertical thumbnail strip inside an `MMapControl` (with its `group` prop set to false), the content slot of an `MFab` menu, an `MWindow`, or an external side panel (the `map` prop bound to a template ref) (source: pkg:src/components/MMapBaseLayers.vue:4-6; pkg:src/__tests__/MMapLayers.test.ts:192-228).

### When not to use

- Toggling non-exclusive overlay layers with opacity sliders and legends: use `MMapLayers`.
- Switching completely separate MapLibre style JSON files (which replace all sources/layers): change the `mapStyle` prop of `MMap` instead.
- Styles parsed with `genericAdapter`: `genericAdapter` never marks layers as `base`, so `baseLayers` is always empty (source: pkg:src/composables/mapAdapters.ts:69-82).

## Anatomy and variants

- Root element: `role="radiogroup"` flex container with `gap-2`; horizontal wrapping row (`flex-row flex-wrap`) by default, or column (`flex-col`) when `vertical` is `true` (source: pkg:src/components/MMapBaseLayers.vue:21; pkg:src/components/MMapBaseLayers.vue:35).
- Base layer buttons: one 48x48px (`size-12`) circular `<button type="button" role="radio">` per `baseLayers` entry, showing either an `<img>` thumbnail (`layer.base.image`) or a fallback `map` `MIcon` (source: pkg:src/components/MMapBaseLayers.vue:37-50).
- "No base layer" option (`none`, default `true`): appends a circular radio button with `layers_clear` icon that sets `baseLayer` to `null` (hiding all base layers) (source: pkg:src/components/MMapBaseLayers.vue:19; pkg:src/components/MMapBaseLayers.vue:51-63; pkg:src/composables/useMapLayers.ts:108-110).
- `imageBase` (default `""`): prepended to relative `layer.base.image` paths, while full URLs starting with `http:`, `https:`, `data:`, or `//` are used verbatim (source: pkg:src/components/MMapBaseLayers.vue:16-17; pkg:src/components/MMapBaseLayers.vue:31; pkg:src/__tests__/MMapLayers.test.ts:181-183).

## Behavior

- Reads `baseLayers`, `baseLayer`, and `setBaseLayer` from `useMapLayers(() => props.map)`: `baseLayers` includes every `model.layers` entry with a truthy `base` property, and `baseLayer` tracks the first currently visible base layer ID (or `null`) (source: pkg:src/components/MMapBaseLayers.vue:28; pkg:src/composables/useMapLayers.ts:103-105).
- Clicking a thumbnail calls `setBaseLayer(id)`, which sets `visibility` to `'visible'` on the selected layer (and its `children`) and `'none'` on every other base layer (source: pkg:src/components/MMapBaseLayers.vue:45; pkg:src/composables/useMapLayers.ts:108-110; pkg:src/__tests__/MMapLayers.test.ts:184-189).
- In `orvianAdapter()`, a base layer is any `raster` layer with `metadata.isbaselayer === true` and `metadata.show_in_layerlist !== false` (its thumbnail comes from `metadata.image`) (source: pkg:src/composables/mapAdapters.ts:128-135).

## Styling

- Active thumbnails receive `border-primary` and full color; inactive thumbnails use `border-transparent` and `.m3-map-base:not(.m3-map-base--active) img { filter: grayscale(1) opacity(0.6) }`, with a `hover:scale-110` transition (source: pkg:src/components/MMapBaseLayers.vue:41-42; pkg:src/components/MMapBaseLayers.vue:67-71).
- Renders only the thumbnail buttons with no outer card background; wrap in `MMapControl` (with `MMapControl.group` disabled), `MCard`, or `MWindow` for surface elevation (source: pkg:src/components/MMapBaseLayers.vue:4-6; pkg:src/components/MMapBaseLayers.vue:35).

## Accessibility

- Uses `role="radiogroup"` on the container and `role="radio"` with `aria-checked` and `aria-label` (the layer `title` or `t.mapNoBaseLayer`) on each button (source: pkg:src/components/MMapBaseLayers.vue:35-60).
- Thumbnail `<img>` elements use an empty `alt` attribute because the parent button already carries the accessible name (source: pkg:src/components/MMapBaseLayers.vue:47).

## SSR / Nuxt

- Safe inside `<MMap>` (deferred until client mount) and outside `<MMap>` with the `map` prop, where `baseLayers` starts empty on the server and renders only the "No base layer" button (if `none` is `true`) until the client map loads (source: pkg:src/components/MMapBaseLayers.vue:28; pkg:src/components/MMapBaseLayers.vue:37-63; pkg:src/composables/useMap.ts:58-80).
- Nuxt auto-imports `<MMapBaseLayers>` when `maplibre-gl` is installed (source: nuxt:dist/module.mjs:15; nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapBaseLayers, MMapControl, orvianAdapter } from '@m3ui-vue/m3ui-vue/map'

const adapter = orvianAdapter()
</script>

<template>
  <MMap
    map-style="https://tiles.example.com/services/styles/city"
    :adapter="adapter"
    class="h-96 w-full"
  >
    <MMapControl position="bottom-left" :group="false">
      <MMapBaseLayers />
    </MMapControl>
  </MMap>
</template>
```

### Typical: vertical switcher with relative thumbnail prefix

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MCard } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapBaseLayers, MMapControl, orvianAdapter } from '@m3ui-vue/m3ui-vue/map'

const adapter = orvianAdapter()
</script>

<template>
  <MMap
    map-style="https://tiles.example.com/services/styles/warehouse"
    :adapter="adapter"
    class="h-[440px] w-full rounded-2xl"
  >
    <MMapControl position="bottom-right" :group="false">
      <MCard variant="elevated" class="p-2">
        <MMapBaseLayers image-base="/images/basemaps/" vertical :none="false" />
      </MCard>
    </MMapControl>
  </MMap>
</template>
```

### Advanced: external base-layer switcher alongside `MMapLayers`

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapBaseLayers, MMapLayers, orvianAdapter } from '@m3ui-vue/m3ui-vue/map'

const mapRef = ref()
const adapter = orvianAdapter()
</script>

<template>
  <div class="grid h-[480px] grid-cols-[18rem_1fr] gap-4">
    <aside class="flex flex-col gap-4 overflow-y-auto rounded-2xl border border-outline-variant p-3">
      <div>
        <p class="mb-2 text-label-large">Podkład mapy</p>
        <MMapBaseLayers :map="mapRef" image-base="/basemaps/" />
      </div>
      <MMapLayers :map="mapRef" />
    </aside>
    <MMap
      ref="mapRef"
      map-style="https://tiles.example.com/services/styles/logistics"
      :adapter="adapter"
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
import { orvianAdapter } from '@m3ui-vue/m3ui-vue/map'

const mapRef = ref()
const adapter = orvianAdapter()
</script>

<template>
  <div class="flex flex-col gap-3">
    <MMapBaseLayers :map="mapRef" />
    <MMap
      ref="mapRef"
      map-style="https://tiles.example.com/services/styles/city"
      :adapter="adapter"
      class="h-96 w-full rounded-2xl"
    />
  </div>
</template>
```

## Pitfalls

- **`genericAdapter` provides no base layers**: `genericAdapter` never sets `base` on any layer (its layer objects have no `base` key), so you need `orvianAdapter()` (with `metadata.isbaselayer: true` on `raster` layers) or a custom `MapAdapter` that populates `base` (source: pkg:src/composables/mapAdapters.ts:69-82; pkg:src/composables/mapAdapters.ts:128-135).
- **Do not wrap inside `MMapControl` with `group` enabled**: `MMapControl.group` (enabled by default) forces 40x40px square button styling onto `<button>` elements; always set `MMapControl.group` to `false` when putting `MMapBaseLayers` in `MMapControl` (source: pkg:src/components/MMapBaseLayers.vue:4-5; pkg:src/components/MMap.vue:452-459).
- **No keyboard radio behaviour**: the buttons carry `role="radio"` but there is no roving tabindex or arrow-key handling, so every thumbnail (and "no base layer") is its own Tab stop and Space/Enter selects. The `radiogroup` has no accessible name; wrap it in a labelled region or add `aria-label` via a parent (attrs fall through to the root `div`, which is the only root) (source: pkg:src/components/MMapBaseLayers.vue:35-60).
- **Fixed 48px thumbnails, wrap and clip**: each button is `size-12 shrink-0 rounded-full overflow-hidden` with the image `object-cover`; the horizontal row is `flex-wrap`, so inside a narrow `MMapControl` it wraps to several rows instead of overflowing, and `vertical` never wraps (source: pkg:src/components/MMapBaseLayers.vue:35-47).
- **Layers without `base.image` show a generic `map` icon**, and the tooltip/`aria-label` text is `layer.title` (the adapter's title) (source: pkg:src/components/MMapBaseLayers.vue:37-48).
- **Pass `map` when placed outside `<MMap>`**: without `map`, `MMapBaseLayers` renders outside `<MMap>` with an empty `baseLayers` array (source: pkg:src/components/MMapBaseLayers.vue:23; pkg:src/components/MMapBaseLayers.vue:29).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/map/MMapBaseLayers.vue and https://m3ui.dev/components/map/mmapbaselayers
- Used by example app: `orvian` (https://m3ui.dev/examples/orvian)
