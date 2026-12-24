---
name: MMap
category: map
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.0.3"
ssr: ok
peerDependencies:
  - maplibre-gl
nuxt: { autoImport: true, name: MMap }
related: [MMapMarker, MMapPopup, MMapGeoJson, MMapControl, MMapLayers, MMapBaseLayers, MMapIdentify, MMapHover, MMapMeasure, MMapFilter, MMapSearch, useMap, setMapWorker]
keywords: [map, maplibre, gis, geojson, mvt, tiles, vector map, coordinates, viewport]
sources:
  - "pkg:src/components/MMap.vue:1-614"
  - "pkg:src/components/_MMapAttribution.vue:1-82"
  - "pkg:src/composables/useMap.ts:1-153"
  - "pkg:src/composables/useMapLayers.ts:27-44"
  - "pkg:src/composables/_mapStyle.ts:1-45"
  - "pkg:src/composables/_storageKeys.ts:1-34"
  - "pkg:src/composables/useLocale.ts:379-392"
  - "pkg:src/map.ts:1-32"
  - "pkg:src/__tests__/MMap.test.ts:36-176"
  - "pkg:src/__tests__/MMap.test.ts:294-307"
  - "pkg:src/__tests__/MMap.test.ts:441-489"
  - "pkg:src/__tests__/ssr.test.ts:159-164"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:8-18"
  - "nuxt:dist/module.mjs:86-119"
  - "lib@cdd6293:CHANGELOG.md:866-867"
  - "lib@cdd6293:CHANGELOG.md:1187-1198"
  - "lib@cdd6293:CHANGELOG.md:1286"
  - "lib@cdd6293:CHANGELOG.md:1305-1318"
  - "docs@e5c48b9:src/pages/components/map/MMap.vue"
  - "docs@e5c48b9:src/examples/registry.ts:151-153"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MMap` is a MapLibre GL wrapper exported from `@m3ui-vue/m3ui-vue/map` (not an M3 spec component) that styles MapLibre's controls, popups, attribution, and default markers with M3 tokens and Material Symbols icons, localizes MapLibre UI strings via `M3Locale`, exposes reactive viewport `v-model:*` bindings and local storage view persistence, and provides `MapContext` for child map components and `useMap()` (source: pkg:src/components/MMap.vue:2-20; pkg:src/components/MMap.vue:118-119; pkg:src/map.ts:1-8; lib@cdd6293:CHANGELOG.md:1305).

## Usage

### When to use

- Interactive vector or raster maps loaded from any MapLibre style URL or `StyleSpecification` object (OpenFreeMap, MapTiler, mvt-rs, custom GeoJSON styles) (source: pkg:src/components/MMap.vue:36-40).
- Composing map overlays, markers (`MMapMarker`), popups (`MMapPopup`), runtime GeoJSON layers (`MMapGeoJson`), custom corner controls (`MMapControl`), and style-driven GIS panels (`MMapLayers`, `MMapIdentify`, `MMapHover`, `MMapMeasure`, `MMapSearch`) (source: pkg:src/components/MMap.vue:12-13; pkg:src/components/MMap.vue:83-86).

### When not to use

- Interactive restaurant/event floor plans or venue seat pickers: use `MFloorPlan` or `MSeatMap`.
- Static raster images or anatomical diagrams: use `MLightbox` or `MBodyMap`.
- Apps that cannot install the optional `maplibre-gl` peer dependency (`^5.0.0 || ^6.0.0`) (source: pkg:src/components/MMap.vue:7-8; lib@cdd6293:CHANGELOG.md:866).

## Anatomy and variants

- Root wrapper (`.m3-map.relative.overflow-hidden`): contains an inner `h-full w-full` container div where MapLibre mounts, the custom attribution control (rendered before the default slot so it anchors first in its corner), the default slot (rendered only after `map` loads), and a floating M3 tooltip element (`role="tooltip"`) (source: pkg:src/components/MMap.vue:383-413).
- Built-in MapLibre controls configured via `navigation` (`top-right`), `geolocate` (`false`, tracks user location with high accuracy when enabled), `fullscreen` (`false`, targets the `.m3-map` root so custom tooltips and overlays stay visible in fullscreen), `scale` (`bottom-left`, metric, `maxWidth: 100`), and `attribution` (`bottom-right`); each accepts `boolean` or a corner string (`top-left`, `top-right`, `bottom-left`, `bottom-right`) (source: pkg:src/components/MMap.vue:70-79; pkg:src/components/MMap.vue:155-181).
- Custom attribution control: replaces MapLibre's `AttributionControl` (`attributionControl: false`) with a round 32px icon button (`info`) that expands into a pill showing deduplicated HTML credits from active style sources, starting open on load and collapsing on `dragstart` (source: pkg:src/components/MMap.vue:299; pkg:src/components/_MMapAttribution.vue:29-81; pkg:src/__tests__/MMap.test.ts:75-110).
- Viewport props (`center`, `zoom`, `bearing`, `pitch`) all support `v-model:*`; when omitted, MapLibre uses the style's defaults unless `persist` has a saved view (source: pkg:src/components/MMap.vue:51-63; pkg:src/components/MMap.vue:289-304; pkg:src/__tests__/MMap.test.ts:62-66).

## Behavior

- On mount, `MMap` dynamically imports `maplibre-gl` (handling both ESM namespace and UMD default exports), calls `ml.setWorkerUrl()` if `workerUrl` or `setMapWorker()` was supplied, instantiates `ml.Map` wrapped in Vue's raw marker (`markRaw`), and shares `context` (`map`, `maplibre`, `styleVersion`, `model`, `layerState`, `activeTool`) via `provide` (source: pkg:src/components/MMap.vue:118-119; pkg:src/components/MMap.vue:282-305).
- `ready` fires once on the initial `load` event after `map.value` is populated and built-in controls are attached; `click` forwards every `MapMouseEvent` (source: pkg:src/components/MMap.vue:313; pkg:src/components/MMap.vue:325-330).
- `style.load` runs `adapter` (if provided) to build `model`, syncs `layerState` from the style's initial visibility/opacity, and increments `styleVersion` so child components re-register runtime sources/layers (source: pkg:src/components/MMap.vue:122-127; pkg:src/components/MMap.vue:307-312; pkg:src/composables/useMapLayers.ts:31-44).
- Changing `mapStyle` calls `setStyle(style, { diff: false, transformStyle })`: by default (`keepLayers: true`), runtime sources and layers added after the initial style load are carried on top of the new style, or filtered when `keepLayers` is a predicate, before `props.transformStyle` runs (source: pkg:src/components/MMap.vue:361-372; pkg:src/composables/_mapStyle.ts:31-45; pkg:src/__tests__/MMap.test.ts:441-489).
- `moveend` emits `update:center`, `update:zoom`, `update:bearing`, and `update:pitch`, and writes `{ center, zoom, bearing, pitch }` to browser local storage under `storageKey('m3-map-view')` when `persist` is `true` or under the custom string key; saved values take precedence over initial viewport props on mount (source: pkg:src/components/MMap.vue:134-145; pkg:src/components/MMap.vue:289-295; pkg:src/components/MMap.vue:314-324; pkg:src/__tests__/MMap.test.ts:112-126).
- Viewport prop watchers compare values with `1e-9` tolerance (and `center?.join(',')`) and call MapLibre's `jumpTo` method, ignoring equal updates (source: pkg:src/components/MMap.vue:344-359; pkg:src/__tests__/MMap.test.ts:128-136).
- Control tooltips: a `MutationObserver` strips native `title` attributes inside `.maplibregl-ctrl` into `data-m3-tip` (copying to `aria-label` when missing) and displays an M3 tooltip after 600ms on mouse hover or immediately on keyboard focus-visible, positioned toward the inside of the map (source: pkg:src/components/MMap.vue:213-273; pkg:src/__tests__/MMap.test.ts:154-176).
- Map removal happens in the unmount hook (`onUnmounted`) rather than before-unmount, ensuring child map components (`MMapGeoJson`, `MMapMarker`, `MMapMeasure`, `MMapControl`) clean up their layers and controls before `map.remove()` runs (source: pkg:src/components/MMap.vue:333-339; pkg:src/__tests__/MMap.test.ts:294-307).
- Exposes `{ map, context }`; pass the `MMap` template ref (or `context`) via the `map` prop to external `MMapLayers`, `MMapBaseLayers`, `MMapFilter`, or `useMap(source)` (source: pkg:src/components/MMap.vue:374-379; pkg:src/composables/useMap.ts:52-80).

## Styling

- You must import `maplibre-gl/dist/maplibre-gl.css` in your app and give `<MMap>` an explicit CSS height (such as `h-96` or `h-screen`), because the root div has no default height (source: pkg:src/components/MMap.vue:7-8; pkg:src/components/MMap.vue:393).
- Global CSS rules scoped under `.m3-map` inherit the app font and restyle `.maplibregl-ctrl-group` (`surface-container-high`, 12px corners, `shadow-elevation-2`, 40x40 buttons with `outline-variant` dividers, `primary-container` when `aria-pressed="true"`), Material Symbols font icons (`::before` replacing MapLibre SVG backgrounds), `.maplibregl-ctrl-scale`, `.maplibregl-popup-content` (`surface-container-high`, 16px corners, `shadow-elevation-2`), and `.m3-map-marker--default` (`var(--color-primary)`) (source: pkg:src/components/MMap.vue:418-613).
- Switching palette or light/dark theme updates these CSS variables immediately because they reference M3 custom properties (`--color-*`, `--shadow-*`) (inferred from source: pkg:src/components/MMap.vue:422-613).

## Accessibility

- Built-in MapLibre controls and popup close buttons receive localized `M3Locale` strings (`mapTitle`, `mapZoomIn`, `mapZoomOut`, `mapResetBearing`, `mapFindMyLocation`, `mapEnterFullscreen`, `mapExitFullscreen`, `mapToggleAttribution`, `close`, etc.) (source: pkg:src/components/MMap.vue:188-206; pkg:src/composables/useLocale.ts:379-392).
- Buttons inside `.maplibregl-ctrl` keep an `aria-label` when their native `title` is moved to `data-m3-tip`, show keyboard focus rings (`inset 0 0 0 2px var(--color-secondary)`), and display the M3 tooltip on keyboard focus-visible (source: pkg:src/components/MMap.vue:218-256; pkg:src/components/MMap.vue:473-475).
- `fullscreen` wraps the `.m3-map` root rather than just the canvas, keeping keyboard focus and tooltips functional inside fullscreen mode (source: pkg:src/components/MMap.vue:162; pkg:src/components/MMap.vue:210-211).

## SSR / Nuxt

- Safe on SSR: `maplibre-gl` is imported only inside the client mount hook, browser local storage is read and written only in client hooks, and the default slot stays unrendered on the server until `map` exists; `ssr.test.ts` verifies server rendering outputs the empty container without throwing (source: pkg:src/components/MMap.vue:282-324; pkg:src/components/MMap.vue:396; pkg:src/__tests__/ssr.test.ts:159-164).
- Nuxt auto-imports `<MMap>` from `@m3ui-vue/m3ui-vue/map` **only when** `maplibre-gl` is resolvable in `nuxt.options.modulesDir` (source: nuxt:dist/module.mjs:16; nuxt:dist/module.mjs:65-76).
- With `maplibre-gl` 6, `@m3ui-vue/nuxt` (`mapWorker: true` by default) automatically injects a client plugin calling `setMapWorker()` with `maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url`; set `m3ui: { mapWorker: false }` in `nuxt.config` if you configure the worker yourself. You still need to import `maplibre-gl/dist/maplibre-gl.css` (source: nuxt:dist/module.mjs:86-119; lib@cdd6293:CHANGELOG.md:867).

## Examples

### Minimal

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap } from '@m3ui-vue/m3ui-vue/map'
</script>

<template>
  <MMap
    map-style="https://demotiles.maplibre.org/style.json"
    :center="[13.4022, 52.5197]"
    :zoom="11"
    class="h-96 w-full rounded-xl"
  />
</template>
```

