---
name: useMap
kind: composable
entry: "@m3ui-vue/m3ui-vue/map"
nuxt: { autoImport: true, name: useM3Map }
ssr: caveats
since: "1.0.3"
related: [MMap, MMapMarker, MMapGeoJson, MMapControl, useMapLayers, useMapFilter, setMapWorker]
keywords: [map, maplibre, maplibre-gl, map instance, map events, layer events, on layer click, onready, styleversion, activetool, own layer, custom control, side panel, mapa, instancja mapy, zdarzenia mapy, kliknięcie warstwy, własna warstwa, panel boczny, narzędzie mapy]
sources:
  - "pkg:src/composables/useMap.ts"
  - "pkg:src/components/MMap.vue"
  - "pkg:src/__tests__/MMap.test.ts"
  - "pkg:src/__tests__/MMapLayers.test.ts"
  - "pkg:src/composables/_mapStyle.ts"
  - "pkg:src/composables/useMapLayers.ts"
  - "pkg:src/composables/useMapFilter.ts"
  - "pkg:src/components/MMapIdentify.vue"
  - "pkg:src/map.ts"
  - "nuxt:dist/module.mjs"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/composables/useMap.vue"
  - "https://m3ui.dev/composables/usemap.md"
verified: { by: "v04-map-media-pdf", at: "2026-11-28", method: "test-read" }
---

## Summary

Gives a component inside `MMap` (or beside it, when handed the `MMap`) the MapLibre `Map`, the `maplibre-gl` module, a style-reload counter, the tool-ownership flag and three helpers (`onReady`, `on`, `onLayer`) whose listeners are removed on unmount (source: pkg:src/composables/useMap.ts:98-153).

## Usage

- Call it in a component rendered inside `<MMap>` to add your own layers, listeners or controls; `MMapMarker`, `MMapPopup` and `MMapGeoJson` cover the common cases, so reach for `useMap` only when a component does not (source: pkg:src/components/MMap.vue:1-12).
- Outside an `MMap` (a side panel, a drawer) pass it the `MMap`'s template ref or a getter returning it: `useMap(() => props.map)`. Until the map mounts, `map` is `undefined` and `onReady` waits (source: pkg:src/composables/useMap.ts:48-52; pkg:src/__tests__/MMapLayers.test.ts:230-234).
- With neither an enclosing `MMap` nor a `source` it throws `useMap() must be called in a component inside <MMap>, or be given one` (source: pkg:src/composables/useMap.ts:99-100; pkg:src/__tests__/MMap.test.ts:436-438).
- It is the map-tool counterpart of `useMapLayers` (layer list and base layers) and `useMapFilter` (filters); all three share the same context (source: pkg:src/composables/useMapLayers.ts:52-55; pkg:src/composables/useMapFilter.ts:14-16).

## Returns

| Field | Meaning |
|---|---|
| `map` | Computed `Map` from maplibre-gl, `undefined` until `MMap` has created it and never set on the server (source: pkg:src/composables/useMap.ts:28-29; pkg:src/composables/useMap.ts:144) |
| `maplibre` | Computed `maplibre-gl` module (`Marker`, `Popup`, `LngLatBounds`...), loaded together with the map so nothing imports it on the server (source: pkg:src/composables/useMap.ts:30-31) |
| `styleVersion` | Counter bumped on every `style.load`; watch it to re-add what you added at runtime (source: pkg:src/composables/useMap.ts:32-33) |
| `activeTool` | Writable `Ref<string \| null>` naming the tool that owns map clicks; `MMapMeasure` sets `'measure'` and `MMapIdentify` stays quiet while it is non-null (source: pkg:src/composables/useMap.ts:38-42; pkg:src/components/MMapIdentify.vue:45-47) |
| `onReady(fn)` | Runs `fn(map, maplibre)` once the map exists, immediately if it already does; inside a component it never runs before the component is mounted (source: pkg:src/composables/useMap.ts:104-121) |
| `on(type, listener)` | `map.on(type, listener)` once ready, removed on unmount (source: pkg:src/composables/useMap.ts:123-129) |
| `onLayer(type, layerId, listener)` | `map.on(type, layerId, listener)`; `e.features` holds the features under the pointer; keyed by layer id, so it survives a style change (source: pkg:src/composables/useMap.ts:131-140) |

