---
name: useFloorPlan
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3FloorPlan }
ssr: caveats
since: "1.3.1"
related: [MFloorPlan, MFloorPlanToolbar, MFloorPlanInspector, floorDecorName, useLocale, MButton, MIconButton]
keywords: [floor plan, seating chart, table layout, room editor, undo redo, add table, decor, walls, plan context, custom toolbar, plan sali, układ stołów, plan magazynu, edytor planu, cofnij, ponów, własny pasek narzędzi, kontekst planu, dodaj stół]
sources:
  - "pkg:src/composables/useFloorPlan.ts"
  - "pkg:src/components/MFloorPlan.vue"
  - "pkg:src/components/MFloorPlanToolbar.vue"
  - "pkg:src/components/MFloorPlanInspector.vue"
  - "pkg:src/__tests__/MFloorPlan.test.ts"
  - "pkg:src/index.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/composables/useFloorPlan.vue"
  - "docs@a6d865f:src/components/demos/FloorStats.vue"
  - "docs@a6d865f:src/examples/floor/README.md"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`useFloorPlan()` returns the state and actions of the enclosing `MFloorPlan` (its lists of tables, areas, walls and decor, the selection, the tool, undo/redo, `addTable`, `addDecor`, `update`, `merge`...), so you can build controls of your own inside the plan's slots. `MFloorPlanToolbar` and `MFloorPlanInspector` are built on the same object (source: pkg:src/composables/useFloorPlan.ts:8-12; pkg:src/composables/useFloorPlan.ts:60-65).

## Usage

- Call it from a component rendered **inside** an `MFloorPlan` slot (the docs demo uses `#overlay`). Outside a plan it throws `useFloorPlan() must be called inside <MFloorPlan>...` (source: pkg:src/composables/useFloorPlan.ts:61-65; docs@a6d865f:src/pages/composables/useFloorPlan.vue).
- For controls **outside** the plan, keep a template ref to the plan and use `plan.value.context`: the same object, exposed by `MFloorPlan`. `MFloorPlanToolbar` and `MFloorPlanInspector` take the same thing as their `plan` prop (the ref, its `context`, or nothing inside the plan) (source: pkg:src/components/MFloorPlan.vue:1676-1678; pkg:src/components/MFloorPlanToolbar.vue:27-28; pkg:src/components/MFloorPlanToolbar.vue:48-54).
- Prefer the context's actions (`update`, `addTable`, `undo`) to writing the `v-model` lists yourself: every edit made through the context is a step of the plan's undo history, whereas writing a list directly is not (source: pkg:src/composables/useFloorPlan.ts:8-12; docs@a6d865f:src/pages/composables/useFloorPlan.vue).
- Not an M3 component and not an M3 pattern: it is plain state for a Floor plan family component (source: pkg:src/components/MFloorPlanToolbar.vue:11).

## Returns

`FloorPlanContext` (full signatures are in the generated API). Grouped by purpose:

| Group | Members |
|---|---|
| Data (refs, in your units) | `tables`, `areas`, `walls`, `decor`, `merges` |
| Interaction (refs) | `selection` (ids), `picked` (zone, wall or decor item), `tool` (`select`, `wall`, `area`, `polygon`) |
| Read-only computed | `editable`, `drawingWall`, `measure`, `kinds`, `statuses`, `size`, `canUndo`, `canRedo` |
| Actions | `addTable`, `addDecor`, `update`, `removeSelected`, `removeTables`, `duplicate`, `merge`, `split`, `undo`, `redo`, `finishWall`, `cancelWall`, `tableSize` |

(source: pkg:src/composables/useFloorPlan.ts:13-56; pkg:src/components/MFloorPlan.vue:1639-1673)

The context is a plain object whose members are refs, so Vue does not unwrap them in a template: write `plan.tables.value`, in a script and in a template alike (source: pkg:src/composables/useFloorPlan.ts:13-56; docs@a6d865f:src/components/demos/FloorStats.vue:7-8).

## Lifecycle and SSR

