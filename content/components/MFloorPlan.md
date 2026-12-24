---
name: MFloorPlan
category: floorplan
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.3.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFloorPlan }
related: [MFloorPlanToolbar, MFloorPlanInspector, useFloorPlan, floorDecorName]
keywords: [floor plan, tables, layout, zones, walls, decor, seats, zoom, export svg]
sources:
  - "pkg:src/components/MFloorPlan.vue:1-165"
  - "pkg:src/components/MFloorPlan.vue:166-372"
  - "pkg:src/components/MFloorPlan.vue:381-774"
  - "pkg:src/components/MFloorPlan.vue:840-1128"
  - "pkg:src/components/MFloorPlan.vue:1132-1409"
  - "pkg:src/components/MFloorPlan.vue:1411-1585"
  - "pkg:src/components/MFloorPlan.vue:1782-2196"
  - "pkg:src/components/MFloorPlan.vue:2306-2918"
  - "pkg:src/components/MFloorPlan.vue:2920-3403"
  - "pkg:src/components/MFloorPlan.vue:3405-3623"
  - "pkg:src/composables/useFloorPlan.ts:1-134"
  - "pkg:src/__tests__/ssr.test.ts:105-117"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:71-76"
  - "lib@cdd6293:CHANGELOG.md:989-1000"
  - "lib@cdd6293:CHANGELOG.md:1009-1033"
  - "lib@cdd6293:CHANGELOG.md:1131"
  - "docs@e5c48b9:src/pages/components/floorplan/MFloorPlan.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MFloorPlan` renders a responsive floor plan scaled from logical plan units (`width` × `height`) to the container width, supporting both interactive layout editing (tables, rectangular and polygon zones, multi-segment walls, architectural decor with doors/windows, rotation, resize, snapping, undo/redo, SVG/PNG export) and live operational/service mode (status colors, badges, seat clicks, table merges, and party transfer) (source: pkg:src/components/MFloorPlan.vue:112-151; pkg:src/components/MFloorPlan.vue:2920-3403).

## Usage

### When to use

- Interactive restaurant/bar floor plans or spatial layout editors (such as warehouse zones, staging bays, packing stations, and walls/doors) where coordinates scale uniformly across phones and desktop monitors (source: pkg:src/components/MFloorPlan.vue:115-118; docs@e5c48b9:src/pages/components/floorplan/MFloorPlan.vue).
- Combined editor + live view workflows paired with `MFloorPlanToolbar` and `MFloorPlanInspector` (inside `#overlay` or via template ref) (source: pkg:src/components/MFloorPlan.vue:2680-2722).

### When not to use

- Geographic maps with tiles, GPS coordinates, or GeoJSON layers: use `MMap`.
- Fixed theatre/stadium seat rows without arbitrary walls or dragging: use `MSeatMap`.
- Node-and-edge flowcharts or freehand sketching: use `MFlow` or `MDrawCanvas`.

## Anatomy and variants

- **Root & viewport**: `<div role="group">` with `aspectRatio: width / height`, containing `.m3-floor-view` scaled by `base * zoom` and translated by pan, plus optional corner zoom buttons (`zoomable`, `zoomControls`) (source: pkg:src/components/MFloorPlan.vue:455-538; pkg:src/components/MFloorPlan.vue:2921-2943; pkg:src/components/MFloorPlan.vue:3373-3401).
- **Layers back-to-front**: optional `backgroundImage` (`backgroundBox`, `backgroundOpacity`), rectangular and polygon `areas` (`#area` slot), polyline `walls`, `decor` items (`door`, `window`, `plant`, `column`, `restroom`, `kitchen`, `register`, `stairs`, `label`, or custom `decorKinds`; `#decor` slot), `merges` cluster outlines (`#merge` slot), `tables` with optional `chairs` (`#table` slot), measurement labels (`measure`), marquee box, and `#overlay` (`{ scale, toPx }`) (source: pkg:src/components/MFloorPlan.vue:2944-3358).
- **Coordinate modes**: tables default to center coordinates in plan units (`tableOrigin="center"`, `tableSnap="point"`), or can use `tableOrigin="corner"`, `tableSnap="cell"`, or grid-cell indices via `cellSize` while walls, zones, and decor remain in plan units (source: pkg:src/components/MFloorPlan.vue:178-268; pkg:src/components/MFloorPlan.vue:340-367).

## Behavior

