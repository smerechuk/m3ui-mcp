---
name: MMapMarker
category: map
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.0.3"
ssr: caveats
peerDependencies:
  - maplibre-gl
nuxt: { autoImport: true, name: MMapMarker }
related: [MMap, MMapPopup, MMapIdentify, MMapSearch, MMapMeasure, useMap]
keywords: [map marker, pin, location, coordinates, draggable marker, popup]
sources:
  - "pkg:src/components/MMapMarker.vue:1-109"
  - "pkg:src/components/MMap.vue:607-610"
  - "pkg:src/composables/_mapPin.ts:1-25"
  - "pkg:src/composables/useMap.ts:98-121"
  - "pkg:src/__tests__/MMap.test.ts:178-218"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:15"
  - "nuxt:dist/module.mjs:56-61"
  - "lib@63e26b0:CHANGELOG.md:583"
  - "lib@63e26b0:CHANGELOG.md:593"
  - "docs@a6d865f:src/pages/components/map/MMapMarker.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MMapMarker` places a MapLibre `Marker` inside an `MMap` at `lngLat` (`[lng, lat]`), rendering either MapLibre's default pin tinted with the M3 `primary` role (or a custom `color`) or custom HTML from the default slot, with optional dragging (`v-model:lngLat`) and an attached `#popup` slot that opens on click (source: pkg:src/components/MMapMarker.vue:3-11; pkg:src/components/MMapMarker.vue:54-75).

## Usage

### When to use

- Highlighting discrete locations (warehouses, pickup points, vehicles, incidents) with an interactive pin or custom Vue markup (source: pkg:src/components/MMapMarker.vue:3-8).
- Letting a user drag a pin to pick or adjust coordinates (`draggable` + `v-model:lngLat`) (source: pkg:src/components/MMapMarker.vue:4; pkg:src/components/MMapMarker.vue:67-70).
- Binding a marker-triggered popup directly via `#popup` without managing open state manually (source: pkg:src/components/MMapMarker.vue:71-74).

### When not to use

- Hundreds or thousands of points from a dataset: use `MMapGeoJson` (with clustering or circle/symbol WebGL layers) so MapLibre renders them on the GPU instead of as DOM nodes.
- Standalone popups opened at arbitrary coordinates without a marker: use `MMapPopup`.

## Anatomy and variants

- Default pin (when `#default` slot is omitted): MapLibre's SVG pin with `color: props.color ?? 'currentColor'`; when no `color` prop is passed, the marker element receives `.m3-map-marker--default` (`color: var(--color-primary)`) so it follows palette and dark mode changes (source: pkg:src/components/MMapMarker.vue:55-64; pkg:src/components/MMap.vue:607-610; pkg:src/__tests__/MMap.test.ts:184-187).
- Custom marker (when `#default` slot is provided): wraps slot content in `.m3-map-marker` (with `inheritAttrs: false`, all fallthrough attributes like `class` or `aria-label` land on this element) and passes it as MapLibre's `element` option, anchored at `'center'` by default (source: pkg:src/components/MMapMarker.vue:18; pkg:src/components/MMapMarker.vue:55-60; pkg:src/components/MMapMarker.vue:101-104; pkg:src/__tests__/MMap.test.ts:188-191).
- Attached `#popup` slot: renders into an offscreen container passed to `ml.Popup(...).setDOMContent()`, attached via `marker.setPopup()`; custom markers use `offset: 16` while the default pin omits `offset` so MapLibre applies its per-side pin offsets, both capped at `maxWidth: '320px'` (source: pkg:src/components/MMapMarker.vue:71-74; pkg:src/components/MMapMarker.vue:105-107; pkg:src/__tests__/MMap.test.ts:201-206).

## Behavior

