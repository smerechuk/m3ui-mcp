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
keywords: [autocomplete, combobox, typeahead, type ahead, searchable select, filter options, suggestions]
sources:
  - "pkg:src/components/MAutocomplete.vue:24-76"
  - "pkg:src/components/MAutocomplete.vue:78-293"
  - "pkg:src/components/MAutocomplete.vue:344-483"
  - "pkg:src/components/MAutocomplete.vue:485-513"
  - "pkg:dist/api.json"
  - "lib@9f843a3:CHANGELOG.md:303"
  - "lib@9f843a3:CHANGELOG.md:575"
  - "lib@9f843a3:CHANGELOG.md:627"
  - "lib@9f843a3:CHANGELOG.md:659"
  - "lib@9f843a3:CHANGELOG.md:982"
  - "docs@5c4de07:src/pages/components/inputs/MAutocomplete.vue"
  - "https://m3.material.io/components/menus/overview"
  - "pkg:src/composables/_useFollowAnchor.ts:8-97"
  - "pkg:src/composables/_splitAttrs.ts"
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
  (source: pkg:src/components/MAutocomplete.vue:344-426).
- `variant` filled or outlined; `mode` docked (a teleported listbox below or above the field, up to 240px) or modal (a
  dialog with its own search input) (source: pkg:src/components/MAutocomplete.vue:142-153; pkg:src/components/MAutocomplete.vue:485-513).
- `SelectOption` is `{ label, value, disabled? }`, the same type as `MSelect` (source: pkg:src/components/MAutocomplete.vue:19; pkg:dist/api.json).

## Behavior

- **Opening**: focusing the input opens the list and clears the typed text; typing also opens it. While open, the input
  shows the typed query, and once closed it shows the selected option's label (source: pkg:src/components/MAutocomplete.vue:161-171;
  pkg:src/components/MAutocomplete.vue:193-210; pkg:src/components/MAutocomplete.vue:290-293).
- **Filtering** is local: options whose `label` contains the query, case-insensitively, stay
  (source: pkg:src/components/MAutocomplete.vue:134-138).
- **Keyboard**: ArrowDown and ArrowUp move a highlight over enabled options and wrap; Enter chooses the highlighted
  option, or the first enabled one when nothing is highlighted; Escape closes and leaves the field
  (source: pkg:src/components/MAutocomplete.vue:224-260). Unlike `MSelect`, arrows move a highlight and do not change the value.
- **Choosing** emits the option's `value`, closes the list, clears the query and blurs the input
  (source: pkg:src/components/MAutocomplete.vue:183-188).
- **Leaving the field** (Tab, clicking elsewhere) closes the list and discards the typed text; the previous value stays
  (source: pkg:src/components/MAutocomplete.vue:198-203; pkg:src/components/MAutocomplete.vue:173-181).
- **debounce**: with `debounce` above 0 the local filter is delayed that many ms and `debounced` fires with the query;
  with 0 the filter is immediate and `debounced` is never emitted (source: pkg:src/components/MAutocomplete.vue:101-108).
- **clearable**: the clear button emits `null` and closes the list (source: pkg:src/components/MAutocomplete.vue:405; lib@9f843a3:CHANGELOG.md:303).
- An outside `mousedown` closes the docked list. Scrolling does not close it: `useFollowAnchor` re-places the panel on scroll and resize and closes it only when the field is scrolled out of view or hidden (source: pkg:src/components/MAutocomplete.vue:252; pkg:src/composables/_useFollowAnchor.ts:8-97). The modal locks page scroll and joins the
  Escape stack, so a surrounding dialog is not closed by the same key press (source: pkg:src/components/MAutocomplete.vue:190-191;
  pkg:src/components/MAutocomplete.vue:212-229; lib@9f843a3:CHANGELOG.md:575; lib@9f843a3:CHANGELOG.md:659).
- The panel is repositioned whenever the filtered list changes while open (source: pkg:src/components/MAutocomplete.vue:285-288).
- Empty results show `noResultsText`, default the locale key `noResults` (source: pkg:src/components/MAutocomplete.vue:140; pkg:src/components/MAutocomplete.vue:475-478).
- `class`, `style` and other attributes are forwarded to the field `<div>` (source: pkg:src/components/MAutocomplete.vue:26; pkg:src/components/MAutocomplete.vue:345; lib@9f843a3:CHANGELOG.md:982).
- The field is a real `<input type="text" role="combobox" autocomplete="off">` (unlike `MSelect`), but the model value is the option `value`, not the typed text: while closed the input shows the selected option label, while open it shows the typed `search`. Focusing the field clears `search` and opens the list; choosing an option blurs the input. `name` is not rendered on the input (it only registers the field in `MForm`), and the input has no native `placeholder` when a `label` exists (source: pkg:src/components/MAutocomplete.vue:226-229; pkg:src/components/MAutocomplete.vue:216-221; pkg:src/components/MAutocomplete.vue:318-321; pkg:src/components/MAutocomplete.vue:406-424).
- Filtering is a case-insensitive `label.includes(query)` over `options`; there is no diacritics folding, so "zurich" does not match "Zürich" (source: pkg:src/components/MAutocomplete.vue:167-171).
- Free text is never a value: typing without choosing an option leaves `modelValue` unchanged, and on blur the typed text is discarded (source: pkg:src/components/MAutocomplete.vue:206-214; pkg:src/components/MAutocomplete.vue:231-236).
- Attributes: since 1.11.0 `class`, `style` and `data-*` go to the root `div.flex.flex-col.gap-1` (which also contains the hint/error `<p>`), everything else (`id`, `aria-*`, `inputmode`, `enterkeyhint`, native listeners) to the text `<input>`; `blur` is emitted without payload when focus leaves the root (skipped while the list is open) (source: pkg:src/components/MAutocomplete.vue:29; pkg:src/components/MAutocomplete.vue:113-118; pkg:src/components/MAutocomplete.vue:386-407; pkg:src/composables/_splitAttrs.ts:3-11).

