---
name: MMapPopup
category: map
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.0.3"
ssr: caveats
peerDependencies:
  - maplibre-gl
nuxt: { autoImport: true, name: MMapPopup }
related: [MMap, MMapMarker, MMapIdentify, MMapHover, MMapFeatureInfo, useMap]
keywords: [map popup, info window, tooltip, overlay, coordinates, callout, okienko na mapie, dymek, szczegóły punktu]
sources:
  - "pkg:src/components/MMapPopup.vue:1-103"
  - "pkg:src/components/MMap.vue:201"
  - "pkg:src/components/MMap.vue:565-605"
  - "pkg:src/composables/useMap.ts:98-121"
  - "pkg:src/__tests__/MMap.test.ts:220-244"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:15"
  - "nuxt:dist/module.mjs:56-61"
  - "lib@5999b7c:CHANGELOG.md:579"
  - "lib@5999b7c:CHANGELOG.md:588"
  - "docs@b784151:src/pages/components/map/MMapPopup.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MMapPopup` displays a MapLibre `Popup` inside an `MMap` at `lngLat` (`[lng, lat]`) controlled by `v-model:open`, rendering its default slot inside an M3-styled surface (`surface-container-high`, 16px corners, elevation 2) with configurable close button, map-click dismissal, anchor, offset, and `maxWidth` (source: pkg:src/components/MMapPopup.vue:3-9; pkg:src/components/MMapPopup.vue:55-71; pkg:src/components/MMap.vue:565-605).

## Usage

### When to use

- Showing details at a clicked map coordinate, GeoJSON feature, or search point (`v-model:open` + `lngLat`) (source: pkg:src/components/MMapPopup.vue:3-4; pkg:src/components/MMapPopup.vue:50-71).
- Programmatically controlled map callouts where your component decides when and where the popup appears (source: pkg:src/components/MMapPopup.vue:21-22; pkg:src/components/MMapPopup.vue:73-81).

### When not to use

- A popup that only opens when clicking a specific `MMapMarker`: use the popup slot of `MMapMarker` instead (source: pkg:src/components/MMapPopup.vue:4).
- Automatic click-to-identify on style layers with formatted properties: use `MMapIdentify`.
- Pointer-tracking hover previews: use `MMapHover`.

## Anatomy and variants

- Portal wrapper: renders `<div class="hidden">` containing an inner `<div ref="content" v-bind="$attrs">` (`inheritAttrs: false`) whose DOM element is moved into MapLibre's popup container via `popup.setDOMContent()` (source: pkg:src/components/MMapPopup.vue:15; pkg:src/components/MMapPopup.vue:66; pkg:src/components/MMapPopup.vue:97-102).
- `open` (default `true`): `v-model:open` controls visibility; `closeButton` (default `true`) shows the top-right dismiss button; `closeOnClick` (default `true`) closes the popup when clicking the map canvas (source: pkg:src/components/MMapPopup.vue:21-26; pkg:src/components/MMapPopup.vue:37).
- Positioning: `anchor` lets MapLibre auto-pick the side with room by default; `offset` defaults to `undefined` (tip touches `lngLat`) and accepts a number, `[x, y]`, or MapLibre's per-side `Offset` map; `maxWidth` defaults to `'320px'` (source: pkg:src/components/MMapPopup.vue:27-37; pkg:src/__tests__/MMap.test.ts:233-234; lib@5999b7c:CHANGELOG.md:579).

## Behavior

- On `onReady`, `MMapPopup` creates `ml.Popup` with `closeOnMove: false` and `focusAfterOpen: false`, attaches `content.value`, opens it immediately if `props.open` is `true`, and listens to MapLibre's `close` event to emit `update:open` with `false` (source: pkg:src/components/MMapPopup.vue:55-71).
- Guarding programmatic closes: changing `open` to `false` sets an internal guard flag around `popup.remove()`, preventing MapLibre's `close` callback from echoing `update:open(false)` back to the parent (source: pkg:src/components/MMapPopup.vue:47-48; pkg:src/components/MMapPopup.vue:73-80; pkg:src/__tests__/MMap.test.ts:237-243).
- Reactive updates: `lngLat` (compared by `join(',')`), `maxWidth`, and `offset` (resetting to `0` when `undefined`) update the live `Popup` instance (source: pkg:src/components/MMapPopup.vue:81-83).
- Cleanup: `onBeforeUnmount` sets the guard flag and removes the popup from the map (source: pkg:src/components/MMapPopup.vue:85-88).
- Exposes `popup()` returning the underlying `Maplibre.Popup | undefined` (source: pkg:src/components/MMapPopup.vue:90-93).

## Styling

- `MMap` styles `.maplibregl-popup-content` with `12px 16px` padding, `16px` border radius, `var(--color-surface-container-high)`, `var(--color-on-surface)`, `var(--shadow-elevation-2)`, `body-medium` typography, matching tip colors per anchor side, and a 28px rounded close button (source: pkg:src/components/MMap.vue:565-605).
- Fallthrough attributes (`class`, `style`) land on the inner content wrapper inside `.maplibregl-popup-content`, not on the outer `.maplibregl-popup` root (source: pkg:src/components/MMapPopup.vue:15; pkg:src/components/MMapPopup.vue:99).

## Accessibility

- The built-in close button receives the localized `t.close` label via `MMap`'s `Popup.Close` locale mapping (source: pkg:src/components/MMap.vue:201).
- MapLibre's `focusAfterOpen: false` option is used so opening a popup on click or hover does not hijack keyboard focus unexpectedly; if your popup contains interactive actions, keep a clear close button or keyboard action inside the slot (source: pkg:src/components/MMapPopup.vue:64).

## SSR / Nuxt

