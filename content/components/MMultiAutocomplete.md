---
name: MMultiAutocomplete
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Menus"
  url: "https://m3.material.io/components/menus/overview"
  expressive: false
since: "0.3.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MMultiAutocomplete }
related: [MAutocomplete, MMultiSelect, MTagInput, MCheckbox, MChip]
keywords: [multi autocomplete, multi value autocomplete, chips input, typeahead multiple, searchable multi select, tokens, wielokrotne autouzupełnianie, wiele wartości, podpowiedzi, wybór wielu z podpowiedziami, chipsy, wyszukiwanie i wybór, odbiorcy, kategorie, tagi]
sources:
  - "pkg:src/components/MMultiAutocomplete.vue:21-61"
  - "pkg:src/components/MMultiAutocomplete.vue:96-323"
  - "pkg:src/components/MMultiAutocomplete.vue:394-493"
  - "pkg:src/components/MMultiAutocomplete.vue:505-591"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:166"
  - "lib@63e26b0:CHANGELOG.md:495"
  - "lib@63e26b0:CHANGELOG.md:579"
  - "lib@63e26b0:CHANGELOG.md:902"
  - "lib@63e26b0:CHANGELOG.md:925"
  - "lib@63e26b0:CHANGELOG.md:1323"
  - "docs@a6d865f:src/pages/components/inputs/MMultiAutocomplete.vue"
  - "https://m3.material.io/components/menus/overview"
  - "pkg:src/composables/_useFollowAnchor.ts:8-97"
verified: { by: "c01-inputs-fields", at: "2026-11-26", method: "source-read" }
---

## Summary

A multi-value autocomplete: chips for the chosen values and a text input inside the same field, a checkbox list that
filters as you type, Enter to toggle the highlighted option and Backspace to remove the last chip.

## Usage

### When to use

- Picking several items from a long known list where typing is faster than scrolling: recipients, products, tags from a
  fixed vocabulary, locations.
- Keyboard-first entry: type, Enter, type, Enter, without leaving the field.

### When not to use

- A short list: `MMultiSelect` (checkbox panel, optional search box). One value: `MAutocomplete`.
- Values that are not in a list: `MTagInput`.
- A filter with two or three always-visible options: filter chips (`MChip`).
- M3 guidance: https://m3.material.io/components/menus/overview

## Anatomy and variants

- A wrapping field with chips (`secondary-container`, close button) and an inline input, floating label, optional
  leading icon, clear button and arrow, `hint` or `errorLabel` below (source: pkg:src/components/MMultiAutocomplete.vue:394-460;
  pkg:src/components/MMultiAutocomplete.vue:492-493).
- At most `maxChips` (default 3) chips show, then a "+N" pill with the hidden labels as a tooltip that expands the rest
  inline; a fold icon collapses again (source: pkg:src/components/MMultiAutocomplete.vue:135-157; pkg:src/components/MMultiAutocomplete.vue:420-434).
- Docked panel (`mode="docked"`, default): a listbox-like group of `MCheckbox` rows, up to 240px, opening below or above
  the field. Modal (`mode="modal"`): a dialog with title, close button, its own search input and the same rows
  (source: pkg:src/components/MMultiAutocomplete.vue:177-188; pkg:src/components/MMultiAutocomplete.vue:507-591).
- `MultiSelectOption` is `{ label, value, disabled? }` (source: pkg:src/components/MMultiAutocomplete.vue:16; pkg:dist/api.json).
- `hideSelected` removes chosen options from the list (source: pkg:src/components/MMultiAutocomplete.vue:123-127).

## Behavior

- **Opening**: focusing the input opens the list; typing also opens it (source: pkg:src/components/MMultiAutocomplete.vue:200-210;
  pkg:src/components/MMultiAutocomplete.vue:225-241).
- **Filtering** is local: "label contains the query", case-insensitive; with `debounce` above 0 the filter is delayed and
  `debounced` fires with the query, otherwise `debounced` is never emitted (source: pkg:src/components/MMultiAutocomplete.vue:96-109;
  pkg:src/components/MMultiAutocomplete.vue:123-131).
- **Keyboard**: ArrowDown and ArrowUp move a highlight over enabled options (wrapping), Enter toggles the highlighted
  option or the first enabled one when nothing is highlighted, Backspace in an empty input removes the last chosen value,
  Escape closes and leaves the field (source: pkg:src/components/MMultiAutocomplete.vue:255-298).
