---
name: MAutocomplete
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Menus"
  url: "https://m3.material.io/components/menus/overview"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MAutocomplete }
related: [MSelect, MMultiAutocomplete, MSearchField, MCommandPalette, MTextField]
keywords: [autocomplete, combobox, typeahead, type ahead, searchable select, filter options, suggestions, podpowiedzi, autouzupełnianie, lista z wyszukiwaniem, pole z podpowiedziami, wyszukiwanie opcji, produkt, kontrahent]
sources:
  - "pkg:src/components/MAutocomplete.vue:19-71"
  - "pkg:src/components/MAutocomplete.vue:73-281"
  - "pkg:src/components/MAutocomplete.vue:332-470"
  - "pkg:src/components/MAutocomplete.vue:472-500"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:80"
  - "lib@9a05736:CHANGELOG.md:352"
  - "lib@9a05736:CHANGELOG.md:404"
  - "lib@9a05736:CHANGELOG.md:436"
  - "lib@9a05736:CHANGELOG.md:759"
  - "docs@51b7fdc:src/pages/components/inputs/MAutocomplete.vue"
  - "https://m3.material.io/components/menus/overview"
verified: { by: "c01-inputs-fields", at: "2026-11-26", method: "source-read" }
---

## Summary

Like `MSelect`, but the field is a text input: type to filter the options, move with the arrow keys and press Enter to
choose one. The value is one option value; free text is never accepted as a value.

## Usage

### When to use

- A list long enough that scrolling it is slow (customers, products, locations), where the user knows part of the name.
- A single-choice field that can also be reached by keyboard only, with type-to-filter.
- Server-side search, by listening to `debounced` and replacing `options`, with the caveat in Pitfalls.

### When not to use

- A short list: `MSelect`, which shows everything without typing.
- Several values: `MMultiAutocomplete`. Free values: `MTagInput`, `MTextField`.
- A search box that filters content on the page: `MSearchField`.
- Navigation or commands: `MCommandPalette`.
- M3 guidance: https://m3.material.io/components/menus/overview

## Anatomy and variants

- A 56px text input in the field chrome with a floating label, optional leading icon, clear button and arrow
  (source: pkg:src/components/MAutocomplete.vue:332-413).
- `variant` filled or outlined; `mode` docked (a teleported listbox below or above the field, up to 240px) or modal (a
  dialog with its own search input) (source: pkg:src/components/MAutocomplete.vue:130-141; pkg:src/components/MAutocomplete.vue:472-500).
- `SelectOption` is `{ label, value, disabled? }`, the same type as `MSelect` (source: pkg:src/components/MAutocomplete.vue:14; pkg:dist/api.json).

## Behavior

- **Opening**: focusing the input opens the list and clears the typed text; typing also opens it. While open, the input
  shows the typed query, and once closed it shows the selected option's label (source: pkg:src/components/MAutocomplete.vue:149-159;
  pkg:src/components/MAutocomplete.vue:181-198; pkg:src/components/MAutocomplete.vue:278-281).
- **Filtering** is local: options whose `label` contains the query, case-insensitively, stay
  (source: pkg:src/components/MAutocomplete.vue:122-126).
- **Keyboard**: ArrowDown and ArrowUp move a highlight over enabled options and wrap; Enter chooses the highlighted
  option, or the first enabled one when nothing is highlighted; Escape closes and leaves the field
  (source: pkg:src/components/MAutocomplete.vue:212-248). Unlike `MSelect`, arrows move a highlight and do not change the value.
- **Choosing** emits the option's `value`, closes the list, clears the query and blurs the input
  (source: pkg:src/components/MAutocomplete.vue:171-176).
- **Leaving the field** (Tab, clicking elsewhere) closes the list and discards the typed text; the previous value stays
  (source: pkg:src/components/MAutocomplete.vue:186-191; pkg:src/components/MAutocomplete.vue:161-169).
- **debounce**: with `debounce` above 0 the local filter is delayed that many ms and `debounced` fires with the query;
  with 0 the filter is immediate and `debounced` is never emitted (source: pkg:src/components/MAutocomplete.vue:96-103).
- **clearable**: the clear button emits `null` and closes the list (source: pkg:src/components/MAutocomplete.vue:393; lib@9a05736:CHANGELOG.md:80).
- Outside click and any scroll outside the panel close the docked list; the modal locks page scroll and joins the
  Escape stack, so a surrounding dialog is not closed by the same key press (source: pkg:src/components/MAutocomplete.vue:178-179;
  pkg:src/components/MAutocomplete.vue:200-217; lib@9a05736:CHANGELOG.md:352; lib@9a05736:CHANGELOG.md:436).
- The panel is repositioned whenever the filtered list changes while open (source: pkg:src/components/MAutocomplete.vue:273-276).
- Empty results show `noResultsText`, default the locale key `noResults` (source: pkg:src/components/MAutocomplete.vue:128; pkg:src/components/MAutocomplete.vue:462-465).
- `class`, `style` and other attributes are forwarded to the field `<div>` (source: pkg:src/components/MAutocomplete.vue:21; pkg:src/components/MAutocomplete.vue:333; lib@9a05736:CHANGELOG.md:759).

## Styling

- Same tokens as `MSelect`: `surface-container-highest` field, `surface-container` panel, `secondary-container` for the
  selected row, `primary` indicator while open (source: pkg:src/components/MAutocomplete.vue:286-329).
- Size the field with a class on the component; `fieldBg` fixes the outlined label cut-out (source: pkg:src/components/MAutocomplete.vue:333).
- The docked panel is `z-500`; the modal `z-50` (inferred from source: pkg:src/components/MAutocomplete.vue:475).

