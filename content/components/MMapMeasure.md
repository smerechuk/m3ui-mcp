---
name: MMapMeasure
category: map
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.0.3"
ssr: caveats
peerDependencies:
  - maplibre-gl
nuxt: { autoImport: true, name: MMapMeasure }
related: [MMap, MMapControl, MMapMarker, MMapIdentify, useMap, useThemeTokens]
keywords: [map measure, distance, area, geodesic, polygon area, measurement, pomiar na mapie, odległość, powierzchnia, mierzenie]
sources:
  - "pkg:src/components/MMap.vue:466-469"
  - "pkg:src/components/MMap.vue:396"
  - "pkg:src/components/MMapMeasure.vue:1-458"
  - "pkg:src/composables/_mapGeometry.ts:1-75"
  - "pkg:src/composables/useMap.ts:38-42"
  - "pkg:src/composables/_useEscapeStack.ts:1-35"
  - "pkg:src/composables/useThemeTokens.ts:59-108"
  - "pkg:src/composables/useLocale.ts:250-254"
  - "pkg:src/__tests__/MMapTools.test.ts:41-183"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:15"
  - "nuxt:dist/module.mjs:56-61"
  - "lib@5999b7c:CHANGELOG.md:481"
  - "lib@5999b7c:CHANGELOG.md:490"
  - "lib@5999b7c:CHANGELOG.md:591"
  - "docs@b784151:src/pages/components/map/MMapMeasure.vue"
  - "docs@b784151:src/examples/orvian/OrvianExample.vue:80"
  - "docs@b784151:src/examples/registry.ts:126"
  - "pkg:src/components/MMapIdentify.vue:47"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MMapMeasure` provides interactive geodesic distance and polygon area measuring inside an `MMap`, rendering a corner `MMapControl` (distance, area, clear), live pointer preview, theme-synced GeoJSON drawings, M3 chip labels per segment/total/area with individual delete buttons, editable vertices and midpoints on finished shapes, `v-model` and `change` reporting, and `activeTool` coordination so `MMapIdentify` waits during measurements (source: pkg:src/components/MMapMeasure.vue:3-12; pkg:src/components/MMapMeasure.vue:411-457; pkg:src/__tests__/MMapTools.test.ts:62-183).

## Usage

### When to use

- Measuring route distances, perimeter lengths, or zone areas on a map with spherical geodesic accuracy matching `@turf/length` and `@turf/area` without extra dependencies (source: pkg:src/components/MMapMeasure.vue:8; pkg:src/composables/_mapGeometry.ts:1-47; pkg:src/__tests__/MMapTools.test.ts:41-60).
- Driving measurement mode from custom toolbars (`:control="false"` with `v-model` or exposed `start`, `finish`, `clear`, `remove`) while emitting structured measurement coordinates, lengths in meters, and areas in m² on `change` (source: pkg:src/components/MMapMeasure.vue:30-41; pkg:src/components/MMapMeasure.vue:407; pkg:src/__tests__/MMapTools.test.ts:166-182).

### When not to use

- Drawing persistent editable vector layers for database export with arbitrary attributes: build a custom tool or use `MMapGeoJson` for display.
- Measuring floor-plan room dimensions in local meters/feet: use `MFloorPlan`'s `measure` prop.

## Anatomy and variants

- Corner control (`control`, default `true` = `'top-right'`; set `false` to hide or pass a corner string): renders an `<MMapControl>` group with three 40x40 icon buttons (`straighten` for distance, `pentagon` for area, `delete` for clear, disabled until a measurement or active draft exists) (source: pkg:src/components/MMapMeasure.vue:32-35; pkg:src/components/MMapMeasure.vue:405; pkg:src/components/MMapMeasure.vue:412-422).
- Map GeoJSON sources and layers: three internal GeoJSON sources (`done`, `draft`, `handles`) drawing filled polygons (`0.2` / `0.15` opacity), solid/dashed lines (`line-width: 3`), vertex points, and interactive vertex/midpoint edit handles (source: pkg:src/components/MMapMeasure.vue:47-50; pkg:src/components/MMapMeasure.vue:154-168).
- Chip labels (`MMapMarker` with `pointer-events-none`): segment distances use `bg-surface-container-highest text-label-small`, while totals and polygon areas use `bg-primary text-label-medium text-on-primary` with an interactive ✕ delete button (`pointer-events-auto`) on finished measurements (source: pkg:src/components/MMapMeasure.vue:424-456).

## Behavior

- Starting and finishing: pressing a mode button or setting `v-model` (`'distance'` or `'area'`) sets `activeTool.value = 'measure'`, sets `crosshair` cursor, and disables double-click zoom. Click adds points (throttled preview via `requestAnimationFrame`); clicking within 20px of the first point (with 2+ points) closes and finishes, and double-clicking, pressing `Enter`, `Escape` (via the internal Escape stack), or the active mode button finishes the measurement (source: pkg:src/components/MMapMeasure.vue:191-303; pkg:src/__tests__/MMapTools.test.ts:63-111).
- Fullscreen Escape handling: in fullscreen, `MMapMeasure` requests Chromium Keyboard Lock for `Escape` while measuring and waits until `keyup` of `Escape` before unlocking so finishing a measurement does not exit fullscreen (source: pkg:src/components/MMapMeasure.vue:229-256; pkg:src/__tests__/MMapTools.test.ts:132-153).
- Geodesic units & formatting: distances under 1000 m render in `m` (rounded) and `>= 1000` m in `km` (2 decimals); areas render in `m²` (`< 10000` m²), `ha` (`>= 10000` m²), or `km²` (`>= 1000000` m²), formatted with `Intl.NumberFormat` in `<html lang>` (source: pkg:src/components/MMapMeasure.vue:69-72; pkg:src/__tests__/MMapTools.test.ts:84-97).
- Editing finished measurements: while not actively drawing (`!mode`), dragging a vertex moves it (keeping the closing point synced on closed shapes), and dragging a midpoint inserts a new vertex; when the press ends (`mouseup` or `touchend`) it emits `change` and clears `activeTool` on the next tick so the trailing click does not trigger `MMapIdentify` (source: pkg:src/components/MMapMeasure.vue:324-369).
- Theme & style persistence: `useThemeTokens(['primary', 'surface'])` updates paint properties on theme changes, and `watch(styleVersion)` re-adds layers and re-renders measurements after `mapStyle` changes (source: pkg:src/components/MMapMeasure.vue:172-185; pkg:src/components/MMapMeasure.vue:382-385).
- Exposes `{ start, finish, clear, remove }` (`remove(index)` deletes one measurement; clicking the ✕ button on a measurement chip calls `remove(index)`) (source: pkg:src/components/MMapMeasure.vue:305-318; pkg:src/components/MMapMeasure.vue:407; pkg:src/components/MMapMeasure.vue:441-454; pkg:src/__tests__/MMapTools.test.ts:113-130).

## Styling

- Drawings and handles automatically follow `primary` and `surface` theme tokens via `useThemeTokens`; label chips use M3 surface/primary pill classes (`rounded-full shadow-elevation-1`) (source: pkg:src/components/MMapMeasure.vue:45; pkg:src/components/MMapMeasure.vue:145-185; pkg:src/components/MMapMeasure.vue:432-437).
- Control buttons inherit `MMapControl` group styling, highlighting the active tool button via `aria-pressed="true"` (`bg-primary-container text-on-primary-container`) (source: pkg:src/components/MMapMeasure.vue:412-422; pkg:src/components/MMap.vue:466-469).

## Accessibility

- Control buttons carry localized `title` (adopted into M3 tooltips and `aria-label` by `MMap`) and `aria-pressed` states (`t.mapMeasureDistance`, `t.mapMeasureArea`, `t.mapClearMeasurements`), and each measurement delete chip button has `aria-label` and `title` (`t.mapDeleteMeasurement`) with a visible focus outline (`focus-visible:outline-2 focus-visible:outline-on-primary`) (source: pkg:src/components/MMapMeasure.vue:413-454; pkg:src/composables/useLocale.ts:250-254).
- Keyboard shortcuts `Enter` and `Escape` finish the active draft; vertex addition and editing are pointer/touch interactions (source: pkg:src/components/MMapMeasure.vue:224-227; pkg:src/components/MMapMeasure.vue:324-366).

## SSR / Nuxt

- Must be placed inside `<MMap>`: `MMapMeasure` calls `useMap()` without arguments, which throws outside `<MMap>`, while inside `<MMap>` it never mounts on the server because `<MMap>` gates its slot on a v-if over the map instance (source: pkg:src/components/MMapMeasure.vue:44; pkg:src/components/MMap.vue:396; pkg:src/composables/useMap.ts:98-100).
- Nuxt auto-imports `<MMapMeasure>` when `maplibre-gl` is installed (source: nuxt:dist/module.mjs:15; nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapMeasure } from '@m3ui-vue/m3ui-vue/map'
</script>

<template>
  <MMap map-style="https://demotiles.maplibre.org/style.json" :center="[21.01, 52.23]" :zoom="13" class="h-96 w-full">
    <MMapMeasure />
  </MMap>
</template>
```

