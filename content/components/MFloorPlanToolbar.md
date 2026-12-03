---
name: MFloorPlanToolbar
category: floorplan
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.3.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFloorPlanToolbar }
related: [MFloorPlan, MFloorPlanInspector, useFloorPlan, floorDecorName]
keywords: [floor plan toolbar, tools, add table, add decor, wall, zone, undo, redo, pasek narzędzi planu, dodaj stół, ściana, strefa]
sources:
  - "pkg:src/components/MFloorPlan.vue:1619-1638"
  - "pkg:src/components/MFloorPlanToolbar.vue:1-129"
  - "pkg:src/composables/useFloorPlan.ts:58-77"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:56-61"
  - "lib@5999b7c:CHANGELOG.md:296"
  - "lib@5999b7c:CHANGELOG.md:349"
  - "lib@5999b7c:CHANGELOG.md:355"
  - "docs@b784151:src/pages/components/floorplan/MFloorPlanToolbar.vue"
  - "pkg:src/components/MMenu.vue:390"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MFloorPlanToolbar` is an editing toolbar for `MFloorPlan` (auto-injected inside the overlay slot or bound via `:plan`) providing tool switching (`select`, `wall`, `area`, `polygon`), in-progress wall/polygon finish & cancel buttons, Add Table and Add Decor menus, duplicate, delete, undo/redo, and `#default` / `#end` extension slots (source: pkg:src/components/MFloorPlanToolbar.vue:1-129).

## Usage

### When to use

- Floor plan layout editors that need ready-made controls for drawing walls/zones, inserting preset tables or architectural decor, duplicating/deleting picked items, and undo/redo (source: pkg:src/components/MFloorPlanToolbar.vue:26-47; docs@b784151:src/pages/components/floorplan/MFloorPlanToolbar.vue).
- Pass `:tables="[]"` when tables are created from an external inventory list instead of generic presets (source: pkg:src/components/MFloorPlanToolbar.vue:29-30; lib@5999b7c:CHANGELOG.md:349).

### When not to use

- Read-only service screens (`MFloorPlan` not `editable`): hide the toolbar outside edit mode.

## Anatomy and variants

- **Toolbar pill**: `<div role="toolbar">` styled in `@layer base` with `border-radius: 9999px`, `background-color: var(--color-surface-container)`, and `color: var(--color-on-surface)` (source: pkg:src/components/MFloorPlanToolbar.vue:76; pkg:src/components/MFloorPlanToolbar.vue:121-129).
- **Controls**:
  - `#default` slot;
  - `MSegmentedButton` (`tools`) for `select`, `wall`, `area`, and `polygon` tools;
  - conditional Finish (`check`) and Cancel (`close`) buttons while `ctx.drawingWall` is active;
  - `MMenu` for `tables` presets (hidden when `tables` is `[]`) and `MMenu` for `decor` kinds (defaults to all keys in `ctx.kinds`, including custom `decorKinds`);
  - duplicate and delete buttons (disabled when nothing eligible is selected/picked; walls cannot be duplicated);
  - undo/redo buttons (`history`) and `#end` slot (source: pkg:src/components/MFloorPlanToolbar.vue:56-118).

## Behavior

- Resolves `FloorPlanContext` from `:plan` (template ref or context object) or `inject(FLOOR_PLAN_KEY, null)` inside `MFloorPlan`'s overlay slot; renders nothing until a context is available (source: pkg:src/components/MFloorPlanToolbar.vue:49-54; pkg:src/components/MFloorPlanToolbar.vue:76).
- Adding a preset table strips its display-only `name` field and calls `ctx.addTable(...)`, placing it at the plan center and selecting it; adding decor calls `ctx.addDecor(kind)` and picks it (source: pkg:src/components/MFloorPlanToolbar.vue:69-72; pkg:src/components/MFloorPlan.vue:1619-1638).

## Styling

- `.m3-floor-plan-toolbar` border radius and surface colors live in `@layer base` so utility overrides (`rounded-xl`, `bg-surface-container-low`, `self-start`) apply cleanly (source: pkg:src/components/MFloorPlanToolbar.vue:121-129).

## Accessibility

- Root has `role="toolbar"` and localized `aria-label` (`floorTools`); every `MIconButton` has a localized `label` and `MTooltip` hint (source: pkg:src/components/MFloorPlanToolbar.vue:76-116).

## SSR / Nuxt

- Renders safely on SSR (covered by the library SSR test suite); renders empty outside the overlay slot until the `:plan` template ref hydrates on mount (source: pkg:src/__tests__/ssr.test.ts:65-77; pkg:src/components/MFloorPlanToolbar.vue:76).
- Auto-imported in Nuxt as `<MFloorPlanToolbar>` from `@m3ui-vue/m3ui-vue` (source: nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFloorPlan, MFloorPlanToolbar } from '@m3ui-vue/m3ui-vue'

