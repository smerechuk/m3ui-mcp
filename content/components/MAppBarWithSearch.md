---
name: MAppBarWithSearch
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3: { component: "App bars", url: "https://m3.material.io/components/app-bars/overview", expressive: true }
since: "1.0.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MAppBarWithSearch }
related: [MSearchBar, MTopAppBar, MAppBar, MSearchField, MIconButton, MList]
keywords: [app bar with search, search app bar, top search bar, search header, search in header, hide on scroll, transparent search, scroll behavior, pasek z wyszukiwarką, nagłówek z wyszukiwaniem, górny pasek wyszukiwania, szukaj, ukrywanie przy przewijaniu, wyszukiwarka w nagłówku]
sources:
  - "pkg:src/components/MAppBarWithSearch.vue:1-236"
  - "pkg:src/components/MSearchBar.vue:77-89"
  - "pkg:src/components/MSearchBar.vue:160-172"
  - "pkg:src/__tests__/MAppBarWithSearch.test.ts:60-108"
  - "pkg:src/composables/_searchAppBar.ts:1-9"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:647"
  - "docs@a6d865f:src/pages/components/navigation/MAppBarWithSearch.vue"
  - "docs@a6d865f:src/examples/registry.ts"
  - "https://m3.material.io/components/app-bars/overview"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A top app bar whose title is a search bar: a navigation icon, a centred search pill and actions in one 64px row, with the
search opening full screen by default. It is Compose's `AppBarWithSearch`, and with `transparent` its `TopSearchBar`
(source: pkg:src/components/MAppBarWithSearch.vue:2-5; lib@63e26b0:CHANGELOG.md:647).

## Usage

### When to use

- A screen whose main job is finding something (a product list, an order list, a location finder) and the title is
  not needed: the search field takes the title's place.
- When you want the app bar to darken as content scrolls under it and optionally hide while scrolling down.

### When not to use

- A screen that needs a visible title: `MTopAppBar` (put a search icon in `#actions` and open an `MSearchBar` from it).
- A search box that is not part of the header: `MSearchBar` directly.
- A filter over the list already on screen: `MSearchField`.

## Anatomy and variants

- Root `<header>`, one `h-16` row with `px-1`: the navigation area, then the search bar (`max-w-[720px]`, centred, `px-2 py-1`),
  then `#actions` on the right (coloured `on-surface-variant`) (source: pkg:src/components/MAppBarWithSearch.vue:190-234).
- It renders an `MSearchBar` and forwards `modelValue`, `expanded`, `placeholder`, `leadingIcon`, `loading` and
  `clearable`; `searchVariant` goes to the search bar's `variant` and defaults to `fullscreen` here, not `docked` as in
  `MSearchBar`. `iconPosition`, `textAlign` and `disabled` of the search bar are not exposed (source: pkg:src/components/MAppBarWithSearch.vue:24-62; pkg:src/components/MAppBarWithSearch.vue:213-225).
- Slots: `#navigation` replaces the default leading `MIconButton` built from `navigationIcon`; `#leading`, `#trailing` and the
  default slot (results) are passed through to the search bar; `#actions` is the trailing icon area (source: pkg:src/components/MAppBarWithSearch.vue:203-232).
- `transparent`: no bar container at all (`bg-transparent`), only the floating search pill (`TopSearchBar`) (source: pkg:src/components/MAppBarWithSearch.vue:194; pkg:src/__tests__/MAppBarWithSearch.test.ts:81-88).

## Behavior

