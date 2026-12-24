---
name: MFloorPlanInspector
category: floorplan
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.3.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFloorPlanInspector }
related: [MFloorPlan, MFloorPlanToolbar, useFloorPlan, floorDecorName]
keywords: [floor plan inspector, properties panel, edit table, merge, split, zone, wall, decor]
sources:
  - "pkg:src/components/MFloorPlan.vue:1940-1962"
  - "pkg:src/components/MFloorPlan.vue:2307-2320"
  - "pkg:src/components/MFloorPlanInspector.vue:1-377"
  - "pkg:src/composables/useFloorPlan.ts:98-134"
  - "pkg:src/__tests__/ssr.test.ts:105-117"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:71-76"
  - "lib@cdd6293:CHANGELOG.md:1012-1023"
  - "lib@cdd6293:CHANGELOG.md:1059"
  - "lib@cdd6293:CHANGELOG.md:1073"
  - "docs@e5c48b9:src/pages/components/floorplan/MFloorPlanInspector.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MFloorPlanInspector` is a contextual property editor for `MFloorPlan` that edits whichever item is currently selected or picked: a single table (label, seats, shape, width/height, rotation, split merge), multiple tables (merge), a zone (label, color swatch, rectangular dimensions, corner removal), a wall (thickness, corner removal), or a decor item (label, size, rotation, door flip), with per-kind extension slots and an `#empty` slot (source: pkg:src/components/MFloorPlanInspector.vue:1-377).

## Usage

### When to use

- Layout-editing screens where users need numeric or text control over table labels, seat counts, zone colors, wall thickness, or custom `data` fields alongside direct canvas manipulation (source: pkg:src/components/MFloorPlanInspector.vue:184-376; docs@e5c48b9:src/pages/components/floorplan/MFloorPlanInspector.vue).
- Can sit inside `MFloorPlan`'s overlay slot (`overlay`) (injecting `FLOOR_PLAN_KEY` automatically) or anywhere outside via `:plan="planRef"` (source: pkg:src/components/MFloorPlanInspector.vue:40-62).

### When not to use

- Read-only service screens where `MFloorPlan` is not `editable`: the inspector is geared toward editing geometry and properties rather than operational order/status workflows.

## Anatomy and variants

- **Contextual modes**: renders nothing when no `ctx` is resolved; otherwise switches cleanly between:
  - **Single table**: label, seats, shape segmented button (`round`, `square`, `rect`), width/height inputs, 15°-step rotation slider, `#table` slot, optional split button (`merging`), duplicate, and delete;
  - **Multiple tables**: count header, `#tables` slot, merge button (`merging`), duplicate, and delete;
  - **Zone**: label, `zoneColors` swatches (M3 roles or CSS colors), width/height inputs (for rectangular zones without `points`) or polygon hint + corner delete button when a vertex is picked, `#area` slot, duplicate, and delete;
  - **Wall**: thickness slider (2–30), `#wall` slot, corner delete button when a vertex is picked (`points.length > 2`), and delete;
  - **Decor**: localized kind name, label, width/height, rotation slider, `#decor` slot, door `flip` button (`kind.shape === 'door'`), duplicate, and delete;
  - **Nothing picked**: `#empty` slot (source: pkg:src/components/MFloorPlanInspector.vue:182-376).

## Behavior

- Every edit runs through `ctx.update(...)`, which coalesces consecutive edits to the same item/fields within 1 second into one undo step on `MFloorPlan` (source: pkg:src/components/MFloorPlanInspector.vue:82-85; pkg:src/components/MFloorPlan.vue:2307-2320).
- When `MFloorPlan` has `measure` configured, width and height fields automatically convert to and from the configured unit and step precision (source: pkg:src/components/MFloorPlanInspector.vue:125-140).
- Slot `update` helpers (`{ table, update }`, `{ area, update }`, `{ wall, update }`, `{ item, kind, update }`) let custom fields save into `data` or item fields with full undo support (source: pkg:src/components/MFloorPlanInspector.vue:199-334).

## Styling

- Root `.m3-floor-plan-inspector` is a vertical flex column (`flex flex-col gap-3`) with responsive `auto-fit` two-column grids (`minmax(9rem, 1fr)`) so paired inputs stack cleanly in narrow sidebars (source: pkg:src/components/MFloorPlanInspector.vue:182-198; lib@cdd6293:CHANGELOG.md:1059).

## Accessibility

- Uses labeled `MTextField`, `MNumberField`, `MSegmentedButton`, `MSlider`, and `MButton` controls; zone color swatches expose localized `aria-label` and `aria-pressed`; door flip button exposes `aria-pressed` (source: pkg:src/components/MFloorPlanInspector.vue:186-374).

## SSR / Nuxt

- Renders safely on SSR (covered by the library SSR test suite); renders empty when `plan` is `null` before template ref hydration on the client (source: pkg:src/__tests__/ssr.test.ts:105-117; pkg:src/components/MFloorPlanInspector.vue:182).
- Auto-imported in Nuxt as `<MFloorPlanInspector>` from `@m3ui-vue/m3ui-vue` (source: nuxt:dist/module.mjs:71-76).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFloorPlan, MFloorPlanInspector } from '@m3ui-vue/m3ui-vue'

