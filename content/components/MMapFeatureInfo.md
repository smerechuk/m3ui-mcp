---
name: MMapFeatureInfo
category: map
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.0.3"
ssr: ok
peerDependencies:
  - maplibre-gl
nuxt: { autoImport: true, name: MMapFeatureInfo }
related: [MMapIdentify, MMap, MMapPopup, MMapHover, identifyFeatures, formatFieldValue, fieldLabel]
keywords: [feature info, identify results, map attributes, feature properties, popup content, informacje o obiekcie, atrybuty obiektu, szczegóły mapy]
sources:
  - "pkg:src/components/MMapFeatureInfo.vue:1-41"
  - "pkg:src/components/MMapIdentify.vue:96-102"
  - "pkg:src/composables/mapAdapters.ts:179-208"
  - "pkg:src/composables/useLocale.ts:249"
  - "pkg:src/__tests__/MMapLayers.test.ts:236-264"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:15"
  - "nuxt:dist/module.mjs:56-61"
  - "lib@63e26b0:CHANGELOG.md:594"
  - "docs@a6d865f:src/pages/components/map/MMapFeatureInfo.vue"
  - "docs@a6d865f:src/examples/orvian/OrvianExample.vue:102"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MMapFeatureInfo` renders a vertical stack of M3 cards for `MapIdentifyResult[]` items produced by `MMapIdentify` or `identifyFeatures()`, displaying each feature's layer title header and formatted key-value `<dl>` list with a `#value` slot for custom field rendering (source: pkg:src/components/MMapFeatureInfo.vue:3-8; pkg:src/components/MMapFeatureInfo.vue:21-40; pkg:src/composables/mapAdapters.ts:179-208).

## Usage

### When to use

- Displaying click-to-identify results from `MMapIdentify`'s `identify` event (with the `popup` prop of `MMapIdentify` set to false) inside a floating `MWindow`, `MSideSheet`, or `MBottomSheet` instead of a map popup (source: pkg:src/components/MMapFeatureInfo.vue:4-5; docs@a6d865f:src/examples/orvian/OrvianExample.vue:82-103).
- Customizing how specific field values (links, status badges, clickable IDs) appear inside `MMapIdentify`'s default popup or external panel via the `#value` slot (source: pkg:src/components/MMapFeatureInfo.vue:7; pkg:src/components/MMapFeatureInfo.vue:32-36).

### When not to use

- Hover previews that follow the pointer: use `MMapHover`.
- Generic key-value metadata unrelated to `MapIdentifyResult[]`: use `MList` or `MCard`.

## Anatomy and variants

- Root wrapper: `<div class="flex flex-col gap-2">` rendering one rounded-2xl `bg-surface-container` card per `result` in `results` (source: pkg:src/components/MMapFeatureInfo.vue:22-23).
- Card header: `bg-primary-container/40` strip with a `layers` `MIcon` and `result.layer.title` in `text-label-large text-on-primary-container` (source: pkg:src/components/MMapFeatureInfo.vue:24-27).
- Field list (`<dl>`): each `field` in `result.fields` renders a bordered row with `<dt>` (`field.label`, `text-label-small text-on-surface-variant`) and `<dd>` (`text-body-medium text-on-surface`); the `#value` slot receives `{ field, result }` and defaults to `field.value` or italic `t.mapNoValue` (`"Not available"`) when empty (source: pkg:src/components/MMapFeatureInfo.vue:28-38; pkg:src/composables/useLocale.ts:249).

## Behavior

- Purely presentational: `MMapFeatureInfo` does not call `useMap()` or touch `maplibre-gl` directly, rendering synchronously from the `results` prop (source: pkg:src/components/MMapFeatureInfo.vue:9-19).
- Empty `results` renders an empty `<div class="flex flex-col gap-2"></div>` container with no empty-state placeholder (source: pkg:src/components/MMapFeatureInfo.vue:22-23).
- `MMapIdentify` embeds `<MMapFeatureInfo :results="results" />` as the default fallback inside its popup slot (source: pkg:src/components/MMapIdentify.vue:96-102).

## Styling

- Uses M3 surface and primary-container tokens (`bg-surface-container`, `bg-primary-container/40`, `text-on-primary-container`, `border-outline-variant`, `text-on-surface`, `text-on-surface-variant`) and `break-words` for long attribute strings (source: pkg:src/components/MMapFeatureInfo.vue:23-38).
- Pass sizing or scroll utilities directly on `<MMapFeatureInfo>` when placing long lists in a fixed-height panel (inferred from source: pkg:src/components/MMapFeatureInfo.vue:22).

## Accessibility

- Uses semantic description list elements (`<dl>`, `<dt>`, `<dd>`) for each feature's properties (source: pkg:src/components/MMapFeatureInfo.vue:28-38).
- Empty values display a localized fallback string (`t.mapNoValue`) rather than a blank cell (source: pkg:src/components/MMapFeatureInfo.vue:34).

## SSR / Nuxt

