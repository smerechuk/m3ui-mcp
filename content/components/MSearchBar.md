---
name: MSearchBar
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3: { component: "Search", url: "https://m3.material.io/components/search/overview", expressive: true }
since: "0.7.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MSearchBar }
related: [MAppBarWithSearch, MTopAppBar, MSearchField, MSpotlightSearch, MCommandPalette, MAutocomplete, MList]
keywords: [search bar, search view, expanding search, fullscreen search, docked search, search results, searchbox, suggestions, find, wyszukiwarka, pasek wyszukiwania, wyszukiwanie pełnoekranowe, podpowiedzi, wyniki wyszukiwania, szukaj, pole wyszukiwania]
sources:
  - "pkg:src/components/MSearchBar.vue:1-283"
  - "pkg:src/components/MAppBarWithSearch.vue:211-230"
  - "pkg:src/__tests__/MAppBarWithSearch.test.ts:29-58"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:1025"
  - "lib@63e26b0:CHANGELOG.md:648"
  - "lib@63e26b0:CHANGELOG.md:629"
  - "lib@63e26b0:CHANGELOG.md:495"
  - "lib@63e26b0:CHANGELOG.md:902"
  - "lib@63e26b0:CHANGELOG.md:457"
  - "docs@a6d865f:src/pages/components/navigation/MSearchBar.vue"
  - "docs@a6d865f:src/examples/registry.ts"
  - "https://m3.material.io/components/search/overview"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A search field that rests as a 56px pill and, when focused, expands into a docked panel under the bar or a full-screen
view, with your results in its default slot (source: pkg:src/components/MSearchBar.vue:2-15).

## Usage

### When to use

- A search that leads to a results view or suggestions list, where the results need their own space: a product or
  location finder on a phone (`variant="fullscreen"`), a global search under a header on a desktop (`docked`).
