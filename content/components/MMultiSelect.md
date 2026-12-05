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
  - "pkg:src/components/MMultiSelect.vue:22-92"
  - "pkg:src/components/MMultiSelect.vue:108-238"
  - "pkg:src/components/MMultiSelect.vue:312-380"
  - "pkg:src/components/MMultiSelect.vue:410-502"
  - "pkg:dist/api.json"
  - "lib@9f843a3:CHANGELOG.md:246"
  - "lib@9f843a3:CHANGELOG.md:627"
  - "lib@9f843a3:CHANGELOG.md:659"
  - "lib@9f843a3:CHANGELOG.md:982"
  - "lib@9f843a3:CHANGELOG.md:1005"
  - "docs@5c4de07:src/pages/components/inputs/MMultiSelect.vue"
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
  `hint` or `errorLabel` below (source: pkg:src/components/MMultiSelect.vue:312-380).
- Chips are `secondary-container` pills with a close button; at most `maxChips` (default 3) show, then a "+N" pill
  that expands them inline, and a fold icon collapses again (source: pkg:src/components/MMultiSelect.vue:137-159;
  pkg:src/components/MMultiSelect.vue:329-363).
- Docked panel (`mode="docked"`, default): up to 240px high, with a sticky search field when `searchable` (default true)
  and `MCheckbox` rows. Modal (`mode="modal"`): scrim and a 28px-corner dialog with the label or `placeholder` as title,
  a close button, search and the same rows (source: pkg:src/components/MMultiSelect.vue:410-502).
- `MultiSelectOption`: `label`, `value` (any type), `disabled?` (source: pkg:dist/api.json).
- `hideSelected` removes already chosen options from the list (source: pkg:src/components/MMultiSelect.vue:120-124).

## Behavior

- **v-model** is an array of option values; every toggle emits a new array, with the clicked value appended at the end
  when added (source: pkg:src/components/MMultiSelect.vue:161-168). Order is the order of selection, not of `options`.
- **Matching** is `===` or a `JSON.stringify` comparison for objects (source: pkg:src/components/MMultiSelect.vue:108-116).
- **Search** filters the options by a case-insensitive "label contains" test; it is cleared each time the list opens
  (source: pkg:src/components/MMultiSelect.vue:125-134; pkg:src/components/MMultiSelect.vue:186-198).
- **Opening** focuses the search box (docked, when searchable) (source: pkg:src/components/MMultiSelect.vue:196-197).
- **Closing**: `mousedown` outside the field and panel, the field scrolling out of view (page scroll alone keeps the panel open and re-places it), the trigger's Enter or Space, or Escape
  while focus is on the trigger (source: pkg:src/components/MMultiSelect.vue:219-229; pkg:src/components/MMultiSelect.vue:322-325).
  The panel stays open while you tick several options.
- **Chip removal**: the chip's close button removes that value without opening the list; it is not rendered when `disabled`
  (source: pkg:src/components/MMultiSelect.vue:170-174; pkg:src/components/MMultiSelect.vue:337-345; lib@9f843a3:CHANGELOG.md:1005).
- **clearable** shows a clear button that empties the array and closes the list (source: pkg:src/components/MMultiSelect.vue:372-380).
- A value without a matching option still shows as a chip, using `String(value)` as the label
  (source: pkg:src/components/MMultiSelect.vue:137-142).
- **`#no-results`** slot replaces the empty text, in the docked panel only; the modal always uses `noResultsText` or the
  locale `noResults` (source: pkg:src/components/MMultiSelect.vue:443-447; pkg:src/components/MMultiSelect.vue:493-498).
- Page scroll is locked while the modal is open (source: pkg:src/components/MMultiSelect.vue:217; lib@9f843a3:CHANGELOG.md:659).
- `class`, `style` and other attributes are forwarded to the field `<div>` (source: pkg:src/components/MMultiSelect.vue:294; lib@9f843a3:CHANGELOG.md:982).
- `modelValue` is an array (default `[]`); toggling emits a new array: removing keeps the order, adding appends. Comparison uses `===` or JSON equality for objects. A value in `modelValue` that is not in `options` still gets a chip labelled `String(value)` (source: pkg:src/components/MMultiSelect.vue:148-192).
- `required` is satisfied by a non-empty array; `name` is not rendered to the DOM (trigger is a `<div>`), it only registers the field in `MForm`. `blur` has no payload and is emitted when focus leaves the root (skipped while the panel is open) (source: pkg:src/components/MMultiSelect.vue:105-121; pkg:src/components/MMultiSelect.vue:328-331).

## Styling

- M3 tokens inside the component (`surface-container-highest`, `secondary-container`, `primary`, `error`); the trigger
  grows with chip rows (`min-h-[56px]`, wrapping) (source: pkg:src/components/MMultiSelect.vue:243-276).
- Control chip count with `maxChips` rather than CSS; a chip longer than the field is cut with an ellipsis
  (source: pkg:src/components/MMultiSelect.vue:336; lib@9f843a3:CHANGELOG.md:246).
