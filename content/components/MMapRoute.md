---
name: MMapRoute
category: map
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.6.1"
ssr: ok
peerDependencies: [maplibre-gl]
nuxt: { autoImport: true, name: MMapRoute }
related: [MMap, MTrackingTimeline, MMapDraw, MMapCluster]
keywords: [map route, delivery, tracking, vehicle, path, navigation, stops, routing, osrm, trasa, mapa, dostawa, śledzenie, pojazd, nawigacja, przystanki]
sources:
  - "pkg:src/components/MMapRoute.vue:1-524"
  - "pkg:src/composables/mapRouting.ts:1-55"
  - "pkg:dist/api.json"
  - "pkg:src/components/MMap.vue:396"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MMapRoute` renders a delivery or trip route on an `MMap`: the road geometry (from your routing service, or straight lines between stops), the travelled portion solid and the remaining portion dotted in theme colors, a marker per stop (filled once the vehicle passes), and a vehicle that moves along the road when its position changes. Drive the vehicle with `progress` (0–1 of route length) or `vehicle` (a live `[lng, lat]` GPS position that is snapped to the nearest point). `osrmRouteProvider()` fetches roads via OSRM and can be replaced with any `MapRouteProvider` function. Available from the `/map` entry point (requires `maplibre-gl`).

## Usage

### When to use

- Delivery tracking dashboards showing a vehicle moving along a route.
- Ride-hailing or logistics apps with live GPS updates.
- Static route previews with stops for fleet management.

### When not to use

- General map display without routing: use `MMap` directly.
- Drawing user-defined routes: use `MMapDraw`.

## Anatomy and variants

- Renders a single `div.hidden` holding one `MMapMarker` per stop (keyed by index) and the vehicle element (`div.m3-map-route-vehicle`, `role="img"`, `aria-label` from `mapRouteVehicle`), which MapLibre moves into a marker. `inheritAttrs: false`, so `class`/`style` on `<MMapRoute>` go nowhere (source: pkg:src/components/MMapRoute.vue:47-48; pkg:src/components/MMapRoute.vue:476-524).
- Layers on the map: `<sourceId>-rest` (the whole route, dotted, outline color, width x 0.8), `<sourceId>-casing` and `<sourceId>-done` (the travelled part, solid, over a surface-colored casing of width + 4). The GeoJSON source is added with `tolerance: 0` so lines keep the road's exact shape (source: pkg:src/components/MMapRoute.vue:196-235).
- Default stop marker: 28px round `span[role=img]` with the stop's `label` (or the locale's "Stop n") as `aria-label` and tooltip; icon is `stop.icon`, else `flag` for the last stop, `trip_origin` for the first, otherwise the stop's index as a number. Reached stops are filled (`bg-primary`), others outlined (source: pkg:src/components/MMapRoute.vue:460-462; pkg:src/components/MMapRoute.vue:484-495).
- Default vehicle: 40px round `span` with the `vehicleIcon` (default `navigation`, filled, rotated with the road's bearing); other icons are mirrored with `scaleX(-1)` when heading west unless `rotateVehicle` is set (source: pkg:src/components/MMapRoute.vue:63-69; pkg:src/components/MMapRoute.vue:507-519).

### Runtime behavior

- The path comes from, in order: `path` (more than one point), the `provider`'s result, or straight lines between the stops. `provider` is called on mount (client only) and again when the stops' coordinates (compared by value), the `provider` function identity, or the presence of `path` change; an in-flight request is aborted (source: pkg:src/components/MMapRoute.vue:124-130; pkg:src/components/MMapRoute.vue:163-185).
- `vehicle` wins over `progress`; with `snap: 'forward'` a position is only searched ahead of the last snapped one, `'nearest'` projects onto the whole route. Stops are marked done when `stop.done` is set, else when the animated distance passes the stop's place along the route (source: pkg:src/components/MMapRoute.vue:143-160; pkg:src/components/MMapRoute.vue:194).
- `fit` (default true) fits the map on mount and when the route changes; `follow` jumps the map center to the vehicle on every frame; `arrive` is emitted once when the vehicle reaches the end (source: pkg:src/components/MMapRoute.vue:274; pkg:src/components/MMapRoute.vue:391; pkg:src/components/MMapRoute.vue:395-397; pkg:src/components/MMapRoute.vue:440-443).
- Reduced motion: the vehicle jumps and the dotted flow animation stops (source: pkg:src/components/MMapRoute.vue:330-332; pkg:src/components/MMapRoute.vue:353).
- Exposed: `fit()` (re-fit the map), `length` (m), `travelled` (m), `sourceId` (source: pkg:src/components/MMapRoute.vue:464-473).

## Behavior
`stops` (required): `MapRouteStop[]` — start, waypoints, destination. `path`: `LngLat[]` — the road geometry from a routing service (without it, `provider` fetches one or straight lines are used). `progress`: 0–1 drives the vehicle along the path. `vehicle`: live `[lng, lat]` position, snapped to the route. `vehicleIcon`: Material Symbol (default `navigation`, rotates with the road; use `local_shipping` etc. for icons that face forward). `duration`: ms or `'auto'` (matches the gap between GPS fixes). `fit` (default true): fits the map to the whole route on mount. `follow`: keeps the vehicle centred. `provider`: `MapRouteProvider` to fetch the road (use `osrmRouteProvider()` or write your own). `snap`: `'forward'` (default, never jumps back) or `'nearest'`.

Slots: `#stop { stop, index, done }`, `#stop-popup { stop, index, done }`, `#vehicle { bearing, west }`. Events: `route(result)`, `error(err)`, `stop-click(stop, index)`, `arrive()`. Exposed: `length`, `travelled`, `sourceId`.