- As the title of an app bar: put it in the title slot of an `MTopAppBar` (`MTopAppBar.title`), or use `MAppBarWithSearch`, which adds M3's scroll colours and hide-on-scroll (source: lib@63e26b0:CHANGELOG.md:1025; docs@a6d865f:src/pages/components/navigation/MSearchBar.vue).
- M3 rule: a search bar is for finding content across the app; filtering a list in place is a different, lighter pattern (https://m3.material.io/components/search/overview).

### When not to use

- Filtering the list that is already on screen: `MSearchField` is a pill input that never expands (source: lib@63e26b0:CHANGELOG.md:457).
- Keyboard-driven command or navigation search: `MCommandPalette` or `MSpotlightSearch`.
- A field that completes a value inside a form: `MAutocomplete`.

## Anatomy and variants

- Collapsed bar: a `h-14` (56px) `rounded-full` pill on `surface-container-high` with a leading icon (`leadingIcon`, default
  `search`, at the end with `iconPosition="end"`), an `<input>`, a clear button once there is a query, and your `#trailing`
  content. It is flat: no shadow in any state (source: pkg:src/components/MSearchBar.vue:163-202; pkg:src/__tests__/MAppBarWithSearch.test.ts:48-58; lib@63e26b0:CHANGELOG.md:629).
- `variant`: `docked` (default) grows into a `rounded-[28px]` panel placed at the bar's position, at most `70vh` high, on
  `surface-container-high`. `fullscreen` fills the viewport with a 72px header, a back button, a 1px divider and the
  results below. `fullscreen-contained` (Expressive) fills the viewport on `surface-container-low`, keeps the input in its
  pill (8px from the sides) and has no divider (source: pkg:src/components/MSearchBar.vue:205-262; pkg:src/__tests__/MAppBarWithSearch.test.ts:29-46; lib@63e26b0:CHANGELOG.md:648).
- Slots: `#leading` replaces the collapsed icon, `#trailing` appears in the collapsed bar and in the expanded header, the
  default slot is the results area below the input (scrolls on its own) (source: pkg:src/components/MSearchBar.vue:173-201; pkg:src/components/MSearchBar.vue:251-258).
- `textAlign="center"` centres the placeholder and text (an iOS-like look); `loading` swaps the clear button for a spinner in the expanded header; `disabled` dims the collapsed bar to 38% and ignores pointer events (source: pkg:src/components/MSearchBar.vue:165-190; pkg:src/components/MSearchBar.vue:241-250).

## Behavior

- Opening: the collapsed input opens the search on `focus`, not on click, so tabbing into it or calling `.focus()` also
  opens it. After opening that way, focus moves to the input of the expanded header on the next tick. Setting `expanded` to `true` from outside (`v-model:expanded`, a hidden bar opened from your own button) does not do that: only `open()` focuses, so the panel opens without a focused input (source: pkg:src/components/MSearchBar.vue:84-88; pkg:src/components/MSearchBar.vue:102-107; pkg:src/components/MSearchBar.vue:188).
- State: `v-model:expanded` controls it; without the prop the component keeps its own state (`ref(props.expanded ?? false)`) and still emits `update:expanded` on every change (source: pkg:src/components/MSearchBar.vue:84-89).
- Closing: the back button, Escape (the input's key handler, and the library's Escape stack from anywhere), and for `docked` only a `mousedown` outside the bar and panel or any `scroll` that does not come from the panel (source: pkg:src/components/MSearchBar.vue:123-158).
- Escape while expanded stops the event, so an `MDialog` around the bar is not closed by the same key press (source: pkg:src/components/MSearchBar.vue:124-128; lib@63e26b0:CHANGELOG.md:495).
- Fullscreen variants lock the page scroll while expanded, through the library's shared counted lock (source: pkg:src/components/MSearchBar.vue:156).
- Typing emits `update:modelValue` on every input, with no debounce. Enter emits `search` with the current query and leaves the panel open; submitting (or choosing a result) never closes it, you set `expanded` to `false` yourself (source: pkg:src/components/MSearchBar.vue:114-132).
- The docked panel is positioned once, when it opens, from the collapsed bar's rectangle: it does not follow a resize while open (inferred from source: pkg:src/components/MSearchBar.vue:96-107).
- The clear button empties the query, keeps the search open and refocuses the input (source: pkg:src/components/MSearchBar.vue:118-121).
- The expanded panel is teleported to `<body>` (`fixed z-500`). `class`, `style` and other attributes go on the wrapper `<div>` of the collapsed bar, not on the pill and not on the panel: so `class="hidden"` hides the collapsed bar while a fullscreen search can still open from your own button through `v-model:expanded`. A docked panel is placed under the bar and needs the bar visible (source: pkg:src/components/MSearchBar.vue:27; pkg:src/components/MSearchBar.vue:162-165; pkg:src/components/MSearchBar.vue:205-211; lib@63e26b0:CHANGELOG.md:902).

## Styling

- Colours come from roles: pill `surface-container-high`, `surface-container-highest` while inside a scrolled `MAppBarWithSearch`, panel `surface-container-high`, contained view `surface-container-low`; text `on-surface`, placeholder `on-surface-variant`, focus ring `secondary` (source: pkg:src/components/MSearchBar.vue:166-190; pkg:src/components/MSearchBar.vue:213-215).
- Width is the parent's (`w-full`): give the component a `max-w-*` or `w-*` class, which lands on the wrapper (source: pkg:src/components/MSearchBar.vue:162).
- Do not add a shadow: Compose's search bar is flat in every variant and the library follows it (source: lib@63e26b0:CHANGELOG.md:629).
- Shape and heights are tokens (56px bar, 28px docked radius, 72px or 56px header); override with care, the docked panel's position is computed from the bar's rectangle (inferred from source: pkg:src/components/MSearchBar.vue:96-100).

## Accessibility

- Both inputs are plain text inputs with `role="searchbox"`; the collapsed one carries `aria-expanded`. Neither has an `aria-label`, so the accessible name is the placeholder (default: the locale's `search`, "Search..."). Pass `placeholder` in the user's language (source: pkg:src/components/MSearchBar.vue:178-191; pkg:src/components/MSearchBar.vue:230-240).
- The clear button is named with the locale's `clearSearch` key and the back button with `close` (source: pkg:src/components/MSearchBar.vue:193; pkg:src/components/MSearchBar.vue:225). There is no Polish preset: provide a Polish `M3Locale`.
- The expanded panel is a plain `div`: no `role="dialog"`, no `aria-modal`, no focus trap (searched the template: none). Focus is not returned to the collapsed input on close, because that input opens the search on focus (inferred from source: pkg:src/components/MSearchBar.vue:109-112; pkg:src/components/MSearchBar.vue:128-131).
- The clear button handles `mousedown`, not `click`: pressing Enter or Space on it from the keyboard does nothing (inferred from source: pkg:src/components/MSearchBar.vue:197).
- Touch targets: the clear button is 32px (`h-8 w-8`) and the back button is an `MIconButton`; check them against the touch-target size you need on the picker's device (source: pkg:src/components/MSearchBar.vue:196; pkg:src/components/MSearchBar.vue:223-229).

## SSR / Nuxt

Collapsed, it renders the same on the server and the client; the listeners start after mount. A bar whose `expanded` is
`true` on first render renders its panel through `<Teleport to="body">`, which a Nuxt server render does not place into the page, so start collapsed (inferred from source: pkg:src/components/MSearchBar.vue:205-210; pkg:src/components/MSearchBar.vue:147-150). Auto-imported in Nuxt as `<MSearchBar>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSearchBar } from '@m3ui-vue/m3ui-vue'

const query = ref('')
</script>

<template>
  <MSearchBar v-model="query" placeholder="Szukaj produktu" class="max-w-xl" />
</template>
```

### Typical: full-screen search with results

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MList, MListItem, MSearchBar } from '@m3ui-vue/m3ui-vue'

const items = ['Karton 30x20x10', 'Karton 40x30x20', 'Taśma pakowa', 'Folia stretch']
const query = ref('')
const open = ref(false)
const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  return q ? items.filter((i) => i.toLowerCase().includes(q)) : items
})

