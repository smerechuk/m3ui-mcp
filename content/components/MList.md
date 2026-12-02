---
name: MList
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Lists"
  url: "https://m3.material.io/components/lists"
  expressive: true
since: null
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MList }
related: [MListItem, MListGroup, MListSubheader, MDivider, MNavigationDrawer, MSelect, MDataTable]
keywords: [list, list container, listbox, selectable list, segmented list, navigation list, dense list, dividers, settings list, lista, kontener listy, lista wyboru, lista segmentowana, lista nawigacji, wiersze, rozdzielacze, ustawienia]
sources:
  - "pkg:src/components/MList.vue"
  - "pkg:src/components/MListItem.vue"
  - "pkg:src/composables/_useSegmentRuns.ts"
  - "pkg:src/__tests__/MListKeyboard.test.ts"
  - "pkg:src/__tests__/MListItemShape.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md:514"
  - "lib@5999b7c:CHANGELOG.md:700-701"
  - "docs@b784151:src/pages/components/data-display/MList.vue"
  - "https://m3.material.io/components/lists"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MList` is the vertical container of a list: it renders a `ul`, shares its look settings (dense, dividers, nav pill, segmented, line count) with the `MListItem` rows inside it, and with `selectable` turns into a single-choice listbox bound with `v-model:selected`, or with `multiSelect` into M3's multi-select list with a selection mode bound with `v-model:checked` (source: pkg:src/components/MList.vue:56-195; pkg:src/components/MList.vue:236-247). The rows, headings and groups are separate components: `MListItem`, `MListSubheader`, `MListGroup`.

## Usage

### When to use

- Any vertical run of rows with a headline, optional supporting text and leading or trailing parts: order lists, basket lists, settings, a drawer's destinations.
- A pick-one list with real keyboard behaviour: `selectable` + `v-model:selected` makes a listbox (source: pkg:src/__tests__/MListKeyboard.test.ts:22-54).
- Settings screens in the Expressive style: `segmented` with one `MListGroup` per card of rows (source: pkg:src/__tests__/MListItemShape.test.ts:70-86).

### When not to use

- Tabular data with sorting, columns and selection of many rows: `MDataTable` / `MTable`.
- A dropdown of options on a field: `MSelect`, `MAutocomplete`; a floating list of actions: `MMenu`.
- The permanent navigation of an app: `MNavigationDrawer`, `MNavigationRail`, `MNavigationBar` (a `nav` list is only the visual language of a drawer item).
- Long lists that need virtualization: `MList` renders every child; there is no windowing. Use `MVirtualList`, which renders only the rows on screen and keeps `MList`'s selection and selection mode (inferred from source: pkg:src/components/MList.vue:235-248; lib@5999b7c:CHANGELOG.md:27).
- M3 describes lists as rows of 56, 72 or 88 dp; the library follows these heights (source: pkg:src/components/MListItem.vue:203-208; https://m3.material.io/components/lists).

## Anatomy and variants

| Prop | Effect on the list and its rows | Source |
|---|---|---|
| (none) | `ul role="list"`, vertical padding `py-2` | pkg:src/components/MList.vue:227-236 |
| `dense` | rows lose the 56/72/88 dp minimum height and use `py-1` | pkg:src/components/MListItem.vue:203-216 |
| `dividers` | a 1 px `outline-variant` line at the top of each row; `'inset'` starts 64 px (`left-16`) from the left, past a leading icon | pkg:src/components/MListItem.vue:463-469 |
| `nav` | rows are full pills (`rounded-full`), list gets `gap-0.5 px-3`; no shape morph | pkg:src/components/MList.vue:231; pkg:src/components/MListItem.vue:252-254 |
| `segmented` | rows are separate `surface-container` blocks, 2 px apart, list gets `p-2`; first and last row of each run get 16 px outer corners, the rest 4 px | pkg:src/components/MList.vue:230; pkg:src/__tests__/MListItemShape.test.ts:46-68 |
| `selectable` + `selected` | `role="listbox"`; rows with a `value` are options, the one equal to `selected` is highlighted | pkg:src/components/MList.vue:236; pkg:src/components/MListItem.vue:163-168 |
| `multiSelect` + `checked` | `role="listbox"` with `aria-multiselectable`; M3 selection mode: a long press (400 ms) on a row or a tap on its leading avatar or icon starts it, taps check and uncheck, a long press dragged across rows checks the range; rows need a `value` | pkg:src/components/MList.vue:35-40; pkg:src/components/MList.vue:113-190; pkg:src/components/MList.vue:238-239 |
| `lines` | default line count (1, 2 or 3) for rows that do not set their own | pkg:src/components/MListItem.vue:123-129 |

- Two-line rows are 72 dp and three-line rows 88 dp high at minimum (`min-h-18`, `min-h-22`) (source: pkg:src/components/MListItem.vue:205-208).
- In a `segmented` list a run is a series of consecutive direct children with `role="listitem"`; a subheader, an `MListGroup` or anything else that is not a list item ends the run (source: pkg:src/composables/_useSegmentRuns.ts:1-26).
- `nav` and `segmented` together is not a useful mix: the list takes the segmented gap and padding and the rows the segmented `surface-container` background, but `nav` also switches the row's corner spring off, so the rows stay square (source: pkg:src/components/MList.vue:230-231; pkg:src/components/MListItem.vue:213; pkg:src/components/MListItem.vue:252-254). Use one or the other.

## Behavior

- **Selection.** `selected` is a `string | number | null` v-model; an `MListItem` with a `value` equal to it is active. Clicking or pressing Enter/Space on an option emits `update:selected` with that item's `value` (source: pkg:src/components/MList.vue:65; pkg:src/components/MListItem.vue:332-349; pkg:src/__tests__/MListKeyboard.test.ts:48-53).
- **Re-selecting.** Clicking the already selected option emits the same `value` again; it does not emit `null`, so a list cannot be cleared by clicking (inferred from source: pkg:src/components/MListItem.vue:345-347).
- **Keyboard (selectable only).** The selected option, or the first one when nothing matches, is the single Tab stop. ArrowDown/ArrowUp move focus to the next or previous option, Home/End to the first or last; disabled options are skipped; the movement does not wrap at the ends (source: pkg:src/components/MList.vue:198-225; pkg:src/__tests__/MListKeyboard.test.ts:22-54). Left/Right arrows do nothing.
- **Non-selectable lists** have no roving focus: each clickable row is its own Tab stop (source: pkg:src/__tests__/MListKeyboard.test.ts:56-68).
- **Shared settings.** `dense`, `dividers`, `nav`, `segmented`, `selectable`, `selected` and `lines` reach rows through `provide('m-list')`, also rows nested in `MListGroup` and in an expandable row's `MListItem.children` slot (source: pkg:src/components/MList.vue:56-195; pkg:src/__tests__/MListItemShape.test.ts:88-102).
- **Multi-select.** With `multiSelect` the checked values are the `v-model:checked` array of `(string | number)[]` and the mode is `v-model:selection-mode` (`update:checked`, `update:selectionMode`). Leave `selectionMode` unset and the list manages it (it is on while anything is checked, or after a long press); `true` keeps it on even with nothing checked. Unchecking the last row, or Escape in the list, leaves the mode; items checked in the mode swap their avatar or icon for a check, and the `leading` slot of each `MListItem` receives `{ checked, selecting }`. A press on a control inside a row (a trailing switch or button) is left to that control, and the click that ends a long press is swallowed (since 1.10.0; source: pkg:src/components/MList.vue:77-109; pkg:src/components/MList.vue:120-127; pkg:src/components/MList.vue:182-190; pkg:src/components/MListItem.vue:479; lib@5999b7c:CHANGELOG.md:23).
- **Multi-select keyboard.** Space checks a row and enters selection mode; once selecting, Enter checks too; arrows, Home and End move like in a `selectable` list (source: pkg:src/components/MList.vue:202-216; pkg:src/components/MListItem.vue:154-157).
- **Segment positions** are measured when the list is mounted and again on every change of its direct children (a MutationObserver watching child additions and removals only) (source: pkg:src/composables/_useSegmentRuns.ts:28-36).

## Styling

- Row look is driven by M3 list tokens in the template: selected row `bg-secondary-container`, text `on-surface`, supporting text `on-surface-variant`, state layers 8% hover and 10% pressed or keyboard-focused (12% before 1.10.0), plus the press ripple that chips, cards and list items gained in 1.10.0 (source: pkg:src/components/MListItem.vue:199-201; pkg:src/components/MListItem.vue:290-295).
- Row corners are animated inline (`style.borderRadius`) on a spring: 4 px at rest, 8 px hovered, 16 px pressed, focused or selected (source: pkg:src/components/MListItem.vue:225-271). A `rounded-*` class on a row will lose against this inline style (inferred from source: pkg:src/components/MListItem.vue:267-271).
- `class` on `MList` goes to the `ul` (single root) (inferred from source: pkg:src/components/MList.vue:236). Use it for width, margin and a container background; the list itself is transparent.
- A flat list has no background of its own: place it on `surface` or inside an `MCard`; a segmented list brings its own `surface-container` row backgrounds (source: pkg:src/components/MListItem.vue:213).
- Do not draw separators with `MDivider` between rows: a `div` is not a valid child of a `ul`, and it ends a segmented run. Use `dividers` (source: pkg:src/composables/_useSegmentRuns.ts:20-23).

## Accessibility

- `role="list"`, or `role="listbox"` when `selectable` (source: pkg:src/components/MList.vue:236).
- In a listbox each row with a `value` is `role="option"` with `aria-selected`, and `aria-disabled="true"` when disabled (source: pkg:src/components/MListItem.vue:443-444; pkg:src/__tests__/MListKeyboard.test.ts:22-30). Rows without a `value` stay plain list items inside the listbox (inferred from source: pkg:src/components/MListItem.vue:138).
- The listbox has no accessible name of its own: give the list `aria-label` (falls through to the `ul`) (inferred from source: pkg:src/components/MList.vue:236).
- `nav` and `active` change only the look: no `aria-current` is set. For the current page pass `aria-current="page"` on the row (attributes land on the row or the link) (inferred from source: pkg:src/components/MListItem.vue:90; pkg:src/components/MListItem.vue:439).
- Row heights (minimum 56 dp) meet the 48 px touch target; `dense` rows do not (source: pkg:src/components/MListItem.vue:203-216). Avoid `dense` on touch-first mobile screens.

## SSR / Nuxt

- Renders on the server as a plain `ul` with rows. Row corner radii (inline, from a spring) and the segmented run positions are set only after the component mounts, so on the server a segmented list has square, un-grouped corners until hydration (inferred from source: pkg:src/composables/_useSegmentRuns.ts:29-31; pkg:src/components/MListItem.vue:267-273).
- The listbox Tab stop is also set on the client after mount; on the server the first option has no `tabindex=0` until then (inferred from source: pkg:src/components/MList.vue:217-225).
- Auto-imported as `<MList>`; no composable (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MList, MListItem } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MList aria-label="Skróty">
    <MListItem title="Zamówienia" icon="receipt_long" trailing-text="12" />
    <MListItem title="Zbiórki" icon="shopping_basket" />
    <MListItem title="Pakowanie" icon="package_2" />
  </MList>
</template>
```

