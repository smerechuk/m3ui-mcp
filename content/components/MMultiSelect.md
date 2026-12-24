---
name: MMultiSelect
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Menus"
  url: "https://m3.material.io/components/menus/overview"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MMultiSelect }
related: [MSelect, MMultiAutocomplete, MTagInput, MCheckbox, MChip]
keywords: [multi select, multiselect, multiple choice, checkboxes dropdown, chips, select many, filter by several]
sources:
  - "pkg:src/components/MMultiSelect.vue:29-56"
  - "pkg:src/components/MMultiSelect.vue:74-147"
  - "pkg:src/components/MMultiSelect.vue:197-245"
  - "pkg:src/components/MMultiSelect.vue:250-341"
  - "pkg:dist/api.json"
  - "lib@cdd6293:CHANGELOG.md:878"
  - "lib@cdd6293:CHANGELOG.md:1259"
  - "lib@cdd6293:CHANGELOG.md:1291"
  - "lib@cdd6293:CHANGELOG.md:1614"
  - "lib@cdd6293:CHANGELOG.md:1637"
  - "docs@e5c48b9:src/pages/components/inputs/MMultiSelect.vue"
  - "https://m3.material.io/components/menus/overview"
  - "pkg:src/composables/_useFollowAnchor.ts:8-97"
verified: { by: "c01-inputs-fields", at: "2026-11-26", method: "source-read" }
---

## Summary

A select that holds several values: the chosen options show as removable chips in the field (with a "+N" overflow), and
the list is a panel of checkbox rows with an optional search box, docked below the field or as a modal dialog.

## Usage

### When to use

- A known list from which the user may pick zero or more: categories, statuses, carriers, filter facets.
- A filter that should stay compact on a phone: the field grows by chip rows and `maxChips` caps them.

### When not to use

- One value: `MSelect`. Free-form values: `MTagInput`.
- A very long list that needs filtering as you type in the field itself: `MMultiAutocomplete`.
- Two or three always-visible toggles: `MChip` filter chips or checkboxes.
- M3 guidance: https://m3.material.io/components/menus/overview

## Anatomy and variants

- A 56px (or taller, wrapping) trigger with chips, a floating label, optional clear button and a drop-down arrow,
  `hint` or `errorLabel` below (source: pkg:src/components/MMultiSelect.vue:197-245).
- Chips are `secondary-container` pills with a close button; at most `maxChips` (default 3) show, then a "+N" pill
  that expands them inline, and a fold icon collapses again (source: pkg:src/components/MMultiSelect.vue:85-98;
  pkg:src/components/MMultiSelect.vue:208-235).
- Docked panel (`mode="docked"`, default): up to 240px high, with a sticky search field when `searchable` (default true)
  and `MCheckbox` rows. Modal (`mode="modal"`): scrim and a 28px-corner dialog with the label or `placeholder` as title,
  a close button, search and the same rows (source: pkg:src/components/MMultiSelect.vue:250-341).
- `MultiSelectOption`: `label`, `value` (any type), `disabled?` (source: pkg:dist/api.json).
- `hideSelected` removes already chosen options from the list (source: pkg:src/components/MMultiSelect.vue:77-83).

## Behavior

- **v-model** is an array of option values; every toggle emits a new array, with the clicked value appended at the end
  when added (source: pkg:src/components/MMultiSelect.vue:100-107). Order is the order of selection, not of `options`.
- **Matching** is `===` or a `JSON.stringify` comparison for objects (source: pkg:src/components/MMultiSelect.vue:74-76).
- **Search** filters the options by a case-insensitive "label contains" test; it is cleared each time the list opens
  (source: pkg:src/components/MMultiSelect.vue:83; pkg:src/components/MMultiSelect.vue:111-117).
- **Opening** focuses the search box (docked, when searchable) (source: pkg:src/components/MMultiSelect.vue:115-116).
- **Closing**: `mousedown` outside the field and panel, the field scrolling out of view (page scroll alone keeps the panel open and re-places it), the trigger's Enter or Space, or Escape
  while focus is on the trigger (source: pkg:src/components/MMultiSelect.vue:127-136; pkg:src/components/MMultiSelect.vue:201-204).
  The panel stays open while you tick several options.
- **Chip removal**: the chip's close button removes that value without opening the list; it is not rendered when `disabled`
  (source: pkg:src/components/MMultiSelect.vue:109-111; pkg:src/components/MMultiSelect.vue:214-222; lib@cdd6293:CHANGELOG.md:1637).
- **clearable** shows a clear button that empties the array and closes the list (source: pkg:src/components/MMultiSelect.vue:243-245).
- A value without a matching option still shows as a chip, using `String(value)` as the label
  (source: pkg:src/components/MMultiSelect.vue:85-89).
