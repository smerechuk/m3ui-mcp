---
name: MMapControl
category: map
entry: "@m3ui-vue/m3ui-vue/map"
m3: null
since: "1.0.3"
ssr: caveats
peerDependencies:
  - maplibre-gl
nuxt: { autoImport: true, name: MMapControl }
related: [MMap, MMapLayers, MMapBaseLayers, MMapFilter, MMapMeasure, MMapHover, MMapSearch, useMap]
keywords: [map control, corner control, maplibre control, toolbar, expandable panel, control group, kontrolka mapy, przycisk na mapie, panel na mapie, narożnik]
sources:
  - "nuxt:dist/module.mjs:15"
  - "nuxt:dist/module.mjs:50-61"
  - "pkg:src/components/MMapControl.vue:1-175"
  - "pkg:src/components/MMap.vue:218-273"
  - "pkg:src/components/MMap.vue:424-475"
  - "pkg:src/composables/useMap.ts:98-121"
  - "pkg:src/__tests__/MMap.test.ts:309-404"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md:562"
  - "lib@5999b7c:CHANGELOG.md:588-590"
  - "docs@b784151:src/pages/components/map/MMapControl.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MMapControl` registers a custom MapLibre `IControl` inside one of an `MMap`'s corners (`top-left`, `top-right`, `bottom-left`, `bottom-right`), styled either as a MapLibre-matching M3 control group or as an unstyled container, and optionally expands in place into a `#panel` slot with an M3 spring size transition (source: pkg:src/components/MMapControl.vue:2-13; pkg:src/components/MMapControl.vue:128-174; lib@5999b7c:CHANGELOG.md:562).

## Usage

### When to use

- Adding custom icon buttons stacked alongside `MMap`'s zoom, geolocate, and fullscreen buttons in a corner (`group: true`) (source: pkg:src/components/MMapControl.vue:3-5; pkg:src/components/MMapControl.vue:164-166).
- Embedding non-button widgets such as `MFab`, `MSearchBar`, or `MCard` inside a map corner (with `group` set to false) (source: pkg:src/components/MMapControl.vue:5; pkg:src/components/MMapControl.vue:165).
- Expanding a corner button in place into an interactive panel (`#panel`) for layer pickers, legends, or quick filters (source: pkg:src/components/MMapControl.vue:6-8; pkg:src/__tests__/MMap.test.ts:328-379).

### When not to use

- Built-in MapLibre navigation, geolocate, fullscreen, scale, or attribution controls: use `MMap` props directly.
- Place search, measurement, or hover toggle buttons: `MMapSearch`, `MMapMeasure`, and `MMapHover` already render their own `MMapControl`.
- Full sidebars or floating windows that should live outside the map's corners: place `MMapLayers`, `MMapBaseLayers`, or `MMapFilter` in an `MWindow` or layout panel by passing the `map` prop (a template ref to `MMap`).

## Anatomy and variants

- Wrapper & portal target: renders a `<div class="hidden">` placeholder in Vue's template and hands the inner `.maplibregl-ctrl.m3-map-control` element (`el`) directly to MapLibre's `IControl.onAdd`, inheriting all non-prop attributes (`inheritAttrs: false`) on `el` (source: pkg:src/components/MMapControl.vue:21-22; pkg:src/components/MMapControl.vue:128-136; pkg:src/components/MMapControl.vue:161-174).
- Collapsed state (`#default` slot, receiving `{ expanded, toggle }`): when `group` is `true` (default), `el` gets `.maplibregl-ctrl-group` so `<button>` elements render as 40x40 M3 icon buttons separated by `outline-variant` borders; with `:group="false"`, no group chrome is added (source: pkg:src/components/MMapControl.vue:28-29; pkg:src/components/MMapControl.vue:165; pkg:src/components/MMap.vue:452-459).
- Expanded panel state (`#panel` slot, receiving `{ close }`): active when `expanded` is `true` and `#panel` is provided; swaps `.maplibregl-ctrl-group` for `.m3-map-control-panel`, giving the panel a `surface-container-high` surface, 16px corners, and `shadow-elevation-2` without forcing 40x40 group button styles onto panel contents (source: pkg:src/components/MMapControl.vue:47; pkg:src/components/MMapControl.vue:165-171; pkg:src/components/MMap.vue:437-442; pkg:src/__tests__/MMap.test.ts:350-352).
- `position` defaults to `'top-right'` and accepts any `MMap` corner; changing it removes and re-adds the control in the new corner (source: pkg:src/components/MMapControl.vue:27; pkg:src/components/MMapControl.vue:138-142).

## Behavior