### Typical: pick-one list (listbox) bound with v-model

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MList, MListItem } from '@m3ui-vue/m3ui-vue'

const stations = [
  { id: 'pack-1', name: 'Stanowisko 1', note: 'Drukarka etykiet A' },
  { id: 'pack-2', name: 'Stanowisko 2', note: 'Drukarka etykiet B' },
  { id: 'pack-3', name: 'Stanowisko 3', note: 'Zajęte', busy: true },
]
const selected = ref<string | null>('pack-1')
</script>

<template>
  <MList v-model:selected="selected" selectable :lines="2" aria-label="Wybór stanowiska">
    <MListItem
      v-for="s in stations"
      :key="s.id"
      :value="s.id"
      :title="s.name"
      :subtitle="s.note"
      icon="desk"
      :disabled="s.busy"
    />
  </MList>
</template>
```

### Multi-select with selection mode

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MList, MListItem } from '@m3ui-vue/m3ui-vue'

const messages = [
  { id: 1, from: 'Anna Nowak', subject: 'Zamówienie 1042' },
  { id: 2, from: 'Jan Kowalski', subject: 'Reklamacja' },
  { id: 3, from: 'Ewa Lis', subject: 'Faktura' },
]
const checked = ref<(string | number)[]>([])
const selecting = ref(false)
</script>

<template>
  <p v-if="selecting">Zaznaczono: {{ checked.length }}</p>
  <MList v-model:checked="checked" v-model:selection-mode="selecting" multi-select :lines="2" aria-label="Wiadomości">
    <MListItem
      v-for="m in messages"
      :key="m.id"
      :value="m.id"
      :title="m.from"
      :subtitle="m.subject"
      leading="avatar"
      :avatar-name="m.from"
    />
  </MList>
</template>
```

