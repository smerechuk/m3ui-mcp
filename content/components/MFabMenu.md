---
name: MFabMenu
category: buttons
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "FAB menu"
  url: "https://m3.material.io/components/fab-menu/overview"
  expressive: true
since: "0.7.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFabMenu }
related: [MFab, MSplitButton, MMenu, MBottomAppBar]
keywords: [fab menu, floating menu, floating action menu, expandable fab, quick actions, menu of actions, create menu]
sources:
  - "pkg:src/components/MFabMenu.vue:18-26"
  - "pkg:src/components/MFabMenu.vue:28-94"
  - "pkg:src/components/MFabMenu.vue:106-197"
  - "pkg:src/components/MFabMenu.vue:214-268"
  - "pkg:src/components/MFabMenu.vue:268"
  - "pkg:src/components/MFab.vue:516-521"
  - "pkg:src/components/MFab.vue:593-647"
  - "pkg:src/components/MFab.vue:686-703"
  - "pkg:src/components/MFab.vue:772-782"
  - "pkg:src/components/MIcon.vue:50-58"
  - "pkg:dist/api.json"
  - "lib@cdd6293:CHANGELOG.md:1691"
  - "lib@cdd6293:CHANGELOG.md:1729"
  - "lib@cdd6293:CHANGELOG.md:1730"
  - "lib@cdd6293:CHANGELOG.md:1732"
  - "lib@cdd6293:CHANGELOG.md:1733"
  - "https://m3.material.io/components/fab-menu/overview"
  - "https://m3.material.io/components/floating-action-button/guidelines"
  - "docs@e5c48b9:src/pages/components/buttons/MFabMenu.vue"
  - "https://nuxt.com/docs/4.x/api/components/teleports"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MFabMenu` is the M3 Expressive FAB menu: a FAB that opens a list of labelled icon pills, revealed one by one from the item nearest the FAB. It is a thin wrapper over `MFab`'s `content` slot, so opening, closing, the 45-degree icon turn, outside click and scroll-away are inherited from `MFab` (source: pkg:src/components/MFabMenu.vue:1-11; pkg:src/components/MFabMenu.vue:214-268; lib@cdd6293:CHANGELOG.md:1729).

## Usage

### When to use

- Two to six related creation or quick actions behind one FAB: new order, new location, scan a label (source: https://m3.material.io/components/fab-menu/overview).
- When actions need visible labels (unlike `MFab`'s icon-only speed dial).

### When not to use

- A single main action: `MFab`. Actions of one record or choice lists: `MMenu`, `MSplitButton` or list rows.
- When the actions are not all available all the time: the menu is a fixed list; hide the FAB or build a custom panel with `MFab` and its `content` slot.
- Do not use two FABs or a FAB menu together with a primary bottom button on the same screen.

## Anatomy and variants

- Trigger: a regular `MFab` (props `icon`, `label`, `color`, `size`, `disabled`); with `label` it is an extended FAB, otherwise icon-only (source: pkg:src/components/MFabMenu.vue:215-235; pkg:src/components/MFabMenu.vue:28-79).
- Rows: pill buttons (icon + label) in a column, shadow level 3, background from the menu's `color` roles (`primary` default, `secondary`, `tertiary`, `surface`); an item's own `color` overrides it for that row (source: pkg:src/components/MFabMenu.vue:18-26; pkg:src/components/MFabMenu.vue:110-115; pkg:src/components/MFabMenu.vue:242-261; lib@cdd6293:CHANGELOG.md:1730).
- `size` (trigger): `small`, `regular` (default), `large`; there is no `medium` here. `itemSize` (rows, independent): `small` (18px icon, label-medium), `regular` (20px, label-large), `large` (default, 24px, title-medium, 56px tall) (source: pkg:src/components/MFabMenu.vue:119-124; lib@cdd6293:CHANGELOG.md:1732).
- `direction`: `up` (default, items stack upward, nearest first) or `down`; `align`: `end` (default, right edges aligned) or `start` (source: pkg:src/components/MFabMenu.vue:55-61; pkg:src/components/MFabMenu.vue:240).
- Item (`FabMenuItem`): `icon`, `label` (both required), `to`, onClick, `disabled`, `color` (source: pkg:src/components/MFabMenu.vue:18-26).

## Behavior

- Clicking the trigger opens the list and turns its icon 45 degrees (a plus becomes a cross), because the menu is `MFab`'s `content` slot. Use a symmetric icon such as `add` (source: pkg:src/components/MFabMenu.vue:36-39; pkg:src/components/MFab.vue:711-716).
- Rows appear with a 35ms stagger starting at the row nearest the FAB, each with a wipe of its content and a fade; closing fades all rows together (source: pkg:src/components/MFabMenu.vue:126-131; pkg:src/components/MFabMenu.vue:268).
- Choosing a row runs `close()` (unless `persistent`) and then its onClick; disabled rows do nothing; a row with `to` is a `RouterLink` (source: pkg:src/components/MFabMenu.vue:193-197; pkg:src/components/MFabMenu.vue:242-256).
- Row actions run on `click` (unlike `MFab`'s own `items` speed dial, which runs on `pointerdown`) (source: pkg:src/components/MFabMenu.vue:254; pkg:src/components/MFab.vue:753).
- `scrim` is on by default and dims the page behind the open menu; `persistent` keeps it open after a row or outside click (source: pkg:src/components/MFabMenu.vue:62-70; pkg:src/components/MFabMenu.vue:88-90; pkg:src/components/MFab.vue:641-647).
- Closing triggers inherited from `MFab`: outside click, **any scroll** (also with `persistent`) and the FAB leaving the viewport. No Escape key handling (source: pkg:src/components/MFab.vue:516-521; pkg:src/components/MFab.vue:641-664).
- Under `prefers-reduced-motion: reduce` the row transitions are switched off (source: pkg:src/components/MFabMenu.vue:268).

## Styling

- Choose look with `color`, `size`, `itemSize`; row radius and elevation are fixed (`rounded-full`, shadow level 3) (source: pkg:src/components/MFabMenu.vue:249; lib@cdd6293:CHANGELOG.md:1691).
- Attributes go to the inner `MFab`, whose wrapper div receives them (`class`, `id`, `data-*`). Place the menu with a parent element rather than a position utility on the component (inferred from source: pkg:src/components/MFab.vue:32; pkg:src/components/MFab.vue:687).
- The list is teleported to `body` with a fixed position computed from the trigger when it opens (source: pkg:src/components/MFab.vue:524-571; pkg:src/components/MFab.vue:729-784).

## Accessibility

- Rows are native buttons with visible text, so they have accessible names (the icon is decorative) (source: pkg:src/components/MFabMenu.vue:242-260; pkg:src/components/MIcon.vue:50-58).
- The trigger has no accessible name when icon-only (no `aria-label` is set from the menu) and no `aria-expanded` or `aria-haspopup`. Pass `label` to make it an extended FAB with visible text when accessibility matters (inferred from source: pkg:src/components/MFab.vue:686-703).
- No focus movement into the list on open, no Escape key and no arrow-key navigation: rows are reached with Tab, and because the list is teleported to the end of `body` it comes after the page content in tab order (inferred from source: pkg:src/components/MFab.vue:593-674; pkg:src/components/MFab.vue:729-784).
- The `large` row is 56px tall and meets the 48dp touch target; `small` rows do not (source: pkg:src/components/MFabMenu.vue:117-124).

## SSR / Nuxt

- Auto-imported as `<MFabMenu>`. The list exists only while open, so the server renders just the trigger inline; the `MFab` it wraps has no `items`, so none of the always-rendered speed-dial nodes of a plain `MFab` exist here (source: pkg:src/components/MFab.vue:155-157; pkg:src/components/MFab.vue:729-731; pkg:src/components/MFab.vue:772-782; pkg:src/components/MFabMenu.vue:214-267).
- **Hydration**: no `Date`, `Math.random`, `window` or `navigator` in setup or render, and the FAB's document listeners, scroll listener and `IntersectionObserver` start in `onMounted`. The list and the scrim are v-if="open" inside `<Teleport to="body">`; Nuxt documents SSR teleports only for the #teleports target (other targets expect `<ClientOnly>`), so if a hydration warning ever names the teleport, wrap the menu in `<ClientOnly>` (source: pkg:src/components/MFab.vue:654-669; pkg:src/components/MFab.vue:764-783; https://nuxt.com/docs/4.x/api/components/teleports).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFabMenu } from '@m3ui-vue/m3ui-vue'

const last = ref('')

const items = [
  { icon: 'edit', label: 'Edit', onClick: () => { last.value = 'edit' } },
  { icon: 'share', label: 'Share', onClick: () => { last.value = 'share' } },
]
</script>

<template>
  <div class="fixed bottom-4 right-4">
    <MFabMenu icon="add" :items="items" />
  </div>
  <p class="p-4">{{ last }}</p>
</template>
```

