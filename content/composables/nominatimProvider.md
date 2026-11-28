---
name: nominatimProvider
kind: function
entry: "@m3ui-vue/m3ui-vue/map"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.0.3"
related: [MMapSearch, MMap, useMap]
keywords: [nominatim, geocoder, geocoding, address search, place search, openstreetmap, osm, search provider, country codes, viewbox, geokodowanie, wyszukiwanie adresu, wyszukiwanie miejsca, dostawca wyszukiwania, kody krajów, adres, miejscowość]
sources:
  - "pkg:src/composables/mapSearch.ts"
  - "pkg:src/components/MMapSearch.vue"
  - "pkg:src/__tests__/MMapTools.test.ts"
  - "pkg:src/map.ts"
  - "lib@9a05736:CHANGELOG.md"
  - "https://m3ui.dev/components/map/mmapsearch.md"
verified: { by: "v04-map-media-pdf", at: "2026-11-28", method: "test-read" }
---

## Summary

Builds a `MapSearchProvider` for `MMapSearch` that asks OpenStreetMap's Nominatim geocoder (`/search`, `jsonv2`) and returns `{ label, lngLat, bbox?, type? }` places (source: pkg:src/composables/mapSearch.ts:30-56).

## Usage

- Give it to `MMapSearch` as `:provider`, or leave the prop out: the component falls back to `nominatimProvider()` when `provider` is not given (source: pkg:src/components/MMapSearch.vue:46; lib@9a05736:CHANGELOG.md:455).
- Options (`NominatimOptions`): `url` (server, default the public `https://nominatim.openstreetmap.org`), `limit` (6), `language` (`accept-language`, default `<html lang>`), `countryCodes` (ISO codes joined with commas), `viewbox` (`[west, south, east, north]`) and `bounded` (restrict to the viewbox) (source: pkg:src/composables/mapSearch.ts:16-28; pkg:src/composables/mapSearch.ts:36-41).
- The provider is just `(query, signal) => Promise<MapSearchResult[]>`, so any function with that shape works for another geocoder (source: pkg:src/composables/mapSearch.ts:1-14).
- The public server allows one search per second and no search-as-you-type: `MMapSearch` searches on Enter by default; use your own server or another provider before enabling `instant` (source: pkg:src/composables/mapSearch.ts:30-33).

## Returns

A function `(query, signal)` returning a promise of `MapSearchResult[]`: `label` is `display_name`, `lngLat` is `[lon, lat]` as numbers, `bbox` is `[west, south, east, north]` converted from Nominatim's `[south, north, west, east]`, `type` is Nominatim's `type` (source: pkg:src/composables/mapSearch.ts:44-55; pkg:src/__tests__/MMapTools.test.ts:221-232).

## Lifecycle and SSR

- Nothing runs when you create the provider; the request is made when it is called with a query, from `MMapSearch` in the browser (source: pkg:src/composables/mapSearch.ts:34-35).
- The language falls back to `document.documentElement.lang` only when `document` exists; otherwise no `accept-language` is sent (source: pkg:src/composables/mapSearch.ts:37-38).
- It uses the global `fetch` and the abort `signal` it receives, so a search the user replaced is cancelled (source: pkg:src/composables/mapSearch.ts:13-14; pkg:src/composables/mapSearch.ts:42).

## Behavior

- Query string: `format=jsonv2`, `q`, `limit`, plus `accept-language`, `countrycodes`, `viewbox` (comma joined) and `bounded=1` when set (source: pkg:src/composables/mapSearch.ts:36-41).
- A non-OK response throws `Nominatim: <status>` (source: pkg:src/composables/mapSearch.ts:43).
- The result with a bounding box lets the map fit the extent instead of zooming to the point (source: pkg:src/composables/mapSearch.ts:7-8).
- The test: `nominatimProvider({ countryCodes: ['ar'], language: 'es' })` requests `/search` with `q`, `countrycodes=ar`, `accept-language=es`, and maps a Córdoba result to `lngLat: [-64.18, -31.41]` and `bbox: [-64.3, -31.5, -64.0, -31.3]` (source: pkg:src/__tests__/MMapTools.test.ts:221-232).
- Picking a result flies the map to it and marks it; `MMapSearch` emits `select` (source: pkg:src/__tests__/MMapTools.test.ts:198-219).

## Examples

### Minimal

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapSearch, nominatimProvider } from '@m3ui-vue/m3ui-vue/map'

const provider = nominatimProvider()
</script>

<template>
  <MMap map-style="https://tiles.example.test/style.json" :center="[19.94, 50.06]" :zoom="9" class="h-96">
    <MMapSearch :provider="provider" position="top-left" placeholder="Szukaj adresu" />
  </MMap>
</template>
```

### Typical: Poland only, Polish results, bounded to a region

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapSearch, nominatimProvider } from '@m3ui-vue/m3ui-vue/map'

const provider = nominatimProvider({
  language: 'pl',
  countryCodes: ['pl'],
  limit: 8,
  viewbox: [14.1, 49.0, 24.2, 54.9],
  bounded: true,
})
</script>

<template>
  <MMap map-style="https://tiles.example.test/style.json" class="h-96">
    <MMapSearch :provider="provider" />
  </MMap>
</template>
```

### Advanced: your own Nominatim server and a provider wrapper

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapSearch, nominatimProvider, type MapSearchProvider } from '@m3ui-vue/m3ui-vue/map'

const base = nominatimProvider({ url: 'https://geocode.example.test', language: 'pl' })

// Add the town you work in to every query, and drop results without an extent
const provider: MapSearchProvider = async (query, signal) => {
  const results = await base(`${query}, Kraków`, signal)
  return results.filter((r) => r.bbox)
}
</script>

<template>
  <MMap map-style="https://tiles.example.test/style.json" class="h-96">
    <MMapSearch :provider="provider" :instant="false" />
  </MMap>
</template>
```

## Pitfalls

- The public Nominatim server has a usage policy (one search per second, no autocomplete); do not turn on `instant` with it, and run your own server for real traffic (source: pkg:src/composables/mapSearch.ts:18; pkg:src/composables/mapSearch.ts:30-33).
- It calls `fetch` from the browser, so a self-hosted server must allow CORS from your origin (inferred from source: pkg:src/composables/mapSearch.ts:42).
- `viewbox` is `[west, south, east, north]` but Nominatim's own response bounding box is `[south, north, west, east]`; the provider converts the response, not what you pass in (source: pkg:src/composables/mapSearch.ts:25-26; pkg:src/composables/mapSearch.ts:46-51).
- Without `language` the results follow `<html lang>`, which may be empty, in which case Nominatim picks its own language (source: pkg:src/composables/mapSearch.ts:37-38).
- Sending a user's search text to a third-party server is a privacy decision; for personal or business data use your own geocoder (inferred from source: pkg:src/composables/mapSearch.ts:42).

## Demo

- Component page: https://m3ui.dev/components/map/mmapsearch (llms text: https://m3ui.dev/components/map/mmapsearch.md).
