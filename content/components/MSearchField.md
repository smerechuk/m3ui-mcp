---
name: MSearchField
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Search"
  url: "https://m3.material.io/components/search/overview"
  expressive: false
since: "1.2.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSearchField }
related: [MSearchBar, MTextField, MAppBarWithSearch, MTopAppBar, MDataTable, MCommandPalette, MSpotlightSearch]
keywords: [search field, search input, filter, filter list, pill, search bar, find, query, clearable, wyszukiwarka, pole wyszukiwania, szukaj, filtrowanie, filtr listy, wyczyść, produkty, lista]
sources:
  - "pkg:src/components/MSearchField.vue:1-90"
  - "pkg:src/components/MSearchField.vue:92-141"
  - "pkg:src/__tests__/MSearchField.test.ts:6-71"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md:452"
  - "docs@b784151:src/pages/components/inputs/MSearchField.vue"
  - "https://m3.material.io/components/search/overview"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A pill-shaped search input in the M3 search bar colors and shape that filters a list, table or grid in place. It is just
the field: it never expands into a results view (that is `MSearchBar`). Event `search` fires on Enter.

## Usage

### When to use

- A filter box above a product list, a table or a grid, where the results are on the same screen (source: pkg:src/components/MSearchField.vue:2-4).
- A header search with a leading menu or avatar button (`#leading`) and trailing actions such as a microphone or a
  filter menu (`#trailing`) (source: pkg:src/components/MSearchField.vue:9-11).
- Searching with a "run on Enter" action through `search`, or live filtering through v-model.

### When not to use

- A search that opens a suggestions or results panel (docked or full-screen): `MSearchBar`, or `MAppBarWithSearch` in the
  top bar. A global command or navigation search: `MCommandPalette`, `MSpotlightSearch`.
- A text field inside a form that has a label, hint and error: `MTextField`.
- Choosing one item from known options by typing: `MAutocomplete`.
- M3 guidance: https://m3.material.io/components/search/overview

## Anatomy and variants

- A `<label>` pill (so a click anywhere focuses the input) with, in order: leading icon or `#leading` slot, the input,
  the clear button, the `#trailing` slot (source: pkg:src/components/MSearchField.vue:93-125).
- `size`: `sm` 40px (body-medium text, 20px icon), `md` 48px (22px icon), `lg` 56px, the default and the M3 search bar
  height (source: pkg:src/components/MSearchField.vue:32-33; pkg:src/components/MSearchField.vue:59; pkg:src/components/MSearchField.vue:138-140).
- Default look: `surface-container-high` background, fully rounded, 16px horizontal padding, 12px gap, in the base layer
  so any of your own `bg-*`, `rounded-*`, `px-*`, `gap-*` or `h-*` classes win
  (source: pkg:src/components/MSearchField.vue:129-141; lib@5999b7c:CHANGELOG.md:452).
- `icon` is the leading Material Symbol (default `search`); an empty string removes it. With the `#leading` slot the
  slot replaces the icon and the padding becomes 8px so a 40px icon button lines up with the default icon position
  (source: pkg:src/components/MSearchField.vue:30-31; pkg:src/components/MSearchField.vue:98-100; pkg:src/components/MSearchField.vue:137).

## Behavior

- **v-model** updates on every keystroke (source: pkg:src/components/MSearchField.vue:61-63; pkg:src/__tests__/MSearchField.test.ts:6-14).
- **`search`** fires on Enter with the current text. Enter is not prevented, so inside a `<form>` it also submits the
  form (inferred from source: pkg:src/components/MSearchField.vue:69-70).
- **Clear**: the button shows only while there is text and the field is enabled; it empties the value, emits `clear` and
  returns focus to the input (source: pkg:src/components/MSearchField.vue:64-68; pkg:src/components/MSearchField.vue:115-123;
  pkg:src/__tests__/MSearchField.test.ts:16-23).
- **Escape** (`clearOnEscape`, default true): with text, Escape empties the field, emits `clear` and stops the event so
  a dialog or menu around it stays open; on an empty field it blurs the input and lets the key through
  (source: pkg:src/components/MSearchField.vue:71-79; pkg:src/__tests__/MSearchField.test.ts:25-47).
- **Attribute routing**: `class` and `style` go to the pill; every other attribute (`name`, `autocomplete`, `aria-*`,
  listeners such as `@focus` and `@keydown`) goes to the `<input>` (source: pkg:src/components/MSearchField.vue:20;
  pkg:src/components/MSearchField.vue:49-55; pkg:src/__tests__/MSearchField.test.ts:49-57).
- **Placeholder and name**: `placeholder` defaults to the locale key `search` ("Search..."); `label` is the accessible
  name and defaults to the placeholder (source: pkg:src/components/MSearchField.vue:58; pkg:src/components/MSearchField.vue:106;
  pkg:src/__tests__/MSearchField.test.ts:59-63).
- **Disabled**: the pill is dimmed (opacity 38%), the clear button is not rendered (source: pkg:src/components/MSearchField.vue:95; pkg:src/components/MSearchField.vue:116).
- **Exposed**: `inputEl`, `focus()`, `blur()` (source: pkg:src/components/MSearchField.vue:82-89).
- **No debounce**: v-model updates immediately; debounce the filtering yourself (for example with VueUse
  watchDebounced) (source: pkg:dist/api.json).

## Styling

- Change color, radius or height with your own classes on the component (they go to the pill and beat the base layer):
  `class="bg-surface-container-highest"` is the tested case (source: pkg:src/__tests__/MSearchField.test.ts:49-52).
