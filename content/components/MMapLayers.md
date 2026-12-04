---
name: MMapLayers
category: map
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.0.3"
ssr: caveats
peerDependencies:
  - maplibre-gl
nuxt: { autoImport: true, name: MMapLayers }
related: [MMap, MMapBaseLayers, MMapControl, MMapFilter, MMapIdentify, useMapLayers, genericAdapter, orvianAdapter]
keywords: [map layers, layer list, layer switcher, opacity, legend, groups, visibility, warstwy mapy, lista warstw, przezroczystość, legenda, widoczność]
sources:
  - "pkg:src/components/MMap.vue:122-125"
  - "pkg:src/components/MMap.vue:396"
  - "pkg:src/composables/useMap.ts:58-80"
  - "pkg:src/components/MMapLayers.vue:1-115"
  - "pkg:src/components/_MMapLayerItem.vue:1-77"
  - "pkg:src/composables/useMapLayers.ts:52-128"
  - "pkg:src/composables/mapAdapters.ts:17-150"
  - "pkg:src/composables/useLocale.ts:240-246"
  - "pkg:src/__tests__/MMapLayers.test.ts:161-177"
  - "pkg:src/__tests__/MMapLayers.test.ts:192-228"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:15"
  - "nuxt:dist/module.mjs:56-61"
  - "lib@63e26b0:CHANGELOG.md:476"
  - "lib@63e26b0:CHANGELOG.md:594"
  - "docs@a6d865f:src/pages/components/map/MMapLayers.vue"
  - "docs@a6d865f:src/examples/registry.ts:126"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MMapLayers` renders the layer management UI for an `MMap` configured with an `adapter`, including a live title search field, collapsible layer groups with visible/total badges and three-state (`visible`, `partial`, `hidden`) toggles, per-layer visibility and child-layer propagation, opacity sliders, descriptions, legend images, download links, and an `#actions` slot, working either inside `<MMap>` or in an external panel via `map` (source: pkg:src/components/MMapLayers.vue:3-10; pkg:src/components/MMapLayers.vue:20-108; pkg:src/components/_MMapLayerItem.vue:17-76).

## Usage

### When to use

- Giving users a ready-made layer drawer inside an `MWindow`, `MSideSheet`, `MBottomSheet`, the panel slot of `MMapControl`, or a sidebar layout next to the map (via the `map` prop) (source: pkg:src/components/MMapLayers.vue:5-7; pkg:src/__tests__/MMapLayers.test.ts:192-228).
- Controlling style layers defined through `genericAdapter`, `orvianAdapter()`, or a custom `MapAdapter` (including `children` layers, descriptions, legends, and download links) (source: pkg:src/components/MMapLayers.vue:33; pkg:src/composables/mapAdapters.ts:18-40).

### When not to use

- Switching exclusive raster base maps: use `MMapBaseLayers`.
- Filtering features inside a layer by attribute values: use `MMapFilter` or `useMapFilter()`.
- Maps without an `adapter` on `MMap`: `model` stays `undefined`, so `MMapLayers` displays only the empty state (source: pkg:src/components/MMap.vue:122-125; pkg:src/components/MMapLayers.vue:38-43; pkg:src/components/MMapLayers.vue:102-107).

## Anatomy and variants

- Search field (`search`, default `true`): renders an outlined, clearable `MTextField` with a leading `search` icon and localized `t.mapSearchLayers` label; filters layer titles case-insensitively without hiding group counts (source: pkg:src/components/MMapLayers.vue:22-23; pkg:src/components/MMapLayers.vue:35-43; pkg:src/components/MMapLayers.vue:65).
- Group rows: each `model.groups` entry with at least one matching listed layer renders a header row with a circular group visibility toggle button (`bg-primary-container` for `visible`, `bg-secondary-container` for `partial`, `bg-on-surface/8` for `hidden`), group `title`, `visible/total` pill badge (counting all listed layers in `group.all`), and rotating `expand_more` chevron; `collapsed` (default `false`) flips initial group expansion (source: pkg:src/components/MMapLayers.vue:24-25; pkg:src/components/MMapLayers.vue:38-52; pkg:src/components/MMapLayers.vue:67-86).
- Ungrouped layers (`layersOf(null)`): layers with `listed: true` whose `group` is unset or does not match any `model.groups` entry render directly below grouped sections (source: pkg:src/components/MMapLayers.vue:43; pkg:src/components/MMapLayers.vue:96-100; pkg:src/composables/useMapLayers.ts:88-90).
- Layer cards (one per listed layer): feature a left 4px status bar (`bg-primary` when visible, `bg-outline-variant` when hidden), visibility toggle button, title + collapsed subtitle description, opacity percentage pill (shown when visible and `opacity < 1`), and an expandable body containing full description, `MSlider` (0–1, step `0.01`) for opacity, lazy-loaded `<img>` legend, download `<a>` link (`t.mapDownload`), and the `#actions` slot (`{ layer, visible }`) (source: pkg:src/components/_MMapLayerItem.vue:17-75).
- Empty state: displays a `layers_clear` icon and `t.mapNoLayers` when no groups or ungrouped layers match (source: pkg:src/components/MMapLayers.vue:102-107).