### Advanced: segmented settings with groups, a switch and an expandable row

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MList, MListGroup, MListItem } from '@m3ui-vue/m3ui-vue'

const sound = ref(true)
const vibration = ref(false)
const expanded = ref(false)
</script>

<template>
  <MList segmented aria-label="Ustawienia skanera">
    <MListGroup title="Informacja zwrotna">
      <MListItem
        title="Dźwięk po skanie"
        icon="volume_up"
        trailing="switch"
        :trailing-value="sound"
        @update:trailing-value="sound = $event"
      />
      <MListItem
        title="Wibracja"
        icon="vibration"
        trailing="switch"
        :trailing-value="vibration"
        @update:trailing-value="vibration = $event"
      />
    </MListGroup>
    <MListGroup title="Skaner">
      <MListItem v-model:expanded="expanded" title="Zaawansowane" icon="tune" expandable :indent="12">
        <template #children>
          <MListItem title="Czułość" subtitle="Średnia" clickable />
          <MListItem title="Latarka" subtitle="Automatyczna" clickable />
        </template>
      </MListItem>
    </MListGroup>
  </MList>
</template>
```

### Scenario: order rows on mobile (two lines, full-width tap targets)

```vue
<!-- nuxt -->
<script setup lang="ts">
type OrderRow = { id: string; number: string; statusName: string; lines: number }