- Search behaviour (open on focus, Escape, back button, results area, `search` on Enter) is `MSearchBar`'s: see that card. The events `update:modelValue`, `update:expanded` and `search` are re-emitted unchanged; `navigation` fires for the default navigation button (source: pkg:src/components/MAppBarWithSearch.vue:64-69; pkg:src/components/MAppBarWithSearch.vue:221-224).
- Scroll tracking exists only when `scrollBehavior` is set. Then, as soon as the scroll position is above 0, the header turns `surface` to `surface-container` (animated, 200 ms) and the pill `surface-container-high` to `surface-container-highest`. With `transparent` both keep their resting colours (source: pkg:src/components/MAppBarWithSearch.vue:112-117; pkg:src/components/MAppBarWithSearch.vue:163-171; pkg:src/__tests__/MAppBarWithSearch.test.ts:72-88).
- `scrollBehavior="enter-always"` also hides the bar while the content scrolls down (the row slides up and the height shrinks by the scrolled delta) and brings it back on any scroll up; a bar left half-way snaps to the closer end after 150 ms. It is made `sticky top-0 z-10` with a growing bottom margin, so put it at the top of the scrolling element (source: pkg:src/__tests__/MAppBarWithSearch.test.ts:90-101; pkg:src/components/MAppBarWithSearch.vue:80-101; pkg:src/components/MAppBarWithSearch.vue:196).
- The root `<header>` is `w-full` and gets `overflow-hidden` as soon as any `scrollBehavior` is set (also `pinned`), so anything of yours that overflows the 64px row (a badge, a shadow) is clipped. `class` and attributes fall through to this `<header>` (single root). The `#actions` wrapper is rendered only when that slot is given (source: pkg:src/components/MAppBarWithSearch.vue:190-198; pkg:src/components/MAppBarWithSearch.vue:231-233).
- The expanded search panel is teleported to `<body>` by `MSearchBar`, so the header's `overflow-hidden` does not clip it; with `docked` it is `fixed` at the pill's rectangle measured when the input gets focus (source: pkg:src/components/MSearchBar.vue:96-107; pkg:src/components/MSearchBar.vue:205-215).
- `pinned` only recolours; it does not make the bar sticky (inferred from source: pkg:src/components/MAppBarWithSearch.vue:196).
- `scrollTarget` (an element or CSS selector, the window by default) is resolved when the bar mounts and again when `scrollBehavior`, `scrollTarget` or `transparent` change (source: pkg:src/components/MAppBarWithSearch.vue:156-186).
- Not ported from Compose: the expand animation from the bar's bounds (the plain fade is used) and predictive back (source: lib@63e26b0:CHANGELOG.md:647).

## Styling

- Resting colours are `bg-surface` for the bar and `surface-container-high` for the pill; the pill gets its scrolled colour through an internal provide/inject between the two components, so a custom colour class on the header does not reach the pill (source: pkg:src/components/MAppBarWithSearch.vue:73-78; pkg:src/components/MSearchBar.vue:82; pkg:src/components/MSearchBar.vue:170).
- The pill is limited to 720px and centred; to change this you must replace the component with your own `MSearchBar` layout (inferred from source: pkg:src/components/MAppBarWithSearch.vue:212-215).
- No elevation: the pill is flat, as in Compose (source: pkg:src/__tests__/MAppBarWithSearch.test.ts:61-70).

## Accessibility

- The default navigation button is named by `navigationLabel`, defaulting to the locale's `menu` key (test: the first button is "Menu"); set `navigationLabel` when the icon is a back arrow, or provide a custom `M3Locale` for localized labels (source: pkg:src/components/MAppBarWithSearch.vue:41; pkg:src/components/MAppBarWithSearch.vue:207; pkg:src/__tests__/MAppBarWithSearch.test.ts:61-70).
- The `<header>` has no heading: the page needs its own `<h1>` elsewhere, unlike `MTopAppBar` (searched the template: none).
- The search field's semantics, naming and focus behaviour are `MSearchBar`'s, including the missing dialog role and focus trap in the expanded view.

## SSR / Nuxt

The header renders on the server; scroll tracking starts after mount. If `v-model:expanded` is `true` on first render the
search panel is teleported to `<body>` and is not placed by a Nuxt server render, so start collapsed (inferred from source: pkg:src/components/MAppBarWithSearch.vue:184; pkg:src/components/MSearchBar.vue:205). Auto-imported as `<MAppBarWithSearch>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAppBarWithSearch } from '@m3ui-vue/m3ui-vue'

const query = ref('')
</script>

<template>
  <MAppBarWithSearch v-model="query" placeholder="Szukaj" navigation-icon="menu" />
</template>
```

### Typical: results and actions

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MAppBarWithSearch, MIconButton, MList, MListItem } from '@m3ui-vue/m3ui-vue'

