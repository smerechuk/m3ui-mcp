---
name: MMapHover
category: map
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.0.3"
ssr: caveats
peerDependencies:
  - maplibre-gl
nuxt: { autoImport: true, name: MMapHover }
related: [MMap, MMapPopup, MMapControl, MMapIdentify, orvianAdapter, formatFieldValue, fieldLabel]
keywords: [map hover, tooltip, feature preview, pointer info, mouseover, podgląd na mapie, najechanie kursorem, dymek informacyjny]
sources:
  - "pkg:src/components/MMap.vue:565-605"
  - "pkg:src/components/MMap.vue:452-469"
  - "pkg:src/components/MMap.vue:396"
  - "pkg:src/components/MMapHover.vue:1-132"
  - "pkg:src/composables/mapAdapters.ts:138-177"
  - "pkg:src/composables/useMap.ts:98-121"
  - "pkg:src/composables/useLocale.ts:248"
  - "pkg:src/__tests__/MMapLayers.test.ts:274-301"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:15"
  - "nuxt:dist/module.mjs:56-61"
  - "lib@63e26b0:CHANGELOG.md:594"
  - "docs@a6d865f:src/pages/components/map/MMapHover.vue"
  - "docs@a6d865f:src/examples/orvian/OrvianExample.vue:81"
  - "docs@a6d865f:src/examples/registry.ts:126"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MMapHover` displays a non-blocking M3 popup following the pointer over `MMap` layers whose `adapter` model defines `hover.fields`, controlled by `v-model` and optionally adding its own on/off toggle button (`ads_click` icon) inside an `MMapControl` (source: pkg:src/components/MMapHover.vue:3-8; pkg:src/components/MMapHover.vue:37-131; pkg:src/__tests__/MMapLayers.test.ts:274-301).

## Usage

### When to use

- Giving desktop/pointer users quick attribute previews (parcel owner, zone name, area) as the cursor moves across style layers configured with hover metadata (`orvianAdapter()` or a custom `MapAdapter`) (source: pkg:src/components/MMapHover.vue:3-5; pkg:src/composables/mapAdapters.ts:138-143).
- Providing an optional map corner toggle (`v-model` + `control`) so users can turn hover popups off when panning or measuring (source: pkg:src/components/MMapHover.vue:23-26; pkg:src/components/MMapHover.vue:94-105).

### When not to use

- Touch-first mobile or warehouse scanner workflows: touch devices emit no hover `mousemove` events (source: pkg:src/components/MMapHover.vue:5).
- Full click-to-inspect workflows with scrollable details and marker pins: use `MMapIdentify`.
- Maps using `genericAdapter`: `genericAdapter` sets `hover: false` on every layer, so no hover button or popup will appear (source: pkg:src/composables/mapAdapters.ts:80; pkg:src/components/MMapHover.vue:37; pkg:src/components/MMapHover.vue:94).

## Anatomy and variants

- Corner toggle control: when `control` is `true` (default `'top-right'`) or a corner string **and** at least one layer in `model` has `hover.fields.length > 0`, renders an `<MMapControl>` containing a button with `MIcon` `ads_click` and `aria-pressed="modelValue"` (source: pkg:src/components/MMapHover.vue:25-26; pkg:src/components/MMapHover.vue:37; pkg:src/components/MMapHover.vue:89-105).
- Hover popup: uses `<MMapPopup>` (`closeButton: false`, `closeOnClick: false`, `offset: 12`, `maxWidth: "280px"`, `class="m3-map-hover"`) showing a `bg-primary-container` header banner with `layer.title` and a `<dl>` of non-empty formatted `fields` (source: pkg:src/components/MMapHover.vue:106-123).

## Behavior

- When `modelValue` is `true`, binds `mousemove` and `mouseleave` on every layer ID with hover fields configured; when `modelValue` switches to `false`, unbinds all listeners and closes the popup (source: pkg:src/components/MMapHover.vue:63-81; pkg:src/__tests__/MMapLayers.test.ts:289-300).
- On `mousemove`, inspects `e.features?.[0]`, formats each configured hover field via `fieldLabel()` and `formatFieldValue()`, omits fields that format to an empty string, moves `lngLat` to the pointer coordinate, and opens the popup (source: pkg:src/components/MMapHover.vue:45-58).
- `pointer-events: none` rule (`.maplibregl-popup:has(.m3-map-hover)`) ensures the popup itself never intercepts mouse events and causes flicker while moving across a feature (source: pkg:src/components/MMapHover.vue:128-131).
- Cleans up all `mousemove` and `mouseleave` listeners on `onBeforeUnmount` (source: pkg:src/components/MMapHover.vue:82-87).

## Styling

- Inherits `MMapPopup`'s M3 surface styling (`surface-container-high`, 16px corners, elevation 2) and styles the layer header with `bg-primary-container text-on-primary-container`, field labels in `text-label-small text-on-surface-variant`, and field values in `text-body-small text-on-surface` separated by `border-outline-variant` (source: pkg:src/components/MMapHover.vue:116-122; pkg:src/components/MMap.vue:565-605).
- The corner toggle button follows `MMapControl` group button styling and switches to `primary-container` when `aria-pressed="true"` (source: pkg:src/components/MMap.vue:452-469).

## Accessibility

- The corner toggle button has `aria-label` and a `v-tooltip` (the library's tooltip directive, no native `title` attribute) both set to `t.mapHoverInfo` (`"Info on hover"` by default), and `aria-pressed` bound to `modelValue` (source: pkg:src/components/MMapHover.vue:98-101; pkg:src/composables/useLocale.ts:248).
- Because hover is pointer-only, pair `MMapHover` with `MMapIdentify` or an accessible list when the same information must be reachable by touch or keyboard (source: pkg:src/components/MMapHover.vue:5).

## SSR / Nuxt

- Must be placed inside `<MMap>`: `MMapHover` calls `useMap()` and `useMapLayers()` without arguments, which throw outside `<MMap>`, while inside `<MMap>` it never mounts during SSR because `<MMap>` gates its slot on a v-if over the map instance (source: pkg:src/components/MMapHover.vue:34-35; pkg:src/components/MMap.vue:396; pkg:src/composables/useMap.ts:98-100).
- Nuxt auto-imports `<MMapHover>` when `maplibre-gl` is installed (source: nuxt:dist/module.mjs:15; nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapHover, orvianAdapter } from '@m3ui-vue/m3ui-vue/map'

const hoverOn = ref(false)
const adapter = orvianAdapter()
</script>

<template>
  <MMap
    map-style="https://tiles.example.com/services/styles/city"
    :adapter="adapter"
    class="h-96 w-full"
  >
    <MMapHover v-model="hoverOn" />
  </MMap>
</template>
```

