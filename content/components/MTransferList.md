---
name: MTransferList
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTransferList }
related: [MCheckbox, MIconButton, MMultiSelect, MDragDropList, MList]
keywords: [transfer list, dual list, shuttle, pick list, move items, assign]
sources:
  - "pkg:src/components/MTransferList.vue:1-261"
  - "pkg:src/components/_MTransferPane.vue:1-271"
  - "pkg:src/__tests__/MTransferList.test.ts:24-149"
  - "pkg:src/composables/useLocale.ts:184-190"
  - "pkg:src/composables/useLocale.ts:348-349"
  - "pkg:src/composables/useLocale.ts:993-1006"
  - "pkg:src/composables/useLocale.ts:1121-1122"
  - "pkg:dist/api.json"
  - "lib@cdd6293:CHANGELOG.md:1487-1490"
  - "lib@cdd6293:CHANGELOG.md:1506"
  - "lib@cdd6293:CHANGELOG.md:1519-1521"
  - "lib@cdd6293:CHANGELOG.md:1535"
  - "docs@e5c48b9:src/pages/components/utility/MTransferList.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MTransferList` renders a responsive dual-pane shuttle list (`Available` and `Selected`) with `v-model` bound to the array of target `Value[]` IDs (`string | number`), per-pane select-all checkboxes, optional search filtering (`filterable`), animated row transitions, and full custom row support via `#item` and `bare` (source: pkg:src/components/MTransferList.vue:11-24; pkg:src/components/MTransferList.vue:35-70).

## Usage

### When to use

- Assigning permissions, warehouse zones, printers, or carrier services between an available pool and an active list (source: pkg:src/components/MTransferList.vue:13-15).
- Large pick-lists where users benefit from independent search per pane (`filterable`) and bulk "move selected" / "move all" actions (source: pkg:src/components/MTransferList.vue:45; pkg:src/components/MTransferList.vue:135-152).

### When not to use

- Compact multi-choice inside a form field: use `MMultiSelect` or `MMultiAutocomplete`.
- Reordering items within a single list: use `MDragDropList`.
- Simple flat lists without two-pane transfer: use `MList`.

## Anatomy and variants

- Responsive container query wrapper: places the source pane, 4 transfer `MIconButton`s (`moveAllRight`, `moveRight`, `moveLeft`, `moveAllLeft`), and target pane side by side above the `xl` container width (`36rem`), and stacks them vertically below it with buttons rotated 90 degrees (source: pkg:src/components/MTransferList.vue:173-237; lib@cdd6293:CHANGELOG.md:1535).
- Each pane: `surface-container-low` rounded card (`rounded-lg`) containing a header (`MCheckbox` select-all with `indeterminate` state, title, `checked/total` counter), optional pill search bar (`filterable`), fixed-height scrollable list (`listHeight`, default `"280px"`), and empty state (`#source-empty` / `#target-empty`, or default icon + `emptyText ?? locale.noItems`) (source: pkg:src/components/MTransferList.vue:180-200; pkg:src/components/_MTransferPane.vue:88-218).
- Row rendering: standard rows (`bare` = `false`) render `MCheckbox` plus optional round `item.icon` badge, `item.label`, and `item.description` (or `#item` replacing icon and text while keeping the checkbox and `bg-secondary-container` checked highlight); `bare` = `true` omits the checkbox, padding, min-height, and background so `#item` draws the whole row (source: pkg:src/components/MTransferList.vue:61-65; pkg:src/components/_MTransferPane.vue:141-206).
- `MTransferList` is generic (`T extends TransferItem`), so `#item` receives your full item type `{ item, checked, side, toggle, move }` (source: pkg:src/components/MTransferList.vue:11; pkg:src/components/MTransferList.vue:78-88; pkg:src/__tests__/MTransferList.test.ts:104-112).

## Behavior

