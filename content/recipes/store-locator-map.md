---
id: store-locator-map
title: "Store locator: a list of places beside a map, markers with popups, list and map in step"
devices: [desktop, tablet, phone]
components: [MMap, MMapMarker, MList, MListItem, MSegmentedButton]
composables: [setMapWorker]
guidelines: [accessibility, layout-adaptive]
keywords: [store locator, map with list, locations, branches, pickup points, shops near me, markers, popup, fly to, map list sync, maplibre]
sources:
  - "pkg:src/components/MMap.vue:2-10"
  - "pkg:src/components/MMap.vue:345-359"
  - "pkg:src/components/MMap.vue:374-378"
  - "pkg:src/components/MMapMarker.vue:3-8"
  - "pkg:src/components/MMapMarker.vue:71-74"
  - "pkg:src/components/MMapMarker.vue:93-96"
  - "nuxt:dist/module.mjs:86-119"
verified:
  by: "R3"
  at: "2026-12-04"
  method: source-read
---

## When

Use it to show where a company is: shops, branches, pickup points. The list says what and where in words (name, address, hours), the map shows it; a click in the list moves the map there and opens the place's popup, a click on a marker selects its row.

For one address on a contact page a single `MMap` with one `MMapMarker` is enough; for thousands of points use `MMapCluster` or a GeoJSON layer instead of one marker per place.

## Components

- `MMap` from `@m3ui-vue/m3ui-vue/map`: `map-style` (a style URL such as OpenFreeMap's), `v-model:center` (`[lng, lat]`) and `v-model:zoom`. It needs `maplibre-gl` installed, its CSS imported and a height; with maplibre-gl 6 call `setMapWorker()` once at startup or the map stays blank. On the server it renders an empty box (source: pkg:src/components/MMap.vue:2-10). The template ref exposes `map`, the MapLibre map, for animated moves (`flyTo`) (source: pkg:src/components/MMap.vue:374-378).
- `MMapMarker` (`lng-lat`, `#popup` slot, `@click`): a pin in the theme's primary color; its popup opens on click. The template ref's `marker()` is the MapLibre marker, whose `togglePopup()` opens the popup from code (source: pkg:src/components/MMapMarker.vue:3-8; pkg:src/components/MMapMarker.vue:71-74; pkg:src/components/MMapMarker.vue:93-96).
- `MList selectable` with `v-model:selected` and `MListItem :value`: the places, one selected.
- `MSegmentedButton`: "List" / "Map" on a phone.
- In Nuxt the module registers the worker itself (`m3ui.mapWorker`, default on) (source: nuxt:dist/module.mjs:86-119).

## M3 guideline

The list is the main way in: everything the map shows is also readable as text, in an order that makes sense (by distance or by city). The selection is one state shown in both places, the row highlighted and the marker's popup open, so the eye can jump between them.

## Code

### Places beside a map, list and markers in step

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { MList, MListItem, MSegmentedButton } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapMarker, setMapWorker } from '@m3ui-vue/m3ui-vue/map'

// Once per app (main.ts is a better place); not needed in Nuxt
setMapWorker(workerUrl)

interface Place { id: string, name: string, address: string, hours: string, lngLat: [number, number] }

const places = ref<Place[]>([
  { id: 'mitte', name: 'Mitte store', address: '45 Friedrichstrasse, Berlin', hours: 'Mon–Sat 9–21', lngLat: [13.3889, 52.5170] },
  { id: 'kreuzberg', name: 'Kreuzberg store', address: '12 Oranienstrasse, Berlin', hours: 'Mon–Fri 8–20', lngLat: [13.4180, 52.5010] },
  { id: 'prenzlauer', name: 'Prenzlauer Berg store', address: '8 Kastanienallee, Berlin', hours: 'Mon–Sat 10–20', lngLat: [13.4105, 52.5380] },
])

const center = ref<[number, number]>([13.41, 52.52])
const zoom = ref(11)
const selected = ref<string | number | null>(null)
const view = ref<'list' | 'map'>('list')
const views = [
  { value: 'list' as const, label: 'List', icon: 'list' },
  { value: 'map' as const, label: 'Map', icon: 'map' },
]

const mapRef = ref<InstanceType<typeof MMap> | null>(null)
// One marker ref per place id, to open its popup from the list
const markers = new Map<string, InstanceType<typeof MMapMarker>>()
function setMarkerRef(id: string, el: unknown) {
  if (el) markers.set(id, el as InstanceType<typeof MMapMarker>)
  else markers.delete(id)
}