- On `onReady`, `MMapControl` calls `map.addControl(control, props.position)` and removes it on unmount via `onBeforeUnmount` if still attached (source: pkg:src/components/MMapControl.vue:133-136; pkg:src/components/MMapControl.vue:151-156; pkg:src/__tests__/MMap.test.ts:310-327).
- Expanding/collapsing syncs with `v-model:expanded` (`update:expanded`) and supports `toggle` in `#default` and `close` in `#panel` (source: pkg:src/components/MMapControl.vue:45-54; pkg:src/components/MMapControl.vue:170-172).
- Dismissal: pressing `Escape` inside the open panel closes it and calls `e.stopPropagation()` so outer dialogs stay open; clicking or pressing anywhere outside `el` (`pointerdown` capture listener on `document`) also closes it (source: pkg:src/components/MMapControl.vue:56-64; pkg:src/components/MMapControl.vue:145; pkg:src/__tests__/MMap.test.ts:359-374).
- Size spring: a `ResizeObserver` tracks `offsetWidth` and `offsetHeight` of `el`; when `animate` is `true` (default) and reduced motion is off, any size change animates `width` and `height` via `motionSprings.standard.defaultSpatial` while clipping overflow, and retargets from the interpolated size if toggled mid-animation (source: pkg:src/components/MMapControl.vue:70-124; pkg:src/__tests__/MMap.test.ts:381-403).

## Styling

- When `group` is `true`, direct `<button>` children receive M3 styling from `MMap`'s `.maplibregl-ctrl-group button` rules (40x40px, `on-surface-variant`, hover/active state layers, and `primary-container` background when `aria-pressed="true"`) (source: pkg:src/components/MMap.vue:452-475).
- Switching `group` or expanding into `#panel` transitions `background-color`, `box-shadow`, and `border-radius` over 200ms, while `#panel` content fades in with a 60ms-delayed 200ms animation (disabled under `prefers-reduced-motion`) (source: pkg:src/components/MMap.vue:434-451).
- Extra classes passed to `<MMapControl>` (such as `w-72` or `p-3`) land directly on `el` (bound through attribute fallthrough), making it straightforward to constrain panel width (inferred from source: pkg:src/components/MMapControl.vue:21-22; pkg:src/components/MMapControl.vue:166).

## Accessibility

- Give icon-only `<button>` elements inside `MMapControl` a `title` or `aria-label`: `MMap`'s `MutationObserver` converts `title` on `.maplibregl-ctrl` buttons into `data-m3-tip` (showing an M3 tooltip on hover and keyboard focus) and copies it to `aria-label` when missing (source: pkg:src/components/MMap.vue:218-256; pkg:src/__tests__/MMap.test.ts:154-175).
- Use `aria-pressed` on toggle buttons in a `group` control so both assistive technology and M3 active styling reflect the pressed state (source: pkg:src/components/MMap.vue:466-469).
- `Escape` closes `#panel` without bubbling to parent overlays (source: pkg:src/components/MMapControl.vue:59-64).

## SSR / Nuxt

- Must be placed inside `<MMap>`: calling `useMap()` outside `<MMap>` throws, whereas inside `<MMap>` its default slot is gated on a v-if over the map instance so `MMapControl` does not mount on the server (source: pkg:src/components/MMap.vue:396; pkg:src/composables/useMap.ts:98-100; pkg:src/__tests__/MMap.test.ts:436-438).
- Nuxt auto-imports `<MMapControl>` when `maplibre-gl` is installed (source: nuxt:dist/module.mjs:15; nuxt:dist/module.mjs:50-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import { MIcon } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapControl } from '@m3ui-vue/m3ui-vue/map'

function centerOnWarsaw() {
  console.log('Reset view')
}
</script>

<template>
  <MMap map-style="https://demotiles.maplibre.org/style.json" class="h-96 w-full">
    <MMapControl position="top-left">
      <button type="button" title="Wycentruj mapę" @click="centerOnWarsaw">
        <MIcon name="center_focus_strong" :size="20" />
      </button>
    </MMapControl>
  </MMap>
</template>
```

### Typical: expanding into a layer panel

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MIcon, MIconButton } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapControl, MMapLayers, genericAdapter } from '@m3ui-vue/m3ui-vue/map'

const expanded = ref(false)
</script>

<template>
  <MMap
    map-style="https://demotiles.maplibre.org/style.json"
    :adapter="genericAdapter"
    class="h-[440px] w-full rounded-2xl"
  >
    <MMapControl v-model:expanded="expanded" position="top-left">
      <template #default="{ toggle }">
        <button type="button" title="Warstwy" @click="toggle">
          <MIcon name="layers" :size="20" />
        </button>
      </template>
      <template #panel="{ close }">
        <div class="w-72 p-3">
          <div class="mb-2 flex items-center justify-between">
            <span class="text-title-small">Warstwy mapy</span>
            <MIconButton icon="close" label="Zamknij" size="sm" @click="close" />
          </div>
          <MMapLayers :search="false" class="max-h-64 overflow-y-auto" />
        </div>
      </template>
    </MMapControl>
  </MMap>
</template>
```

### Advanced: custom ungrouped card and group toggle buttons

