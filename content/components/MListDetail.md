---
name: MListDetail
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: { component: "List-detail layout", url: "https://m3.material.io/foundations/layout/canonical-examples/list-detail", expressive: false }
since: "0.8.7"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MListDetail }
related: [MSupportingPane, MSplitter, MList, MListItem, MNavigationSuite, useWindowSizeClass, MSideSheet]
keywords: [list detail, master detail, two pane, adaptive layout, canonical layout, inbox, split view, lista i szczegóły, widok główny i szczegóły, dwa panele, układ adaptacyjny, lista zamówień, szczegóły zamówienia, przycisk wstecz, telefon tablet]
sources:
  - "pkg:src/components/MListDetail.vue:1-73"
  - "nuxt:README.md:155-163"
  - "pkg:src/composables/viewportHints.ts:21-52"
  - "pkg:src/composables/viewportHints.ts:71-79"
  - "nuxt:dist/runtime/plugin.js:15-18"
  - "nuxt:dist/module.d.mts:41-54"
  - "pkg:src/components/MListDetail.vue:75-113"
  - "pkg:src/composables/useWindowSizeClass.ts:9-26"
  - "pkg:src/__tests__/adaptiveLayouts.test.ts:87-124"
  - "lib@9a05736:CHANGELOG.md:638"
  - "lib@9a05736:CHANGELOG.md:472"
  - "docs@51b7fdc:src/pages/components/layout/MListDetail.vue"
  - "docs@51b7fdc:src/examples/registry.ts"
  - "https://m3.material.io/foundations/layout/canonical-examples/list-detail"
verified: { by: "B3", at: "2026-11-27", method: "test-read" }
---

## Summary

M3's list-detail layout: a list of items and the details of the selected one. From 840px both panes sit side by side; below that one pane shows, with the detail sliding over the list and back on `back()` (source: pkg:src/components/MListDetail.vue:2-12; lib@9a05736:CHANGELOG.md:638).

## Usage

### When to use

- Master-detail views such as an order list with order details across desktop dashboards and tablet screens: one component for compact screens (one pane) and wider viewports (two panes).
- Inbox, contacts, files: any master-detail where the detail is a destination on a phone.
- Inside a column, a dialog or a card: it measures itself, not the window (source: pkg:src/components/MListDetail.vue:38-40).

### When not to use

- A main area with a side panel that is secondary (summary, tools, comments): `MSupportingPane`. In list-detail both panes are equal destinations; in supporting-pane the second one can be dropped.
- Panes the user should resize by dragging: `MSplitter`. `MListDetail` has fixed list width.
- A simple list whose detail opens in a dialog or a bottom sheet: `MList` plus `MDialog` or `MBottomSheet`.

## Anatomy and variants

- Root: `div` with `relative flex overflow-hidden`, plus `gap-6` (24px spacer) in two-pane mode. It has no size of its own: give it a height (`class="h-dvh"` or `h-full` in a sized parent) so each pane scrolls on its own (source: pkg:src/components/MListDetail.vue:53-54).
- Two panes (width class expanded and up, 840px): the list pane is `shrink-0` with the width `listWidth`, default `360px`, `412px` from the large class (1200px); the detail pane takes the rest. Both panes are `overflow-auto` (source: pkg:src/components/MListDetail.vue:40-43; pkg:src/components/MListDetail.vue:55-58; pkg:src/__tests__/adaptiveLayouts.test.ts:99-108).
- One pane (compact and medium width, under 840px): both panes are `absolute inset-0`; `showDetail` decides which is visible. The hidden one is moved aside (list: `translateX(-12%)`, detail: `translateX(100%)`, mirrored for `dir="rtl"`), made `opacity: 0`, `visibility: hidden`, `inert` and `aria-hidden` (source: pkg:src/components/MListDetail.vue:46-49; pkg:src/components/MListDetail.vue:75-106).
- Slot scope: `list` gets `{ twoPane }`; `detail` gets `{ twoPane, back }` (source: pkg:src/components/MListDetail.vue:32-36).

## Behavior

- v-model: `showDetail` (`v-model:show-detail`), default `false`. In one pane it chooses the visible pane; in two panes it is ignored, both panes are shown (source: pkg:src/components/MListDetail.vue:23-28; pkg:src/components/MListDetail.vue:48-49).
- Opening a detail is your job: set `showDetail` to `true` in the list's click handler. `back()` only emits `update:showDetail` with `false`; it does not change anything when you do not bind the model (source: pkg:src/components/MListDetail.vue:44; pkg:src/__tests__/adaptiveLayouts.test.ts:110-123).
- Both panes stay mounted in one-pane mode, so the list keeps its scroll position and the detail its state; only visibility changes (source: pkg:src/components/MListDetail.vue:46-47).
- The pane that is hidden is `inert`, so focus cannot reach it and it is hidden from assistive technology (source: pkg:src/components/MListDetail.vue:59-60; pkg:src/__tests__/adaptiveLayouts.test.ts:110-122).
- Motion: the slide is a 0.4s `cubic-bezier(0.2, 0, 0, 1)` transform with a 0.2s fade, and `visibility` flips at the end of a hide so the pane fades first. Under `prefers-reduced-motion: reduce` only `visibility` transitions, so the panes switch without sliding (source: pkg:src/components/MListDetail.vue:75-113).
- The selected item in the list is not tracked here; keep the selected id in your state and highlight it with `MListItem.active` yourself (inferred from source: pkg:src/components/MListDetail.vue:23-36).
- The size is measured on the root with a `ResizeObserver`, so resizing a window or a container switches between one and two panes live; the wide-to-narrow switch keeps `showDetail` as it was (inferred from source: pkg:src/components/MListDetail.vue:38-49).

