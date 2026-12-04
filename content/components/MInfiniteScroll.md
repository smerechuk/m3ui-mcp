---
name: MInfiniteScroll
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MInfiniteScroll }
related: [MPullToRefresh, MSpinner, MList, MVirtualTable, MPagination]
keywords: [infinite scroll, pagination, load more, lazy load, intersection observer, sentinel, nieskończone przewijanie, doładowywanie, stronicowanie, lista, przewijanie, doładowanie kolejnych danych, przewijanie z doładowaniem, wczytaj więcej]
sources:
  - "pkg:src/components/MInfiniteScroll.vue:1-89"
  - "pkg:src/composables/useLocale.ts:137-138"
  - "pkg:src/composables/useLocale.ts:761-762"
  - "pkg:dist/api.json"
  - "docs@a6d865f:src/pages/components/utility/MInfiniteScroll.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MInfiniteScroll` wraps a list and places an `IntersectionObserver` sentinel at the bottom that emits `@load` when scrolled within `threshold` pixels, rendering localized loading and end-of-list states (source: pkg:src/components/MInfiniteScroll.vue:3-11; pkg:src/components/MInfiniteScroll.vue:46-88).

## Usage

### When to use

- Feeds, activity logs, or long warehouse movement histories where additional pages append automatically on scroll (source: pkg:src/components/MInfiniteScroll.vue:3-4).
- Document-level scrolling (where `threshold` pre-loads before the end) or a nested scroll box (where the load fires when the sentinel becomes visible, see Pitfalls), with the caller controlling `loading` and `ended` in response to `@load` (source: pkg:src/components/MInfiniteScroll.vue:20-32; pkg:src/components/MInfiniteScroll.vue:50-58).

### When not to use

- Tabular manager views requiring direct page jumping or record counts: use `MPagination` with `MTable` or `MDataTable`.
- Rendering tens of thousands of already-loaded rows at once without DOM bloat: use `MVirtualTable` (`MInfiniteScroll` keeps all rendered items in the DOM).
- Drag-down-to-refresh at the top of a container: pair with `MPullToRefresh`.

## Anatomy and variants

- Root `<div>`: renders `#default` followed by a sentinel `<div>` (`flex items-center justify-center py-4`) (source: pkg:src/components/MInfiniteScroll.vue:70-88).
- Loading state (`loading` = `true`): renders `#loading` slot, defaulting to a `20` px `MSpinner` and `loadingText ?? locale.loadingMore` (source: pkg:src/components/MInfiniteScroll.vue:75-80).
- Ended state (`ended` = `true`, `loading` = `false`): renders `#end` slot, defaulting to `endText ?? locale.noMoreItems` (source: pkg:src/components/MInfiniteScroll.vue:81-85).
- Idle state (`!loading && !ended`): renders `#idle` slot, empty by default (source: pkg:src/components/MInfiniteScroll.vue:86).

## Behavior

- Observer setup: creates an `IntersectionObserver` on mount with `rootMargin: '0px 0px ${threshold}px 0px'` (default `threshold`: `100` px) using the browser viewport as root (source: pkg:src/components/MInfiniteScroll.vue:36; pkg:src/components/MInfiniteScroll.vue:50-63).
- Recreates or disconnects the observer whenever `disabled` or `ended` changes; when either is `true`, no observer is attached (source: pkg:src/components/MInfiniteScroll.vue:46-48; pkg:src/components/MInfiniteScroll.vue:65).
- Emits `@load` only when `entry.isIntersecting` is `true` and `loading`, `ended`, and `disabled` are all `false` (source: pkg:src/components/MInfiniteScroll.vue:51-56).
- Because the observer only fires on intersection changes (not on `loading` flipping back to `false`), if the sentinel remains visible after a fetch finishes (for example on tall screens with small pages), the user must scroll or `MInfiniteScroll` will not automatically re-trigger `@load` until the sentinel re-enters or the observer is re-created (inferred from source: pkg:src/components/MInfiniteScroll.vue:50-65).

## Styling

- Root element is a plain `<div>`; pass `class="h-96 overflow-y-auto"` if you want a self-contained scroll box, or leave it unstyled to scroll with the page or an outer scrolling ancestor (inferred from source: pkg:src/components/MInfiniteScroll.vue:71).
- Default loading/end indicators use `text-primary`, `text-on-surface-variant`, `text-body-medium`, and `text-body-small` (source: pkg:src/components/MInfiniteScroll.vue:77-84).

## Accessibility

- Default loading state renders `MSpinner`, which carries `role="status"` with the locale's loading label (source: pkg:src/components/MInfiniteScroll.vue:77).
- Locale keys used: `loadingMore` and `noMoreItems` (source: pkg:src/composables/useLocale.ts:137-138; pkg:src/composables/useLocale.ts:761-762).
- When using `#idle` for a manual "Load more" fallback button, users on tall screens can still trigger loading even if the sentinel never exits the viewport (inferred from source: pkg:src/components/MInfiniteScroll.vue:86).

## SSR / Nuxt