- On `onReady`, `MMapMarker` constructs `ml.Marker`, calls `setLngLat(props.lngLat).addTo(map)`, attaches a native `click` listener that re-emits `click`, and listens for `dragend` to emit `update:lngLat` with `[lng, lat]` (source: pkg:src/components/MMapMarker.vue:54-79; pkg:src/__tests__/MMap.test.ts:209-217).
- Pin tip placement: when `anchor` and `offset` are omitted on the default pin, MapLibre's own default placement (centered with `[0, -14]` offset) aligns the pin's tip directly on `lngLat` (source: pkg:src/components/MMapMarker.vue:29-33; pkg:src/components/MMapMarker.vue:59-61; pkg:src/composables/_mapPin.ts:1-12; lib@63e26b0:CHANGELOG.md:583).
- Reactive updates: `lngLat` (compared by `join(',')`), `draggable`, `rotation`, and `offset` (falling back to `[0, 0]` for custom elements or `PIN_OFFSET` `[0, -14]` for pins when cleared) update the existing `Marker` instance in place (source: pkg:src/components/MMapMarker.vue:81-85).
- Cleanup: `onBeforeUnmount` removes the `click` listener, the attached popup, and the marker from the map (source: pkg:src/components/MMapMarker.vue:87-91).
- Exposes `marker()` returning the underlying `Maplibre.Marker | undefined` (source: pkg:src/components/MMapMarker.vue:93-96). To open a marker's `#popup` from outside the map (a click in a list beside it), keep a template ref per marker and call MapLibre's `marker()?.togglePopup()`; the popup is attached with `setPopup`, so it is there once the map has loaded (source: pkg:src/components/MMapMarker.vue:71-74).

## Styling

- Default pin color is controlled by `--color-primary` when `color` is omitted, or by any CSS color string passed to `color` (ignored when `#default` is provided) (source: pkg:src/components/MMapMarker.vue:25; pkg:src/components/MMapMarker.vue:57-64; pkg:src/components/MMap.vue:607-610).
- Custom marker elements accept any Tailwind/M3 utility classes via fallthrough attributes or inside the default slot; `#popup` content inherits `MMap`'s `.maplibregl-popup-content` M3 surface styling (`surface-container-high`, 16px corners, elevation 2) (source: pkg:src/components/MMapMarker.vue:102-107; pkg:src/components/MMap.vue:565-605).

## Accessibility

- `MMap` passes the localized `Marker.Title` string (`t.mapMarker`) to MapLibre's `locale` option; any keyboard or focus behavior of the pin itself comes from `maplibre-gl`, not from M3UI code or tests (source: pkg:src/components/MMap.vue:197; pkg:src/components/MMap.vue:300).
- For custom clickable markers (especially icon-only badges or buttons), include an accessible label (`aria-label` or visible text) or render a `<button type="button">` inside `#default` so keyboard users can focus and trigger the marker/popup (inferred from source: pkg:src/components/MMapMarker.vue:102-104).

## SSR / Nuxt

- Must be placed inside `<MMap>`: `MMapMarker` calls `useMap()`, which throws outside `<MMap>`, while inside `<MMap>` it is skipped during SSR because `<MMap>` gates its slot on a v-if over the map instance (source: pkg:src/components/MMapMarker.vue:49; pkg:src/components/MMap.vue:396; pkg:src/composables/useMap.ts:98-100).
- Nuxt auto-imports `<MMapMarker>` when `maplibre-gl` is installed (source: nuxt:dist/module.mjs:15; nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapMarker } from '@m3ui-vue/m3ui-vue/map'
</script>

<template>
  <MMap map-style="https://demotiles.maplibre.org/style.json" :center="[21.01, 52.23]" :zoom="12" class="h-96 w-full">
    <MMapMarker :lng-lat="[21.01, 52.23]" />
  </MMap>
</template>
```

### Typical: draggable marker with popup

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapMarker } from '@m3ui-vue/m3ui-vue/map'

const coords = ref<[number, number]>([16.9252, 52.4064])
</script>

<template>
  <div class="flex flex-col gap-2">
    <MMap map-style="https://demotiles.maplibre.org/style.json" :center="coords" :zoom="13" class="h-96 w-full rounded-xl">
      <MMapMarker v-model:lng-lat="coords" draggable color="#006a6a">
        <template #popup>
          <p class="font-medium">Punkt rozładunku</p>
          <p class="text-body-small text-on-surface-variant">
            {{ coords[0].toFixed(5) }}, {{ coords[1].toFixed(5) }}
          </p>
        </template>
      </MMapMarker>
    </MMap>
    <p class="text-body-small">Przeciągnij pinezkę, aby skorygować punkt odbioru.</p>
  </div>
</template>
```

