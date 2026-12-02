---
id: list-detail-adaptive
title: "List and detail that adapts from phone to wide window"
titlePl: "Lista i szczegóły adaptujące się od telefonu do szerokiego okna"
devices: [phone, tablet, desktop]
components: [MListDetail, MList, MListItem, MTopAppBar, MCard, MEmptyState, MButton]
composables: []
guidelines: [layout-adaptive, interaction-states]
keywords: [list detail, master detail, two pane, split view, adaptive, order details, responsive, back, lista i szczegóły, dwa panele, szczegóły zamówienia, adaptacyjny, wstecz, widok podzielony]
sources:
  - "https://m3.material.io/foundations/layout/canonical-examples/list-detail"
  - "https://m3.material.io/foundations/layout/applying-layout/window-size-classes"
  - "pkg:src/components/MListDetail.vue:2-16"
  - "pkg:src/components/MListDetail.vue:30-102"
  - "pkg:src/components/MListDetail.vue:58-62"
  - "pkg:src/components/MListDetail.vue:99-142"
  - "pkg:src/components/MListDetail.vue:105-159"
  - "pkg:src/components/MListDetail.vue:161-199"
  - "pkg:src/components/MList.vue:58-219"
  - "pkg:src/components/MListItem.vue:334-350"
  - "pkg:src/components/MTopAppBar.vue:34-40"
  - "pkg:src/__tests__/adaptiveLayouts.test.ts"
verified:
  by: "B8"
  at: "2026-11-26"
  method: source-read
---

## When

Use it where the user picks an item from a list and works with its details: orders and their positions, locations, products, users. On a wide window both panes show and picking an item replaces the right one; on a phone the list and the detail are two screens with a way back.

It is not for a list whose items open a page of their own with unrelated navigation (use plain routes), and not for a form that needs the whole screen (wizard recipe).

## Components

- `MListDetail`: the layout. Prop `showDetail` (`v-model:show-detail`), `listWidth`; since 1.10.0 also `resizable` (drag handle, `anchors`, `resizeKey`, `resize` event) and a third pane (`#extra`, `v-model:show-extra`). Slots `list` (props `{ twoPane }`) and `detail` (props `{ twoPane, back }`). It measures its own width: two panes from 840 px (the expanded size class), one pane below; the list is 360 px wide, 412 px from the large class. It has no default size, so give it a height (source: pkg:src/components/MListDetail.vue:2-16; pkg:src/components/MListDetail.vue:30-102).
- `MList` with `selectable` and `selected`: a listbox with arrow keys and Home/End; `MListItem` takes a `value` and emits the list's `update:selected` on every click, also on the item already selected (source: pkg:src/components/MList.vue:58-219; pkg:src/components/MListItem.vue:334-350).
- `MTopAppBar`: the detail's bar with a back arrow when only one pane shows. `navigation-label` must be set, because the default label says "Menu" (source: pkg:src/components/MTopAppBar.vue:34-40).
- `MCard`, `MEmptyState`, `MButton`: the detail's content and the "nothing selected" state.

## M3 guideline

