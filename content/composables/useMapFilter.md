---
name: useMapFilter
kind: composable
entry: "@m3ui-vue/m3ui-vue/map"
nuxt: { autoImport: true, name: useM3MapFilter }
ssr: caveats
since: "1.0.3"
related: [MMap, MMapFilter, useMap, useMapLayers]
keywords: [map filter, layer filter, setfilter, filter expression, range slider filter, date filter, distinct values, querysourcefeatures, restore style filter, filtr mapy, filtr warstwy, wyrażenie filtru, suwak zakresu, filtr dat, unikalne wartości, przywróć filtr stylu]
sources:
  - "pkg:src/composables/useMapFilter.ts"
  - "pkg:src/composables/useMap.ts"
  - "pkg:src/components/MMapFilter.vue"
  - "pkg:src/__tests__/MMapTools.test.ts"
  - "pkg:src/__tests__/MMapLayers.test.ts"
  - "pkg:src/map.ts"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/composables/useMapFilter.vue"
  - "https://m3ui.dev/composables/usemapfilter.md"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

Filters for the layers of the enclosing `MMap`, on top of the filter the layer's style already has: `setFilter(layer, expression)` combines both, `setFilter(layer, null)` brings the style's own back, and `valuesOf(layer, property)` lists the distinct values the loaded features carry (source: pkg:src/composables/useMapFilter.ts:8-46).

## Usage

- Use it for filters of your own (a range slider, a date, a text search); `MMapFilter` (chips for values of one property) is built on it (source: pkg:src/composables/useMapFilter.ts:8-13).
- Inside `MMap` call it with no argument; beside the map pass the template ref or a getter, as with `useMap`. It throws if it has neither (source: pkg:src/composables/useMapFilter.ts:14-16; pkg:src/__tests__/MMapLayers.test.ts:192-228).
- The expression is a MapLibre filter (`FilterSpecification`), for example `['>=', ['get', 'area'], 500]` (source: pkg:src/composables/useMapFilter.ts:18).

## Returns

| Field | Meaning |
|---|---|
| `setFilter(layerId, filter)` | Applies `filter` together with the layer's original filter; `null` restores the original; silently does nothing if the map or the layer does not exist yet (source: pkg:src/composables/useMapFilter.ts:18-26) |
| `valuesOf(layerId, property)` | Sorted distinct string and number values of `property` among the layer's features that are loaded in the map; `[]` without a map or source (source: pkg:src/composables/useMapFilter.ts:28-43) |

## Lifecycle and SSR

- Everything happens on demand through the `Map`, which exists only in the browser; on the server `setFilter` returns early and `valuesOf` returns `[]` (source: pkg:src/composables/useMapFilter.ts:19-20; pkg:src/composables/useMapFilter.ts:35).
- The original filter of each layer is remembered per map in a module-level `WeakMap`, so nothing leaks when the map is destroyed (source: pkg:src/composables/useMapFilter.ts:5-6).
- Nuxt: auto-imported as `useM3MapFilter` when `maplibre-gl` is installed (source: nuxt:dist/module.mjs:64-69).

## Behavior

- On the first `setFilter` for a layer its current filter (`map.getFilter`) is saved as the original; later calls combine against that saved value, not the current one, so successive filters replace each other instead of piling up (source: pkg:src/composables/useMapFilter.ts:21-24).
- With an original filter the result is `['all', original, filter]`; without one it is `filter` alone; with `null` the original is put back (or `null` to clear when there was none) (source: pkg:src/composables/useMapFilter.ts:25).
- The test: a layer with `['==', ['get', 'open'], true]` and a chip selection gives `['all', original, ['in', ['get', 'kind'], ['literal', ['Market']]]]`, and deselecting returns exactly the original (source: pkg:src/__tests__/MMapTools.test.ts:185-196).
- `valuesOf` reads `querySourceFeatures`, so for vector tiles only the tiles in view count; values appear as the map loads more (source: pkg:src/composables/useMapFilter.ts:28-37).
- Values that are neither string nor number (booleans, objects, null) are skipped; numbers sort numerically only when both compared values are numbers, otherwise as strings with `localeCompare` (source: pkg:src/composables/useMapFilter.ts:38-42).
- Filtering a layer does not hide its `children`; call `setFilter` for each layer you want filtered (inferred from source: pkg:src/composables/useMapFilter.ts:18-26).