## Styling

- No colours are applied: the panes are transparent. Give the root a surface (`class="h-dvh bg-surface text-on-surface"`), and give the list or detail content its own container colour if M3 asks for one (source: pkg:src/components/MListDetail.vue:53).
- `listWidth` takes any CSS width string (`"220px"`, `"30%"`); the spacer between panes is fixed at 24px (`gap-6`) (source: pkg:src/components/MListDetail.vue:26-27; pkg:src/components/MListDetail.vue:53).
- Do not set `overflow` or `position` on the panes: the component controls both, and the one-pane slide depends on `absolute inset-0` (source: pkg:src/components/MListDetail.vue:55-57).

## Accessibility

- Hidden pane: `inert` plus `aria-hidden="true"`; the visible one has no extra roles. Add landmarks yourself (`<nav aria-label>` or a list role in the list slot, `<article>` or `<main>` in the detail) (source: pkg:src/components/MListDetail.vue:59-60; pkg:src/components/MListDetail.vue:68-69).
- Show a back button in the detail only when `!twoPane`, and give it an accessible name (`MIconButton` with `aria-label`, or `MTopAppBar` using its `navigationIcon` and `navigationLabel` props) (source: pkg:src/components/MListDetail.vue:10).
- When the detail opens in one pane, focus is not moved for you; move it to the detail heading in your own handler if screen reader users need it (inferred from source: pkg:src/components/MListDetail.vue:44-49).
- Reduced motion is respected through CSS (see Behavior).

## SSR / Nuxt

- Auto-imported as `<MListDetail>`.
- On the server and while hydrating it renders for the viewport in `initialState`: the `m3-viewport` cookie (module option `cookies`, default `true`, any visit after the first), the client hints (only with `viewportHints`), or on a first visit a size standing for the kind of device (phone 412x915, tablet 820x1180, desktop 1280x800). Without any of them it renders for width 0, which is compact: one pane. After mount it measures and switches to two panes on a wide window (source: pkg:src/composables/useWindowSizeClass.ts:53-60; pkg:src/composables/viewportHints.ts:21-52; pkg:src/composables/viewportHints.ts:71-79; nuxt:dist/runtime/plugin.js:15-18; nuxt:dist/module.d.mts:41-54; nuxt:README.md:155-163; lib@9a05736:CHANGELOG.md:472).
- A tablet held upright is guessed at 820px, which is still one pane (under 840px); on a first visit it can therefore show one pane and then switch to two once measured. Keep the one-pane and two-pane list styles visually similar to avoid a jump.
- Since 1.0.2 the first client frame matches the server HTML; older versions broke hydration (source: lib@9a05736:CHANGELOG.md:472).

## Examples

### Minimal: list and detail

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MListDetail, MList, MListItem } from '@m3ui-vue/m3ui-vue'

const showDetail = ref(false)
const selected = ref<string | null>(null)
const names = ['Alfa', 'Beta', 'Gamma']

function open(name: string) {
  selected.value = name
  showDetail.value = true
}
</script>

<template>
  <MListDetail v-model:show-detail="showDetail" class="h-96">
    <template #list>
      <MList>
        <MListItem v-for="n in names" :key="n" :title="n" @click="open(n)" />
      </MList>
    </template>
    <template #detail="{ twoPane, back }">
      <div class="p-4">
        <button v-if="!twoPane" type="button" @click="back">Wstecz</button>
        <p>{{ selected ?? 'Wybierz pozycję' }}</p>
      </div>
    </template>
  </MListDetail>
</template>
```

### Typical: selection, back button in a top app bar and a custom list width

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MListDetail, MList, MListItem, MTopAppBar, MCard } from '@m3ui-vue/m3ui-vue'

interface Row { id: number; title: string; note: string }
const rows: Row[] = [
  { id: 1, title: 'Pozycja pierwsza', note: 'Opis pierwszej pozycji' },
  { id: 2, title: 'Pozycja druga', note: 'Opis drugiej pozycji' },
]
const selectedId = ref<number | null>(null)
const showDetail = ref(false)
const selected = computed(() => rows.find((r) => r.id === selectedId.value) ?? null)

function open(id: number) {
  selectedId.value = id
  showDetail.value = true
}
</script>

<template>
  <MListDetail v-model:show-detail="showDetail" list-width="320px" class="h-dvh bg-surface text-on-surface">
    <template #list="{ twoPane }">
      <MList>
        <MListItem
          v-for="r in rows"
          :key="r.id"
          :title="r.title"
          :active="twoPane && r.id === selectedId"
          @click="open(r.id)"
        />
      </MList>
    </template>
    <template #detail="{ twoPane, back }">
      <MTopAppBar
        :title="selected?.title ?? 'Szczegóły'"
        variant="small"
        :navigation-icon="twoPane ? undefined : 'arrow_back'"
        navigation-label="Wróć do listy"
        @navigation="back"
      />
      <MCard v-if="selected" variant="outlined" class="m-4 p-4">{{ selected.note }}</MCard>
      <p v-else class="p-4 text-on-surface-variant">Wybierz pozycję z listy.</p>
    </template>
  </MListDetail>
</template>
```

