---
name: MAddressField
category: undocumented
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.6.1"
ssr: ok
peerDependencies: [maplibre-gl]
nuxt: { autoImport: true, name: MAddressField }
related: [MMapSearch, MTextField, MForm]
keywords: [address, geocode, geocoding, search, place, nominatim, autocomplete, adres, geokodowanie, wyszukiwanie adresu, miejsce, formularz adresowy]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
---

## Summary

`MAddressField` is an address search field for forms — no map required. It looks places up through a `MapSearchProvider` (OpenStreetMap's Nominatim by default, or any custom function) and shows results under the field to pick one. The picked place (`{ label, lngLat, bbox, type }`) is the `v-model`; editing the text afterwards clears it. Enter searches in default mode; `instant` mode searches while typing (debounced, for providers that allow it — Nominatim's public server does not). Arrow keys move through results, Enter picks, Escape closes. Available from the `/map` entry point (source: pkg:dist/api.json).

## Usage

### When to use

- Address or location fields in any form: delivery address, branch lookup, geofence setup.
- When you need geocoded coordinates from a typed address without showing a map.

### When not to use

- When the user must visually select a location on a map: combine with `MMap` + `MMapSearch`.
- When your data is a fixed list of locations: use `MAutocomplete` with a static list.

## Behavior
**`modelValue`** (`MapSearchResult | null`): the picked place, or `null`.

**`provider`** (`MapSearchProvider`): search backend. Defaults to Nominatim. Use `nominatimProvider({ url, params })` or write your own `(query, signal) => Promise<MapSearchResult[]>`.

**`instant`** (`boolean`, default `false`): search while typing (debounced). Do not use with Nominatim's public server (rate-limited).

**`debounce`** (`number`, default `400`): debounce delay for `instant` mode, in ms.

**`minLength`** (`number`, default `3`): minimum characters before searching.

Supports `MForm` integration via `name`, `rules`, `validateOn`, `validateDebounce`, `required`.

Exposed: `search()`, `clear()`, `focus()`, `validate()`, `resetValidation()`.

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAddressField, type MapSearchResult } from '@m3ui-vue/m3ui-vue/map'

const address = ref<MapSearchResult | null>(null)
</script>

<template>
  <MAddressField
    v-model="address"
    label="Delivery address"
    variant="outlined"
  />
  <p v-if="address">
    {{ address.label }} — {{ address.lngLat }}
  </p>
</template>
```


### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
import type { MapSearchResult } from '@m3ui-vue/m3ui-vue/map'
const address = ref<MapSearchResult | null>(null)
</script>
<template>
  <MAddressField v-model="address" label="Shipping address" />
</template>
```


### Pre-filled and disabled

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAddressField, type MapSearchResult } from '@m3ui-vue/m3ui-vue/map'

const address = ref<MapSearchResult | null>({
  label: '1600 Pennsylvania Ave NW, Washington, DC',
  lngLat: [-77.0365, 38.8977],
})
</script>
<template>
  <MAddressField v-model="address" label="Delivery address" disabled />
</template>
```

## Pitfalls
- Import from `@m3ui-vue/m3ui-vue/map`, not from the main entry point.
- Nominatim's public server enforces a 1 request/second rate limit and forbids `instant` mode. For production use, self-host or use a paid provider (Photon, Maptiler, Geoapify).
- `lngLat` is `[longitude, latitude]` — longitude first, matching GeoJSON convention and MapLibre's API.

## Demo

Component added in a recent release; demo page not yet available on m3ui.dev.