## Examples

### Minimal: show only large parcels

```vue
<script setup lang="ts">
import { useMapFilter } from '@m3ui-vue/m3ui-vue/map'

// Rendered inside <MMap>
const { setFilter } = useMapFilter()

function onlyLarge() {
  setFilter('parcels-fill', ['>=', ['get', 'area'], 1000])
}
function reset() {
  setFilter('parcels-fill', null)
}
</script>

<template>
  <button type="button" @click="onlyLarge">Duże działki</button>
  <button type="button" @click="reset">Wszystkie</button>
</template>
```

### Typical: a range slider that filters a layer

```vue
<script setup lang="ts">
import { ref, watch } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'
import { useMapFilter } from '@m3ui-vue/m3ui-vue/map'

const { setFilter } = useMapFilter()
const range = ref<[number, number]>([0, 5000])

watch(range, ([min, max]) => {
  setFilter('parcels-fill', ['all', ['>=', ['get', 'area'], min], ['<=', ['get', 'area'], max]])
})
</script>

<template>
  <MSlider v-model="range" variant="range" label="Powierzchnia (m²)" :min="0" :max="5000" :step="50" show-value />
</template>
```

### Advanced: a panel beside the map with values read from the loaded features

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MChip } from '@m3ui-vue/m3ui-vue'
import { useMap, useMapFilter, type MapSource } from '@m3ui-vue/m3ui-vue/map'

const props = defineProps<{ map: MapSource }>()
const { setFilter, valuesOf } = useMapFilter(() => props.map)
const { onReady, on } = useMap(() => props.map)

const options = ref<(string | number)[]>([])
const chosen = ref<string | number | null>(null)

function refresh() {
  options.value = valuesOf('parcels-fill', 'zone')
}

onReady(refresh)
// New tiles bring new values
on('idle', refresh)

function choose(value: string | number | null) {
  chosen.value = value
  setFilter('parcels-fill', value === null ? null : ['==', ['get', 'zone'], value])
}
</script>

<template>
  <div class="flex flex-wrap gap-2 p-4">
    <MChip v-for="v in options" :key="v" type="filter" :selected="chosen === v" @click="choose(chosen === v ? null : v)">
      {{ v }}
    </MChip>
    <MButton variant="text" @click="choose(null)">Wyczyść</MButton>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const { setFilter } = useM3MapFilter()
function show(kind: string) {
  setFilter('places', ['==', ['get', 'kind'], kind])
}
</script>

<template>
  <button type="button" @click="show('cafe')">Kawiarnie</button>
</template>
```

## Pitfalls

- It is not a replacement for the style's filters; it adds to them. To change a layer's own filter permanently use MapLibre's `map.setFilter` through `useMap`, knowing that the saved original will then be stale (inferred from source: pkg:src/composables/useMapFilter.ts:21-25).
- A layer missing at the moment of the call is ignored: call it after `onReady`, and again after a style change if the layer is added later (source: pkg:src/composables/useMapFilter.ts:19-20).
- The filter is applied to the live style, not remembered by `MMap`; after a style switch that rebuilds the layer, apply it again (watch `styleVersion` of `useMap`) (inferred from source: pkg:src/composables/useMapFilter.ts:18-26; pkg:src/composables/useMap.ts:32-33).
- `valuesOf` is empty before tiles load and for a layer whose source has no `source` (such as a background); do not cache the first answer (source: pkg:src/composables/useMapFilter.ts:34-37).
- The saved original filter is kept per map and per layer id for as long as the `Map` lives (it is never refreshed). After a `mapStyle` switch the layer id may carry a different filter in the new style, yet `setFilter(id, null)` still restores the filter of the first style and a combined filter is built on it. The saved value is only dropped when the map is destroyed (source: pkg:src/composables/useMapFilter.ts:6; pkg:src/composables/useMapFilter.ts:21-25).
- `setFilter` does not touch `children` of the adapter's layer model, and it only reads the live layer: it needs the layer to exist, so wait for `onReady` and for `styleVersion` after a style change (source: pkg:src/composables/useMapFilter.ts:19-20).
- Throws outside `MMap` with no map given (source: pkg:src/composables/useMapFilter.ts:16).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/composables/useMapFilter.vue ; site: https://m3ui.dev/composables/usemapfilter.