### Typical: bound viewport, controls, marker and popup

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapMarker } from '@m3ui-vue/m3ui-vue/map'

const center = ref<[number, number]>([11.5799, 48.1417])
const zoom = ref(12)
</script>

<template>
  <div class="flex flex-col gap-3">
    <MMap
      v-model:center="center"
      v-model:zoom="zoom"
      map-style="https://demotiles.maplibre.org/style.json"
      :geolocate="true"
      :fullscreen="true"
      persist="warehouse-map"
      class="h-[420px] w-full rounded-2xl border border-outline-variant"
    >
      <MMapMarker :lng-lat="[11.5799, 48.1417]">
        <template #popup>
          <p class="font-medium">Main warehouse</p>
          <p class="text-body-small text-on-surface-variant">Zone A · Munich</p>
        </template>
      </MMapMarker>
    </MMap>

    <p class="text-body-small text-on-surface-variant">
      View: {{ center[0].toFixed(4) }}, {{ center[1].toFixed(4) }} (zoom {{ zoom.toFixed(1) }})
    </p>
  </div>
</template>
```

### Advanced: style switching, keepLayers, adapter and worker setup

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import {
  MMap,
  MMapControl,
  MMapGeoJson,
  genericAdapter,
  setMapWorker,
} from '@m3ui-vue/m3ui-vue/map'

setMapWorker(workerUrl)

const darkBasemap = ref(false)
const mapStyle = computed(() =>
  darkBasemap.value
    ? 'https://tiles.example.com/styles/dark.json'
    : 'https://tiles.example.com/styles/light.json',
)

const deliveryZones = {
  type: 'FeatureCollection' as const,
  features: [
    {
      type: 'Feature' as const,
      geometry: {
        type: 'Polygon' as const,
        coordinates: [[[13.37, 52.5], [13.44, 52.5], [13.44, 52.54], [13.37, 52.54], [13.37, 52.5]]],
      },
      properties: { zone: 'Central' },
    },
  ],
}
</script>

<template>
  <MMap
    :map-style="mapStyle"
    :adapter="genericAdapter"
    :keep-layers="true"
    :center="[13.405, 52.52]"
    :zoom="12"
    class="h-[480px] w-full rounded-2xl"
  >
    <MMapGeoJson id="delivery-zones" :data="deliveryZones" />
    <MMapControl position="top-left">
      <button
        type="button"
        title="Switch base map style"
        :aria-pressed="darkBasemap"
        @click="darkBasemap = !darkBasemap"
      >
        <span class="material-symbols-outlined text-[20px]">dark_mode</span>
      </button>
    </MMapControl>
  </MMap>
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
  <div class="grid h-[500px] grid-cols-[18rem_1fr] gap-4">
    <aside class="overflow-y-auto rounded-2xl border border-outline-variant p-3">
      <MMapLayers :map="mapRef" />
    </aside>
    <MMap
      ref="mapRef"
      map-style="https://tiles.example.com/services/styles/warehouse"
      :adapter="adapter"
      class="h-full w-full rounded-2xl"
    >
      <MMapIdentify />
    </MMap>
  </div>
</template>
```

