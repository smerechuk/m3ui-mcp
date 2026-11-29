---
name: MMapRoute
category: undocumented
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.6.1"
ssr: ok
peerDependencies: [maplibre-gl]
nuxt: { autoImport: true, name: MMapRoute }
related: [MMap, MTrackingTimeline, MMapDraw, MMapCluster]
keywords: [map route, delivery, tracking, vehicle, path, navigation, stops, routing, osrm, trasa, mapa, dostawa, śledzenie, pojazd, nawigacja, przystanki]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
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

## Behavior
`stops` (required): `MapRouteStop[]` — start, waypoints, destination. `path`: `LngLat[]` — the road geometry from a routing service (without it, `provider` fetches one or straight lines are used). `progress`: 0–1 drives the vehicle along the path. `vehicle`: live `[lng, lat]` position, snapped to the route. `vehicleIcon`: Material Symbol (default `navigation`, rotates with the road; use `local_shipping` etc. for icons that face forward). `duration`: ms or `'auto'` (matches the gap between GPS fixes). `fit` (default true): fits the map to the whole route on mount. `follow`: keeps the vehicle centred. `provider`: `MapRouteProvider` to fetch the road (use `osrmRouteProvider()` or write your own). `snap`: `'forward'` (default, never jumps back) or `'nearest'`.

Slots: `#stop { stop, index, done }`, `#stop-popup { stop, index, done }`, `#vehicle { bearing, west }`. Events: `route(result)`, `error(err)`, `stop-click(stop, index)`, `arrive()`. Exposed: `length`, `travelled`, `sourceId`.

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMap, MMapRoute, osrmRouteProvider } from '@m3ui-vue/m3ui-vue/map'

const progress = ref(0)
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
      :provider="osrmRouteProvider()"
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
- Pair with `MTrackingTimeline` for a full tracking UI above the map.
- `osrmRouteProvider()` uses OSRM's public demo server; for production use your own OSRM instance or a different provider. Pass `{ url, profile }` options or implement the `MapRouteProvider` function signature.
- `snap: 'forward'` (default) prevents the vehicle jumping to the other leg on a route that passes the same place twice (loops, out-and-back streets).
- When feeding live GPS: set `duration: 'auto'` and update `vehicle` on each position fix; the component interpolates between fixes at the natural pace.

## Demo

Component added in a recent release; demo page not yet available on m3ui.dev.