### Typical: listening to `change` and coordinating with `MMapIdentify`

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MMap, MMapIdentify, MMapMeasure, genericAdapter } from '@m3ui-vue/m3ui-vue/map'

const mode = ref<'distance' | 'area' | null>(null)
const summary = ref('Brak pomiarów')

function onMeasureChange(items: Array<{ mode: 'distance' | 'area'; length: number; area?: number }>) {
  if (!items.length) {
    summary.value = 'Brak pomiarów'
    return
  }
  const last = items[items.length - 1]!
  summary.value = last.area
    ? `Pomiary: ${items.length} · ostatnia powierzchnia: ${Math.round(last.area)} m²`
    : `Pomiary: ${items.length} · ostatnia długość: ${Math.round(last.length)} m`
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <MMap
      map-style="https://demotiles.maplibre.org/style.json"
      :adapter="genericAdapter"
      :center="[19.94, 50.06]"
      :zoom="13"
      class="h-[420px] w-full rounded-2xl"
    >
      <MMapMeasure v-model="mode" control="top-left" @change="onMeasureChange" />
      <MMapIdentify />
    </MMap>
    <p class="text-body-small text-on-surface-variant">{{ summary }}</p>
  </div>
</template>
```

### Advanced: custom toolbar driving exposed methods (`:control="false"`)

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapMeasure } from '@m3ui-vue/m3ui-vue/map'

const measureRef = ref<{
  start: (next: 'distance' | 'area') => void
  finish: (byEscape?: boolean) => void
  clear: () => void
  remove: (index: number) => void
}>()
const mode = ref<'distance' | 'area' | null>(null)
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap gap-2">
      <MButton
        size="sm"
        :variant="mode === 'distance' ? 'filled' : 'tonal'"
        icon="straighten"
        @click="measureRef?.start('distance')"
      >
        Zmierz trasę
      </MButton>
      <MButton
        size="sm"
        :variant="mode === 'area' ? 'filled' : 'tonal'"
        icon="pentagon"
        @click="measureRef?.start('area')"
      >
        Zmierz strefę
      </MButton>
      <MButton v-if="mode" size="sm" variant="outlined" @click="measureRef?.finish()">
        Zakończ
      </MButton>
      <MButton size="sm" variant="text" @click="measureRef?.clear()">Wyczyść</MButton>
    </div>

    <MMap map-style="https://demotiles.maplibre.org/style.json" :center="[16.92, 52.4]" :zoom="13" class="h-[420px] w-full rounded-2xl">
      <MMapMeasure ref="measureRef" v-model="mode" :control="false" />
    </MMap>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'

const activeMode = ref<'distance' | 'area' | null>(null)
</script>

<template>
  <MMap map-style="https://demotiles.maplibre.org/style.json" :center="[21.01, 52.23]" :zoom="13" class="h-96 w-full rounded-2xl">
    <MMapMeasure v-model="activeMode" />
  </MMap>
</template>
```

## Pitfalls

- **Requires at least 2 points (and 3 for area polygon)**: finishing a draft with fewer than 2 clicks discards it; an `'area'` measurement with only 2 points renders as a line total rather than a closed polygon until a 3rd point is placed (source: pkg:src/components/MMapMeasure.vue:86-104; pkg:src/components/MMapMeasure.vue:282-285).
- **Sets `activeTool` to `'measure'` while drawing or dragging handles**: custom click handlers should check `useMap().activeTool.value` if they must stay inactive while measuring (source: pkg:src/components/MMapMeasure.vue:263; pkg:src/components/MMapMeasure.vue:290; pkg:src/components/MMapMeasure.vue:337; pkg:src/components/MMapMeasure.vue:365).
- **Only `MMapIdentify` and `MMapDraw` honor `activeTool`**: while measuring, `MMap` `@click`, `MMapGeoJson` `@click`, `MMapCluster` clicks and your own `map.on('click')` handlers still fire for every vertex click; guard them with `useMap().activeTool.value` (source: pkg:src/components/MMapMeasure.vue:263; pkg:src/components/MMapIdentify.vue:47).
- **Measurements live in component state only**: they are lost when `MMapMeasure` unmounts (for example a `v-if` toggle or route change); read them from the `change` event if you need to keep them (source: pkg:src/components/MMapMeasure.vue:132).
- **The root is a hidden `div`**: `MMapMeasure` renders `div.hidden` with the control and chip markers moved into the map; `class` on it lands on that hidden div, not on the buttons (source: pkg:src/components/MMapMeasure.vue:411-412).
- **Must sit inside `<MMap>`**: rendering `MMapMeasure` outside `<MMap>` throws from `useMap()` (source: pkg:src/components/MMapMeasure.vue:44; pkg:src/composables/useMap.ts:100).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/map/MMapMeasure.vue and https://m3ui.dev/components/map/mmapmeasure
- Used by example app: `orvian` (https://m3ui.dev/examples/orvian)
