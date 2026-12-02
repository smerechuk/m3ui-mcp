---
name: MEmptyState
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MEmptyState }
related: [MResult, MButton, MIcon, MSkeleton, MDataTable]
keywords: [empty state, placeholder, no results, no data, zero state, fallback, pusty stan, brak wyników, brak danych, pusta lista]
sources:
  - "pkg:src/components/MEmptyState.vue"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "docs@b784151:src/pages/components/data-display/MEmptyState.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MEmptyState` is a centered placeholder for empty lists, search results, or panels, displaying a circular Material Symbol `icon` (`"inbox"` by default), a required `title`, an optional `description`, an `#actions` slot, and a `compact` size option (source: pkg:src/components/MEmptyState.vue:2-49).

## Usage

### When to use

- Inside a list, a table's empty slot, or a filtered view when there are no items or search matches (source: pkg:src/components/MEmptyState.vue:2-4).
- Inside narrow sidebars or queue panels using `compact` (`48×48` px icon circle and tighter spacing) (source: pkg:src/components/MEmptyState.vue:16-45).

### When not to use

- Full-screen flow completion outcomes (success, error) or HTTP error pages (`404`, `403`, `500`) with status-colored icons and default locale copy: use `MResult`.
- Content still loading: use `MSkeleton` or `MLoadingIndicator`.

## Anatomy and variants

- **Root**: centered column flex `<div>` (`flex-col items-center justify-center text-center`), using `gap-3 py-14` by default or `gap-2 py-6` when `compact` is `true` (source: pkg:src/components/MEmptyState.vue:22-25).
- **Icon badge**: circular container (`rounded-full bg-surface-container-high text-on-surface-variant`) sized `h-16 w-16` with a `32` px `MIcon` (`h-12 w-12` with `24` px `MIcon` when `compact`) (source: pkg:src/components/MEmptyState.vue:26-31).
- **Text & actions**: `<h3>` title (`text-title-medium`, or `text-title-small` when `compact`), optional `<p>` description (`max-w-sm text-on-surface-variant`, `text-body-medium` or `text-body-small`), and optional `#actions` wrapper (`mt-2` or `mt-1`) (source: pkg:src/components/MEmptyState.vue:32-48).

## Behavior

- **Purely presentational**: declares no events, models, or exposed methods; interactive behavior lives inside buttons passed to `#actions` (source: pkg:src/components/MEmptyState.vue:9-48; pkg:dist/api.json).
- **Required `title`**: `title` is required and has no locale fallback (unlike `MResult`), so always supply an explicit string (source: pkg:src/components/MEmptyState.vue:12-13; pkg:dist/api.json).

## Styling

- **M3 tokens**: uses `bg-surface-container-high`, `text-on-surface-variant`, and `text-on-surface` (source: pkg:src/components/MEmptyState.vue:27-40).
- **Fixed heading level and widths**: the title is always an `<h3>` (no `level` prop), so a page with no `h1`/`h2` above it gets a skipped heading level; the description is capped at `max-w-sm` (24 rem) and centred, while the title has no cap or truncation. The root is a block-level flex column with no `w-full`, so it fills its parent's width in a normal block or column-flex parent (source: pkg:src/components/MEmptyState.vue:22-44).
- **Default padding is large**: `py-14` (56 px top and bottom) in the default size, so inside a short card or table cell use `compact` or a `class="py-6"` override (source: pkg:src/components/MEmptyState.vue:24).
- **Spacing & width overrides**: `class` falls through to the root `<div>`, so vertical padding (`py-14` / `py-6`) or alignment can be adjusted directly (e.g. `class="py-8"`) (inferred from source: pkg:src/components/MEmptyState.vue:22-24).

## Accessibility

- **Semantic heading**: renders `title` in an `<h3>` (ensure parent context has an `<h1>`/`<h2>` hierarchy where appropriate); `MIcon` is decorative (`aria-hidden`) by default (source: pkg:src/components/MEmptyState.vue:30-37).
- **Clear action copy**: keep button labels inside `#actions` specific (e.g. `"Wyczyść filtry"` instead of `"Reset"`) so screen reader and scanner users know what recovers the view (inferred from source: pkg:src/components/MEmptyState.vue:45-47).

## SSR / Nuxt

- **SSR safe**: pure template with zero browser APIs or lifecycle hooks (source: pkg:src/components/MEmptyState.vue:1-49; pkg:src/__tests__/ssr.test.ts:71-84).
- **Nuxt**: auto-imported as `<MEmptyState>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MEmptyState } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MEmptyState title="Brak pozycji w koszyku" />
</template>
```

### Typical: search empty state with recovery action

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MEmptyState } from '@m3ui-vue/m3ui-vue'

const query = ref('SKU-999')

function resetFilters() {
  query.value = ''
}
</script>

<template>
  <MEmptyState
    v-if="query"
    icon="search_off"
    :title="`Brak wyników dla „${query}”`"
    description="Sprawdź numer SKU lub wyczyść aktywne filtry."
  >
    <template #actions>
      <MButton variant="tonal" icon="filter_alt_off" @click="resetFilters">Wyczyść filtry</MButton>
    </template>
  </MEmptyState>
</template>
```

### Advanced: compact variant inside a table empty slot

```vue
<!-- nuxt -->
<script setup lang="ts">
const columns = [
  { key: 'number', label: 'Numer' },
  { key: 'status', label: 'Status' },
]
const rows: { id: string; number: string; status: string }[] = []
const refreshing = ref(false)

function reload() {
  refreshing.value = true
  setTimeout(() => { refreshing.value = false }, 400)
}
</script>

<template>
  <MDataTable :columns="columns" :rows="rows" :loading="refreshing">
    <template #empty>
      <MEmptyState
        compact
        icon="inventory_2"
        title="Brak oczekujących paczek"
        description="Wszystkie zamówienia w tej strefie zostały spakowane."
      >
        <template #actions>
          <MButton variant="outlined" size="xs" icon="refresh" @click="reload">Odśwież</MButton>
        </template>
      </MEmptyState>
    </template>
  </MDataTable>
</template>
```

## Pitfalls

- **No default slot**: `MEmptyState` only accepts `#actions`; extra body content outside `description` cannot be passed as default slot children (source: pkg:src/components/MEmptyState.vue:45-47; pkg:dist/api.json).
- **Default `py-14` padding inside small containers**: without `compact` or overriding `py-*`, `py-14` (`56px` top/bottom) can feel tall inside cards or table empty slots (inferred from source: pkg:src/components/MEmptyState.vue:24).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/data-display/MEmptyState.vue and https://m3ui.dev/components/data-display/memptystate
- Used by example apps: `feed`, `files`, `flick`, `forge`, `mail`, `music`, `recipes`, `travel` (https://m3ui.dev/examples).