```vue
<script setup lang="ts">
import { ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import { MCard, MIcon } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapControl } from '@m3ui-vue/m3ui-vue/map'

const showLabels = ref(true)
const showGrid = ref(false)
const position = ref<'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'>('bottom-right')
</script>

<template>
  <MMap
    map-style="https://demotiles.maplibre.org/style.json"
    :center="[21.01, 52.23]"
    :zoom="12"
    class="h-[460px] w-full rounded-2xl"
  >
    <MMapControl position="top-left">
      <button
        type="button"
        title="Pokaż etykiety"
        :aria-pressed="showLabels"
        @click="showLabels = !showLabels"
      >
        <MIcon name="label" :size="20" />
      </button>
      <button
        type="button"
        title="Siatka sektorów"
        :aria-pressed="showGrid"
        @click="showGrid = !showGrid"
      >
        <MIcon name="grid_on" :size="20" />
      </button>
    </MMapControl>

    <MMapControl :position="position" :group="false" :animate="false">
      <MCard variant="filled" class="px-3 py-1.5 text-label-medium">
        Etykiety: {{ showLabels ? 'Wł.' : 'Wył.' }} · Siatka: {{ showGrid ? 'Wł.' : 'Wył.' }}
      </MCard>
    </MMapControl>
  </MMap>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'

const open = ref(false)
</script>

<template>
  <MMap map-style="https://demotiles.maplibre.org/style.json" class="h-96 w-full rounded-xl">
    <MMapControl v-model:expanded="open" position="top-left">
      <template #default="{ toggle }">
        <button type="button" title="Legenda" @click="toggle">
          <MIcon name="info" :size="20" />
        </button>
      </template>
      <template #panel="{ close }">
        <div class="flex w-60 flex-col gap-2 p-3">
          <p class="text-body-small">Strefy dostaw i punkty odbioru</p>
          <MButton variant="tonal" size="sm" @click="close">Zamknij</MButton>
        </div>
      </template>
    </MMapControl>
  </MMap>
</template>
```

## Pitfalls

- **`#panel` requires a trigger calling `toggle`**: if you supply `#panel`, provide a button in `#default` that invokes `{ toggle }` (or bind `v-model:expanded`); otherwise the panel can never open (source: pkg:src/components/MMapControl.vue:47-54; pkg:src/components/MMapControl.vue:169-172).
- **Group button sizing inside `#default`**: when `group` is `true`, `MMap` forces all `<button>` elements inside `.maplibregl-ctrl-group` to 40x40px and applies border dividers; set `group` to false for wider chips, FABs, or cards (source: pkg:src/components/MMap.vue:452-459; pkg:src/components/MMapControl.vue:4-5).
- **The `#default` content is replaced while the panel is open**: the template shows the panel when `showPanel` is true and otherwise the default slot, so the trigger button disappears when `expanded` becomes true. Put a close button (`close` from the panel scope) or rely on Escape / outside press; `expanded` without a `#panel` slot has no effect (`showPanel` needs both) (source: pkg:src/components/MMapControl.vue:47; pkg:src/components/MMapControl.vue:169-172).
- **Teleported content counts as "outside"**: the outside-press listener is a capture `pointerdown` on `document` that closes the panel unless the target is inside `el`. A dropdown, menu, date picker or tooltip from a library component inside the panel that teleports to `<body>` (for example an `MSelect` menu) is outside `el`, so choosing an option can close the panel first. Keep such pickers non-teleported or keep `expanded` controlled and ignore the close for them (source: pkg:src/components/MMapControl.vue:56-58; pkg:src/components/MMapControl.vue:145).
- **`class`/`style` go on the control element, not on the placeholder**: attrs are bound to `div.maplibregl-ctrl.m3-map-control`, which MapLibre moves into the corner; the Vue-rendered `div.hidden` stays where the component sits. Width comes from content, so use `class="w-72"` (or `p-3`) on `<MMapControl>` to size an expanded panel (source: pkg:src/components/MMapControl.vue:21-22; pkg:src/components/MMapControl.vue:161-168).
- **Size animation sets inline `width`/`height` and `overflow: hidden` while it runs**: a `class="w-72"` is measured, then the spring writes pixel sizes for about the length of the spring and clears them, so do not toggle width classes mid-animation; with `animate: false` or reduced motion it snaps (source: pkg:src/components/MMapControl.vue:81-110).
- **Client-only**: it mounts only after the map's `load` because `MMap` renders its slot only once the map exists, so the server renders nothing for it and there is nothing to hydrate (source: pkg:src/components/MMap.vue:396).
- **Must sit inside `<MMap>`**: rendering `MMapControl` outside `<MMap>` throws an error from `useMap()` (source: pkg:src/components/MMapControl.vue:42; pkg:src/composables/useMap.ts:100).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/map/MMapControl.vue and https://m3ui.dev/components/map/mmapcontrol
