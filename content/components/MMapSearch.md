---
name: MMapSearch
category: map
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.0.3"
ssr: caveats
peerDependencies: [maplibre-gl]
nuxt: { autoImport: true, name: MMapSearch }
related: [MMap, MMapControl, MMapMarker, nominatimProvider, useMap]
keywords: [map search, geocoding, nominatim, place search, address lookup, wyszukiwanie miejsc, geokodowanie, adres na mapie]
sources:
  - "pkg:src/components/MMap.vue:396"
  - "pkg:src/components/MMapSearch.vue:1-154"
  - "pkg:src/composables/mapSearch.ts:1-56"
  - "pkg:src/composables/useMap.ts:98-121"
  - "pkg:src/composables/useLocale.ts:255"
  - "pkg:src/__tests__/MMapTools.test.ts:198-234"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:15"
  - "nuxt:dist/module.mjs:56-61"
  - "lib@5999b7c:CHANGELOG.md:593"
  - "docs@b784151:src/pages/components/map/MMapSearch.vue"
  - "docs@b784151:src/examples/orvian/OrvianExample.vue:79"
  - "docs@b784151:src/examples/registry.ts:126"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MMapSearch` adds a place-search `MCard` inside a corner `MMapControl` of an `MMap`, querying OpenStreetMap Nominatim (`nominatimProvider()`) or a custom `MapSearchProvider` on Enter (or debounced while typing with `instant`), flying to or fitting the picked result's bounding box, optionally dropping an `MMapMarker`, and emitting `select` (source: pkg:src/components/MMapSearch.vue:3-8; pkg:src/components/MMapSearch.vue:46-154; pkg:src/__tests__/MMapTools.test.ts:198-233).

## Usage

### When to use

- Adding address, city, or custom warehouse/POI search inside an `MMap` corner (`top-left` by default) (source: pkg:src/components/MMapSearch.vue:3-5; pkg:src/components/MMapSearch.vue:29; pkg:src/components/MMapSearch.vue:39).
- Connecting your own autocomplete or geocoding API via `provider: (query, signal) => Promise<MapSearchResult[]>` (optionally with `:instant="true"` for 350ms debounced search-as-you-type) (source: pkg:src/components/MMapSearch.vue:27; pkg:src/components/MMapSearch.vue:37; pkg:src/components/MMapSearch.vue:81-84).

### When not to use

- Filtering features already loaded in a map layer: use `MMapFilter` or `useMapFilter()`.
- Generic app-wide command or record search outside a map: use `MSearchBar` or `MSpotlightSearch`.

## Anatomy and variants

- Corner container: `<MMapControl :position="position" :group="false">` wrapping an `<MCard variant="elevated" class="w-80 max-w-[calc(100vw-5rem)] overflow-hidden">` (default `position: 'top-left'`) (source: pkg:src/components/MMapSearch.vue:29; pkg:src/components/MMapSearch.vue:39; pkg:src/components/MMapSearch.vue:116-117).
- Search bar form (`role="search"`): leading `search` `MIcon`, `<input type="search" enterkeyhint="search">` with localized `placeholder ?? t.mapSearchPlaces` (`"Search places"`), and trailing `MSpinner` (while `loading`) or clear `MIconButton` (`t.clearSearch`) when `query` is non-empty (source: pkg:src/components/MMapSearch.vue:118-132; pkg:src/composables/useLocale.ts:255).
- Results dropdown: appears beneath a `border-outline-variant` divider when `open && searched && !loading`, rendering a scrollable `MList` (`max-h-72 overflow-y-auto`) of clickable `MListItem` rows with Material Symbols icons chosen from the result's `type` (for example `city` gives `location_city`, `road` gives `road`, `park` gives `park`, `restaurant` gives `restaurant`; any other or missing type gives `location_on`), or a `search_off` empty state (`t.noResults`) (source: pkg:src/components/MMapSearch.vue:133-149).
- Result pin (`marker`, default `true`): renders an `<MMapMarker :lng-lat="picked.lngLat" />` once a result is selected until cleared (source: pkg:src/components/MMapSearch.vue:34-35; pkg:src/components/MMapSearch.vue:152).

## Behavior

- Submits on form submit (Enter) by default; when `instant` is `true`, input changes schedule `search()` after a 350ms debounce (kept off by default because Nominatim's public usage policy forbids search-as-you-type and limits traffic to 1 request/second) (source: pkg:src/components/MMapSearch.vue:36-37; pkg:src/components/MMapSearch.vue:78-85; pkg:src/composables/mapSearch.ts:30-33; pkg:src/__tests__/MMapTools.test.ts:199-208).
- Request cancellation: every new search aborts the previous `AbortController`, clears `loading` only if the latest controller is still active, and aborts on `clear()` or `onBeforeUnmount` (source: pkg:src/components/MMapSearch.vue:57-76; pkg:src/components/MMapSearch.vue:96-110).
- Picking a result closes the list, stores `picked`, calls `map.fitBounds([[west, south], [east, north]], { padding: 48, maxZoom: props.zoom })` when `result.bbox` has non-zero width (otherwise `map.flyTo({ center: result.lngLat, zoom: props.zoom })`, default `17`), and emits `select(result)` (source: pkg:src/components/MMapSearch.vue:87-94; pkg:src/__tests__/MMapTools.test.ts:210-219).
- `nominatimProvider(options)` supports `url`, `limit` (`6`), `language` (defaults to `<html lang>`), `countryCodes`, `viewbox`, and `bounded`, parsing Nominatim's `[south, north, west, east]` `boundingbox` into `[west, south, east, north]` `bbox` (source: pkg:src/composables/mapSearch.ts:16-55; pkg:src/__tests__/MMapTools.test.ts:221-233).

## Styling

- Uses `MCard` (elevated variant), `MList`, `MListItem`, `MSpinner`, and `MIconButton` so colors, borders, and typography follow the active M3 palette and dark mode automatically (source: pkg:src/components/MMapSearch.vue:125-154).
- Width is constrained to `w-80 max-w-[calc(100vw-5rem)]` to leave room for opposite-corner controls on phones (source: pkg:src/components/MMapSearch.vue:125).

## Accessibility

- Uses `<form role="search">`, an input of type search, `enterkeyhint="search"`, and explicit `aria-label` (`placeholder ?? t.mapSearchPlaces`) on the `<input>` (source: pkg:src/components/MMapSearch.vue:118-129).
- Result rows use clickable `MListItem` buttons, and the clear button carries `t.clearSearch` as its `label` (source: pkg:src/components/MMapSearch.vue:131-143).

## SSR / Nuxt

- Must be placed inside `<MMap>`: `MMapSearch` calls `useMap()` without arguments, which throws outside `<MMap>`, while inside `<MMap>` it never mounts on the server because `<MMap>` gates its slot on a v-if over the map instance (source: pkg:src/components/MMapSearch.vue:45; pkg:src/components/MMap.vue:396; pkg:src/composables/useMap.ts:98-100).
- Nuxt auto-imports `<MMapSearch>` when `maplibre-gl` is installed; helper functions like `nominatimProvider()` are not `use*` composables so they must still be imported explicitly from `@m3ui-vue/m3ui-vue/map` when customized (source: nuxt:dist/module.mjs:15; nuxt:dist/module.mjs:56-69).

## Examples

### Minimal

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapSearch } from '@m3ui-vue/m3ui-vue/map'
</script>

<template>
  <MMap map-style="https://demotiles.maplibre.org/style.json" :center="[21.01, 52.23]" :zoom="11" class="h-96 w-full">
    <MMapSearch />
  </MMap>
</template>
```