function showOnMap(place: Place) {
  selected.value = place.id
  view.value = 'map'
  // Animated move; the v-model center and zoom follow when the move ends
  mapRef.value?.map?.flyTo({ center: place.lngLat, zoom: Math.max(zoom.value, 14) })
  const marker = markers.get(place.id)?.marker()
  if (marker && !marker.getPopup()?.isOpen()) marker.togglePopup()
}
</script>

<template>
  <div class="flex h-dvh flex-col gap-2 bg-surface p-2 md:flex-row">
    <MSegmentedButton v-model="view" :options="views" class="md:hidden" />

    <aside class="min-h-0 flex-1 overflow-y-auto rounded-xl bg-surface-container-low md:w-80 md:flex-none" :class="{ 'max-md:hidden': view !== 'list' }">
      <h1 class="px-4 pb-1 pt-4 text-title-large text-on-surface">Our stores</h1>
      <MList v-model:selected="selected" selectable>
        <MListItem
          v-for="p in places"
          :key="p.id"
          :value="p.id"
          icon="storefront"
          :title="p.name"
          :subtitle="p.address"
          :description="p.hours"
          @click="showOnMap(p)"
        />
      </MList>
    </aside>

    <MMap
      ref="mapRef"
      v-model:center="center"
      v-model:zoom="zoom"
      map-style="https://tiles.openfreemap.org/styles/liberty"
      class="min-h-0 flex-1 overflow-hidden rounded-xl"
      :class="{ 'max-md:hidden': view !== 'map' }"
    >
      <MMapMarker
        v-for="p in places"
        :key="p.id"
        :ref="(el) => setMarkerRef(p.id, el)"
        :lng-lat="p.lngLat"
        @click="selected = p.id"
      >
        <template #popup>
          <p class="text-title-small">{{ p.name }}</p>
          <p class="text-body-small text-on-surface-variant">{{ p.address }}</p>
          <p class="text-body-small text-on-surface-variant">{{ p.hours }}</p>
        </template>
      </MMapMarker>
    </MMap>
  </div>
</template>
```

## Phone

List and map side by side do not fit: a segmented button switches between them, and a tap in the list switches to the map and flies there. Hide the inactive pane with CSS (`max-md:hidden`) instead of `v-if`, so the map is not destroyed and rebuilt (with its tiles) at every switch.

## Wide window

From `md` the list is a fixed 320 px column on the left and the map takes the rest of the height (`h-dvh`). Order the list by distance when you know where the person is; otherwise by city, the same order as on the map from north to south is not a good substitute.

## Pitfalls

- No height, no map: `MMap` has no default height. Give it one (`flex-1` in a `h-dvh` column as above, or `h-96`) and import `maplibre-gl/dist/maplibre-gl.css` (source: pkg:src/components/MMap.vue:2-10).
- With maplibre-gl 6 and Vite, without `setMapWorker()` (or the `workerUrl` prop) the map stays blank and the console shows a worker error; Nuxt sets it up for you (source: pkg:src/components/MMap.vue:2-10; nuxt:dist/module.mjs:86-119).
- Changing `center` / `zoom` through `v-model` jumps without animation; for a smooth move use the exposed `map`'s `flyTo` or `easeTo` (source: pkg:src/components/MMap.vue:345-359; pkg:src/components/MMap.vue:374-378).
- `togglePopup()` closes an open popup: check `getPopup()?.isOpen()` first, as above (source: pkg:src/components/MMapMarker.vue:93-96).
- The demo style `demotiles.maplibre.org` shows only countries. Use a real style (OpenFreeMap, MapTiler with a key, or your own tile server) and keep its attribution visible.
- Coordinates are `[lng, lat]` (longitude first), as in GeoJSON; Google Maps links give `lat, lng`. Swapped values put Berlin in the Arabian Sea.
- Keep the places in a `ref` (as above), not in a plain typed `const places: Place[] = [...]`: with vue-tsc 3.3 a plain array used as `{{ places.length }}` in a template that also has an `https://` attribute (the `map-style`) gets a false `.value` and fails with TS2551. It is a type-checker bug; the page itself works.
- A screen reader cannot use the map: the list must carry all the information (address, hours), and the map stays an addition.