List-detail shows one pane on compact windows, either the list or the detail with a way back, and two panes side by side from the expanded class; on medium either works but one pane is recommended (source: https://m3.material.io/foundations/layout/canonical-examples/list-detail). M3UI follows it exactly: two panes from 840 px, one below, so a 768 px tablet gets one pane (source: pkg:src/components/MListDetail.vue:58-62; https://m3.material.io/foundations/layout/applying-layout/window-size-classes). Because the component classifies its own box, it adapts inside a column, a dialog or a split-screen window, not only for the physical screen.

## Code

### Orders: selection in the URL, back button works on a phone (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
interface Order { id: string, number: string, status: string, items: { sku: string, name: string, quantity: number }[] }

const { data: orders } = await useFetch<Order[]>('/api/orders', { default: () => [] })

// Selection in the URL (?order=...): the phone's back button closes the detail, and a page reload restores it.
const route = useRoute()
const router = useRouter()
const selectedId = computed(() => (typeof route.query.order === 'string' ? route.query.order : null))
const current = computed(() => orders.value.find(order => order.id === selectedId.value) ?? null)

const showDetail = computed({
  get: () => selectedId.value !== null,
  set: (value: boolean) => {
    if (value) return
    // back(): if the list is the previous history entry, go back; if entered from a direct link, clear the query.
    if (window.history.state?.back) router.back()
    else void router.replace({ query: {} })
  }
})

function select(value: string | number | null, twoPane: boolean) {
  if (value === null) return
  const target = { query: { order: String(value) } }
  // Two panes: changing selection does not add a history entry; one pane: it does, so back returns to the list.
  if (twoPane) void router.replace(target)
  else void router.push(target)
}
</script>

<template>
  <MListDetail v-model:show-detail="showDetail" class="h-dvh">
    <template #list="{ twoPane }">
      <MList selectable :selected="selectedId" :dividers="true" :lines="2" @update:selected="select($event, twoPane)">
        <MListItem
          v-for="order in orders"
          :key="order.id"
          :value="order.id"
          :title="order.number"
          :subtitle="`${order.items.length} pozycji`"
          :trailing-text="order.status"
        />
      </MList>
    </template>

    <template #detail="{ twoPane, back }">
      <template v-if="current">
        <MTopAppBar
          v-if="!twoPane"
          :title="current.number"
          navigation-icon="arrow_back"
          navigation-label="Wróć do listy"
          @navigation="back"
        />
        <div class="flex flex-col gap-4 p-4">
          <h2 v-if="twoPane" class="text-headline-small text-on-surface">{{ current.number }}</h2>
          <MCard variant="outlined" title="Pozycje">
            <MList :dividers="true">
              <MListItem
                v-for="line in current.items"
                :key="line.sku"
                :title="line.name"
                :subtitle="line.sku"
                :trailing-text="`${line.quantity} szt.`"
              />
            </MList>
          </MCard>
          <MButton icon="print">Drukuj etykietę</MButton>
        </div>
      </template>
      <MEmptyState v-else icon="receipt_long" title="Wybierz zamówienie" description="Szczegóły pojawią się tutaj." />
    </template>
  </MListDetail>
</template>
```

### Plain Vue, with a local state instead of the URL

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MEmptyState, MList, MListDetail, MListItem, MTopAppBar } from '@m3ui-vue/m3ui-vue'

const items = [
  { id: '1', name: 'Regał A-01' },
  { id: '2', name: 'Regał A-02' }
]
const selected = ref<string | number | null>(null)
const showDetail = ref(false)

function select(value: string | number | null) {
  selected.value = value
  showDetail.value = value !== null
}
</script>

<template>
  <MListDetail v-model:show-detail="showDetail" class="h-96">
    <template #list>
      <MList selectable :selected="selected" @update:selected="select">
        <MListItem v-for="item in items" :key="item.id" :value="item.id" :title="item.name" />
      </MList>
    </template>
    <template #detail="{ twoPane, back }">
      <MTopAppBar v-if="!twoPane" title="Lokalizacja" navigation-icon="arrow_back" navigation-label="Wróć" @navigation="back" />
      <MEmptyState v-if="selected === null" icon="warehouse" title="Wybierz lokalizację" />
      <div v-else class="p-4">
        <p class="text-body-large text-on-surface">Wybrano: {{ selected }}</p>
        <MButton variant="text" @click="select(null)">Odznacz</MButton>
      </div>
    </template>
  </MListDetail>
</template>
```

## Phone

One pane. The list fills the screen, a tap on a row slides the detail in over it (400 ms transform, no motion when the user asks for reduced motion), and the detail's top bar shows the back arrow when `twoPane` is false (source: pkg:src/components/MListDetail.vue:161-199). Both panes stay mounted: the list keeps its scroll position and the detail its state; the hidden pane is `inert` and `aria-hidden`, so focus and screen readers cannot reach it (source: pkg:src/components/MListDetail.vue:99-142). Selecting in the URL (first example) makes the system back gesture close the detail, which users expect.

## Wide window

From 840 px both panes show with a 24 px gap, the list at 360 px (412 px from 1200 px). Hide the back arrow (`v-if="!twoPane"`), keep the selected row highlighted, and show an empty state in the detail until something is selected. `showDetail` does not change anything in two-pane mode. A window of 600 to 839 px is still one pane: test 600 to 1000 px, because the layout switches in the middle of that range.

## Pitfalls

- The component has no default size. Without a height (`h-dvh`, or a parent with a height) nothing scrolls and the panes collapse (source: pkg:src/components/MListDetail.vue:2-16).
- Both panes are always rendered. A heavy detail (map, PDF, chart) is mounted while hidden; guard it with `v-if="current"` as in the example.
- In two-pane mode `showDetail` is irrelevant, so the detail must be able to render with nothing selected. Do not derive "is anything selected" from `showDetail`.
- `back()` only emits `update:showDetail(false)`; it does not clear your selection. Decide whether the row stays highlighted after returning (the example keeps it until the URL changes).
- A selectable `MList` emits `update:selected` also when the already selected row is clicked (source: pkg:src/components/MListItem.vue:334-350), so `watch(selected)` misses that click and a returning user cannot reopen the same row. Handle `@update:selected` as in the examples.
- The detail slot is scrolled by `MListDetail` itself (`overflow-auto`); do not add a second scroll container with `h-screen` inside it.
- `useDevice().isMobile` follows a separate 768 px rule. Do not combine it with `twoPane` in the same layout (see the `layout-adaptive` guideline).
- Tablets of 768 px (portrait) are medium: one pane. There is no prop that forces two panes (only `listWidth` and `resizable` exist, and neither forces it), so either accept the single pane and test it, or build the two-pane layout yourself with `useWindowSizeClass`.