### Typical: extended trigger, a per-row color and a link

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFabMenu } from '@m3ui-vue/m3ui-vue'

const archived = ref(0)

const items = [
  { icon: 'star', label: 'Favorite', onClick: () => {} },
  { icon: 'archive', label: 'Archive', onClick: () => { archived.value += 1 } },
  { icon: 'delete', label: 'Delete', color: 'tertiary' as const },
  { icon: 'flag', label: 'Report', disabled: true },
  { icon: 'open_in_new', label: 'Open details', to: '/details' },
]
</script>

<template>
  <div class="fixed bottom-4 right-4">
    <MFabMenu icon="add" label="Actions" :items="items" color="secondary" />
  </div>
  <p class="p-4">Archived: {{ archived }}</p>
</template>
```

### Advanced: opening downward from the left, no scrim, small rows

```vue
<script setup lang="ts">
import { MFabMenu } from '@m3ui-vue/m3ui-vue'

const items = [
  { icon: 'note_add', label: 'New note', to: '/notes/new' },
  { icon: 'folder', label: 'New folder', to: '/folders/new' },
  { icon: 'upload_file', label: 'Upload file', to: '/upload' },
]
</script>

<template>
  <!-- Top-left corner: open downward, anchor the list to the start edge -->
  <div class="fixed left-4 top-4">
    <MFabMenu
      icon="add"
      :items="items"
      direction="down"
      align="start"
      :scrim="false"
      item-size="regular"
      size="small"
      color="tertiary"
    />
  </div>