- **`#no-results`** slot replaces the empty text, in the docked panel only; the modal always uses `noResultsText` or the
  locale `noResults` (source: pkg:src/components/MMultiSelect.vue:263-265; pkg:src/components/MMultiSelect.vue:332-337).
- Page scroll is locked while the modal is open (source: pkg:src/components/MMultiSelect.vue:126; lib@cdd6293:CHANGELOG.md:1291).
- `class`, `style` and other attributes are forwarded to the field `<div>` (source: pkg:src/components/MMultiSelect.vue:197; lib@cdd6293:CHANGELOG.md:1614).
- `modelValue` is an array (default `[]`); toggling emits a new array: removing keeps the order, adding appends. Comparison uses `===` or JSON equality for objects. A value in `modelValue` that is not in `options` still gets a chip labelled `String(value)` (source: pkg:src/components/MMultiSelect.vue:91-111).
- `required` is satisfied by a non-empty array; `name` is not rendered to the DOM (trigger is a `<div>`), it only registers the field in `MForm`. `blur` has no payload and is emitted when focus leaves the root (skipped while the panel is open) (source: pkg:src/components/MMultiSelect.vue:71-82; pkg:src/components/MMultiSelect.vue:207-208).

## Styling

- M3 tokens inside the component (`surface-container-highest`, `secondary-container`, `primary`, `error`); the trigger
  grows with chip rows (`min-h-[56px]`, wrapping) (source: pkg:src/components/MMultiSelect.vue:152-196).
- Control chip count with `maxChips` rather than CSS; a chip longer than the field is cut with an ellipsis
  (source: pkg:src/components/MMultiSelect.vue:213; lib@cdd6293:CHANGELOG.md:878).
- Give the component a width class (forwarded to the field), otherwise it follows its content (source: pkg:src/components/MMultiSelect.vue:197).
- The docked panel is `fixed` at `z-500`, the modal at `z-50` (source: pkg:src/components/MMultiSelect.vue:254; pkg:src/components/MMultiSelect.vue:269).
- Layout contract: the root is a block-level `div.flex.flex-col.gap-1` (fills a block parent, content-sized as a flex item); `class`, `style` and `data-*` go to it; since 1.11.0 every other attribute (`id`, `aria-*`, native listeners) goes to the trigger (source: pkg:src/components/MMultiSelect.vue:83; pkg:src/components/MMultiSelect.vue:223-233). The trigger is `flex min-h-[56px] w-full min-w-0 flex-wrap gap-1.5`: chips wrap onto new lines and the field grows taller instead of clipping, up to `maxChips` (default 3) chips plus a "+N" overflow chip; each chip is `max-w-full min-w-0` with a `truncate`d label (full text as `title` via `v-overflow-title`), so a long label ends in an ellipsis inside the chip. Clicking "+N" expands all chips in place (an `unfold_less` chip collapses them). The trigger is `role="button"` (not `combobox`) with `aria-haspopup`, and the `placeholder` text is rendered with `opacity-0`, i.e. it is invisible: use `label` (source: pkg:src/components/MMultiSelect.vue:196; pkg:src/components/MMultiSelect.vue:224-249; pkg:src/components/MMultiSelect.vue:65).

## Accessibility

- The trigger is `role="button"` with `aria-expanded`, `aria-haspopup`, `aria-controls` and `aria-labelledby` from the
  label; the docked options are a `role="group"` labelled by the field label, each a real checkbox (source: pkg:src/components/MMultiSelect.vue:197-200;
  pkg:src/components/MMultiSelect.vue:256-262; lib@cdd6293:CHANGELOG.md:1259).
- Unlike `MSelect` it is not a combobox/listbox and the trigger has no `aria-required` or `aria-invalid`
  (inferred from source: pkg:src/components/MMultiSelect.vue:197-207).
- Chip remove buttons are named "Remove <label>" from the locale key `remove`; the clear button from `clear`; the modal
  close button from `close` (source: pkg:src/components/MMultiSelect.vue:215; pkg:src/components/MMultiSelect.vue:245; pkg:src/components/MMultiSelect.vue:276).
- Inside the open panel there is no arrow-key navigation: move with Tab between the search box and checkboxes and
  toggle with Space (inferred from source: pkg:src/components/MMultiSelect.vue:256-262).

## SSR / Nuxt