- Fully SSR-safe: renders plain semantic HTML from `results` with no `window`, `document`, or `maplibre-gl` runtime imports (source: pkg:src/components/MMapFeatureInfo.vue:1-41).
- Nuxt auto-imports `<MMapFeatureInfo>` when `maplibre-gl` is installed (source: nuxt:dist/module.mjs:15; nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MMapFeatureInfo, type MapIdentifyResult } from '@m3ui-vue/m3ui-vue/map'

const props = defineProps<{ results: MapIdentifyResult[] }>()
</script>

<template>
  <MMapFeatureInfo :results="props.results" />
</template>
```

### Typical: showing `MMapIdentify` results inside an external panel

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MEmptyState } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapFeatureInfo, MMapIdentify, orvianAdapter, type MapIdentifyResult } from '@m3ui-vue/m3ui-vue/map'

const results = shallowRef<MapIdentifyResult[]>([])
const adapter = orvianAdapter()
</script>

<template>
  <div class="grid h-[460px] grid-cols-[1fr_20rem] gap-4">
    <MMap
      map-style="https://tiles.example.com/services/styles/city"
      :adapter="adapter"
      class="h-full w-full rounded-2xl"
    >
      <MMapIdentify :popup="false" @identify="(found) => { results = found }" />
    </MMap>
    <aside class="overflow-y-auto rounded-2xl border border-outline-variant p-3">
      <MMapFeatureInfo v-if="results.length" :results="results" />
      <MEmptyState v-else icon="touch_app" title="Wybierz obiekt" description="Kliknij element na mapie." />
    </aside>
  </div>
</template>
```

### Advanced: custom `#value` slot formatting URLs and status fields

```vue
<script setup lang="ts">
import { shallowRef } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MChip } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapFeatureInfo, MMapIdentify, genericAdapter, type MapIdentifyResult } from '@m3ui-vue/m3ui-vue/map'

const results = shallowRef<MapIdentifyResult[]>([])
</script>

<template>
  <MMap
    map-style="https://demotiles.maplibre.org/style.json"
    :adapter="genericAdapter"
    class="h-[460px] w-full rounded-2xl"
  >
    <MMapIdentify>
      <template #default="{ results: found }">
        <MMapFeatureInfo :results="found">
          <template #value="{ field }">
            <a
              v-if="field.value.startsWith('https://')"
              :href="field.value"
              target="_blank"
              rel="noopener"
              class="text-primary underline"
            >
              Otwórz dokumentację
            </a>
            <MChip v-else-if="field.key === 'status'">
              {{ field.value }}
            </MChip>
            <span v-else>{{ field.value }}</span>
          </template>
        </MMapFeatureInfo>
      </template>
    </MMapIdentify>
  </MMap>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { orvianAdapter, type MapIdentifyResult } from '@m3ui-vue/m3ui-vue/map'

const adapter = orvianAdapter()
const info = shallowRef<MapIdentifyResult[]>([])
const open = ref(false)

function onIdentify(found: MapIdentifyResult[]) {
  info.value = found
  open.value = found.length > 0
}
</script>

<template>
  <div class="relative h-[500px] w-full">
    <MMap
      map-style="https://tiles.example.com/services/styles/warehouse"
      :adapter="adapter"
      class="h-full w-full rounded-2xl"
    >
      <MMapIdentify :popup="false" @identify="onIdentify" />
    </MMap>
    <MWindow v-model="open" title="Szczegóły obiektu" class="w-80">
      <MMapFeatureInfo :results="info" />
    </MWindow>
  </div>
</template>
```

## Pitfalls

- **Values are rendered strictly as text by default**: `MMapFeatureInfo` escapes URLs or HTML strings as plain text; use the `#value` slot to turn URLs into links (source: pkg:src/components/MMapFeatureInfo.vue:5; pkg:src/components/MMapFeatureInfo.vue:32-33).
- **A `#value` slot replaces the empty-value fallback too**: the "Not available" text is the slot's default content, so with your own `#value` you must handle `field.value === ''` yourself. `field.value` is always a pre-formatted `string` from the adapter (source: pkg:src/components/MMapFeatureInfo.vue:32-35; pkg:src/composables/mapAdapters.ts:194-199).
- **Cards are keyed by index and the root is a plain `div`**: `class`/`style` on `<MMapFeatureInfo>` land on `div.flex.flex-col.gap-2` (single root); it has no scroll or max height of its own, and long values wrap (`break-words`) rather than truncate. Inside `MMapIdentify`'s popup the popup's `max-width` is `360px` (source: pkg:src/components/MMapFeatureInfo.vue:22-33; pkg:src/components/MMapIdentify.vue:96).
- **No built-in empty state**: when `results` is `[]`, `MMapFeatureInfo` renders an empty container; guard it with a v-if on the results length and `MEmptyState` in external panels (source: pkg:src/components/MMapFeatureInfo.vue:22-23).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/map/MMapFeatureInfo.vue and https://m3ui.dev/components/map/mmapfeatureinfo
- Used by example app: `orvian` (https://m3ui.dev/examples/orvian)