### Typical: Polish Nominatim search restricted to Poland

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapSearch, nominatimProvider, type MapSearchResult } from '@m3ui-vue/m3ui-vue/map'

const provider = nominatimProvider({
  countryCodes: ['pl'],
  language: 'pl',
  limit: 5,
})
const lastPicked = ref<MapSearchResult | null>(null)
</script>

<template>
  <div class="flex flex-col gap-2">
    <MMap map-style="https://demotiles.maplibre.org/style.json" :center="[19.145, 51.919]" :zoom="6" class="h-[440px] w-full rounded-2xl">
      <MMapSearch
        :provider="provider"
        placeholder="Szukaj adresu w Polsce"
        :zoom="15"
        @select="(place) => { lastPicked = place }"
      />
    </MMap>
    <p v-if="lastPicked" class="text-body-small text-on-surface-variant">
      Wybrano: {{ lastPicked.label }}
    </p>
  </div>
</template>
```

### Advanced: custom instant warehouse/hub search provider

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapSearch, type MapSearchProvider, type MapSearchResult } from '@m3ui-vue/m3ui-vue/map'

const hubs: MapSearchResult[] = [
  { label: 'Hub Warszawa Centralny', lngLat: [21.0122, 52.2297], type: 'building' },
  { label: 'Hub Poznań Zachód', lngLat: [16.9252, 52.4064], type: 'building' },
  { label: 'Port Gdańsk Terminal', lngLat: [18.6466, 54.352], type: 'administrative' },
]

const hubProvider: MapSearchProvider = async (query, signal) => {
  if (signal.aborted) return []
  const q = query.toLowerCase()
  return hubs.filter((h) => h.label.toLowerCase().includes(q))
}

const pickedName = ref('')
</script>

<template>
  <MMap map-style="https://demotiles.maplibre.org/style.json" :center="[19.5, 52.5]" :zoom="6" class="h-[440px] w-full rounded-2xl">
    <MMapSearch
      :provider="hubProvider"
      position="top-left"
      placeholder="Szukaj magazynu lub portu"
      instant
      :marker="true"
      @select="(r) => { pickedName = r.label }"
    />
  </MMap>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { nominatimProvider } from '@m3ui-vue/m3ui-vue/map'

const plProvider = nominatimProvider({ countryCodes: ['pl'], language: 'pl' })
</script>

<template>
  <MMap map-style="https://demotiles.maplibre.org/style.json" :center="[21.01, 52.23]" :zoom="11" class="h-96 w-full rounded-2xl">
    <MMapSearch :provider="plProvider" placeholder="Wpisz adres i naciśnij Enter" />
  </MMap>
</template>
```