- Give the component a width class (forwarded to the field), otherwise it follows its content (source: pkg:src/components/MMultiSelect.vue:294).
- The docked panel is `fixed` at `z-500`, the modal at `z-50` (source: pkg:src/components/MMultiSelect.vue:413; pkg:src/components/MMultiSelect.vue:456).
- Layout contract: the root is a block-level `div.flex.flex-col.gap-1` (fills a block parent, content-sized as a flex item); `class`, `style` and `data-*` go to it; since 1.11.0 every other attribute (`id`, `aria-*`, native listeners) goes to the trigger (source: pkg:src/components/MMultiSelect.vue:127; pkg:src/components/MMultiSelect.vue:353-361). The trigger is `flex min-h-[56px] w-full min-w-0 flex-wrap gap-1.5`: chips wrap onto new lines and the field grows taller instead of clipping, up to `maxChips` (default 3) chips plus a "+N" overflow chip; each chip is `max-w-full min-w-0` with a `truncate`d label (full text as `title` via `v-overflow-title`), so a long label ends in an ellipsis inside the chip. Clicking "+N" expands all chips in place (an `unfold_less` chip collapses them). The trigger is `role="button"` (not `combobox`) with `aria-haspopup`, and the `placeholder` text is rendered with `opacity-0`, i.e. it is invisible: use `label` (source: pkg:src/components/MMultiSelect.vue:271-276; pkg:src/components/MMultiSelect.vue:354-409; pkg:src/components/MMultiSelect.vue:99).

## Accessibility

- The trigger is `role="button"` with `aria-expanded`, `aria-haspopup`, `aria-controls` and `aria-labelledby` from the
  label; the docked options are a `role="group"` labelled by the field label, each a real checkbox (source: pkg:src/components/MMultiSelect.vue:316-321;
  pkg:src/components/MMultiSelect.vue:429-442; lib@9f843a3:CHANGELOG.md:627).
- Unlike `MSelect` it is not a combobox/listbox and the trigger has no `aria-required` or `aria-invalid`
  (inferred from source: pkg:src/components/MMultiSelect.vue:313-328).
- Chip remove buttons are named "Remove <label>" from the locale key `remove`; the clear button from `clear`; the modal
  close button from `close` (source: pkg:src/components/MMultiSelect.vue:338; pkg:src/components/MMultiSelect.vue:374; pkg:src/components/MMultiSelect.vue:462).
- Inside the open panel there is no arrow-key navigation: move with Tab between the search box and checkboxes and
  toggle with Space (inferred from source: pkg:src/components/MMultiSelect.vue:419-442).

## SSR / Nuxt

The closed field renders on the server; the docked panel and the modal are behind `v-if` inside a `Teleport to="body"`
and appear only after opening (source: pkg:src/components/MMultiSelect.vue:410-455; pkg:src/components/MMultiSelect.vue:231-238).
The `mousedown` document listener is added after mount; the follow-anchor listeners attach only while the panel is open. Auto-imported as `<MMultiSelect>`.
- Fragment root (field `div` + `<Teleport to="body">`) with an empty Teleport at hydration; `useId()` ids; outlined `--field-bg` is `var(--color-surface)` on the server and refined after mount (source: pkg:src/components/MMultiSelect.vue:126; pkg:src/components/MMultiSelect.vue:335-340).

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
  is no `label` (inferred from source: pkg:src/components/MMultiSelect.vue:364-366; pkg:src/components/MMultiSelect.vue:461).
- Searchable by default: opening the docked panel focuses a text input, which brings up the on-screen keyboard on a
  phone. Set `searchable` to false for short lists or use `mode="modal"` (inferred from source: pkg:src/components/MMultiSelect.vue:196-197; pkg:src/components/MMultiSelect.vue:416-427).
- Escape: the trigger handles it, but while the search box has focus nothing closes the panel (the search input has no
  key handler) and the key is not stopped, so a surrounding `MDialog` may close instead. Click outside to close
  (inferred from source: pkg:src/components/MMultiSelect.vue:325; pkg:src/components/MMultiSelect.vue:419-425).
- The modal does not join the Escape stack (inferred from source: pkg:src/components/MMultiSelect.vue:12-21).
- The docked panel always opens below the field with no flip; near the bottom of a short screen prefer `mode="modal"`
  (inferred from source: pkg:src/components/MMultiSelect.vue:176-184).
- Page scroll does not close the docked panel: `useFollowAnchor` re-places it on scroll/resize and closes it only when the field leaves the visible area of its scroll container (source: pkg:src/components/MMultiSelect.vue:259; pkg:src/composables/_useFollowAnchor.ts:8-97).
- The emitted order follows clicks. Sort in your code if the order matters (source: pkg:src/components/MMultiSelect.vue:161-168).
- Emptying uses `[]`, never `null`; `modelValue` must be an array (source: pkg:src/components/MMultiSelect.vue:118; pkg:src/components/MMultiSelect.vue:378).
- There is no `debounce` and no `debounced` event on this component (it only filters locally) (source: pkg:dist/api.json).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mmultiselect
- GitHub: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MMultiSelect.vue
- Used by example apps: forge.