- It is `inject()` under the hood, so call it synchronously in `setup` of a descendant of `MFloorPlan` (source: pkg:src/composables/useFloorPlan.ts:58-65).
- The injection key `FLOOR_PLAN_KEY` is defined in the file but not re-exported from the package entry; use the composable, not `inject` (inferred from source: pkg:src/index.ts:142-143).
- No browser-only API in the composable itself; whether the plan renders on the server is a matter of `MFloorPlan` (see its card). The plan reads `matchMedia('(pointer: coarse)')` in its setup, so on a touch device the first client render differs from the server HTML: larger vertex handles and an extra `v-if="coarse && editable && tool === 'select'"` block that exists only on the client. An editable plan in an SSR page should therefore sit inside `<ClientOnly>` (source: pkg:src/components/MFloorPlan.vue:340; pkg:src/components/MFloorPlan.vue:1945; pkg:src/components/MFloorPlan.vue:1975) (inferred: the mismatch itself was not run).
- Ids made by `addTable`, `addDecor`, `merge` and `duplicate` are `prefix + Date.now().toString(36) + counter`, generated in the action (never during render). They are not stable across sessions, so give your own ids when you persist or diff the lists (source: pkg:src/components/MFloorPlan.vue:1274; pkg:src/components/MFloorPlan.vue:1621).
- Cleanup stays with the plan: its `ResizeObserver`, window pointer listeners and timers are removed in its own `onBeforeUnmount`; the context holds nothing to dispose (source: pkg:src/components/MFloorPlan.vue:361-376; pkg:src/components/MFloorPlan.vue:552-555).
- Nuxt: auto-imported as `useM3FloorPlan` (only names matching `use[A-Z]` get the prefix). `floorDecorName` and the types are not auto-imported (source: nuxt:dist/module.mjs:63-69).

## Behavior

- `update(kind, id, patch)` changes one item. Edits to the same item with the same set of patched keys within 1000 ms are one undo step (typing a label, dragging a slider); anything else records a new step. Tables are patched in **your** units (cells, corners), the others in plan units (source: pkg:src/components/MFloorPlan.vue:1605-1618; pkg:src/components/MFloorPlan.vue:1640-1641).
- `addTable(t?)`: label is the highest numeric label plus one (default shape `square`, `seats` 4), placed at the middle of the plan snapped to the table grid, each axis separately: a given `x` (or `y`) is taken in your units and the other axis stays in the middle; the new table becomes the only selection and `picked` is cleared; returns the table in your units. Recorded as an undo step (source: pkg:src/components/MFloorPlan.vue:1619-1630).
- `addDecor(kind, item?)`: placed at the plan's middle (snapped); a kind whose shape is `text` gets its label as caption; the new item becomes `picked` and the selection is cleared; returns the item (source: pkg:src/components/MFloorPlan.vue:1631-1638).
- `kinds` is the built-in set (`door`, `window`, `plant`, `column`, `restroom`, `kitchen`, `register`, `stairs`, `label`) merged with the plan's `decorKinds`; a kind of yours with a built-in key is merged field by field (source: pkg:src/components/MFloorPlan.vue:959-973).
- `canUndo` is also true while a wall or zone is being drawn (undo then takes back the last corner); `finishWall()` ends the wall or zone in progress (also double-click or Enter) and `cancelWall()` drops it (also Escape) (source: pkg:src/components/MFloorPlan.vue:1639-1673; pkg:src/composables/useFloorPlan.ts:23-26; pkg:src/__tests__/MFloorPlan.test.ts:367-377).
- `merge(ids?, label?)` returns the new `FloorMerge` or `null` when the plan's `canMerge` refuses; with no ids it merges the selection (source: pkg:src/components/MFloorPlan.vue:1580-1595).
- The actions do **not** check `editable`: gate your own buttons with `plan.editable.value` (inferred from source: pkg:src/components/MFloorPlan.vue:1619-1638).

## Examples

### Minimal: a counter in the overlay

```vue
<!-- FloorCount.vue: render it in <MFloorPlan>'s #overlay slot -->
<script setup lang="ts">
import { computed } from 'vue'
import { useFloorPlan } from '@m3ui-vue/m3ui-vue'

const plan = useFloorPlan()
const seats = computed(() => plan.tables.value.reduce((sum, t) => sum + (t.seats ?? 0), 0))
</script>

<template>
  <div class="absolute top-2 left-2 rounded-full bg-surface-container-high px-3 py-1 text-label-large">
    {{ plan.tables.value.length }} stołów · {{ seats }} miejsc
  </div>
</template>
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFloorPlan } from '@m3ui-vue/m3ui-vue'
import FloorCount from './FloorCount.vue'

const tables = ref([{ id: 1, label: '1', x: 300, y: 300, shape: 'round' as const, seats: 4 }])
</script>

<template>
  <MFloorPlan v-model:tables="tables" editable>
    <template #overlay><FloorCount /></template>
  </MFloorPlan>
</template>
```

### Typical: add, undo and redo buttons of your own