## Behavior

- Calls `useMapLayers(() => props.map)` so state (`isVisible`, `toggle`, `opacityOf`, `setOpacity`, `groupState`, `setGroupVisible`) synchronizes live across every `MMapLayers`, `MMapBaseLayers`, and `useMapLayers()` instance attached to the same `MMap` (source: pkg:src/components/MMapLayers.vue:33; pkg:src/composables/useMapLayers.ts:52-101; pkg:src/__tests__/MMapLayers.test.ts:126-148).
- Toggling a layer or changing its opacity updates MapLibre layout (`visibility`) or paint (`*-opacity` according to layer type) properties and recursively propagates to all `layer.children` IDs (source: pkg:src/composables/useMapLayers.ts:64-85; pkg:src/__tests__/MMapLayers.test.ts:127-137).
- Clicking a group's visibility button calls `setGroupVisible(group.name, groupState(group.name) !== 'visible')`, so a `partial` or `hidden` group turns all listed layers in that group visible, and a fully `visible` group hides them (source: pkg:src/components/MMapLayers.vue:77; pkg:src/composables/useMapLayers.ts:99-101).
- Group and layer expansion states use internal `Set<string>` refs and animate height via CSS `grid-template-rows: 0fr` / `1fr` over 300ms (source: pkg:src/components/MMapLayers.vue:46-58; pkg:src/components/MMapLayers.vue:87; pkg:src/components/_MMapLayerItem.vue:41).
- Unlisted layers (`listed: false`, such as base maps or `show_in_layerlist: false` child layers in `orvianAdapter()`) are excluded from the list (source: pkg:src/composables/useMapLayers.ts:88-90; pkg:src/__tests__/MMapLayers.test.ts:169).

## Styling

- Uses M3 surface, text, and container tokens (`bg-surface-container`, `bg-surface-container-highest`, `bg-primary-container`, `bg-secondary-container`, `text-on-surface`, `text-on-surface-variant`, `text-label-large`, `text-body-medium`, `rounded-2xl`) and `.m3-map-layers-row:hover` tint (`6%` `on-surface`) (source: pkg:src/components/MMapLayers.vue:68-115; pkg:src/components/_MMapLayerItem.vue:17-75).
- Single-root `flex flex-col gap-3` container; pass height/scroll classes (e.g. `max-h-80 overflow-y-auto`) when placing it inside a compact `MMapControl` panel slot (inferred from source: pkg:src/components/MMapLayers.vue:64).

## Accessibility

- Group and layer visibility buttons set dynamic `aria-label` (`t.mapShowLayer` / `t.mapHideLayer`) and `aria-pressed` states, and stop click propagation so toggling visibility does not expand/collapse the row (source: pkg:src/components/MMapLayers.vue:69-80; pkg:src/components/_MMapLayerItem.vue:21-30).
- The opacity `MSlider` carries `label: t.mapOpacity` (`"Opacity"` by default) (source: pkg:src/components/_MMapLayerItem.vue:52; pkg:src/composables/useLocale.ts:245).
- Group and layer header rows expand/collapse on `<div @click>` without keyboard `<button>` semantics; keyboard-only users cannot toggle expansion of collapsed groups or layer detail drawers directly (inferred from source: pkg:src/components/MMapLayers.vue:68; pkg:src/components/_MMapLayerItem.vue:20).

## SSR / Nuxt

- Safe when nested inside `<MMap>` (deferred by `<slot v-if="map" />` until client mount) or when mounted externally with `:map="mapRef"`, where `useMapLayers(() => props.map)` receives a proxy context with an empty `model` and renders the `mapNoLayers` empty state on the server until the client map loads (source: pkg:src/components/MMapLayers.vue:33; pkg:src/composables/useMap.ts:58-80; pkg:src/components/MMap.vue:396).
- Nuxt auto-imports `<MMapLayers>` when `maplibre-gl` is installed (source: nuxt:dist/module.mjs:15; nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapControl, MMapLayers, genericAdapter } from '@m3ui-vue/m3ui-vue/map'
</script>

<template>
  <MMap
    map-style="https://demotiles.maplibre.org/style.json"
    :adapter="genericAdapter"
    class="h-96 w-full"
  >
    <MMapControl position="top-left">
      <template #default="{ toggle }">
        <button type="button" title="Warstwy" @click="toggle">L</button>
      </template>
      <template #panel>
        <MMapLayers class="max-h-72 w-72 overflow-y-auto p-3" />
      </template>
    </MMapControl>
  </MMap>
