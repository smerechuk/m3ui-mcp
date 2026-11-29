---
name: osrmRouteProvider
kind: function
entry: "@m3ui-vue/m3ui-vue/map"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.6.1"
covers: []
related: [MMapRoute]
keywords: [osrm, route provider, osrmrouteprovider, routing, mmaproute, map routing, turn-by-turn, trasa, dostawca tras]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
---

## Summary

`osrmRouteProvider(options?)` creates a `MapRouteProvider` that fetches routes from an OSRM (Open Source Routing Machine) server. Pass it to `MMapRoute`'s `provider` prop. By default it uses the OSRM public demo server (`router.project-osrm.org`) — for production use a self-hosted instance or another routing service.

Options:
- `url` — base URL of the OSRM server (default: public demo).
- `profile` — routing profile: `'driving'` (default), `'walking'`, `'cycling'`.
- `params` — extra query parameters passed to OSRM.

To use a different routing service, implement the `MapRouteProvider` interface: an async function `(stops: LngLat[]) => LngLat[]` that returns the route geometry.

## Examples

### Basic usage

```ts
import { osrmRouteProvider } from '@m3ui-vue/m3ui-vue/map'

// Use the public OSRM demo (light use only):
const provider = osrmRouteProvider()

// Self-hosted with cycling profile:
const cycleProvider = osrmRouteProvider({
  url: 'https://routing.myapp.com',
  profile: 'cycling',
})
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
  <MMap :map-style="'https://demotiles.maplibre.org/style.json'">
    <MMapRoute :stops="stops" :provider="provider" />
  </MMap>
</template>
```