```vue
<!-- FloorActions.vue -->
<script setup lang="ts">
import { MButton, MIconButton, useFloorPlan } from '@m3ui-vue/m3ui-vue'

const plan = useFloorPlan()
</script>

<template>
  <div class="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-surface-container-high px-2 py-1">
    <MButton size="sm" variant="tonal" icon="add" :disabled="!plan.editable.value" @click="plan.addTable({ shape: 'round', seats: 2 })">
      Dwuosobowy
    </MButton>
    <MIconButton icon="undo" label="Cofnij" :disabled="!plan.canUndo.value" @click="plan.undo()" />
    <MIconButton icon="redo" label="Ponów" :disabled="!plan.canRedo.value" @click="plan.redo()" />
  </div>
</template>
```

### Advanced: controls outside the plan through the template ref

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { MButton, MFloorPlan, MFloorPlanToolbar } from '@m3ui-vue/m3ui-vue'

const plan = ref<InstanceType<typeof MFloorPlan> | null>(null)
const tables = ref<Array<{ id: string, label: string, x: number, y: number, shape?: 'rect' | 'round', seats?: number }>>([])

// plan.value.context is the same object the composable returns inside the plan
const picked = computed(() => plan.value?.context.picked.value ?? null)

function nudgeSelected() {
  const ctx = plan.value?.context
  if (!ctx) return
  for (const id of ctx.selection.value) {
    const t = ctx.tables.value.find((x) => x.id === id)
    if (t) ctx.update('table', id, { x: t.x + 20 })   // one undo step per quick burst
  }
}
</script>

<template>
  <MFloorPlanToolbar :plan="plan" />
  <MFloorPlan ref="plan" v-model:tables="tables" editable />
  <MButton :disabled="!plan?.context.selection.value.length" @click="nudgeSelected">Przesuń w prawo</MButton>
  <p v-if="picked">Wybrano: {{ picked.kind }}</p>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const plan = useM3FloorPlan()
const seats = computed(() => plan.tables.value.reduce((sum, t) => sum + (t.seats ?? 0), 0))
</script>

<template>
  <span>{{ seats }} miejsc</span>
</template>
```

### Scenario: labelling custom decor kinds

When drawing a floor or hall map with `MFloorPlan`, give each custom decor kind its own `label` so `floorDecorName` resolves a readable name (a custom kind shows its `label`, or falls back to its key without one).

```vue
<script setup lang="ts">
import { MFloorPlan, MFloorPlanToolbar } from '@m3ui-vue/m3ui-vue'

const decorKinds = {
  dock: { label: 'Rampa', icon: 'local_shipping', width: 90, height: 30 },
  packing: { label: 'Stół pakowania', icon: 'inventory_2', width: 70, height: 40 },
}
</script>

<template>
  <MFloorPlan editable :decor-kinds="decorKinds">
    <template #overlay><MFloorPlanToolbar /></template>
  </MFloorPlan>
</template>
```

## Pitfalls

- Calling it from the page that owns `MFloorPlan` (rather than from a child in a slot) throws: the provider is the plan itself. Use the template ref there (source: pkg:src/composables/useFloorPlan.ts:61-65; pkg:src/components/MFloorPlan.vue:1674).
- `update()` and `addTable()` return and take table coordinates in the units of **your** `tables` list (for example cells with `cellSize`), while areas, walls and decor use plan units (source: pkg:src/components/MFloorPlan.vue:1606-1630).
- Assigning to `plan.tables.value` is not an undo step; use `update` / `addTable` / `removeTables` (source: docs@a6d865f:src/pages/composables/useFloorPlan.vue).
- Actions do not respect `editable`; a read-only plan can still be changed through the context (inferred from source: pkg:src/components/MFloorPlan.vue:1619-1638).
- Through a template ref the members of `context` are still refs: `plan.value.context.selection.value` (source: pkg:src/__tests__/MFloorPlan.test.ts:373).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/composables/useFloorPlan.vue ; strip component: `src/components/demos/FloorStats.vue` in the same repo; site: https://m3ui.dev/composables/usefloorplan. Added in 1.3.1 (source: lib@63e26b0:CHANGELOG.md:362).
- The full "Floor" example app uses the plan family (`MFloorPlan`, `MFloorPlanToolbar`, `MFloorPlanInspector`): https://github.com/SrWither/m3ui-vue-docs/tree/a6d865f2c4f235613d39352357f1f063cdc67640/src/examples/floor (source: docs@a6d865f:src/examples/floor/README.md:3-5).