- **Editing (`editable="true"`)**: with `tool="select"`, drags tables, zones, walls (or picked corners), and decor snapped to `grid` / `subgrid` and clamped to plan bounds, with edge auto-pan when zoomed; drags rotation handles in 15° steps (`Shift` for free) and corner resize handles (`resizable`, `resizeSnap`); double-clicking a wall or zone inserts a new vertex (source: pkg:src/components/MFloorPlan.vue:855-891; pkg:src/components/MFloorPlan.vue:1132-1289; pkg:src/components/MFloorPlan.vue:1586-1746; pkg:src/components/MFloorPlan.vue:2246-2277).
- **Drawing tools**: `tool="wall"` places wall corners (double-click or Enter finishes), `tool="area"` drags rectangular zones, and `tool="polygon"` places free-form zone corners (clicking the first corner, double-clicking, or Enter closes it); touch draws where the finger lifts (source: pkg:src/components/MFloorPlan.vue:1974-2071).
- **Overlap & history**: `overlap` (`warn` default, `prevent`, `allow`) outlines or blocks overlapping tables during moves/resizes; `undo`/`redo` keep up to 100 snapshots (`Ctrl+Z`, `Ctrl+Shift+Z`/`Ctrl+Y`), `Ctrl+D` duplicates, `Delete`/`Backspace` removes, and arrow keys nudge (`Shift` for 5× step) (source: pkg:src/components/MFloorPlan.vue:389-427; pkg:src/components/MFloorPlan.vue:1212-1243; pkg:src/components/MFloorPlan.vue:2072-2157).
- **Service mode (`editable="false"`)**: clicking a table emits `table-click` (and toggles `selection` according to `selectable`); with `seatNumbers`, clicking a chair emits `seat-click`; with `transferable`, dragging (or long-pressing on touch) a table onto another checks `canTransfer` and emits `transfer` or `transfer-refused` (source: pkg:src/components/MFloorPlan.vue:1291-1375; pkg:src/components/MFloorPlan.vue:3241).
- **Export**: exposed `toSVG()` serializes resolved theme colors, zones, walls, decor, merges, chairs, and tables into a standalone SVG string; `toPNG(pixelRatio)` rasterizes it to a PNG Blob (source: pkg:src/components/MFloorPlan.vue:2741-2827).

## Styling

- `.m3-floor-plan` sets `width: 100%`, `overflow: hidden`, `border-radius`, and `background-color: var(--color-surface-container-low)` in `@layer base`, plus themeable CSS custom properties `--m3-floor-wall`, `--m3-floor-wall-picked`, `--m3-floor-window`, `--m3-floor-chair`, `--m3-floor-merge`, and `--m3-floor-merge-label` (source: pkg:src/components/MFloorPlan.vue:3406-3438).
- Doors and windows with no custom `color` inherit `.m3-floor-view`'s `background-color` so they visually cut through the walls underneath them (source: pkg:src/components/MFloorPlan.vue:1432-1433; pkg:src/components/MFloorPlan.vue:3566-3569).
- **Sizing contract**: the root is `m3-floor-plan` with an inline `aspect-ratio` of `width / height` (the logical plan size props) and `width: 100%`, so its height follows the parent width; do not add a height class (it fights the aspect ratio) and size the plan through a width on the parent or the component. The scale is `clientWidth / width`, re-measured by a `ResizeObserver` on mount and on resize (source: pkg:src/components/MFloorPlan.vue:552-566; pkg:src/components/MFloorPlan.vue:2921-2924; pkg:src/components/MFloorPlan.vue:3406-3412).
- **Scroll and touch behaviour**: with `zoomable`, Ctrl/Meta + wheel (and trackpad pinch) zooms, and a plain wheel pans only while zoomed in (`zoomed > 1`), so the page still scrolls over an unzoomed plan. `touch-action` is `none` while editing with a non-select tool or while zoomed, otherwise `pan-x pan-y` (source: pkg:src/components/MFloorPlan.vue:726-747; pkg:src/components/MFloorPlan.vue:840).

## Accessibility

- Root has `role="group"` and `aria-label` (`label` or `locale.floorPlan`); each table button is focusable (`role="button"`, `tabindex="0"`) with `aria-label` listing label, status, seat count, badge, and overlap state, plus Enter/Space activation (source: pkg:src/components/MFloorPlan.vue:1383-1388; pkg:src/components/MFloorPlan.vue:2899-2900; pkg:src/components/MFloorPlan.vue:2925-2927; pkg:src/components/MFloorPlan.vue:3250-3265).
- Numbered chairs expose `aria-label` from `locale.floorSeatN`; decor elements expose `role="img"` and `aria-label`; zoom controls have localized `aria-label`s (source: pkg:src/components/MFloorPlan.vue:3130-3131; pkg:src/components/MFloorPlan.vue:3240; pkg:src/components/MFloorPlan.vue:3375-3377).

## SSR / Nuxt

- Renders on SSR without a DOM (verified by the library SSR test suite); `base` scale starts at `1` on the server and adjusts to container width via `ResizeObserver` on mount (source: pkg:src/__tests__/ssr.test.ts:105-117; pkg:src/components/MFloorPlan.vue:455; pkg:src/components/MFloorPlan.vue:552-566).
- Auto-imported in Nuxt as `<MFloorPlan>` from `@m3ui-vue/m3ui-vue` with no external peer dependencies (source: nuxt:dist/module.mjs:71-76).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFloorPlan } from '@m3ui-vue/m3ui-vue'