### Advanced: inside a dialog-sized container with a resizable host

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MListDetail, MList, MListItem, MDialog } from '@m3ui-vue/m3ui-vue'

const dialogOpen = ref(false)
const showDetail = ref(false)
const current = ref('')

function pick(name: string) {
  current.value = name
  showDetail.value = true
}
</script>

<template>
  <MDialog v-model="dialogOpen" title="Magazyny">
    <!-- the dialog's width decides one or two panes; give a height so panes scroll -->
    <MListDetail v-model:show-detail="showDetail" class="h-80 w-[min(90vw,56rem)]">
      <template #list>
        <MList>
          <MListItem v-for="n in ['Główny', 'Zwroty']" :key="n" :title="n" @click="pick(n)" />
        </MList>
      </template>
      <template #detail="{ twoPane, back }">
        <div class="p-4">
          <button v-if="!twoPane" type="button" @click="back">Wróć</button>
          <p>{{ current || 'Wybierz magazyn' }}</p>
        </div>
      </template>
    </MListDetail>
  </MDialog>
</template>
```

### Scenario: order list and order detail

```vue
<!-- nuxt -->
<script setup lang="ts">
interface Order {
  id: string
  number: string
  status: string
  customer: string
  items: number
}

const orders = ref<Order[]>([
  { id: '1', number: 'ORD-4821', status: 'Pending', customer: 'Acme Corp', items: 4 },
  { id: '2', number: 'ORD-4822', status: 'Packed', customer: 'Northwind', items: 2 },
])
const showDetail = ref(false)
const selectedId = ref<string | null>(null)

const selected = computed(() => orders.value.find((o) => o.id === selectedId.value) ?? null)

function open(id: string) {
  selectedId.value = id
  showDetail.value = true
}
</script>

<template>
  <MListDetail v-model:show-detail="showDetail" class="h-full">
    <template #list="{ twoPane }">
      <MList>
        <MListItem
          v-for="o in orders"
          :key="o.id"
          :title="o.number"
          :subtitle="o.status"
          :active="twoPane && o.id === selectedId"
          @click="open(o.id)"
        />
      </MList>
    </template>
    <template #detail="{ twoPane, back }">
      <div v-if="selected" class="flex flex-col gap-3 p-4">
        <MButton v-if="!twoPane" variant="text" icon="arrow_back" class="self-start" @click="back">
          Back
        </MButton>
        <h2 class="text-title-large text-on-surface">{{ selected.number }}</h2>
        <p class="text-body-medium text-on-surface-variant">
          {{ selected.customer }} · {{ selected.status }} · {{ selected.items }} items
        </p>
      </div>
      <p v-else class="p-4 text-body-medium text-on-surface-variant">Select an order from the list.</p>
    </template>
  </MListDetail>
</template>
```

## Pitfalls

- No default size: without a height the panes cannot scroll on their own and the one-pane mode (`absolute inset-0`) collapses to zero height (source: pkg:src/components/MListDetail.vue:54-57).
- Not binding `v-model:show-detail` means `back()` does nothing visible; also set it to `true` yourself when the user picks an item (source: pkg:src/components/MListDetail.vue:44; pkg:src/__tests__/adaptiveLayouts.test.ts:117-121).
- The breakpoint is 840px of the component's own width, not the window's; a list-detail in a 700px column on a 1400px monitor is one pane (source: pkg:src/components/MListDetail.vue:40).
- In two-pane mode `showDetail` can be `true` or `false` without a visible change; do not use it to mean "something is selected". Keep a separate selected id (inferred from source: pkg:src/components/MListDetail.vue:48-49).
- Both panes are always mounted: heavy detail content (maps, editors) is created even when hidden. Use `v-if` on the detail's content or on a selected id (source: pkg:src/components/MListDetail.vue:46-47).
- A back button shown when `twoPane` is true is redundant and confusing; hide it using the slot prop (source: pkg:src/components/MListDetail.vue:10).
- Nested scroll: each pane is `overflow-auto`; a parent with `overflow-y-auto` as well gives two scrollbars (inferred from source: pkg:src/components/MListDetail.vue:55-56).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/layout/MListDetail.vue; site: https://m3ui.dev/components/layout/mlistdetail.
- Example app that uses it: `chat` (source: docs@51b7fdc:src/examples/registry.ts:36).