### Typical: hover enabled by default with bottom-left control

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapHover, MMapIdentify, orvianAdapter } from '@m3ui-vue/m3ui-vue/map'

const hover = ref(true)
const adapter = orvianAdapter()
</script>

<template>
  <MMap
    map-style="https://tiles.example.com/services/styles/warehouse"
    :adapter="adapter"
    class="h-[440px] w-full rounded-2xl"
  >
    <MMapHover v-model="hover" control="bottom-left" />
    <MMapIdentify />
  </MMap>
</template>
```

### Advanced: custom `MapAdapter` enabling hover on a style without Orvian metadata

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MSwitch } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapHover, genericAdapter, type MapAdapter } from '@m3ui-vue/m3ui-vue/map'

const hoverEnabled = ref(true)

const customAdapter: MapAdapter = (style, ctx) => {
  const base = genericAdapter(style, ctx)
  return {
    ...base,
    layers: base.layers.map((layer) =>
      layer.id === 'zones-fill'
        ? {
            ...layer,
            hover: {
              fields: [
                { key: 'name', label: 'Strefa' },
                { key: 'utilization', label: 'Zapełnienie', suffix: '%' },
              ],
            },
          }
        : layer,
    ),
  }
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <label class="flex items-center gap-2 text-body-medium">
      <MSwitch v-model="hoverEnabled" />
      <span>Podgląd stref pod kursorem</span>
    </label>
    <MMap
      map-style="https://demotiles.maplibre.org/style.json"
      :adapter="customAdapter"
      class="h-[440px] w-full rounded-2xl"
    >
      <MMapHover v-model="hoverEnabled" :control="false" />
    </MMap>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { orvianAdapter } from '@m3ui-vue/m3ui-vue/map'

const hover = ref(false)
const adapter = orvianAdapter()
</script>

<template>
  <MMap
    map-style="https://tiles.example.com/services/styles/city"
    :adapter="adapter"
    class="h-96 w-full rounded-2xl"
  >
    <MMapHover v-model="hover" />
  </MMap>
</template>
```

## Pitfalls

- **`genericAdapter` hides the hover control**: `MMapHover` only renders its control button when `hoverLayers.length > 0`, and `genericAdapter` sets `hover: false` on every layer; use `orvianAdapter()` (with `metadata.hover.enable: true`) or a custom `MapAdapter` (source: pkg:src/components/MMapHover.vue:37; pkg:src/components/MMapHover.vue:94; pkg:src/composables/mapAdapters.ts:80; pkg:src/composables/mapAdapters.ts:138-143).
- **`modelValue` defaults to `false` and the toggle does not keep its own state**: the button only emits `update:modelValue` with the negated value (there is no internal ref), so without a bound model (or a model-value prop plus an update handler) clicking it does nothing and hover stays off. Always bind a model ref to it (source: pkg:src/components/MMapHover.vue:24-28; pkg:src/components/MMapHover.vue:100-101).
- **Only the topmost feature is considered, and a miss leaves the old popup**: `mousemove` reads `e.features[0]`; when that feature's layer has no `hover` fields the handler returns without closing, so the previous popup stays until `mouseleave` of a hover layer. Fields that format to an empty string are dropped, so a feature with all fields empty shows just the title bar (source: pkg:src/components/MMapHover.vue:45-58).
- **Touch devices never see it**: there is no `mousemove`/`mouseleave` without a pointer; offer `MMapIdentify` for touch (source: pkg:src/components/MMapHover.vue:5).
- **Teleport/DOM**: the popup is an `MMapPopup` (content moved into a MapLibre popup), global CSS makes the whole MapLibre popup `pointer-events: none` via `:has(.m3-map-hover)`; links or buttons in it cannot be clicked (source: pkg:src/components/MMapHover.vue:106-115; pkg:src/components/MMapHover.vue:127-131).
- **Must sit inside `<MMap>`**: rendering `MMapHover` outside `<MMap>` throws from `useMap()` (source: pkg:src/components/MMapHover.vue:34; pkg:src/composables/useMap.ts:100).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/map/MMapHover.vue and https://m3ui.dev/components/map/mmaphover
- Used by example app: `orvian` (https://m3ui.dev/examples/orvian)