## Pitfalls

- **Blank map with `maplibre-gl` 6**: MapLibre 6 loads its worker from a separate file; without `setMapWorker()` or `workerUrl` under a bundler like Vite, the canvas stays blank (in Nuxt, `@m3ui-vue/nuxt` handles this automatically when `mapWorker` is `true`) (source: pkg:src/components/MMap.vue:9-10; pkg:src/components/MMap.vue:65-69; lib@cdd6293:CHANGELOG.md:867).
- **Missing CSS or height**: forgetting `maplibre-gl/dist/maplibre-gl.css` or omitting a height class collapses the map or breaks control/popup positioning (source: pkg:src/components/MMap.vue:7-8; pkg:src/components/MMap.vue:392-393).
- **`persist` overrides initial `center`/`zoom`**: when `persist` is enabled and browser local storage already stores a view, saved coordinates win over `center`, `zoom`, `bearing`, and `pitch` props on mount; pass unique string keys if you render multiple persisted maps on the same origin (source: pkg:src/components/MMap.vue:60-63; pkg:src/components/MMap.vue:289-295; pkg:src/__tests__/MMap.test.ts:121-126).
- **Viewport two-way bindings update only on `moveend`**: `update:center`, `update:zoom`, `update:bearing`, and `update:pitch` fire when a gesture or animation finishes, not on every frame during panning, and programmatic prop changes jump immediately via `jumpTo` (source: pkg:src/components/MMap.vue:314-319; pkg:src/components/MMap.vue:345-359). For an animated move use the exposed MapLibre map: `mapRef.value?.map?.flyTo({ center, zoom })` (or `easeTo`); the `v-model:center` follows on `moveend` (source: pkg:src/components/MMap.vue:374-378).
- **Default slot mounts lazily**: `<slot>` does not mount child components until `map` is created on the MapLibre `load` event, so template refs inside `<MMap>` are initially `undefined` on mount (source: pkg:src/components/MMap.vue:325-330; pkg:src/components/MMap.vue:396).