- The ring on focus is a 2px `secondary` ring on the whole pill (`focus-within`) (source: pkg:src/components/MSearchField.vue:94).
- Do not set height with padding on the input: use `size` or an `h-*` class on the component
  (source: pkg:src/components/MSearchField.vue:138-140).

## Accessibility

- The input is a search-type input with the `enterkeyhint` hint set to search, so mobile keyboards show a search key
  (source: pkg:src/components/MSearchField.vue:104; pkg:src/components/MSearchField.vue:108).
- It always has an accessible name (`label`, else the placeholder) and the clear button is named from the locale key
  `clearSearch` ("Clear search"); translate both with `M3Locale` (source: pkg:src/components/MSearchField.vue:106;
  pkg:src/components/MSearchField.vue:119).
- The native WebKit cancel button is hidden, so only the library's clear button shows (source: pkg:src/components/MSearchField.vue:109).
- Do not announce results through this component: update a visible count or a live region next to the list yourself.

- **Layout**: the root is `<label class="m3-search-field flex min-w-0 items-center text-on-surface ...">`, so it fills the parent's width like a block (add `max-w-*` on it to limit); the input is `min-w-0 flex-1` and the clear button and `#trailing` content are `shrink-0`. Because the slots live inside the `<label>`, a click on non-interactive slot content focuses the input; put real buttons there, as the leading and trailing slots are meant for (source: pkg:src/components/MSearchField.vue:93-125).
- **No validation, no form field role**: it has no `rules`, `name` prop or `MForm` registration; `name`, `required`, `maxlength` and `autocomplete` pass through as attributes to the `<input>`, and `required` adds no asterisk (source: pkg:src/components/MSearchField.vue:22-55; pkg:src/components/MSearchField.vue:111).
- **`modelValue` is optional** (default `''`); the field is controlled, so without `v-model` typing does not change what the input shows (source: pkg:src/components/MSearchField.vue:25; pkg:src/components/MSearchField.vue:103; pkg:src/components/MSearchField.vue:61-63).
- **The value does not render a clear button when empty or disabled**, and the clear button is a a plain button (type button), so it never submits a surrounding form (source: pkg:src/components/MSearchField.vue:115-118).

## SSR / Nuxt

Hydration-safe: renders the same HTML on the server; setup uses only `useLocale()` and `useAttrs()`, with no `Date`, `window` or `navigator`, and the `<input>` ref is touched only in event handlers (source: pkg:src/components/MSearchField.vue:49-80).
Auto-imported in Nuxt as `<MSearchField>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSearchField } from '@m3ui-vue/m3ui-vue'

const query = ref('')
</script>

<template>
  <MSearchField v-model="query" />
</template>
```

### Typical: filter a list in place

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSearchField } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ items: { id: string; name: string }[] }>()

const query = ref('')
const visible = computed(() => {
  const q = query.value.trim().toLowerCase()
  return q ? props.items.filter((item) => item.name.toLowerCase().includes(q)) : props.items
})
</script>

<template>
  <div class="flex flex-col gap-3">
    <MSearchField v-model="query" placeholder="Szukaj produktu" size="md" />
    <ul>
      <li v-for="item in visible" :key="item.id">{{ item.name }}</li>
    </ul>
  </div>
</template>
```

### Advanced: leading menu button, trailing filter, search on Enter

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MIconButton, MSearchField } from '@m3ui-vue/m3ui-vue'

const emit = defineEmits<{ search: [query: string]; menu: []; filter: [] }>()

const query = ref('')
</script>

<template>
  <MSearchField
    v-model="query"
    placeholder="Szukaj w katalogu"
    label="Szukaj w katalogu"
    @search="emit('search', $event)"
    @clear="emit('search', '')"
  >
    <template #leading>
      <MIconButton icon="menu" label="Menu" @click="emit('menu')" />
    </template>
    <template #trailing>
      <MIconButton icon="tune" label="Filtry" @click="emit('filter')" />
    </template>
  </MSearchField>
</template>
```

### Scenario: product filter on the manager screen

Live filtering through v-model; the list and its source come from the caller.

```vue
<!-- nuxt -->
<script setup lang="ts">
const query = defineModel<string>({ default: '' })
</script>

<template>
  <MSearchField
    v-model="query"
    placeholder="Szukaj po nazwie, SKU lub EAN"
    class="w-full max-w-xl"
    size="md"
  />
</template>
```

## Pitfalls

- `name`, `autocomplete` and listeners go to the input, but `class` and `style` go to the pill: a width class on the
  component sets the pill width, not the input's (source: pkg:src/__tests__/MSearchField.test.ts:49-57).
- Escape is consumed while there is text: a surrounding `MDialog` closes on the second Escape, by design
  (source: pkg:src/components/MSearchField.vue:71-79).
- `search` carries the text on Enter only; use v-model for live updates and `clear` to reset results when the field is
  emptied by the button or Escape (source: pkg:src/components/MSearchField.vue:47; pkg:src/components/MSearchField.vue:64-68).
- Setting `icon` to an empty string removes the icon but keeps the 16px padding (source: pkg:src/components/MSearchField.vue:30; pkg:src/components/MSearchField.vue:100; pkg:src/components/MSearchField.vue:133).
- The disabled style dims the whole pill to 38% opacity; do not add your own dimming on top (source: pkg:src/components/MSearchField.vue:95).
- Barcode scanners that send Enter trigger `search`, which suits scan-to-find screens (inferred from source:
  pkg:src/components/MSearchField.vue:69-70).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/msearchfield
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/inputs/MSearchField.vue
- Used by example apps: chat, desktop, feed, files, forge, mail, music, org, store.