- Partitioning: the source list shows `items` whose `value` is not in `modelValue` (filtered by the source search query), and the target list shows `items` whose `value` is in `modelValue` (filtered by the target search query) (source: pkg:src/components/MTransferList.vue:106-114).
- Search & select-all: `filterable` matches case-insensitively against both `item.label` and `item.description`; header select-all toggles only the currently visible (filtered) items in that pane (source: pkg:src/components/MTransferList.vue:100-128; pkg:src/__tests__/MTransferList.test.ts:43-58).
- Moving items: transfer buttons move checked or all **visible** items and clear that pane's checked set; double-clicking a row or pressing `Enter` moves that single item immediately (source: pkg:src/components/MTransferList.vue:135-166; pkg:src/__tests__/MTransferList.test.ts:60-67).
- Interactive elements inside `#item`: clicks and `Enter` on `button`, `a`, `select`, `textarea`, `[contenteditable]`, `[data-transfer-action]`, and non-checkbox `input` elements inside a row keep their own handlers instead of toggling or moving the row (source: pkg:src/components/_MTransferPane.vue:65-78; pkg:src/__tests__/MTransferList.test.ts:114-128).
- Leaving-row animation pinning: snapshots row offsets before DOM updates and pins leaving `<li>` elements before leave transitions so multi-item moves animate smoothly without stacking on top of each other (source: pkg:src/components/_MTransferPane.vue:51-61; pkg:src/__tests__/MTransferList.test.ts:77-102).

## Styling

- Uses M3 surface and selection roles: `bg-surface-container-low` panes, `bg-surface-container-high` search pill, `bg-secondary-container` + `text-on-secondary-container` checked rows, `MIconButton.variant="tonal"` for move-selected buttons, and `MIconButton.variant="outlined"` for move-all buttons (source: pkg:src/components/MTransferList.vue:204-235; pkg:src/components/_MTransferPane.vue:88-202).
- `listHeight` sets the inline `height` of both list scroll regions so both panes stay equal height (source: pkg:src/components/MTransferList.vue:59; pkg:src/components/_MTransferPane.vue:130).
- Animations honor `prefers-reduced-motion: reduce` (source: pkg:src/components/_MTransferPane.vue:251-260).

## Accessibility

- Header and standard rows use `MCheckbox` with `aria-label` set from `selectAll` / `item.label` (source: pkg:src/components/_MTransferPane.vue:91-97; pkg:src/components/_MTransferPane.vue:169-174).
- In `bare` mode, each `<li>` sets `tabindex="0"`, `role="checkbox"`, `aria-checked`, and `aria-label` from `item.label`, with `Space` toggling check and `Enter` moving the item (source: pkg:src/components/_MTransferPane.vue:79-84; pkg:src/components/_MTransferPane.vue:145-152; pkg:src/__tests__/MTransferList.test.ts:130-148).
- Transfer buttons receive accessible labels via `moveAllRightLabel`, `moveRightLabel`, `moveLeftLabel`, and `moveAllLeftLabel` (falling back to `M3Locale` keys `moveAllRight`, `moveRight`, `moveLeft`, `moveAllLeft`, alongside `available`, `selected`, `noItems`, `search`, `selectAll`, and `clearSearch`) (source: pkg:src/components/MTransferList.vue:181-234; pkg:src/composables/useLocale.ts:993-1006; pkg:src/composables/useLocale.ts:1121-1122).

## SSR / Nuxt

- Safe under SSR: DOM measurement and leaving-row pinning only run on client updates, and the container-query layout is pure CSS (source: pkg:src/components/MTransferList.vue:178; pkg:src/components/_MTransferPane.vue:51-61).
- Auto-imported in Nuxt as `<MTransferList>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTransferList } from '@m3ui-vue/m3ui-vue'

const items = [
  { value: 'a', label: 'Zone A' },
  { value: 'b', label: 'Zone B' },
  { value: 'c', label: 'Zone C' },
]
const selected = ref<Array<string | number>>(['b'])
</script>

<template>
  <MTransferList v-model="selected" :items="items" />
</template>
```

### Typical: filterable with descriptions and custom titles

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTransferList } from '@m3ui-vue/m3ui-vue'