## Styling

- Same tokens as `MSelect`: `surface-container-highest` field, `surface-container` panel, `secondary-container` for the
  selected row, `primary` indicator while open (source: pkg:src/components/MAutocomplete.vue:298-341).
- Size the field with a class on the component; `fieldBg` fixes the outlined label cut-out (source: pkg:src/components/MAutocomplete.vue:345).
- The docked panel is `z-500`; the modal `z-50` (inferred from source: pkg:src/components/MAutocomplete.vue:488).
- Layout contract: same as `MSelect`: block-level flex-column root that fills a block parent (content-sized as a flex item), `h-14` input with `w-full min-w-0`, a floating label that is `truncate`d, and a docked panel as wide as the field (`fixed`, `z-500`, max 240px high) (source: pkg:src/components/MAutocomplete.vue:324-352; pkg:src/components/MAutocomplete.vue:386).

## Accessibility

- The input is `role="combobox"` with `aria-autocomplete="list"`, `aria-expanded`, `aria-controls`,
  `aria-activedescendant` (the highlighted option), `aria-required`, `aria-invalid` and `aria-disabled`
  (source: pkg:src/components/MAutocomplete.vue:372-380; lib@9f843a3:CHANGELOG.md:627).
- The list is `role="listbox"` of `role="option"` with `aria-selected`; the modal is a labelled dialog
  (source: pkg:src/components/MAutocomplete.vue:443-455; pkg:src/components/MAutocomplete.vue:491-496).
- Clear and close buttons are named from the locale keys `clear` and `close`; the modal search placeholder is the
  locale key `search` (source: pkg:src/components/MAutocomplete.vue:401; pkg:src/components/MAutocomplete.vue:499; pkg:src/components/MAutocomplete.vue:508).
- Error text is a plain `<p>` without `role="alert"` (inferred from source: pkg:src/components/MAutocomplete.vue:426).
- No-match results are shown as text but not announced through a live region (inferred from source: pkg:src/components/MAutocomplete.vue:475-478).

## SSR / Nuxt

The input renders on the server; the panel and modal appear only after interaction, in a `Teleport to="body"`
(source: pkg:src/components/MAutocomplete.vue:276-283; pkg:src/components/MAutocomplete.vue:344-483). Auto-imported as
`<MAutocomplete>`.
- `id` and `aria-controls` ids come from `useId()`; the root is a fragment (field + Teleport), the Teleport is empty at hydration, and `--field-bg` for the outlined variant starts as `var(--color-surface)` on the server (source: pkg:src/components/MAutocomplete.vue:112-127; pkg:src/components/MAutocomplete.vue:386-391).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAutocomplete } from '@m3ui-vue/m3ui-vue'

const options = [
  { label: 'Berlin', value: 'ber' },
  { label: 'Hamburg', value: 'ham' },
  { label: 'Munich', value: 'muc' },
]
const city = ref<string | null>(null)
</script>

<template>
  <MAutocomplete v-model="city" :options="options" label="City" />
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
    label="Supplier"
    variant="outlined"
    leading-icon="business"
    clearable
    required
    no-results-text="No supplier found"
    :error="submitted && supplier === null"
    error-label="Pick a supplier from the list"
  />
  <button type="button" @click="submitted = true">Save</button>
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
    label="Product"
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
    label="Destination location"
    variant="outlined"
    leading-icon="warehouse"
    mode="modal"
    clearable
  />
</template>
```

## Pitfalls

- Only the label is searched, case-insensitively, as a "contains" test. Accents are not folded: "zurich" does not find
  "Zürich" (source: pkg:src/components/MAutocomplete.vue:134-138).
- Server-side search needs `debounce` above 0: with 0, `debounced` is never emitted. The results you set are filtered
  again by label, so a result whose label does not contain the query is hidden (source: pkg:src/components/MAutocomplete.vue:101-108;
  pkg:src/components/MAutocomplete.vue:134-138).
- Free text is lost on blur; there is no "create new" row. Use `MTagInput` or your own button when new entries are allowed
  (source: pkg:src/components/MAutocomplete.vue:173-181; pkg:src/components/MAutocomplete.vue:198-203).
- On focus the field shows an empty query, not the current label, so the label returns only after closing
  (source: pkg:src/components/MAutocomplete.vue:193-196; pkg:src/components/MAutocomplete.vue:290-293).
- Pressing Enter right after typing picks the first match even without arrowing to it; that is convenient with a scanner
  or a keyboard, but accidental on a field that should be confirmed (source: pkg:src/components/MAutocomplete.vue:252-259).
- `placeholder` is used only when there is no `label` (source: pkg:src/components/MAutocomplete.vue:370).
- Changing `debounce` after setup has no effect (inferred from source: pkg:src/components/MAutocomplete.vue:101-102).
- The `debounce` property delays the filter itself, so with a long delay the list looks stale while typing
  (source: pkg:src/components/MAutocomplete.vue:104-108).
- Page scroll does not close the docked list (it follows the field and closes only when the field leaves the visible area of its scroll container); `mode="modal"` is still easier on a phone with the on-screen keyboard (source: pkg:src/components/MAutocomplete.vue:252; pkg:src/composables/_useFollowAnchor.ts:8-60).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mautocomplete
- GitHub: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MAutocomplete.vue
- Used by example apps: none in the registry.