## Accessibility

- The input is `role="combobox"` with `aria-autocomplete="list"`, `aria-expanded`, `aria-controls`,
  `aria-activedescendant` (the highlighted option), `aria-required`, `aria-invalid` and `aria-disabled`
  (source: pkg:src/components/MAutocomplete.vue:360-368; lib@9a05736:CHANGELOG.md:404).
- The list is `role="listbox"` of `role="option"` with `aria-selected`; the modal is a labelled dialog
  (source: pkg:src/components/MAutocomplete.vue:430-442; pkg:src/components/MAutocomplete.vue:478-483).
- Clear and close buttons are named from the locale keys `clear` and `close`; the modal search placeholder is the
  locale key `search` (source: pkg:src/components/MAutocomplete.vue:389; pkg:src/components/MAutocomplete.vue:486; pkg:src/components/MAutocomplete.vue:495).
- Error text is a plain `<p>` without `role="alert"` (inferred from source: pkg:src/components/MAutocomplete.vue:413).
- No-match results are shown as text but not announced through a live region (inferred from source: pkg:src/components/MAutocomplete.vue:462-465).

## SSR / Nuxt

The input renders on the server; the panel and modal appear only after interaction, in a `Teleport to="body"`
(source: pkg:src/components/MAutocomplete.vue:264-271; pkg:src/components/MAutocomplete.vue:332-470). Auto-imported as
`<MAutocomplete>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAutocomplete } from '@m3ui-vue/m3ui-vue'

const options = [
  { label: 'Warszawa', value: 'waw' },
  { label: 'Wrocław', value: 'wro' },
  { label: 'Gdańsk', value: 'gdn' },
]
const city = ref<string | null>(null)
</script>

<template>
  <MAutocomplete v-model="city" :options="options" label="Miasto" />
</template>
```

### Typical: outlined, clearable, validation

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MAutocomplete } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ suppliers: { id: string; name: string }[] }>()

const supplier = ref<string | null>(null)
const submitted = ref(false)
const options = computed(() => props.suppliers.map((s) => ({ label: s.name, value: s.id })))
</script>

<template>
  <MAutocomplete
    v-model="supplier"
    :options="options"
    label="Dostawca"
    variant="outlined"
    leading-icon="business"
    clearable
    required
    no-results-text="Nie znaleziono dostawcy"
    :error="submitted && supplier === null"
    error-label="Wybierz dostawcę z listy"
  />
  <button type="button" @click="submitted = true">Zapisz</button>
</template>
```

### Advanced: server-side search with debounce and a modal on small screens

```vue
<script setup lang="ts">
import { MAutocomplete } from '@m3ui-vue/m3ui-vue'

defineProps<{
  results: { label: string; value: string }[]
  compact: boolean
}>()

const emit = defineEmits<{ search: [query: string] }>()
const picked = defineModel<string | null>({ default: null })

// The parent fetches for `search` and passes the answer back as `results`. Every returned label must
// contain the query, because the component filters again on the label.
</script>

<template>
  <MAutocomplete
    v-model="picked"
    :options="results"
    label="Produkt"
    :debounce="300"
    :mode="compact ? 'modal' : 'docked'"
    @debounced="emit('search', $event)"
  />
</template>
```

### Scenario: pick a location by typing a few characters

```vue
<!-- nuxt -->
<script setup lang="ts">
defineProps<{ locations: { id: string; code: string }[] }>()
const locationId = defineModel<string | null>({ default: null })
</script>

<template>
  <MAutocomplete
    v-model="locationId"
    :options="locations.map((l) => ({ label: l.code, value: l.id }))"
    label="Lokalizacja docelowa"
    variant="outlined"
    leading-icon="warehouse"
    mode="modal"
    clearable
  />
</template>
```

## Pitfalls

- Only the label is searched, case-insensitively, as a "contains" test. Accents are not folded: "lodz" does not find
  "Łódź" (source: pkg:src/components/MAutocomplete.vue:122-126).
- Server-side search needs `debounce` above 0: with 0, `debounced` is never emitted. The results you set are filtered
  again by label, so a result whose label does not contain the query is hidden (source: pkg:src/components/MAutocomplete.vue:96-103;
  pkg:src/components/MAutocomplete.vue:122-126).
- Free text is lost on blur; there is no "create new" row. Use `MTagInput` or your own button when new entries are allowed
  (source: pkg:src/components/MAutocomplete.vue:161-169; pkg:src/components/MAutocomplete.vue:186-191).
- On focus the field shows an empty query, not the current label, so the label returns only after closing
  (source: pkg:src/components/MAutocomplete.vue:181-184; pkg:src/components/MAutocomplete.vue:278-281).
- Pressing Enter right after typing picks the first match even without arrowing to it; that is convenient with a scanner
  or a keyboard, but accidental on a field that should be confirmed (source: pkg:src/components/MAutocomplete.vue:240-247).
- `placeholder` is used only when there is no `label` (source: pkg:src/components/MAutocomplete.vue:358).
- Changing `debounce` after setup has no effect (inferred from source: pkg:src/components/MAutocomplete.vue:96-97).
- The `debounce` property delays the filter itself, so with a long delay the list looks stale while typing
  (source: pkg:src/components/MAutocomplete.vue:99-103).
- Page scroll closes the docked list; use `mode="modal"` on touch screens (source: pkg:src/components/MAutocomplete.vue:206-210).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mautocomplete
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MAutocomplete.vue
- Used by example apps: none in the registry.