const printers = [
  { value: 'z1', label: 'Zebra ZD421', description: 'Station 1 · USB', icon: 'print' },
  { value: 'z2', label: 'Zebra ZT231', description: 'Station 2 · LAN', icon: 'print' },
  { value: 'b1', label: 'Brother QL-820', description: 'Returns desk', icon: 'print' },
]
const assigned = ref<Array<string | number>>(['z1'])
</script>

<template>
  <MTransferList
    v-model="assigned"
    :items="printers"
    filterable
    source-title="Available printers"
    target-title="Assigned to station"
    list-height="240px"
  />
</template>
```

### Advanced: bare custom rows with extra item metadata and actions

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTransferList, MCard, MChip, MIconButton } from '@m3ui-vue/m3ui-vue'

interface ZoneItem {
  value: string | number
  label: string
  description: string
  capacity: number
}

const zones: ZoneItem[] = [
  { value: 'A1', label: 'Rack A1', description: 'Small parts', capacity: 80 },
  { value: 'B2', label: 'Rack B2', description: 'Oversize', capacity: 35 },
  { value: 'C1', label: 'Rack C1', description: 'Cold store', capacity: 60 },
]
const activeZones = ref<Array<string | number>>(['A1'])
</script>

<template>
  <MTransferList
    v-model="activeZones"
    :items="zones"
    bare
    filterable
    source-title="All zones"
    target-title="Active for the employee"
    search-placeholder="Search zones"
  >
    <template #item="{ item, checked, side, move }">
      <MCard
        :variant="checked ? 'filled' : 'outlined'"
        class="flex items-center justify-between gap-3 px-3 py-2"
      >
        <div class="min-w-0">
          <p class="truncate text-body-medium font-medium">{{ item.label }}</p>
          <p class="truncate text-body-small text-on-surface-variant">{{ item.description }}</p>
        </div>
        <div class="flex items-center gap-2">
          <MChip>{{ item.capacity }}%</MChip>
          <MIconButton
            :icon="side === 'source' ? 'arrow_forward' : 'arrow_back'"
            :label="side === 'source' ? 'Add' : 'Remove'"
            size="sm"
            @click="move"
          />
        </div>
      </MCard>
    </template>
    <template #target-empty>
      <p class="text-body-small text-on-surface-variant">No zones assigned</p>
    </template>
  </MTransferList>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const roles = [
  { value: 'pick', label: 'Picking' },
  { value: 'pack', label: 'Packing' },
  { value: 'admin', label: 'Manager' },
]
const granted = ref<Array<string | number>>(['pick'])
</script>

<template>
  <MTransferList
    v-model="granted"
    :items="roles"
    source-title="Available roles"
    target-title="Granted roles"
  />
</template>
```

## Pitfalls

- The target pane preserves the order of `props.items`, **not** the order of IDs in `modelValue`: moving items right and left always displays them in their original `items` order (source: pkg:src/components/MTransferList.vue:111-114).
- "Move selected" (`moveRight` / `moveLeft`) moves every checked item, including ones that a search filter now hides, because the checked sets are kept apart from the filtered lists (inferred from source: pkg:src/components/MTransferList.vue:95-98; pkg:src/components/MTransferList.vue:135-143).
- `modelValue` is required and the list is controlled: each move emits a new array and the component changes nothing by itself. Ids in `modelValue` that match no item stay in the array and are never shown in either pane (source: pkg:src/components/MTransferList.vue:37; pkg:src/components/MTransferList.vue:106-114).
- Clicking "Move all right" (`moveAllRight`) or "Move all left" (`moveAllLeft`) moves only the items currently matching the pane's search filter, not hidden items filtered out by search (source: pkg:src/components/MTransferList.vue:144-152).
- In standard mode (`bare` = `false`), pressing `Enter` on a row works on the `<li>` itself, whereas clicking a `<label>` inside a custom `#item` slot is ignored by the row click handler because `MCheckbox` uses a `<label>` internally; avoid wrapping whole custom `#item` content in a `<label>` (source: pkg:src/components/_MTransferPane.vue:68-73).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/utility/MTransferList.vue; site: https://m3ui.dev/components/utility/mtransferlist.
- Not used directly in any upstream example app in `docs@5c4de07`.