- Must be placed inside `<MMap>`: `MMapPopup` calls `useMap()`, which throws outside `<MMap>`, while inside `<MMap>` it never mounts during SSR because `<MMap>` renders its default slot only after `map` loads on the client (source: pkg:src/components/MMapPopup.vue:43; pkg:src/components/MMap.vue:396; pkg:src/composables/useMap.ts:98-100).
- Nuxt auto-imports `<MMapPopup>` when `maplibre-gl` is installed (source: nuxt:dist/module.mjs:15; nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapPopup } from '@m3ui-vue/m3ui-vue/map'
</script>

<template>
  <MMap map-style="https://demotiles.maplibre.org/style.json" :center="[21.01, 52.23]" :zoom="12" class="h-96 w-full">
    <MMapPopup :lng-lat="[21.01, 52.23]">
      <p class="font-medium">Centrum dystrybucji</p>
    </MMapPopup>
  </MMap>
</template>
```

### Typical: opening a popup on map click

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapPopup } from '@m3ui-vue/m3ui-vue/map'

const open = ref(false)
const clicked = ref<[number, number]>([21.01, 52.23])

function onMapClick(e: { lngLat: { lng: number; lat: number } }) {
  clicked.value = [e.lngLat.lng, e.lngLat.lat]
  open.value = true
}
</script>

<template>
  <MMap
    map-style="https://demotiles.maplibre.org/style.json"
    :center="[21.01, 52.23]"
    :zoom="12"
    class="h-96 w-full rounded-xl"
    @click="onMapClick"
  >
    <MMapPopup v-model:open="open" :lng-lat="clicked">
      <div class="flex flex-col gap-1">
        <span class="text-label-large">Wybrany punkt</span>
        <span class="text-body-small text-on-surface-variant">
          {{ clicked[0].toFixed(4) }}, {{ clicked[1].toFixed(4) }}
        </span>
      </div>
    </MMapPopup>
  </MMap>
</template>
```

### Advanced: custom offset, max width, and GeoJSON feature details

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapGeoJson, MMapPopup } from '@m3ui-vue/m3ui-vue/map'

const open = ref(false)
const popupPos = ref<[number, number]>([19.94, 50.06])
const selectedGate = ref('')

const gates = {
  type: 'FeatureCollection' as const,
  features: [
    {
      type: 'Feature' as const,
      geometry: { type: 'Point' as const, coordinates: [19.94, 50.06] },
      properties: { name: 'Brama Północna' },
    },
  ],
}

function onFeatureClick(e: { lngLat: { lng: number; lat: number }; features?: Array<{ properties?: Record<string, unknown> }> }) {
  const name = e.features?.[0]?.properties?.name
  if (!name) return
  popupPos.value = [e.lngLat.lng, e.lngLat.lat]
  selectedGate.value = String(name)
  open.value = true
}
</script>

<template>
  <MMap map-style="https://demotiles.maplibre.org/style.json" :center="[19.94, 50.06]" :zoom="13" class="h-[420px] w-full rounded-2xl">
    <MMapGeoJson :data="gates" interactive @click="onFeatureClick" />
    <MMapPopup
      v-model:open="open"
      :lng-lat="popupPos"
      :offset="[0, -12]"
      :close-on-click="false"
      max-width="260px"
    >
      <div class="flex flex-col gap-2">
        <span class="text-title-small">{{ selectedGate }}</span>
        <MButton size="xs" variant="tonal" @click="open = false">Zamknij</MButton>
      </div>
    </MMapPopup>
  </MMap>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'

const open = ref(true)
</script>

<template>
  <MMap map-style="https://demotiles.maplibre.org/style.json" :center="[16.92, 52.4]" :zoom="12" class="h-96 w-full rounded-xl">
    <MMapPopup v-model:open="open" :lng-lat="[16.92, 52.4]" max-width="280px">
      <p class="text-body-medium">Terminal logistyczny · Poznań</p>
    </MMapPopup>
  </MMap>
</template>
```

## Pitfalls

- **`closeButton`, `closeOnClick`, and `anchor` are mount-only**: only `open`, `lngLat`, `maxWidth`, and `offset` are watched after the `ml.Popup` instance is created (source: pkg:src/components/MMapPopup.vue:57-83).
- **`closeOnClick` defaults to `true`**: a click on the map closes an open popup, and `MMapPopup` then emits `update:open` with `false`, so a bound `v-model:open` follows; set `:close-on-click="false"` when you want to close it only from your own UI (as in the Advanced example). Whether MapLibre dismisses before or after your own `@click` handler runs is `maplibre-gl` behavior that M3UI neither wraps nor tests, so reopen from a handler only after trying it in your app (source: pkg:src/components/MMapPopup.vue:37; pkg:src/components/MMapPopup.vue:59; pkg:src/components/MMapPopup.vue:67-69).
- **Must sit inside `<MMap>`**: rendering `MMapPopup` outside `<MMap>` throws from `useMap()` (source: pkg:src/components/MMapPopup.vue:43; pkg:src/composables/useMap.ts:100).
- **Content is moved out of its Vue parent**: the slot is rendered in a `<div class="hidden">` and its inner element is re-parented into MapLibre's popup by `setDOMContent`; `class`/`style` you pass land on that inner element (inside `.maplibregl-popup-content`), not on the popup root. `open` defaults to `true`, so a `<MMapPopup>` without `v-model:open` is visible as soon as the map is ready (source: pkg:src/components/MMapPopup.vue:15-16; pkg:src/components/MMapPopup.vue:35; pkg:src/components/MMapPopup.vue:56-72; pkg:src/components/MMapPopup.vue:96-102).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/map/MMapPopup.vue and https://m3ui.dev/components/map/mmappopup
