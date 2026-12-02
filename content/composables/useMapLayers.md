---
name: useMapLayers
kind: composable
entry: "@m3ui-vue/m3ui-vue/map"
nuxt: { autoImport: true, name: useM3MapLayers }
ssr: caveats
since: "1.0.3"
related: [MMap, MMapLayers, MMapBaseLayers, useMap, useMapFilter, orvianAdapter, genericAdapter]
keywords: [map layers, layer list, layer panel, layer visibility, layer opacity, base layer, base map switcher, layer groups, toggle layer, basemap, warstwy mapy, lista warstw, widoczność warstwy, przezroczystość, mapa bazowa, przełącznik mapy, grupy warstw, panel warstw]
sources:
  - "pkg:src/composables/useMapLayers.ts"
  - "pkg:src/composables/useMap.ts"
  - "pkg:src/composables/mapAdapters.ts"
  - "pkg:src/components/MMap.vue"
  - "pkg:src/__tests__/MMapLayers.test.ts"
  - "pkg:src/map.ts"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/composables/useMapLayers.vue"
  - "https://m3ui.dev/composables/usemaplayers.md"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

Reads the layers of the enclosing `MMap` as its `adapter` describes them and gives you state and setters for visibility, opacity, groups and base layers, shared with every other component of that map (`MMapLayers` and `MMapBaseLayers` are built on it) (source: pkg:src/composables/useMapLayers.ts:46-55; pkg:src/composables/useMapLayers.ts:112-127).

## Usage

- Use it for a layer panel or a base layer switcher of your own, when `MMapLayers` / `MMapBaseLayers` do not fit your layout (source: pkg:src/composables/useMapLayers.ts:46-51).
- It needs an `adapter` on `MMap` (`genericAdapter` or `orvianAdapter()`); without one `model` is `undefined` and `layers` is empty (source: pkg:src/composables/useMapLayers.ts:57; pkg:src/composables/useMapLayers.ts:113; pkg:src/components/MMap.vue:121-126).
- Inside `MMap` call it with no argument. Beside the map pass its template ref (or a getter), as with `useMap`; it throws with neither (source: pkg:src/composables/useMapLayers.ts:52-54; pkg:src/__tests__/MMapLayers.test.ts:192-234).
- Changes go to the MapLibre map and to the shared state, so every panel using the same map stays in sync (source: pkg:src/composables/useMapLayers.ts:64-69; pkg:src/composables/useMapLayers.ts:20-24).

## Returns

| Field | Meaning |
|---|---|
| `model` | Adapter's `MapLayerModel` (title, groups, layers) or `undefined` without an adapter (source: pkg:src/composables/useMapLayers.ts:113) |
| `layers` | All layers of the model, in style order (bottom to top), listed or not (source: pkg:src/composables/useMapLayers.ts:57; pkg:src/composables/mapAdapters.ts:43-50) |
| `isVisible(id)` / `setVisible(id, v)` / `toggle(id)` | Visibility; a layer with no recorded state counts as visible; `setVisible` applies to the layer's `children` too (source: pkg:src/composables/useMapLayers.ts:60-73) |
| `opacityOf(id)` / `setOpacity(id, n)` | Opacity 0 to 1, default 1; applied to the layer type's opacity paint properties and to `children` (source: pkg:src/composables/useMapLayers.ts:75-85) |
| `layersOf(group)` | Listed layers of a group, or the ungrouped ones with `null` (source: pkg:src/composables/useMapLayers.ts:87-90) |
| `groupState(group)` | `'visible'`, `'hidden'` or `'partial'` (source: pkg:src/composables/useMapLayers.ts:92-97) |
| `setGroupVisible(group, v)` | Sets every listed layer of the group (source: pkg:src/composables/useMapLayers.ts:99-101) |
| `baseLayers` / `baseLayer` / `setBaseLayer(id)` | Layers flagged `base`; the visible one's id or `null`; show one only, `null` hides all (source: pkg:src/composables/useMapLayers.ts:103-110) |

## Lifecycle and SSR

- Safe to call during setup: all fields are computed over `MMap`'s context, and the map itself is created only in the browser, so on the server there are no layers (source: pkg:src/composables/useMapLayers.ts:55-58; pkg:src/components/MMap.vue:282-285).
- Visibility and opacity are read from the map on every `style.load` (`readLayerState`), so a style switch resets the panel to what the new style says (source: pkg:src/composables/useMapLayers.ts:31-44; pkg:src/components/MMap.vue:121-126).
- No listeners to clean up: it holds only computed values and writes to the map on demand (inferred from source: pkg:src/composables/useMapLayers.ts:52-128).
- Nuxt: auto-imported as `useM3MapLayers` when `maplibre-gl` is installed (source: nuxt:dist/module.mjs:64-69).

## Behavior

- Opacity is applied per layer type: fill `fill-opacity`, line `line-opacity`, circle `circle-opacity` and `circle-stroke-opacity`, symbol `icon-opacity` and `text-opacity`, raster, heatmap and fill-extrusion their own. Other types (such as `background`) get no paint change, only the stored value (source: pkg:src/composables/useMapLayers.ts:9-18; pkg:src/composables/useMapLayers.ts:79-85; pkg:src/__tests__/MMapLayers.test.ts:127-137).
- The initial opacity is read from the first opacity paint property of the type, if it is a number; otherwise 1. An expression-valued paint therefore shows as 1 (source: pkg:src/composables/useMapLayers.ts:37-40).
- `layersOf(null)` returns listed layers that have no group or whose group is not in `model.groups` (source: pkg:src/composables/useMapLayers.ts:88-90; pkg:src/__tests__/MMapLayers.test.ts:139-148).
- `groupState` looks only at listed layers of the group; a group with no listed layers reports `'hidden'` (source: pkg:src/composables/useMapLayers.ts:92-97).
- `setBaseLayer(id)` sets every base layer's visibility to `layer.id === id`, so exactly one is shown, or none for `null` (source: pkg:src/composables/useMapLayers.ts:107-110; pkg:src/__tests__/MMapLayers.test.ts:150-159).
- Which layers are listed, grouped, base or have `children` is decided by the adapter, not by this composable (source: pkg:src/composables/mapAdapters.ts:18-40).

