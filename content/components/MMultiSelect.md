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
keywords: [multi select, multiselect, multiple choice, checkboxes dropdown, chips, select many, filter by several, wielokrotny wybór, wybór wielu, lista wielokrotnego wyboru, wiele opcji, zaznaczanie, kategorie, filtry, znaczniki]
sources:
  - "pkg:src/components/MMultiSelect.vue:16-86"
  - "pkg:src/components/MMultiSelect.vue:102-225"
  - "pkg:src/components/MMultiSelect.vue:299-366"
  - "pkg:src/components/MMultiSelect.vue:396-488"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:23"
  - "lib@9a05736:CHANGELOG.md:404"
  - "lib@9a05736:CHANGELOG.md:436"
  - "lib@9a05736:CHANGELOG.md:759"
  - "lib@9a05736:CHANGELOG.md:782"
  - "docs@51b7fdc:src/pages/components/inputs/MMultiSelect.vue"
  - "https://m3.material.io/components/menus/overview"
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
  `hint` or `errorLabel` below (source: pkg:src/components/MMultiSelect.vue:299-366).
- Chips are `secondary-container` pills with a close button; at most `maxChips` (default 3) show, then a "+N" pill
  that expands them inline, and a fold icon collapses again (source: pkg:src/components/MMultiSelect.vue:124-146;
  pkg:src/components/MMultiSelect.vue:316-349).
- Docked panel (`mode="docked"`, default): up to 240px high, with a sticky search field when `searchable` (default true)
  and `MCheckbox` rows. Modal (`mode="modal"`): scrim and a 28px-corner dialog with the label or `placeholder` as title,
  a close button, search and the same rows (source: pkg:src/components/MMultiSelect.vue:396-488).
- `MultiSelectOption`: `label`, `value` (any type), `disabled?` (source: pkg:dist/api.json).
- `hideSelected` removes already chosen options from the list (source: pkg:src/components/MMultiSelect.vue:114-118).

## Behavior

- **v-model** is an array of option values; every toggle emits a new array, with the clicked value appended at the end
  when added (source: pkg:src/components/MMultiSelect.vue:148-155). Order is the order of selection, not of `options`.
- **Matching** is `===` or a `JSON.stringify` comparison for objects (source: pkg:src/components/MMultiSelect.vue:102-110).
- **Search** filters the options by a case-insensitive "label contains" test; it is cleared each time the list opens
  (source: pkg:src/components/MMultiSelect.vue:119-121; pkg:src/components/MMultiSelect.vue:173-185).
- **Opening** focuses the search box (docked, when searchable) (source: pkg:src/components/MMultiSelect.vue:183-184).
- **Closing**: click outside the field and panel, any scroll outside the panel, the trigger's Enter or Space, or Escape
  while focus is on the trigger (source: pkg:src/components/MMultiSelect.vue:206-216; pkg:src/components/MMultiSelect.vue:309-312).
  The panel stays open while you tick several options.
- **Chip removal**: the chip's close button removes that value without opening the list; it is not rendered when `disabled`
  (source: pkg:src/components/MMultiSelect.vue:157-161; pkg:src/components/MMultiSelect.vue:324-332; lib@9a05736:CHANGELOG.md:782).
- **clearable** shows a clear button that empties the array and closes the list (source: pkg:src/components/MMultiSelect.vue:358-366).
- A value without a matching option still shows as a chip, using `String(value)` as the label
  (source: pkg:src/components/MMultiSelect.vue:124-129).
- **`#no-results`** slot replaces the empty text, in the docked panel only; the modal always uses `noResultsText` or the
  locale `noResults` (source: pkg:src/components/MMultiSelect.vue:429-433; pkg:src/components/MMultiSelect.vue:479-484).
- Page scroll is locked while the modal is open (source: pkg:src/components/MMultiSelect.vue:204; lib@9a05736:CHANGELOG.md:436).
- `class`, `style` and other attributes are forwarded to the field `<div>` (source: pkg:src/components/MMultiSelect.vue:281; lib@9a05736:CHANGELOG.md:759).

## Styling

- M3 tokens inside the component (`surface-container-highest`, `secondary-container`, `primary`, `error`); the trigger
  grows with chip rows (`min-h-[56px]`, wrapping) (source: pkg:src/components/MMultiSelect.vue:230-263).
- Control chip count with `maxChips` rather than CSS; a chip longer than the field is cut with an ellipsis
  (source: pkg:src/components/MMultiSelect.vue:323; lib@9a05736:CHANGELOG.md:23).
- Give the component a width class (forwarded to the field), otherwise it follows its content (source: pkg:src/components/MMultiSelect.vue:281).
- The docked panel is `fixed` at `z-500`, the modal at `z-50` (source: pkg:src/components/MMultiSelect.vue:399; pkg:src/components/MMultiSelect.vue:442).