const emit = defineEmits<{ menu: []; scan: []; open: [id: string] }>()
const props = defineProps<{ orders: { id: string; number: string }[] }>()

const query = ref('')
const open = ref(false)
const matches = computed(() => {
  const q = query.value.trim().toLowerCase()
  return q ? props.orders.filter((o) => o.number.toLowerCase().includes(q)) : []
})

function choose(id: string) {
  open.value = false
  emit('open', id)
}
</script>

<template>
  <MAppBarWithSearch
    v-model="query"
    v-model:expanded="open"
    placeholder="Numer zamówienia"
    navigation-icon="menu"
    @navigation="emit('menu')"
  >
    <template #actions>
      <MIconButton icon="qr_code_scanner" label="Skanuj" @click="emit('scan')" />
    </template>
    <MList>
      <MListItem v-for="o in matches" :key="o.id" :title="o.number" clickable @click="choose(o.id)" />
    </MList>
  </MAppBarWithSearch>
</template>
```

### Advanced: hides on scroll, docked results, scrolling container

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAppBarWithSearch, MCard } from '@m3ui-vue/m3ui-vue'

const query = ref('')
const rows = Array.from({ length: 50 }, (_, i) => `Pozycja ${i + 1}`)
</script>

<template>
  <div id="list-scroll" class="h-dvh overflow-y-auto bg-surface">
    <MAppBarWithSearch
      v-model="query"
      search-variant="docked"
      scroll-behavior="enter-always"
      scroll-target="#list-scroll"
      navigation-icon="menu"
      placeholder="Szukaj pozycji"
    />
    <div class="grid gap-3 p-4">
      <MCard v-for="r in rows" :key="r" variant="outlined" class="p-4">{{ r }}</MCard>
    </div>
  </div>
</template>
```

### Scenario: orders list header on a phone (Nuxt component)

```vue
<!-- nuxt -->
<script setup lang="ts">
// a component, not a page: the parent page passes the orders in from a composable or API fetch
const props = defineProps<{ orders: { id: string; number: string }[] }>()

const query = ref('')
const visible = computed(() => {
  const q = query.value.trim().toLowerCase()
  return q ? props.orders.filter((o) => o.number.toLowerCase().includes(q)) : props.orders
})
</script>

<template>
  <div id="orders-scroll" class="h-dvh overflow-y-auto">
    <MAppBarWithSearch
      v-model="query"
      search-variant="fullscreen-contained"
      scroll-behavior="enter-always"
      scroll-target="#orders-scroll"
      placeholder="Numer zamówienia"
    />
    <ul class="p-4">
      <li v-for="o in visible" :key="o.id" class="py-2 text-body-large">{{ o.number }}</li>
    </ul>
  </div>
</template>
```

## Pitfalls

- Colours do not change on scroll unless `scrollBehavior` is set; without it no scroll listener is attached (source: pkg:src/components/MAppBarWithSearch.vue:163-171).
- `searchVariant` defaults to `fullscreen`; `docked` needs `searchVariant="docked"` and then inherits the docked panel's closing on scroll (source: pkg:src/components/MAppBarWithSearch.vue:56; pkg:src/components/MSearchBar.vue:141-145).
- `enter-always` hides the whole bar, search included, so a user scrolling down cannot reach it without scrolling up first; do not use it on a screen where search is the primary task (inferred from source: pkg:src/components/MAppBarWithSearch.vue:112-124).
- As with `MTopAppBar`, a bar that is not the first child of its scrolling element leaves a gap or overlaps content under `enter-always` (source: pkg:src/components/MAppBarWithSearch.vue:80-82).
- The header has no title: add an `<h1>` (visually hidden if needed) so the screen has a heading.
- Choosing a result does not close the search; set `expanded` to `false` yourself, as in the typical example (source: pkg:src/components/MSearchBar.vue:109-112).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/navigation/MAppBarWithSearch.vue
- Site: https://m3ui.dev/components/navigation/mappbarwithsearch (Markdown: https://m3ui.dev/components/navigation/mappbarwithsearch.md)
- Not used by any of the 22 example apps (inferred from a search of `src/examples` at docs@a6d865f).