const planRef = ref<InstanceType<typeof MFloorPlan> | null>(null)
const tables = ref([
  { id: 1, label: '1', x: 240, y: 200, shape: 'round' as const, seats: 4 },
])
</script>

<template>
  <div class="grid gap-4 md:grid-cols-[1fr_18rem]">
    <MFloorPlan ref="planRef" v-model:tables="tables" editable />
    <MFloorPlanInspector :plan="planRef" class="rounded-xl bg-surface-container-low p-4" />
  </div>
</template>
```

### Typical: custom table metadata slot and custom zone colors

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFloorPlan, MFloorPlanInspector, MSwitch } from '@m3ui-vue/m3ui-vue'

const planRef = ref<InstanceType<typeof MFloorPlan> | null>(null)
const tables = ref([
  { id: 1, label: 'Table 1', x: 200, y: 180, shape: 'square' as const, seats: 4, data: { accessible: true } },
  { id: 2, label: 'Table 2', x: 360, y: 180, shape: 'square' as const, seats: 4 },
])
const areas = ref([
  { id: 'z1', label: 'VIP', x: 80, y: 80, width: 380, height: 220, color: 'primary' },
])
</script>

<template>
  <div class="grid gap-4 lg:grid-cols-[1fr_20rem]">
    <MFloorPlan ref="planRef" v-model:tables="tables" v-model:areas="areas" editable />
    <MFloorPlanInspector
      :plan="planRef"
      :zone-colors="['primary', 'secondary', 'tertiary', '#00897b']"
      class="rounded-xl bg-surface-container-low p-4"
    >
      <template #table="{ table, update }">
        <MSwitch
          :model-value="!!table.data?.accessible"
          label="Step-free access"
          @update:model-value="update({ data: { ...table.data, accessible: $event } })"
        />
      </template>
      <template #empty>
        <p class="text-body-small text-on-surface-variant">Click an object on the plan to edit it.</p>
      </template>
    </MFloorPlanInspector>
  </div>
</template>
```

### Advanced: Inspector inside overlay slot without plan prop in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const tables = ref([
  { id: 's1', label: 'Station A', x: 240, y: 200, shape: 'rect' as const, seats: 0, width: 120, height: 60 },
])
</script>

<template>
  <MFloorPlan v-model:tables="tables" editable>
    <template #overlay>
      <div class="absolute top-3 right-3 w-72 rounded-xl bg-surface-container p-3 shadow-elevation-2" @pointerdown.stop>
        <MFloorPlanInspector :merging="false" />
      </div>
    </template>
  </MFloorPlan>
</template>
```

## Pitfalls

- **No size or surface of its own**: the root is `div.m3-floor-plan-inspector.flex.flex-col.gap-3` with no width, background or scroll; put it in a sized panel (`MSideSheet`, a `w-72` column). Number fields sit in `grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]`, so a panel narrower than about 19rem stacks them in one column (source: pkg:src/components/MFloorPlanInspector.vue:182-196).
- **Selection priority**: a table panel shows only when nothing is `picked` and exactly one table is selected; when several tables are selected only the count, `#tables` slot, merge/duplicate/delete are shown; zone, wall and decor panels appear only for the `picked` item. Anything else shows `#empty` (default "nothing picked" text) (source: pkg:src/components/MFloorPlanInspector.vue:68-79; pkg:src/components/MFloorPlanInspector.vue:376).
- **Zone colors are role names or CSS colors**: defaults are `secondary, tertiary, primary, success, error`; the swatch resolves a name from the roles set `primary, secondary, tertiary, error, success, surface` to `var(--color-<name>)`, anything else is used as a literal CSS color. There is no `warning` role in the theme, so pass a literal color (source: pkg:src/components/MFloorPlanInspector.vue:55; pkg:src/components/MFloorPlanInspector.vue:86-87).
- **Wall delete picks first**: its delete button sets `ctx.picked` to the wall and then calls `removeSelected()` (source: pkg:src/components/MFloorPlanInspector.vue:323).
- Outside `MFloorPlan`'s overlay slot, `MFloorPlanInspector` renders nothing until `:plan` receives a non-null `MFloorPlan` template ref or `FloorPlanContext` (source: pkg:src/components/MFloorPlanInspector.vue:62; pkg:src/components/MFloorPlanInspector.vue:182).
- When placed inside the overlay slot, wrap the inspector in an element with `@pointerdown.stop` so interacting with inspector inputs or buttons does not trigger canvas pan or marquee selection underneath (inferred from source: pkg:src/components/MFloorPlan.vue:1940-1962).
- Changing `seats` or `shape` resets `width` and `height` to `undefined` so the table recalculates its automatic dimensions (source: pkg:src/components/MFloorPlanInspector.vue:188; pkg:src/components/MFloorPlanInspector.vue:194).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/floorplan/MFloorPlanInspector.vue; site: https://m3ui.dev/components/floorplan/mfloorplaninspector.
- No standalone example app uses `MFloorPlanInspector` directly (`floor` builds its own sheets around `MFloorPlan`).