### Advanced: custom marker content with rotation and click handling

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MIcon } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapMarker } from '@m3ui-vue/m3ui-vue/map'

interface Courier {
  id: string
  label: string
  lngLat: [number, number]
  heading: number
}

const couriers = ref<Courier[]>([
  { id: 'c1', label: 'Kurier #1', lngLat: [19.93, 50.06], heading: 45 },
  { id: 'c2', label: 'Kurier #2', lngLat: [19.96, 50.07], heading: 210 },
])
const activeId = ref<string | null>(null)
</script>

<template>
  <MMap map-style="https://demotiles.maplibre.org/style.json" :center="[19.945, 50.065]" :zoom="13" class="h-[420px] w-full rounded-2xl">
    <MMapMarker
      v-for="courier in couriers"
      :key="courier.id"
      :lng-lat="courier.lngLat"
      :rotation="courier.heading"
      anchor="center"
      class="cursor-pointer"
      @click="activeId = courier.id"
    >
      <div
        class="grid size-9 place-items-center rounded-full border-2 border-surface shadow-elevation-2"
        :class="activeId === courier.id ? 'bg-primary text-on-primary' : 'bg-secondary-container text-on-secondary-container'"
      >
        <MIcon name="navigation" :size="18" />
      </div>
      <template #popup>
        <div class="flex flex-col gap-1">
          <span class="text-label-large">{{ courier.label }}</span>
          <span class="text-body-small text-on-surface-variant">Kurs: {{ courier.heading }}°</span>
        </div>
      </template>
    </MMapMarker>
  </MMap>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'

const dock = ref<[number, number]>([18.6466, 54.352])
</script>

<template>
  <MMap map-style="https://demotiles.maplibre.org/style.json" :center="dock" :zoom="13" class="h-96 w-full rounded-xl">
    <MMapMarker v-model:lng-lat="dock" draggable>
      <template #popup>
        <span>Rampa 4 · Gdańsk</span>
      </template>
    </MMapMarker>
  </MMap>
</template>
```

## Pitfalls

- **`color` and `anchor` are read only on mount**: `MMapMarker` watches `lngLat`, `draggable`, `rotation`, and `offset`, but does not react to dynamic changes in `color` or `anchor`, nor dynamic appearance/removal of `#default` or `#popup` slots after mount (source: pkg:src/components/MMapMarker.vue:54-85).
- **Do not pass `anchor="bottom"` to the default pin**: MapLibre's default pin is already placed with its tip on `lngLat`; forcing `anchor="bottom"` shifts the pin upward above the coordinate (source: pkg:src/components/MMapMarker.vue:59-60; pkg:src/composables/_mapPin.ts:1-4; pkg:src/__tests__/MMap.test.ts:194-205).
- **Must be mounted inside `<MMap>`**: rendering `MMapMarker` outside `<MMap>` throws from `useMap()` (source: pkg:src/components/MMapMarker.vue:49; pkg:src/composables/useMap.ts:100).
- **`class`/`style`/`aria-*` are silently dropped on the default pin**: the `$attrs` binding is on the `.m3-map-marker` element, which exists only under a `v-if` on `$slots.default`; without a `#default` slot, MapLibre builds its own SVG pin and the attributes you pass go nowhere (the outer wrapper is `<div class="hidden">`). Use `color`, or provide `#default` content (source: pkg:src/components/MMapMarker.vue:17-18; pkg:src/components/MMapMarker.vue:98-105).
- **Slot content is mounted in a hidden wrapper, then moved by MapLibre**: `#default` and `#popup` are rendered by Vue inside `<div class="hidden">` and re-parented into the marker/popup in `onReady`; the wrapper decision (`custom = !!slots.default && !!content.value`) is made once, so toggling the `#default` slot later does not switch between pin and custom marker (source: pkg:src/components/MMapMarker.vue:49-71; pkg:src/components/MMapMarker.vue:98-107).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/map/MMapMarker.vue and https://m3ui.dev/components/map/mmapmarker