</template>
```

### Scenario: creation menu in the manager panel

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  onNewOrder: () => void
  onNewLocation: () => void
}>()

const items = [
  { icon: 'receipt_long', label: 'New order', onClick: props.onNewOrder },
  { icon: 'location_on', label: 'New location', onClick: props.onNewLocation },
]
</script>

<template>
  <!-- Extended trigger: the visible label is its accessible name -->
  <div class="fixed bottom-4 right-4 z-40">
    <MFabMenu icon="add" label="Add" :items="items" />
  </div>
</template>
```

## Pitfalls

- The trigger icon is rotated 45 degrees when open: with an asymmetric icon (a pencil, for example) it looks wrong. Use `add` or another symmetric icon (source: pkg:src/components/MFabMenu.vue:36-39).
- `items` is a plain array prop: if a row's `disabled`, label or color depends on state, build the array in a `computed` rather than mutating a static array (inferred from source: pkg:src/components/MFabMenu.vue:242-256).
- Any scroll closes the menu, even with `persistent`. A scrolling page behind the open menu closes it immediately (source: pkg:src/components/MFab.vue:516-521).
- `size` has no `medium` and there is no `expanded`/collapse behavior in `MFabMenu`; for those use `MFab` directly (source: pkg:src/components/MFabMenu.vue:51-52; pkg:dist/api.json).
- `direction` is `up` or `down` only; `left`, `right` and `radial` belong to `MFab`'s speed dial (source: pkg:src/components/MFabMenu.vue:56).
- Rows have no `value` or event; every action is an onClick callback or a `to` (source: pkg:src/components/MFabMenu.vue:18-26).

- Row labels are `whitespace-nowrap` with no truncation and the list has no `max-width`; it is anchored by `right` (align `end`) or `left` (align `start`) from the trigger's rect, so a long translated label near the opposite viewport edge can run off-screen (inferred from source: pkg:src/components/MFabMenu.vue:257; pkg:src/components/MFab.vue:538-556).
- The scrim (when `scrim`, the default) sits at `z-index: 999` and the list at `1000`, both fixed and above an `MDialog` (`z-50`), so a menu opened from inside a dialog shows over it (source: pkg:src/components/MFab.vue:538; pkg:src/components/MFab.vue:765).
- The list is a `div` of plain buttons: no `role="menu"`, no `aria-expanded` on the trigger and no focus handling; each row closes the menu with `close()` before its `onClick` runs, so a row that navigates programmatically does it after the close (source: pkg:src/components/MFabMenu.vue:193-197; pkg:src/components/MFabMenu.vue:236-262).
- Items are keyed by index (`:key="i"`): reordering or filtering `items` while the menu is open re-uses row elements and replays no enter animation for moved rows (source: pkg:src/components/MFabMenu.vue:242-245).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/buttons/MFabMenu.vue and https://m3ui.dev/components/buttons/mfabmenu
- Used by the example app travel: https://m3ui.dev/examples