The closed field renders on the server; the docked panel and the modal are behind `v-if` inside a `Teleport to="body"`
and appear only after opening (source: pkg:src/components/MMultiSelect.vue:250-268; pkg:src/components/MMultiSelect.vue:138-147).
The `mousedown` document listener is added after mount; the follow-anchor listeners attach only while the panel is open. Auto-imported as `<MMultiSelect>`.
- Fragment root (field `div` + `<Teleport to="body">`) with an empty Teleport at hydration; `useId()` ids; outlined `--field-bg` is `var(--color-surface)` on the server and refined after mount (source: pkg:src/components/MMultiSelect.vue:83; pkg:src/components/MMultiSelect.vue:212-217).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMultiSelect } from '@m3ui-vue/m3ui-vue'

const options = [
  { label: 'New', value: 'new' },
  { label: 'In progress', value: 'open' },
  { label: 'Closed', value: 'closed' },
]
const selected = ref<string[]>([])
</script>

<template>
  <MMultiSelect v-model="selected" :options="options" label="Statuses" />
</template>
```

### Typical: outlined, clearable, chip limit, no search

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMultiSelect } from '@m3ui-vue/m3ui-vue'

const options = [
  { label: 'Parcel locker', value: 'locker' },
  { label: 'Courier', value: 'courier' },
  { label: 'Post office', value: 'post' },
  { label: 'In-person pickup', value: 'pickup', disabled: true },
]
const carriers = ref<string[]>(['courier'])
</script>

<template>
  <MMultiSelect
    v-model="carriers"
    :options="options"
    label="Carriers"
    variant="outlined"
    leading-icon="local_shipping"
    :searchable="false"
    :max-chips="2"
    clearable
    hint="Showing orders of these carriers"
    class="w-80"
  />
</template>
```

### Advanced: object values, hidden selected, custom empty state

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MMultiSelect } from '@m3ui-vue/m3ui-vue'

interface Zone { code: string; name: string }

const props = defineProps<{ zones: Zone[] }>()
const picked = defineModel<Zone[]>({ default: () => [] })

const options = computed(() => props.zones.map((zone) => ({ label: `${zone.code} ${zone.name}`, value: zone })))
</script>

<template>
  <MMultiSelect
    v-model="picked"
    :options="options"
    label="Zones"
    search-placeholder="Search zones"
    hide-selected
  >
    <template #no-results>
      <p class="px-4 py-3 text-body-medium text-on-surface-variant">No zones match the search</p>
    </template>
  </MMultiSelect>
</template>
```

### Scenario: order filter on the phone

```vue
<!-- nuxt -->
<script setup lang="ts">
defineProps<{ statuses: { id: number; name: string }[] }>()
const statusIds = defineModel<number[]>({ default: () => [] })
</script>

<template>
  <MMultiSelect
    v-model="statusIds"
    :options="statuses.map((s) => ({ label: s.name, value: s.id }))"
    label="Order statuses"
    mode="modal"
    :max-chips="2"
    clearable
  />
</template>
```

## Pitfalls

- `placeholder` is not visible: in the field it is an invisible spacer, and it is used as the modal title only when there
  is no `label` (inferred from source: pkg:src/components/MMultiSelect.vue:236-239; pkg:src/components/MMultiSelect.vue:275).
- Searchable by default: opening the docked panel focuses a text input, which brings up the on-screen keyboard on a
  phone. Set `searchable` to false for short lists or use `mode="modal"` (inferred from source: pkg:src/components/MMultiSelect.vue:115-116; pkg:src/components/MMultiSelect.vue:256).
- Escape: the trigger handles it, but while the search box has focus nothing closes the panel (the search input has no
  key handler) and the key is not stopped, so a surrounding `MDialog` may close instead. Click outside to close
  (inferred from source: pkg:src/components/MMultiSelect.vue:204; pkg:src/components/MMultiSelect.vue:256).
- The modal does not join the Escape stack (inferred from source: pkg:src/components/MMultiSelect.vue:15-28).
- The docked panel always opens below the field with no flip; near the bottom of a short screen prefer `mode="modal"`
  (inferred from source: pkg:src/components/MMultiSelect.vue:111).
- Page scroll does not close the docked panel: `useFollowAnchor` re-places it on scroll/resize and closes it only when the field leaves the visible area of its scroll container (source: pkg:src/components/MMultiSelect.vue:189; pkg:src/composables/_useFollowAnchor.ts:8-97).
- The emitted order follows clicks. Sort in your code if the order matters (source: pkg:src/components/MMultiSelect.vue:100-107).
- Emptying uses `[]`, never `null`; `modelValue` must be an array (source: pkg:src/components/MMultiSelect.vue:76; pkg:src/components/MMultiSelect.vue:245).
- There is no `debounce` and no `debounced` event on this component (it only filters locally) (source: pkg:dist/api.json).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mmultiselect
- GitHub: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/inputs/MMultiSelect.vue
- Used by example apps: forge.