## Lifecycle and SSR

- The map is created in `MMap`'s `onMounted` after `await import('maplibre-gl')`, so on the server `map` stays `undefined` and `onReady`, `on` and `onLayer` register nothing (source: pkg:src/components/MMap.vue:282-285; pkg:src/composables/useMap.ts:110-120).
- Listeners are collected in a cleanup list that runs in `onBeforeUnmount` of the calling component, only if called inside a component instance (source: pkg:src/composables/useMap.ts:101-102; pkg:src/__tests__/MMap.test.ts:406-434).
- `MMap` lets child components clean up before it removes the map, so listeners are not removed from an already destroyed map when you leave the page (source: pkg:src/__tests__/MMap.test.ts:294-308).
- `map` and `maplibre` are `computed`, not `readonly()`, because `readonly()` is deep and a proxied MapLibre `Map` breaks (source: pkg:src/composables/useMap.ts:142-145).
- Nuxt: auto-imported as `useM3Map`, but only when `maplibre-gl` can be resolved (the module skips composables of an entry whose optional peer is missing) (source: nuxt:dist/module.mjs:7-17; nuxt:dist/module.mjs:59-64).

## Behavior

- `onReady` waits for both `map` and `maplibre`; it watches `map` and stops the watcher after the first call, and the watcher is added to the cleanup list (source: pkg:src/composables/useMap.ts:108-117).
- In a component that is not mounted yet, `onReady` defers `fn` to `onMounted`, so template refs are available inside it; otherwise it runs at once (source: pkg:src/composables/useMap.ts:118-120).
- Sources and layers added at runtime survive `mapStyle` changes: `MMap` carries them into the new style on top of its layers (`keepLayers`, default `true`). Your own code still has to guard with `map.getSource(id)` / `map.getLayer(id)` before adding, because the library's own components re-add theirs only when missing (source: pkg:src/composables/_mapStyle.ts:3-11; pkg:src/__tests__/MMap.test.ts:441-489).
- Use `styleVersion` when a style change drops your layers anyway (`keepLayers=false` or a layer the carry function rejected): watch it and add them again (source: pkg:src/composables/useMap.ts:32-33; pkg:src/components/MMap.vue:35-45).
- Set `activeTool` while your own tool owns clicks, and clear it afterwards; leave it alone otherwise (source: pkg:src/composables/useMap.ts:147-148).
- Outside an `MMap` the forwarded context is also provided to the caller's children, so `MMapLayers` and the others can be nested in your panel without their own `map` prop (inferred from source: pkg:src/composables/useMap.ts:58-80).

## Examples

### Minimal: react to a layer click

```vue
<script setup lang="ts">
import { useMap } from '@m3ui-vue/m3ui-vue/map'

// Must be rendered inside <MMap>
const { onLayer } = useMap()

onLayer('click', 'parcels-fill', (e) => {
  console.log(e.features?.[0]?.properties)
})
</script>

<template>
  <span />
</template>
```

### Typical: your own GeoJSON layer that survives a style change

```vue
<script setup lang="ts">
import { watch } from 'vue'
import { useMap } from '@m3ui-vue/m3ui-vue/map'
import type { Map as MapLibreMap } from 'maplibre-gl'

const props = defineProps<{ dataUrl: string }>()
const { onReady, styleVersion } = useMap()

function addLayer(map: MapLibreMap) {
  // Guard both: a carried-over layer is already there after a style switch
  if (!map.getSource('points')) map.addSource('points', { type: 'geojson', data: props.dataUrl })
  if (!map.getLayer('points-circle')) {
    map.addLayer({ id: 'points-circle', type: 'circle', source: 'points', paint: { 'circle-radius': 6, 'circle-color': '#3b82f6' } })
  }
}

onReady((map) => {
  addLayer(map)
  watch(styleVersion, () => addLayer(map))
})
</script>

<template>
  <span />
</template>
```