defineProps<{ orders: OrderRow[] }>()
const emit = defineEmits<{ open: [id: string] }>()
</script>

<template>
  <MList :lines="2" dividers="inset" aria-label="Zamówienia do zebrania">
    <MListItem
      v-for="order in orders"
      :key="order.id"
      icon="receipt_long"
      :title="order.number"
      :subtitle="order.statusName"
      :trailing-text="`${order.lines} poz.`"
      @click="emit('open', order.id)"
    />
  </MList>
</template>
```

`@click` alone makes each row a focusable `button` inside its `li` (source: pkg:src/components/MListItem.vue:131-142; pkg:src/__tests__/MListKeyboard.test.ts:56-68). `subtitle` is truncated in two-line rows, so a long status name ends with an ellipsis. When the full text must stay visible without truncation, use `lines="3"` (the subtitle then wraps) or a custom default slot (source: pkg:src/components/MListItem.vue:523).

## Pitfalls

- A `selectable` list only reacts to rows with `MListItem.value`. A row without it still looks clickable (pointer cursor, hover layer) but selects nothing (inferred from source: pkg:src/components/MListItem.vue:131-133; pkg:src/components/MListItem.vue:345-347).
- `selected` compares with `===`: a row with the string "1" as `MListItem.value` does not match a `selected` of the number 1 (source: pkg:src/components/MListItem.vue:166).
- Arrow keys work only in a `selectable` list; in a plain list with clickable rows users move with Tab (source: pkg:src/components/MList.vue:203).
- Putting `MDivider` or other non-item elements between rows breaks segmented runs and is invalid HTML (`ul > div`); use `dividers` or `MListSubheader` / `MListGroup` (source: pkg:src/composables/_useSegmentRuns.ts:20-23).
- Segmented corners come from run measuring after mount: when the list is only rendered to a string (SSR, no mount) it looks flat (inferred from source: pkg:src/composables/_useSegmentRuns.ts:29).
- `multiSelect` rows need a `value`: a row without one cannot be checked (inferred from source: pkg:src/components/MList.vue:140-144).
- **Row text never wraps except the supporting text of a 3-line row**: `title` and `overline` are `truncate` (single line, ellipsis) at every `lines` value, `subtitle` is `truncate` for `lines` 2 and wraps only at 3, and `description` is clamped to 2 lines at 3. A long Polish title in a narrow container is therefore cut, so give the row enough width (`min-w-0` on flex parents) or put the full text in a custom default slot (source: pkg:src/components/MListItem.vue:519-526).
- **Long-press listeners live on `window`**: with `multiSelect`, a pointer press on a row starts a 400 ms timer and adds `pointermove`/`pointerup`/`pointercancel` listeners on `window` (removed on release, when `multiSelect` turns off and on unmount); a long press also sets `document.body.style.userSelect = 'none'` until it ends, and the list adds a non-passive `touchmove` listener on the `ul` in `onMounted` (source: pkg:src/components/MList.vue:129-186; pkg:src/components/MList.vue:179-185).
- Before 1.1.4 `@click` alone did not make a row interactive; it also needed `clickable` (source: lib@5999b7c:CHANGELOG.md:514).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/data-display/MList.vue; site: https://m3ui.dev/components/data-display/mlist (the page also hosts `MListItem`, `MListGroup`, `MListSubheader`).
- Example applications using `MList`: flick, music, org, photo, recipes, travel (upstream `src/examples`; summaries in the examples section of the knowledge base).