- **Size contract: the height must come from outside**: the root is a single `div.m3-map.relative.overflow-hidden` with no height of its own, and the MapLibre container inside it is `h-full w-full`, so a percentage height only resolves when the root (or a parent chain down to it) has a definite height. `class="h-96"` or `style="height: 400px"` land on the root (single root, attrs fall through); a `min-h-*` alone, or `h-full` inside an auto-height flex/grid parent, leaves a 0px container and a blank map. Inside a flex column give it `flex-1 min-h-0` plus a sized parent (source: pkg:src/components/MMap.vue:383-393).
- **SSR output is only the empty shell, no hydration risk**: the server renders `div.m3-map > div.h-full.w-full`; the attribution component, the default slot and the tooltip are all conditional on `map` / `tip`, which are set after the client's `load` event, so there is no markup to mismatch and `<ClientOnly>` is not required. Everything inside the slot (markers, popups, `MMapGeoJson`, `MMapCluster`) therefore mounts client-only, after `ready` (source: pkg:src/components/MMap.vue:258-330; pkg:src/components/MMap.vue:395-396).
- **Changes before `load` are dropped**: the `mapStyle`, `center`, `zoom`, `bearing`, `pitch` and `adapter` watchers all guard on `map.value`, which exists only after the first `load`. A `mapStyle` swap during the initial load is ignored (MapLibre keeps the first style), and the control-position watchers (`navigation`, `scale`, ...) likewise do nothing until then (source: pkg:src/components/MMap.vue:183; pkg:src/components/MMap.vue:325-330; pkg:src/components/MMap.vue:345-372).
- **Controls are created once per prop change, not per `ready`**: `navigation`, `geolocate`, `fullscreen` and `scale` are re-added by their watchers; `attribution` is not a MapLibre control but the attribution component, positioned by corner prop (source: pkg:src/components/MMap.vue:155-183; pkg:src/components/MMap.vue:395).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/map/MMap.vue and https://m3ui.dev/components/map/mmap
- Used by example app: `orvian` (https://m3ui.dev/examples/orvian)