## Pitfalls

- **Do not enable `instant` with the default public Nominatim server**: OpenStreetMap's public Nominatim instance enforces a strict 1 request/second policy and prohibits search-as-you-type; keep `:instant="false"` (default) unless using your own geocoder (source: pkg:src/components/MMapSearch.vue:36-37; pkg:src/composables/mapSearch.ts:30-33).
- **Provider errors are swallowed as empty results**: if `provider` rejects (for non-abort errors such as HTTP 429 or network failure), `MMapSearch` sets `results = []` and displays the "No results" empty state rather than surfacing an error message (source: pkg:src/components/MMapSearch.vue:65-75).
- **`class`/`style` on `<MMapSearch>` do nothing visible**: there is no `inheritAttrs: false`, so attrs fall through to the root `div.hidden`, while the visible card lives in the `MMapControl` that MapLibre moves into the corner. The card is fixed at `w-80 max-w-[calc(100vw-5rem)]` and cannot be resized from outside (source: pkg:src/components/MMapSearch.vue:115-117).
- **The results list does not close by itself**: there is no Escape or outside-press handler (the `MMapControl` outside-press logic only runs for a panel slot). The list closes on pick, on clear, and reopens on input focus only when a search has run and nothing is picked; typing without `instant` does not reopen it until Enter (source: pkg:src/components/MMapSearch.vue:78-94; pkg:src/components/MMapSearch.vue:128; pkg:src/components/MMapSearch.vue:133).
- **Results are keyed by index and have no arrow-key navigation**: each row is a Tab stop; rows show only `r.label` (source: pkg:src/components/MMapSearch.vue:134-143).
- **Client-only**: it mounts after the map's `load`, so nothing is rendered on the server (source: pkg:src/components/MMap.vue:396).
- **Must sit inside `<MMap>`**: rendering `MMapSearch` outside `<MMap>` throws from `useMap()` (source: pkg:src/components/MMapSearch.vue:45; pkg:src/composables/useMap.ts:100).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/map/MMapSearch.vue and https://m3ui.dev/components/map/mmapsearch
- Used by example app: `orvian` (https://m3ui.dev/examples/orvian)