</template>
```

### Typical: external side panel with `:map` template ref and collapsed groups

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapLayers, orvianAdapter } from '@m3ui-vue/m3ui-vue/map'

const mapRef = ref()
const adapter = orvianAdapter()
</script>

<template>
  <div class="grid h-[480px] grid-cols-[19rem_1fr] gap-4">
    <aside class="overflow-y-auto rounded-2xl border border-outline-variant bg-surface p-3">
      <MMapLayers :map="mapRef" collapsed />
    </aside>
    <MMap
      ref="mapRef"
      map-style="https://tiles.example.com/services/styles/warehouse"
      :adapter="adapter"
      class="h-full w-full rounded-2xl"
    />
  </div>
</template>
```

### Advanced: custom `#actions` slot to zoom or filter a layer

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapLayers, orvianAdapter } from '@m3ui-vue/m3ui-vue/map'

const mapRef = ref()
const adapter = orvianAdapter()

function inspectLayer(layerId: string, visible: boolean) {
  console.log('Wybrano warstwę:', layerId, 'widoczna:', visible)
}
</script>

<template>
  <div class="grid h-[480px] grid-cols-[20rem_1fr] gap-4">
    <aside class="overflow-y-auto rounded-2xl border border-outline-variant p-3">
      <MMapLayers :map="mapRef" :search="true">
        <template #actions="{ layer, visible }">
          <MButton
            size="xs"
            variant="tonal"
            :disabled="!visible"
            @click="inspectLayer(layer.id, visible)"
          >
            Szczegóły
          </MButton>
        </template>
      </MMapLayers>
    </aside>
    <MMap
      ref="mapRef"
      map-style="https://tiles.example.com/services/styles/city"
      :adapter="adapter"
      class="h-full w-full rounded-2xl"
    />
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { genericAdapter } from '@m3ui-vue/m3ui-vue/map'

const mapRef = ref()
const drawerOpen = ref(true)
</script>

<template>
  <div class="relative h-[500px] w-full">
    <MMap
      ref="mapRef"
      map-style="https://demotiles.maplibre.org/style.json"
      :adapter="genericAdapter"
      class="h-full w-full rounded-2xl"
    />
    <MWindow v-model="drawerOpen" title="Warstwy" class="w-80">
      <MMapLayers :map="mapRef" />
    </MWindow>
  </div>
</template>
```

## Pitfalls

- **Requires an `adapter` on `MMap`**: without an adapter prop (e.g. `genericAdapter` or `orvianAdapter()`), `model` is `undefined` and `MMapLayers` always displays the "No layers" empty state (source: pkg:src/components/MMap.vue:122-125; pkg:src/components/MMapLayers.vue:38-43; pkg:src/components/MMapLayers.vue:102-107).
- **No size or scrolling of its own**: the root is `div.flex.flex-col.gap-3` with no width or height limit (`class` falls through to it), so a long list grows the container; put it in a panel with `overflow-y-auto` and a max height (`MWindow`, `MSideSheet`, or an `MMapControl` panel with `class="max-h-96 w-80"`) (source: pkg:src/components/MMapLayers.vue:63-65).
- **Groups with no listed layers, or with no title match, vanish; collapsed groups are not keyboard-operable**: only groups with at least one matching listed layer render, and expanding or collapsing is a `@click` on a `div` (only the visibility button is focusable). Layer rows behave the same, so keyboard users cannot open the opacity slider of a collapsed layer (source: pkg:src/components/MMapLayers.vue:38-42; pkg:src/components/MMapLayers.vue:68-69).
- **Outside `MMap` it first shows the "No layers" state**: with `:map`, the list is empty until the map has loaded and its adapter model exists, so the server and the first client render show the empty state and then switch (no hydration mismatch, but a visible flash) (source: pkg:src/components/MMapLayers.vue:33; pkg:src/components/MMapLayers.vue:102-107).
- **Group badge counts all listed layers in the group**: while searching, `visibleCount(group.all) / group.all.length` reflects the entire group, not just the filtered rows matching the search query (source: pkg:src/components/MMapLayers.vue:40; pkg:src/components/MMapLayers.vue:82-84).
- **Placed outside `<MMap>`, `:map` is required**: omitting `map` when `MMapLayers` is rendered outside `<MMap>` leaves `model` permanently `undefined` (source: pkg:src/components/MMapLayers.vue:27; pkg:src/components/MMapLayers.vue:33; pkg:src/composables/useMap.ts:58-80).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/map/MMapLayers.vue and https://m3ui.dev/components/map/mmaplayers
- Used by example app: `orvian` (https://m3ui.dev/examples/orvian)