Place it inside the map:

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap } from '@m3ui-vue/m3ui-vue/map'
import PointsLayer from './PointsLayer.vue'
</script>

<template>
  <MMap map-style="https://tiles.example.test/style.json" :center="[21.01, 52.23]" :zoom="11" class="h-96">
    <PointsLayer data-url="/points.geojson" />
  </MMap>
</template>
```

### Advanced: a side panel that drives the map and owns the clicks

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { useMap, type MapSource } from '@m3ui-vue/m3ui-vue/map'

// The parent passes the MMap's template ref: <MyPanel :map="mapRef" />
const props = defineProps<{ map: MapSource }>()
const { map, maplibre, on, activeTool } = useMap(() => props.map)

const picked = ref<[number, number] | null>(null)

on('click', (e) => {
  // Only when this tool is active; MMapIdentify and others check the same flag
  if (activeTool.value !== 'pick') return
  picked.value = [e.lngLat.lng, e.lngLat.lat]
  activeTool.value = null
})

function start() {
  activeTool.value = 'pick'
}

function flyToPicked() {
  if (!picked.value || !map.value || !maplibre.value) return
  map.value.flyTo({ center: picked.value, zoom: 16 })
}
</script>

<template>
  <div class="flex flex-col gap-2 p-4">
    <MButton variant="tonal" @click="start">Wskaż punkt na mapie</MButton>
    <p v-if="picked">Wybrano: {{ picked[1].toFixed(5) }}, {{ picked[0].toFixed(5) }}</p>
    <MButton variant="text" :disabled="!picked" @click="flyToPicked">Przybliż</MButton>
  </div>
</template>
```

The page that mounts it:

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { ref } from 'vue'
import { MMap } from '@m3ui-vue/m3ui-vue/map'
import PickPanel from './PickPanel.vue'

const mapRef = ref()
</script>

<template>
  <div class="flex gap-4">
    <aside class="w-64"><PickPanel :map="mapRef" /></aside>
    <MMap ref="mapRef" map-style="https://tiles.example.test/style.json" class="h-96 flex-1" />
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const { onLayer } = useM3Map()

onLayer('click', 'parcels-fill', (e) => {
  console.log(e.features?.[0]?.properties)
})
</script>

<template>
  <span />
</template>
```

## Pitfalls

- Outside `MMap` without a `source` it throws at setup; do not call it in a page that only contains the map as a child, call it in a component rendered inside the map (source: pkg:src/composables/useMap.ts:99-100).
- `map.value` is `undefined` during setup and on the server; do work in `onReady`, `on` or `onLayer`, or guard (source: pkg:src/composables/useMap.ts:28-29).
- Listeners registered straight on `map.value` (not through `on` / `onLayer`) are not cleaned up for you; use the helpers, or remove them yourself (inferred from source: pkg:src/composables/useMap.ts:101-140).
- Adding a source or layer without checking `getSource` / `getLayer` fails once a style switch has carried your layer over: MapLibre's `addSource` throws "already exists" and `addLayer` reports the same as an error event (MapLibre behavior, not stated in the package; the carrying is inferred from source: pkg:src/composables/_mapStyle.ts:3-11; pkg:src/composables/_mapStyle.ts:31-45).
- MapLibre paint properties need plain colors; a CSS variable such as `var(--color-primary)` does not work in `paint`. Read the theme tokens yourself and re-read them when the theme changes (source: docs@51b7fdc:src/pages/composables/useMap.vue).
- `MMap` needs an explicit height, and with maplibre-gl 6 under a bundler a worker URL (`setMapWorker`), or the map stays blank (source: pkg:src/components/MMap.vue:8-10).
- The `MapSource` argument is a template ref or its `context`, not the MapLibre `Map` (source: pkg:src/composables/useMap.ts:48-52).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/composables/useMap.vue ; site: https://m3ui.dev/composables/usemap.
- Example app using the map family: `orvian` (https://m3ui.dev/examples/orvian).