- **Toggling** emits a new array (a value is appended when added), clears the typed text, keeps the list open and
  returns focus to the input (source: pkg:src/components/MMultiAutocomplete.vue:159-168; pkg:src/components/MMultiAutocomplete.vue:289-296).
- **Chip removal**: the close button removes a value and refocuses the input; it is not rendered when `disabled`
  (source: pkg:src/components/MMultiAutocomplete.vue:170-175; pkg:src/components/MMultiAutocomplete.vue:410-419; lib@63e26b0:CHANGELOG.md:925).
- **Leaving the field** (blur to outside, outside click) closes the list and discards the query; scrolling the page keeps the
  docked panel open: it is re-placed on scroll/resize and closes only when the field scrolls out of view (source: pkg:src/components/MMultiAutocomplete.vue:283; pkg:src/composables/_useFollowAnchor.ts:8-97).
- **clearable** empties the array and closes the list (source: pkg:src/components/MMultiAutocomplete.vue:468-474).
- The modal locks page scroll and joins the Escape stack (source: pkg:src/components/MMultiAutocomplete.vue:222-223; lib@63e26b0:CHANGELOG.md:495; lib@63e26b0:CHANGELOG.md:579).
- A value with no matching option still shows as a chip, labelled with `String(value)` (source: pkg:src/components/MMultiAutocomplete.vue:135-151).
- `class`, `style` and other attributes are forwarded to the field `<div>` (source: pkg:src/components/MMultiAutocomplete.vue:21-23; lib@63e26b0:CHANGELOG.md:902).
- Choosing an option (click or Enter) emits a new array, clears the query and returns focus to the input, so the docked list stays open for the next pick; a value in `modelValue` that has no option still renders as `String(value)` chip (source: pkg:src/components/MMultiAutocomplete.vue:171-201).
- Filtering is a case-insensitive `label.includes(query)` with no diacritics folding; `name` is not rendered to the DOM and only registers the field in `MForm`; `blur` has no payload and is skipped while the list is open (source: pkg:src/components/MMultiAutocomplete.vue:156-164; pkg:src/components/MMultiAutocomplete.vue:409-412).

## Styling

- M3 tokens inside the component, as for `MMultiSelect` (source: pkg:src/components/MMultiAutocomplete.vue:331-357).
- Use `maxChips` to limit growth; chips longer than the field are cut with an ellipsis (source: pkg:src/components/MMultiAutocomplete.vue:409;
  lib@63e26b0:CHANGELOG.md:166).
- Give the component a width class (it goes to the field `<div>`); `fieldBg` fixes the outlined label cut-out
  (source: pkg:src/components/MMultiAutocomplete.vue:21-23).
- Layout contract: root `div.flex.flex-col.gap-1` (receives `class`/`style`/listeners because `inheritAttrs` is off and `$attrs` is bound on it), trigger `flex min-h-[56px] w-full min-w-0 flex-wrap gap-1.5`: chips wrap and the field grows taller; each chip is `max-w-full min-w-0` with a `truncate`d label and `v-overflow-title`. Default `maxChips` collapses extra chips into "+N" (click to expand) (source: pkg:src/components/MMultiAutocomplete.vue:359-365; pkg:src/components/MMultiAutocomplete.vue:416; pkg:src/components/MMultiAutocomplete.vue:443-450).

## Accessibility

- The input is `role="combobox"` with `aria-autocomplete="list"`, `aria-expanded`, `aria-controls` and `aria-disabled`;
  it has no `aria-activedescendant`, `aria-required` or `aria-invalid`, so the highlighted row is not announced
  (inferred from source: pkg:src/components/MMultiAutocomplete.vue:437-449).
- The docked options are a `role="group"` labelled by the field label; rows are real checkboxes
  (source: pkg:src/components/MMultiAutocomplete.vue:512-531).
- Chip remove buttons are named "Remove <label>" (locale key `remove`), the clear button from `clear`, the modal close
  button from `close` (source: pkg:src/components/MMultiAutocomplete.vue:411; pkg:src/components/MMultiAutocomplete.vue:469; pkg:src/components/MMultiAutocomplete.vue:550).
- The label is tied to the input with `for` (source: pkg:src/components/MMultiAutocomplete.vue:463).

## SSR / Nuxt