## Accessibility

- The trigger is `role="button"` with `aria-expanded`, `aria-haspopup`, `aria-controls` and `aria-labelledby` from the
  label; the docked options are a `role="group"` labelled by the field label, each a real checkbox (source: pkg:src/components/MMultiSelect.vue:303-308;
  pkg:src/components/MMultiSelect.vue:415-428; lib@9a05736:CHANGELOG.md:404).
- Unlike `MSelect` it is not a combobox/listbox and the trigger has no `aria-required` or `aria-invalid`
  (inferred from source: pkg:src/components/MMultiSelect.vue:300-315).
- Chip remove buttons are named "Remove <label>" from the locale key `remove`; the clear button from `clear`; the modal
  close button from `close` (source: pkg:src/components/MMultiSelect.vue:325; pkg:src/components/MMultiSelect.vue:360; pkg:src/components/MMultiSelect.vue:448).
- Inside the open panel there is no arrow-key navigation: move with Tab between the search box and checkboxes and
  toggle with Space (inferred from source: pkg:src/components/MMultiSelect.vue:405-428).

## SSR / Nuxt

The closed field renders on the server; the docked panel and the modal are behind `v-if` inside a `Teleport to="body"`
and appear only after opening (source: pkg:src/components/MMultiSelect.vue:396-441; pkg:src/components/MMultiSelect.vue:218-225).
Document and scroll listeners are added after mount. Auto-imported as `<MMultiSelect>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMultiSelect } from '@m3ui-vue/m3ui-vue'

const options = [
  { label: 'Nowe', value: 'new' },
  { label: 'W realizacji', value: 'open' },
  { label: 'Zamknięte', value: 'closed' },
]
const selected = ref<string[]>([])
</script>

<template>
  <MMultiSelect v-model="selected" :options="options" label="Statusy" />
</template>
```

### Typical: outlined, clearable, chip limit, no search

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMultiSelect } from '@m3ui-vue/m3ui-vue'

const options = [
  { label: 'Paczkomat', value: 'locker' },
  { label: 'Kurier', value: 'courier' },
  { label: 'Poczta', value: 'post' },
  { label: 'Odbiór osobisty', value: 'pickup', disabled: true },
]
const carriers = ref<string[]>(['courier'])
</script>

<template>
  <MMultiSelect
    v-model="carriers"
    :options="options"
    label="Przewoźnicy"
    variant="outlined"
    leading-icon="local_shipping"
    :searchable="false"
    :max-chips="2"
    clearable
    hint="Pokazujemy zamówienia tych przewoźników"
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
    label="Strefy"
    search-placeholder="Szukaj strefy"
    hide-selected
  >
    <template #no-results>
      <p class="px-4 py-3 text-body-medium text-on-surface-variant">Brak stref pasujących do wyszukiwania</p>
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
    label="Statusy zamówień"
    mode="modal"
    :max-chips="2"
    clearable
  />
</template>
```

## Pitfalls

- `placeholder` is not visible: in the field it is an invisible spacer, and it is used as the modal title only when there
  is no `label` (inferred from source: pkg:src/components/MMultiSelect.vue:350-352; pkg:src/components/MMultiSelect.vue:447).
- Searchable by default: opening the docked panel focuses a text input, which brings up the on-screen keyboard on a
  phone. Set `searchable` to false for short lists or use `mode="modal"` (inferred from source: pkg:src/components/MMultiSelect.vue:183-184; pkg:src/components/MMultiSelect.vue:402-413).
- Escape: the trigger handles it, but while the search box has focus nothing closes the panel (the search input has no
  key handler) and the key is not stopped, so a surrounding `MDialog` may close instead. Click outside to close
  (inferred from source: pkg:src/components/MMultiSelect.vue:312; pkg:src/components/MMultiSelect.vue:405-411).
- The modal does not join the Escape stack (inferred from source: pkg:src/components/MMultiSelect.vue:8-15).
- The docked panel always opens below the field with no flip; near the bottom of a short screen prefer `mode="modal"`
  (inferred from source: pkg:src/components/MMultiSelect.vue:163-171).
- Any scroll outside the panel closes it, including page scroll on touch (source: pkg:src/components/MMultiSelect.vue:212-216).
- The emitted order follows clicks. Sort in your code if the order matters (source: pkg:src/components/MMultiSelect.vue:148-155).
- Emptying uses `[]`, never `null`; `modelValue` must be an array (source: pkg:src/components/MMultiSelect.vue:112; pkg:src/components/MMultiSelect.vue:364).
- There is no `debounce` and no `debounced` event on this component (it only filters locally) (source: pkg:dist/api.json).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mmultiselect
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MMultiSelect.vue
- Used by example apps: forge.