function pick(name: string) {
  query.value = name
  open.value = false
}
</script>

<template>
  <MSearchBar
    v-model="query"
    v-model:expanded="open"
    variant="fullscreen"
    placeholder="Szukaj w magazynie"
    @search="open = false"
  >
    <MList>
      <MListItem v-for="r in results" :key="r" :title="r" icon="inventory_2" clickable @click="pick(r)" />
    </MList>
  </MSearchBar>
</template>
```

### Advanced: hidden bar, opened from an icon button, debounced remote search

```vue
<script setup lang="ts">
import { ref, watch } from 'vue'
import { MIconButton, MList, MListItem, MSearchBar, useDebounce } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ load: (query: string) => Promise<string[]> }>()

const open = ref(false)
const query = ref('')
const loading = ref(false)
const hits = ref<string[]>([])

async function find(q: string) {
  if (q.length < 2) {
    hits.value = []
    return
  }
  loading.value = true
  try {
    hits.value = await props.load(q)
  } finally {
    loading.value = false
  }
}

const { debounced, cancel } = useDebounce(find, 250)
watch(query, (q) => debounced(q))
watch(open, (isOpen) => {
  if (!isOpen) cancel()
})
</script>

<template>
  <div class="flex items-center gap-1">
    <MIconButton icon="search" label="Szukaj" @click="open = true" />
    <!-- the collapsed pill stays hidden; the fullscreen panel is teleported and still opens -->
    <MSearchBar
      v-model="query"
      v-model:expanded="open"
      class="hidden"
      variant="fullscreen-contained"
      :loading="loading"
      placeholder="Nazwa lub kod produktu"
    >
      <MList>
        <MListItem v-for="h in hits" :key="h" :title="h" clickable @click="open = false" />
      </MList>
    </MSearchBar>
  </div>
</template>
```

### Scenario: product search on the picker's phone (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const emit = defineEmits<{ select: [sku: string] }>()
const open = ref(false)
const query = ref('')
const sku = ref('')

// A scanner set to send Enter after the code fires `search`: treat it as a submit
function onSearch(code: string) {
  sku.value = code.trim()
  if (sku.value) {
    emit('select', sku.value)
    open.value = false
  }
}
</script>

<template>
  <MSearchBar
    v-model="query"
    v-model:expanded="open"
    variant="fullscreen"
    placeholder="Skanuj lub wpisz kod"
    @search="onSearch"
  />
</template>
```

## Pitfalls

- `modelValue` changes on every keystroke; the committed query is the `search` event. Do not run an expensive search from `v-model` without a debounce (source: pkg:src/components/MSearchBar.vue:114-132).
- Focusing the input opens it, so an autofocus or a focus restore after closing another dialog opens the search again (source: pkg:src/components/MSearchBar.vue:188).
- A docked panel closes on any page scroll that is not inside the panel, for example when the on-screen keyboard makes the page scroll, so test the docked variant on a phone or use a fullscreen one (inferred from source: pkg:src/components/MSearchBar.vue:141-145).
- With `variant="docked"` the panel geometry (`top`, `left`, `width`) is measured only inside `open()`, which runs on the input's `focus`. Setting `expanded` to `true` from your own code (or starting with `expanded` `true`) skips it, so the panel keeps its initial `0px` rectangle: zero width at the top-left corner. Drive `expanded` from outside only with the `fullscreen` variants (source: pkg:src/components/MSearchBar.vue:94-107; pkg:src/components/MSearchBar.vue:215).
- The docked panel is `fixed` at the bar's own `top`/`left`/`width`, so it covers the collapsed bar (which is `v-show`n away) instead of sitting below it (source: pkg:src/components/MSearchBar.vue:96-100; pkg:src/components/MSearchBar.vue:166; pkg:src/components/MSearchBar.vue:210-215).
- `class="hidden"` works for fullscreen variants only; a hidden bar gives a docked panel no rectangle to sit under (source: pkg:src/components/MSearchBar.vue:1-8; pkg:src/components/MSearchBar.vue:96-100).
- Picking a result does not close the search by itself (source: pkg:src/components/MSearchBar.vue:109-112).
- Attributes are forwarded to the wrapper only; `aria-label` on the component therefore labels the wrapper `<div>`, not the `searchbox`. Use `placeholder` as the name (inferred from source: pkg:src/components/MSearchBar.vue:162-165; pkg:src/components/MSearchBar.vue:178-191).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/navigation/MSearchBar.vue
- Site: https://m3ui.dev/components/navigation/msearchbar (Markdown: https://m3ui.dev/components/navigation/msearchbar.md)
- Example apps that use it: flick, travel (docs@a6d865f:src/examples/registry.ts).
