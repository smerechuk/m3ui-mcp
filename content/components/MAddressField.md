---
name: MAddressField
category: map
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
  - "pkg:src/components/MAddressField.vue:1-338"
  - "pkg:src/composables/mapSearch.ts:13-50"
  - "nuxt:dist/module.mjs:1-128"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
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

## Styling

- **Root and attrs**: the component is a fragment: a field wrapper `<div ref="wrapEl">` (with `inheritAttrs: false` and the `$attrs` binding, so `class`/`style` land on this wrapper around the `MTextField`) plus a `<Teleport to="body">` result list. The list is `fixed z-500 max-h-72 overflow-auto rounded-xs bg-surface-container shadow-elevation-2`, as wide as the field, placed under it or above when there is no room, and repositioned by `useFollowAnchor` (source: pkg:src/components/MAddressField.vue:27-28; pkg:src/components/MAddressField.vue:226-235; pkg:src/components/MAddressField.vue:276-306).

## Accessibility

- The inner `<input>` is turned into an ARIA combobox on the client (`role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `enterkeyhint="search"`) by a `watchEffect`; the list is `role="listbox"` with `role="option"` items and `aria-selected`; options pick on `mousedown.prevent` so the field keeps focus (source: pkg:src/components/MAddressField.vue:238-248; pkg:src/components/MAddressField.vue:299-326).

## SSR / Nuxt

- SSR-safe: no `window`/`document` access at setup (`window.innerHeight` is read only when the list is positioned), the `Teleport` content is behind a `v-if` on `visible` (false on the server), and the ARIA combobox attributes are added by a client-side `watchEffect` once the input exists, so they are absent from the SSR HTML (source: pkg:src/components/MAddressField.vue:223; pkg:src/components/MAddressField.vue:231; pkg:src/components/MAddressField.vue:238-248).
- **No `maplibre-gl` needed at runtime**: `MAddressField` imports no MapLibre code (it needs no `MMap`), and `nominatimProvider` is a plain `fetch`. The `maplibre-gl` peer in the frontmatter exists only because it ships from the `/map` entry: `@m3ui-vue/nuxt` registers every `/map` component (including this one) only when `maplibre-gl` is resolvable, so a Nuxt app without MapLibre will not auto-import `<MAddressField>`; import it explicitly from `@m3ui-vue/m3ui-vue/map` there (source: pkg:src/components/MAddressField.vue:14-25; nuxt:dist/module.mjs:15; nuxt:dist/module.mjs:51-61).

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
- **Search errors are swallowed**: a failing provider (network error, non-2xx `Nominatim: <status>`) sets empty results and the list shows the localized "no places" message; no error event is emitted. An aborted search (typing again) is ignored (source: pkg:src/components/MAddressField.vue:130-151; pkg:src/composables/mapSearch.ts:42-43).
- **Result language follows `<html lang>`**: `nominatimProvider()` sends `accept-language` from `document.documentElement.lang` unless `language` is given, and the default is read inside the provider call, so it works under SSR but depends on the client document (source: pkg:src/composables/mapSearch.ts:21-22; pkg:src/composables/mapSearch.ts:37-38).
- **Typing clears the model**: any edit after a pick emits `update:modelValue` with `null`; `rules` run on the picked place (null until one is picked), and the inner `MTextField` is isolated from the surrounding `MForm` (`provide(FORM_KEY, null)`) so the form validates `MAddressField` itself, not the text (source: pkg:src/components/MAddressField.vue:54-55; pkg:src/components/MAddressField.vue:112; pkg:src/components/MAddressField.vue:153-160).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/map/MAddressField.vue and https://m3ui.dev/components/map/maddressfield