The field renders on the server; the panel and modal appear only after interaction, in a `Teleport to="body"`
(source: pkg:src/components/MMultiAutocomplete.vue:313-320; pkg:src/components/MMultiAutocomplete.vue:505-546). Auto-imported as `<MMultiAutocomplete>`.
- Fragment root (field `div` + `<Teleport to="body">`), empty Teleport at hydration, `useId()` ids, outlined `--field-bg` starts as `var(--color-surface)` and is refined after mount (source: pkg:src/components/MMultiAutocomplete.vue:416-421).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMultiAutocomplete } from '@m3ui-vue/m3ui-vue'

const options = [
  { label: 'Elektronika', value: 'electronics' },
  { label: 'Odzież', value: 'clothes' },
  { label: 'Dom i ogród', value: 'home' },
]
const picked = ref<string[]>([])
</script>

<template>
  <MMultiAutocomplete v-model="picked" :options="options" label="Kategorie" />
</template>
```

### Typical: outlined, chip limit, hide chosen, clear

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MMultiAutocomplete } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ people: { id: string; name: string }[] }>()

const recipients = ref<string[]>([])
const options = computed(() => props.people.map((p) => ({ label: p.name, value: p.id })))
</script>

<template>
  <MMultiAutocomplete
    v-model="recipients"
    :options="options"
    label="Odbiorcy"
    variant="outlined"
    leading-icon="group"
    :max-chips="2"
    hide-selected
    clearable
    no-results-text="Nikogo nie znaleziono"
    hint="Wpisz imię i naciśnij Enter"
  />
</template>
```

### Advanced: debounced server search and a modal on small screens

```vue
<script setup lang="ts">
import { MMultiAutocomplete } from '@m3ui-vue/m3ui-vue'

defineProps<{
  results: { label: string; value: string }[]
  compact: boolean
}>()

const emit = defineEmits<{ search: [query: string] }>()
const selected = defineModel<string[]>({ default: () => [] })

// Keep already chosen values among `results`, otherwise their chips fall back to the raw value as a label.
</script>

<template>
  <MMultiAutocomplete
    v-model="selected"
    :options="results"
    label="Produkty"
    :debounce="300"
    :mode="compact ? 'modal' : 'docked'"
    :max-chips="3"
    @debounced="emit('search', $event)"
  />
</template>
```

### Scenario: assign several locations to a product

```vue
<!-- nuxt -->
<script setup lang="ts">
defineProps<{ locations: { id: string; code: string }[] }>()
const locationIds = defineModel<string[]>({ default: () => [] })
</script>

<template>
  <MMultiAutocomplete
    v-model="locationIds"
    :options="locations.map((l) => ({ label: l.code, value: l.id }))"
    label="Lokalizacje"
    variant="outlined"
    leading-icon="warehouse"
    mode="modal"
    clearable
  />
</template>
```

## Pitfalls

- Enter toggles the first match when nothing is highlighted, even with an empty query; on a scanner-driven screen a
  stray Enter changes the selection (source: pkg:src/components/MMultiAutocomplete.vue:289-296).
- After a toggle the input text is emptied, but the list filter is not reset until you type or close, so the list can
  stay filtered by the previous query (inferred from source: pkg:src/components/MMultiAutocomplete.vue:99-103;
  pkg:src/components/MMultiAutocomplete.vue:159-168).
- Server-side search needs `debounce` above 0 and results whose labels contain the query, because the component filters
  again by label (source: pkg:src/components/MMultiAutocomplete.vue:96-109; pkg:src/components/MMultiAutocomplete.vue:128-130).
- Chosen values that are missing from the current `options` show their raw value (`String(value)`) as the chip text; keep
  chosen items in the list or map labels yourself (source: pkg:src/components/MMultiAutocomplete.vue:135-151).
- Accents are not folded in the filter ("lodz" does not match "Łódź") (source: pkg:src/components/MMultiAutocomplete.vue:128-130).
- Unlike `MMultiSelect`, there is no slot for a custom empty text and no `searchable`/`searchPlaceholder` props: the search is the
  input itself, and the modal search placeholder is the locale key `search` (source: pkg:dist/api.json;
  pkg:src/components/MMultiAutocomplete.vue:559).
- `placeholder` shows only when the field has no label and no chips (source: pkg:src/components/MMultiAutocomplete.vue:442).
- Page scroll does not close the docked list; it follows the field until the field leaves the visible area of its scroll container (source: pkg:src/components/MMultiAutocomplete.vue:283; pkg:src/composables/_useFollowAnchor.ts:8-60).
- Changing `debounce` after setup has no effect (inferred from source: pkg:src/components/MMultiAutocomplete.vue:96-97).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mmultiautocomplete
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MMultiAutocomplete.vue
- Used by example apps: mail.