- Safe under SSR: `IntersectionObserver` is instantiated on mount and cleaned up before unmount (source: pkg:src/components/MInfiniteScroll.vue:63-67).
- Auto-imported in Nuxt as `<MInfiniteScroll>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MInfiniteScroll, MList, MListItem } from '@m3ui-vue/m3ui-vue'

const items = ref(Array.from({ length: 20 }, (_, i) => `Item ${i + 1}`))
const loading = ref(false)
const ended = ref(false)

async function loadMore() {
  loading.value = true
  await new Promise((r) => setTimeout(r, 400))
  const start = items.value.length
  items.value.push(...Array.from({ length: 10 }, (_, i) => `Item ${start + i + 1}`))
  if (items.value.length >= 50) ended.value = true
  loading.value = false
}
</script>

<template>
  <MInfiniteScroll :loading="loading" :ended="ended" @load="loadMore">
    <MList>
      <MListItem v-for="item in items" :key="item" :title="item" />
    </MList>
  </MInfiniteScroll>
</template>
```

### Typical: scrollable container with custom slots and idle fallback

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MInfiniteScroll, MList, MListItem, MButton, MSpinner } from '@m3ui-vue/m3ui-vue'

const items = ref(Array.from({ length: 12 }, (_, i) => `Event #${i + 1}`))
const loading = ref(false)
const ended = ref(false)

async function fetchNext() {
  if (loading.value || ended.value) return
  loading.value = true
  await new Promise((r) => setTimeout(r, 500))
  const offset = items.value.length
  items.value.push(...Array.from({ length: 12 }, (_, i) => `Event #${offset + i + 1}`))
  if (items.value.length >= 36) ended.value = true
  loading.value = false
}
</script>

<template>
  <MInfiniteScroll
    class="h-80 overflow-y-auto rounded-lg border border-outline-variant"
    :loading="loading"
    :ended="ended"
    :threshold="120"
    @load="fetchNext"
  >
    <MList>
      <MListItem v-for="item in items" :key="item" :title="item" />
    </MList>
    <template #loading>
      <div class="flex items-center gap-2 text-body-medium">
        <MSpinner :size="18" />
        <span>Fetching events...</span>
      </div>
    </template>
    <template #idle>
      <MButton variant="text" size="sm" @click="fetchNext">Load more</MButton>
    </template>
    <template #end>
      <span class="text-label-medium text-on-surface-variant">All events loaded</span>
    </template>
  </MInfiniteScroll>
</template>
```

### Advanced: Stock movement log with guarded pagination

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MInfiniteScroll, MList, MListItem } from '@m3ui-vue/m3ui-vue'

interface Movement {
  id: number
  sku: string
  delta: string
}

const props = defineProps<{
  fetchPage: (page: number) => Promise<{ items: Movement[]; hasMore: boolean }>
}>()

const movements = ref<Movement[]>([])
const page = ref(1)
const loading = ref(false)
const ended = ref(false)

async function loadNext() {
  if (loading.value || ended.value) return
  loading.value = true
  try {
    const res = await props.fetchPage(page.value)
    movements.value.push(...res.items)
    page.value += 1
    if (!res.hasMore) ended.value = true
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <MInfiniteScroll
    :loading="loading"
    :ended="ended"
    loading-text="Ładowanie ruchów..."
    end-text="Brak starszych wpisów"
    @load="loadNext"
  >
    <MList>
      <MListItem
        v-for="m in movements"
        :key="m.id"
        :title="m.sku"
        :subtitle="m.delta"
      />
    </MList>
  </MInfiniteScroll>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const items = ref(['PO-101', 'PO-102', 'PO-103'])
const loading = ref(false)
const ended = ref(true)
</script>

<template>
  <MInfiniteScroll :loading="loading" :ended="ended" end-text="Koniec listy">
    <MList>
      <MListItem v-for="code in items" :key="code" :title="code" />
    </MList>
  </MInfiniteScroll>
</template>
```

## Pitfalls

- The observer has no `root` (the viewport), and `rootMargin` only grows the viewport's box. For a list inside your own `overflow-y-auto` box the `threshold` does not pre-trigger: the load fires when the sentinel is actually visible inside that box (the scroll container clips it first). Use `threshold` for page scrolling; for a nested box make the sentinel reachable earlier yourself (for example load when the previous page is half read, or `#idle` button) (inferred from source: pkg:src/components/MInfiniteScroll.vue:50-58).
- `MInfiniteScroll` is not itself scrollable and renders the sentinel after the default slot with `py-4`: the slot content and the sentinel must be in the same scrolling parent, and an empty list with `ended` false shows only the sentinel and fires `load` at once (source: pkg:src/components/MInfiniteScroll.vue:70-88).
- Setting `threshold` dynamically after mount does **not** recreate the `IntersectionObserver`, because `watch` only observes `[props.disabled, props.ended]` (source: pkg:src/components/MInfiniteScroll.vue:65).
- Always set `loading` to `true` synchronously at the start of your `@load` handler and restore it in `finally`: otherwise a failed request can leave `loading` stuck `true`, or multiple rapid intersections can trigger duplicate fetches (inferred from source: pkg:src/components/MInfiniteScroll.vue:53-55).
- If the initial page of items is shorter than the viewport/scroll container, the sentinel stays visible after `@load` resolves and `IntersectionObserver` will not fire a second time on its own; provide a manual `#idle` button or ensure the initial fetch fills the viewport (inferred from source: pkg:src/components/MInfiniteScroll.vue:50-61).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/utility/MInfiniteScroll.vue; site: https://m3ui.dev/components/utility/minfinitescroll.
- Used by example apps: `feed` (https://m3ui.dev/examples).