const tables = ref([
  { id: 1, label: 'S1', x: 200, y: 180, shape: 'square' as const, seats: 4, status: 'free' },
  { id: 2, label: 'S2', x: 420, y: 180, shape: 'round' as const, seats: 4, status: 'occupied' },
])
</script>

<template>
  <MFloorPlan v-model:tables="tables" />
</template>
```

### Typical: editable warehouse layout with toolbar, inspector, zones, and walls

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFloorPlan, MFloorPlanInspector, MFloorPlanToolbar } from '@m3ui-vue/m3ui-vue'

const planRef = ref<InstanceType<typeof MFloorPlan> | null>(null)
const tables = ref([
  { id: 'p1', label: 'Pack-1', x: 240, y: 220, shape: 'rect' as const, seats: 0, width: 120, height: 60 },
  { id: 'p2', label: 'Pack-2', x: 420, y: 220, shape: 'rect' as const, seats: 0, width: 120, height: 60 },
])
const areas = ref([
  { id: 'z1', label: 'Packing zone', x: 100, y: 100, width: 500, height: 260, color: 'secondary' },
])
const walls = ref([
  { id: 'w1', points: [[40, 40], [960, 40], [960, 560], [40, 560], [40, 40]] as [number, number][] },
])
const decor = ref([
  { id: 'd1', kind: 'door', x: 500, y: 560 },
])
</script>

<template>
  <div class="flex flex-col gap-3">
    <MFloorPlanToolbar :plan="planRef" :tables="[{ name: 'Packing table', shape: 'rect', seats: 0, width: 120, height: 60 }]" />
    <div class="grid gap-4 lg:grid-cols-[1fr_18rem]">
      <MFloorPlan
        ref="planRef"
        v-model:tables="tables"
        v-model:areas="areas"
        v-model:walls="walls"
        v-model:decor="decor"
        editable
        :grid="20"
        overlap="prevent"
        :measure="{ unit: 'm', per: 100, decimals: 1 }"
      />
      <MFloorPlanInspector :plan="planRef" class="rounded-xl bg-surface-container-low p-4" />
    </div>
  </div>
</template>
```

### Advanced: Operational bay view with transfer & zoom in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
interface Station {
  id: string
  label: string
  x: number
  y: number
  shape: 'rect'
  seats: number
  width: number
  height: number
  status: string
  badge?: string | number
}

const stations = ref<Station[]>([
  { id: 'b1', label: 'Dock 1', x: 180, y: 160, shape: 'rect' as const, seats: 0, width: 140, height: 70, status: 'busy', badge: '12 pal' },
  { id: 'b2', label: 'Dock 2', x: 420, y: 160, shape: 'rect' as const, seats: 0, width: 140, height: 70, status: 'free' },
])
const statuses = {
  free: { label: 'Free', color: 'surface' },
  busy: { label: 'Unloading', color: 'primary', icon: 'local_shipping' },
}
const lastTransfer = ref('')

function moveShipment(from: { id: string | number; label: string; badge?: string | number }, to: { id: string | number; label: string }) {
  stations.value = stations.value.map((s) => {
    if (s.id === to.id) return { ...s, status: 'busy', badge: from.badge }
    if (s.id === from.id) return { ...s, status: 'free', badge: undefined }
    return s
  })
  lastTransfer.value = `Moved ${from.label} → ${to.label}`
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <p v-if="lastTransfer" class="text-body-small text-primary">{{ lastTransfer }}</p>
    <MFloorPlan
      v-model:tables="stations"
      :statuses="statuses"
      :chairs="false"
      zoomable
      transferable
      :can-transfer="(_from, to) => to.status === 'free' || 'Dock busy'"
      @transfer="moveShipment"
    />
  </div>
</template>
```

## Pitfalls

- `toPNG()` fails with a tainted-canvas error if `backgroundImage` points to a cross-origin URL without CORS headers (source: pkg:src/components/MFloorPlan.vue:2815-2827).
- `toSVG()` omits Material Symbol icons inside tables and decor because icon fonts cannot be embedded in a standalone SVG string (source: pkg:src/components/MFloorPlan.vue:2738-2740).
- Using `editable` together with `selectable="multiple"` changes clicks to toggle table selection and makes drags move only the pressed table (ignoring `dragMerged`) so tables can be brought together for merging (source: pkg:src/components/MFloorPlan.vue:1150-1153; pkg:src/components/MFloorPlan.vue:1364-1370).
- **First paint uses scale 1**: until `onMounted` measures the container, the plan is laid out at its logical `width x height` pixels (scaled by the aspect-ratio box), then rescaled; no hydration mismatch, but a one-frame size change. Window-level pointer/keyboard listeners are attached only while a drag or draw gesture runs (source: pkg:src/components/MFloorPlan.vue:552-566; pkg:src/components/MFloorPlan.vue:771-773).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/floorplan/MFloorPlan.vue; site: https://m3ui.dev/components/floorplan/mfloorplan.
- Example apps that use it: `floor` (https://m3ui.dev/examples).