const planRef = ref<InstanceType<typeof MFloorPlan> | null>(null)
const tables = ref([
  { id: 1, label: '1', x: 200, y: 180, shape: 'round' as const, seats: 4 },
])
</script>

<template>
  <div class="flex flex-col gap-3">
    <MFloorPlanToolbar :plan="planRef" class="self-start" />
    <MFloorPlan ref="planRef" v-model:tables="tables" editable />
  </div>
</template>
```

### Typical: custom presets, filtered decor, and Clear button in end slot

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFloorPlan, MFloorPlanToolbar, MIconButton } from '@m3ui-vue/m3ui-vue'

const planRef = ref<InstanceType<typeof MFloorPlan> | null>(null)
const tables = ref([
  { id: 't1', label: 'Stół 1', x: 220, y: 200, shape: 'rect' as const, seats: 0, width: 120, height: 60 },
])
const decor = ref([
  { id: 'd1', kind: 'door', x: 500, y: 580 },
])
</script>

<template>
  <div class="flex flex-col gap-3">
    <MFloorPlanToolbar
      :plan="planRef"
      :tables="[
        { name: 'Stół pakowania', shape: 'rect', seats: 0, width: 120, height: 60 },
        { name: 'Wózek', shape: 'square', seats: 0, width: 60, height: 60 },
      ]"
      :decor="['door', 'window', 'column', 'label']"
      class="self-start"
    >
      <template #end>
        <MIconButton
          icon="deselect"
          label="Odznacz wszystko"
          @click="planRef && (planRef.context.selection.value = [], planRef.context.picked.value = null)"
        />
      </template>
    </MFloorPlanToolbar>
    <MFloorPlan ref="planRef" v-model:tables="tables" v-model:decor="decor" editable :grid="20" />
  </div>
</template>
```

### Advanced: Overlay toolbar without table presets in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const tables = ref([
  { id: 's1', label: 'Strefa A', x: 200, y: 200, shape: 'square' as const, seats: 0, width: 80, height: 80 },
])
const walls = ref([
  { id: 'w1', points: [[40, 40], [960, 40], [960, 560]] as [number, number][] },
])
</script>

<template>
  <MFloorPlan v-model:tables="tables" v-model:walls="walls" editable :grid="20">
    <template #overlay>
      <div class="absolute top-3 left-3 shadow-elevation-2 rounded-full" @pointerdown.stop>
        <MFloorPlanToolbar :tables="[]" :decor="['door', 'label']" />
      </div>
    </template>
  </MFloorPlan>
</template>
```

## Pitfalls

- **Not an overlay**: unlike `MDrawToolbar` it has no `absolute` positioning, only `flex flex-wrap items-center gap-1 px-2 py-1` and a pill background in `@layer base`. In the plan's overlay slot you must position it yourself (for example a wrapper `absolute top-3 left-3`); wrapped, it grows to several rows instead of scrolling. `class` falls through to the root (source: pkg:src/components/MFloorPlanToolbar.vue:76; pkg:src/components/MFloorPlanToolbar.vue:121-128).
- **A missing plan fails silently**: with no injected context and `plan` null (or a ref not yet mounted) the root renders nothing (it is conditional on the resolved context) and no error is thrown; server and first client render are both empty, so passing `:plan="planRef"` causes no hydration mismatch, but the bar appears only after mount (source: pkg:src/components/MFloorPlanToolbar.vue:49-54; pkg:src/components/MFloorPlanToolbar.vue:76).
- **Menus are teleported**: the table and decor menus use `MMenu` (teleported to `<body>`), so a plan container with `overflow-hidden` does not clip them (source: pkg:src/components/MMenu.vue:390).
- Outside `MFloorPlan`'s overlay slot, `MFloorPlanToolbar` renders nothing until `:plan` resolves to a mounted `MFloorPlan` instance or `FloorPlanContext` (source: pkg:src/components/MFloorPlanToolbar.vue:50-54; pkg:src/components/MFloorPlanToolbar.vue:76).
- Pass `:tables="[]"` to hide the Add Table menu, and `:decor="[]"` to hide the Add Decor menu (omitting `decor` includes all built-in and custom `decorKinds`) (source: pkg:src/components/MFloorPlanToolbar.vue:56-63; pkg:src/components/MFloorPlanToolbar.vue:94-100).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/floorplan/MFloorPlanToolbar.vue; site: https://m3ui.dev/components/floorplan/mfloorplantoolbar.
- No standalone example app uses `MFloorPlanToolbar` directly (`floor` renders its own buttons).