## Styling

- `color` must be a value MapLibre can read (hex, `rgb()`), not `var(--color-...)`; omitted, it follows the theme's primary. The dotted route uses the theme `outline` color, the casing `surface` (source: pkg:src/components/MMapRoute.vue:84-85; pkg:src/components/MMapRoute.vue:196; pkg:src/components/MMapRoute.vue:219-222).

## SSR / Nuxt

- Client-only in practice: `MMap` mounts its slot after the map `load`, `provider` runs in `onMounted`, and the animation uses `requestAnimationFrame` and `IntersectionObserver`, so nothing renders on the server and there is nothing to hydrate (source: pkg:src/components/MMap.vue:396; pkg:src/components/MMapRoute.vue:183-184; pkg:src/components/MMapRoute.vue:314-323).

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMap, MMapRoute, osrmRouteProvider } from '@m3ui-vue/m3ui-vue/map'

const progress = ref(0)
// Created once: a new provider function on every render would refetch the route each time `progress` changes
const provider = osrmRouteProvider()
const stops = [
  { label: 'Warehouse', lngLat: [16.9, 52.4] as [number, number] },
  { label: 'Customer', lngLat: [17.0, 52.5] as [number, number] },
]
</script>

<template>
  <MMap style="height: 400px" :map-style="'https://demotiles.maplibre.org/style.json'">
    <MMapRoute
      :stops="stops"
      :progress="progress"
      :provider="provider"
      vehicle-icon="local_shipping"
    />
  </MMap>
  <input v-model.number="progress" type="range" min="0" max="1" step="0.01" />
</template>
```

### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
import { osrmRouteProvider } from '@m3ui-vue/m3ui-vue/map'

const provider = osrmRouteProvider()
const stops = ref<{ lngLat: [number, number] }[]>([
  { lngLat: [21.01, 52.23] },
  { lngLat: [17.03, 51.11] },
])
</script>
<template>
  <MMap style="height:400px" :map-style="'https://demotiles.maplibre.org/style.json'">
    <MMapRoute :stops="stops" :provider="provider" />
  </MMap>
</template>
```

### Cycling route with custom color

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMap, MMapRoute, osrmRouteProvider } from '@m3ui-vue/m3ui-vue/map'

const cycleProvider = osrmRouteProvider({ profile: 'cycling' })
const stops = ref<{ lngLat: [number, number] }[]>([
  { lngLat: [21.01, 52.23] },
  { lngLat: [21.05, 52.25] },
])
</script>
<template>
  <MMap style="height:400px" :map-style="'https://demotiles.maplibre.org/style.json'">
    <MMapRoute :stops="stops" :provider="cycleProvider" />
  </MMap>
</template>
```

## Pitfalls
- **Hoist the provider**: `:provider="osrmRouteProvider()"` in a template makes a new function each render and the provider watcher then refetches the route on every parent re-render (for example each `progress` tick). Create it once in `<script setup>` or at module level (source: pkg:src/components/MMapRoute.vue:185; pkg:src/composables/mapRouting.ts:37).
- **Provider errors keep straight lines**: on failure `routed` is cleared, `error` is emitted and the stops are joined by straight lines; OSRM's default `driving` profile is the only one on the public demo server (source: pkg:src/components/MMapRoute.vue:176-181; pkg:src/composables/mapRouting.ts:26-27).
- **`stops` identity is not watched, only coordinates**: changing a stop's `label`/`icon` is reactive through the template, but replacing the array with the same coordinates does not refetch (source: pkg:src/components/MMapRoute.vue:185).
- **Stop `key` is the index**: reordering stops re-uses markers (and open stop popups) by position (source: pkg:src/components/MMapRoute.vue:479-480).
- Pair with `MTrackingTimeline` for a full tracking UI above the map.
- `osrmRouteProvider()` uses OSRM's public demo server; for production use your own OSRM instance or a different provider. Pass `{ url, profile }` options or implement the `MapRouteProvider` function signature.
- `snap: 'forward'` (default) prevents the vehicle jumping to the other leg on a route that passes the same place twice (loops, out-and-back streets).
- When feeding live GPS: set `duration: 'auto'` and update `vehicle` on each position fix; the component interpolates between fixes at the natural pace.

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/map/MMapRoute.vue and https://m3ui.dev/components/map/mmaproute