## Examples

### Minimal: toggle one layer

```vue
<script setup lang="ts">
import { useMapLayers } from '@m3ui-vue/m3ui-vue/map'

// Rendered inside <MMap :adapter="genericAdapter">
const { isVisible, toggle } = useMapLayers()
</script>

<template>
  <button type="button" @click="toggle('parcels-fill')">
    {{ isVisible('parcels-fill') ? 'Ukryj działki' : 'Pokaż działki' }}
  </button>
</template>
```

Where it is mounted:

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapControl, genericAdapter } from '@m3ui-vue/m3ui-vue/map'
import ParcelsToggle from './ParcelsToggle.vue'
</script>

<template>
  <MMap map-style="https://tiles.example.test/style.json" :adapter="genericAdapter" class="h-96">
    <MMapControl position="top-left"><ParcelsToggle /></MMapControl>
  </MMap>
</template>
```

### Typical: a layer list with opacity sliders

```vue
<script setup lang="ts">
import { MSwitch, MSlider } from '@m3ui-vue/m3ui-vue'
import { useMapLayers } from '@m3ui-vue/m3ui-vue/map'

const { layers, isVisible, setVisible, opacityOf, setOpacity } = useMapLayers()
</script>

<template>
  <ul class="flex flex-col gap-3 p-4">
    <li v-for="layer in layers.filter((l) => l.listed)" :key="layer.id" class="flex flex-col gap-1">
      <MSwitch
        :model-value="isVisible(layer.id)"
        :label="layer.title"
        @update:model-value="(v: boolean) => setVisible(layer.id, v)"
      />
      <MSlider
        :model-value="opacityOf(layer.id)"
        :min="0"
        :max="1"
        :step="0.05"
        :disabled="!isVisible(layer.id)"
        @update:model-value="(v) => setOpacity(layer.id, Array.isArray(v) ? v[0]! : v)"
      />
    </li>
  </ul>
</template>
```

### Advanced: groups and a base layer switcher beside the map

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MButton, MRadioGroup, MCheckbox } from '@m3ui-vue/m3ui-vue'
import { useMapLayers, type MapSource } from '@m3ui-vue/m3ui-vue/map'

const props = defineProps<{ map: MapSource }>()
const { model, layersOf, groupState, setGroupVisible, baseLayers, baseLayer, setBaseLayer } = useMapLayers(() => props.map)

const baseOptions = computed(() => baseLayers.value.map((b) => ({ label: b.title, value: b.id })))
</script>

<template>
  <div class="flex flex-col gap-4 p-4">
    <MRadioGroup
      :model-value="baseLayer"
      :options="baseOptions"
      label="Mapa bazowa"
      @update:model-value="(v) => setBaseLayer(v as string)"
    />

    <section v-for="g in model?.groups ?? []" :key="g.name">
      <MCheckbox
        :model-value="groupState(g.name) === 'visible'"
        :indeterminate="groupState(g.name) === 'partial'"
        :label="`${g.title} (${layersOf(g.name).length})`"
        @update:model-value="(v: boolean) => setGroupVisible(g.name, v)"
      />
    </section>

    <MButton variant="text" @click="setBaseLayer(null)">Bez mapy bazowej</MButton>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const { layers, isVisible, toggle } = useM3MapLayers()
</script>

<template>
  <ul>
    <li v-for="l in layers.filter((x) => x.listed)" :key="l.id">
      <button type="button" @click="toggle(l.id)">{{ l.title }}: {{ isVisible(l.id) ? 'on' : 'off' }}</button>
    </li>
  </ul>
</template>
```

## Pitfalls

- Without an `adapter` on `MMap` there is nothing to list: `layers` is empty and `model` is `undefined` (source: pkg:src/composables/useMapLayers.ts:113; pkg:src/components/MMap.vue:121-126).
- `genericAdapter` marks no layer as a base layer, so `baseLayers` is empty with it; use `orvianAdapter()` or your own adapter for base layers (source: pkg:src/composables/mapAdapters.ts:65-82).
- Only the `OPACITY` types respond to `setOpacity`; on a `background` layer the stored number changes but the map does not (source: pkg:src/composables/useMapLayers.ts:9-18; pkg:src/composables/useMapLayers.ts:79-85).
- `isVisible` returns `true` for an id unknown to the state, including a layer that does not exist in the style (source: pkg:src/composables/useMapLayers.ts:60-62).
- Calls before the map exists only update the stored state; the map is touched only when `map.value` has the layer (source: pkg:src/composables/useMapLayers.ts:64-69).
- `setVisible` / `setOpacity` write to `state` even for an id that has no layer in the style, so `isVisible` then returns that value although nothing changed on the map; and the whole state is replaced from the map on the next `style.load` (source: pkg:src/composables/useMapLayers.ts:64-69; pkg:src/composables/useMapLayers.ts:42-43).
- Throws outside `MMap` when no map is passed (source: pkg:src/composables/useMapLayers.ts:54).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/composables/useMapLayers.vue ; site: https://m3ui.dev/composables/usemaplayers.
- Example app: `orvian` (https://m3ui.dev/examples/orvian).
