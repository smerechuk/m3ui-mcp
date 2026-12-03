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
  - "pkg:src/components/MListDetail.vue:1-159"
  - "nuxt:README.md:155-163"
  - "pkg:src/composables/viewportHints.ts:21-52"
  - "pkg:src/composables/viewportHints.ts:71-79"
  - "nuxt:dist/runtime/plugin.js:15-18"
  - "nuxt:dist/module.d.mts:41-54"
  - "pkg:src/components/MListDetail.vue:161-193"
  - "pkg:src/composables/useWindowSizeClass.ts:9-26"
  - "pkg:src/__tests__/adaptiveLayouts.test.ts:87-124"
  - "lib@5999b7c:CHANGELOG.md:776"
  - "lib@5999b7c:CHANGELOG.md:610"
  - "pkg:src/composables/_usePaneResize.ts"
  - "docs@b784151:src/pages/components/layout/MListDetail.vue"
  - "docs@b784151:src/examples/registry.ts"
  - "https://m3.material.io/foundations/layout/canonical-examples/list-detail"
verified: { by: "audit-1.10.1", at: "2026-12-02", method: "test-read" }
---

## Summary

M3's list-detail layout: a list of items and the details of the selected one. From 840px both panes sit side by side; below that one pane shows, with the detail sliding over the list and back on `back()` (source: pkg:src/components/MListDetail.vue:2-16; lib@5999b7c:CHANGELOG.md:776).

## Usage

### When to use

- Master-detail views such as an order list with order details across desktop dashboards and tablet screens: one component for compact screens (one pane) and wider viewports (two panes).
- Inbox, contacts, files: any master-detail where the detail is a destination on a phone.
- Inside a column, a dialog or a card: it measures itself, not the window (source: pkg:src/components/MListDetail.vue:58-60).

### When not to use

- A main area with a side panel that is secondary (summary, tools, comments): `MSupportingPane`. In list-detail both panes are equal destinations; in supporting-pane the second one can be dropped.
- Panes with free-form drag resizing, a minimum width per pane or a vertical split: `MSplitter`. `MListDetail` resizes only the list pane, and only to its `anchors` (see `resizable`).
- A simple list whose detail opens in a dialog or a bottom sheet: `MList` plus `MDialog` or `MBottomSheet`.

## Anatomy and variants

- Root: `div` with `relative flex overflow-hidden`, plus `gap-6` (24px spacer) in two-pane mode; with `resizable` the spacer is the drag handle instead of the gap. It has no size of its own: give it a height (`class="h-dvh"` or `h-full` in a sized parent) so each pane scrolls on its own (source: pkg:src/components/MListDetail.vue:106-107).
- Two panes (width class expanded and up, 840px): the list pane is `shrink-0` with the width `listWidth`, default `360px`, `412px` from the large class (1200px); the detail pane takes the rest. Both panes are `overflow-auto` (source: pkg:src/components/MListDetail.vue:60-63; pkg:src/components/MListDetail.vue:108-112; pkg:src/__tests__/adaptiveLayouts.test.ts:99-108).
- One pane (compact and medium width, under 840px): both panes are `absolute inset-0`; `showDetail` decides which is visible. The hidden one is moved aside (list: `translateX(-12%)`, detail: `translateX(100%)`, both multiplied by `--m3-dir`, so they mirror on a `dir="rtl"` page whatever its `lang`; since 1.10.2), made `opacity: 0`, `visibility: hidden`, `inert` and `aria-hidden` (source: pkg:src/components/MListDetail.vue:99-102; pkg:src/components/MListDetail.vue:161-186).
- Slot scope: `list` gets `{ twoPane }`; `detail` gets `{ twoPane, back }`; `extra` gets `{ twoPane, close }` (source: pkg:src/components/MListDetail.vue:49-55).
- `resizable` (since 1.10.0): in two-pane mode a 24px `role="separator"` drag handle sits between the list and the detail. Dragging it resizes the list, and on release the list settles to the closest of `anchors` (px numbers or `'NN%'` of the space; default `[0, 360, 412, '50%', '100%']`), or to the closest anchor in the fling's direction when flung faster than 200 px/s. `0` hides the list and `'100%'` the detail. A tap or Enter on the handle goes to the next wider anchor; the `resize` event is emitted with the anchor it settled to. `resizeKey` stores the anchor in `localStorage` as `m3-pane-<key>`; without it a resize lasts until reload (source: pkg:src/components/MListDetail.vue:39-47; pkg:src/components/MListDetail.vue:81-97; pkg:src/components/MListDetail.vue:118-136; pkg:src/composables/_usePaneResize.ts:4-18; pkg:src/composables/_usePaneResize.ts:103-125; lib@5999b7c:CHANGELOG.md:32).
- Third pane, slot `extra` (since 1.10.0): shown while `showExtra` is `true` (`v-model:show-extra`; `close()` emits `update:showExtra` with `false`). From 1200px (large) it sits beside the list and the detail; at 840-1199px it takes the list's place (the list is hidden); below 840px it takes the whole space. Its width is `extraWidth` (default 360px, 412px from the large class) (source: pkg:src/components/MListDetail.vue:33-36; pkg:src/components/MListDetail.vue:68-79; pkg:src/components/MListDetail.vue:145-157; lib@5999b7c:CHANGELOG.md:33).

## Behavior

- v-model: `showDetail` (`v-model:show-detail`), default `false`. In one pane it chooses the visible pane; in two panes it is ignored, both panes are shown (source: pkg:src/components/MListDetail.vue:30-39; pkg:src/components/MListDetail.vue:101-102).
- Opening a detail is your job: set `showDetail` to `true` in the list's click handler. `back()` only emits `update:showDetail` with `false`; it does not change anything when you do not bind the model (source: pkg:src/components/MListDetail.vue:65; pkg:src/__tests__/adaptiveLayouts.test.ts:110-123).
- Both panes stay mounted in one-pane mode, so the list keeps its scroll position and the detail its state; only visibility changes (source: pkg:src/components/MListDetail.vue:99-100).
- The pane that is hidden is `inert`, so focus cannot reach it and it is hidden from assistive technology (source: pkg:src/components/MListDetail.vue:113-114; pkg:src/__tests__/adaptiveLayouts.test.ts:110-122).
- Motion: the slide is a 0.4s `cubic-bezier(0.2, 0, 0, 1)` transform with a 0.2s fade, and `visibility` flips at the end of a hide so the pane fades first. Under `prefers-reduced-motion: reduce` only `visibility` transitions, so the panes switch without sliding (source: pkg:src/components/MListDetail.vue:161-193).
- The selected item in the list is not tracked here; keep the selected id in your state and highlight it with `MListItem.active` yourself (inferred from source: pkg:src/components/MListDetail.vue:30-55).
- Resize keyboard (handle focused): Left/Right arrows (swapped on a `dir="rtl"` page) step to the next narrower or wider anchor, Home and End go to the first and last, Enter and Space go to the next wider anchor and wrap to the narrowest after the widest. The list collapsed to `0` becomes `invisible` and the detail collapsed by `'100%'` likewise (source: pkg:src/composables/_usePaneResize.ts:246-261; pkg:src/components/MListDetail.vue:96-97; pkg:src/components/MListDetail.vue:111; pkg:src/components/MListDetail.vue:139).
- The size is measured on the root with a `ResizeObserver`, so resizing a window or a container switches between one and two panes live; the wide-to-narrow switch keeps `showDetail` as it was (inferred from source: pkg:src/components/MListDetail.vue:58-102).

## Styling

- No colours are applied: the panes are transparent. Give the root a surface (`class="h-dvh bg-surface text-on-surface"`), and give the list or detail content its own container colour if M3 asks for one (source: pkg:src/components/MListDetail.vue:106).
- `listWidth` takes any CSS width string (`"220px"`, `"30%"`) and is the starting width of the list when `resizable`; the spacer between panes is fixed at 24px (`gap-6`, or the drag handle) (source: pkg:src/components/MListDetail.vue:37-38; pkg:src/components/MListDetail.vue:106).
- Do not set `overflow` or `position` on the panes: the component controls both, and the one-pane slide depends on `absolute inset-0` (source: pkg:src/components/MListDetail.vue:108-111).

## Accessibility

- Hidden pane: `inert` plus `aria-hidden="true"`; the visible one has no extra roles. Add landmarks yourself (`<nav aria-label>` or a list role in the list slot, `<article>` or `<main>` in the detail) (source: pkg:src/components/MListDetail.vue:113-114; pkg:src/components/MListDetail.vue:141-142).
- Show a back button in the detail only when `!twoPane`, and give it an accessible name (`MIconButton` with `aria-label`, or `MTopAppBar` using its `navigationIcon` and `navigationLabel` props) (source: pkg:src/components/MListDetail.vue:11).
- When the detail opens in one pane, focus is not moved for you; move it to the detail heading in your own handler if screen reader users need it (inferred from source: pkg:src/components/MListDetail.vue:65-102).
- Resize handle: `role="separator"`, `tabindex="0"`, `aria-orientation="vertical"`, `aria-valuenow` (the handle position, 0-100), `aria-valuemin` 0 and `aria-valuemax` 100, labelled with the `paneResize` locale string (translate it) (source: pkg:src/components/MListDetail.vue:118-131; lib@5999b7c:CHANGELOG.md:32).
- Reduced motion is respected through CSS (see Behavior); a settled resize then jumps to the anchor without the spring (source: pkg:src/composables/_usePaneResize.ts:127-137).

## SSR / Nuxt

- Auto-imported as `<MListDetail>`.
- On the server and while hydrating it renders for the viewport in `initialState`: the `m3-viewport` cookie (module option `cookies`, default `true`, any visit after the first), the client hints (only with `viewportHints`), or on a first visit a size standing for the kind of device (phone 412x915, tablet 820x1180, desktop 1280x800). Without any of them it renders for width 0, which is compact: one pane. After mount it measures and switches to two panes on a wide window (source: pkg:src/composables/useWindowSizeClass.ts:53-60; pkg:src/composables/viewportHints.ts:21-52; pkg:src/composables/viewportHints.ts:71-79; nuxt:dist/runtime/plugin.js:15-18; nuxt:dist/module.d.mts:41-54; nuxt:README.md:155-163; lib@5999b7c:CHANGELOG.md:610).
- A tablet held upright is guessed at 820px, which is still one pane (under 840px); on a first visit it can therefore show one pane and then switch to two once measured. Keep the one-pane and two-pane list styles visually similar to avoid a jump.
- Since 1.0.2 the first client frame matches the server HTML; older versions broke hydration (source: lib@5999b7c:CHANGELOG.md:610).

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

### Resizable list and a third pane

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MListDetail, MList, MListItem, MButton } from '@m3ui-vue/m3ui-vue'

const showDetail = ref(false)
const showExtra = ref(false)

function onResize(anchor: number | `${number}%`) {
  console.log('lista ma szerokość', anchor)
}
</script>

<template>
  <MListDetail
    v-model:show-detail="showDetail"
    v-model:show-extra="showExtra"
    resizable
    :anchors="[0, 320, '50%']"
    resize-key="orders-list"
    class="h-96"
    @resize="onResize"
  >
    <template #list>
      <MList>
        <MListItem title="ORD-4821" @click="showDetail = true" />
        <MListItem title="ORD-4822" @click="showDetail = true" />
      </MList>
    </template>
    <template #detail="{ twoPane, back }">
      <div class="p-4">
        <MButton v-if="!twoPane" variant="text" @click="back">Wstecz</MButton>
        <MButton variant="tonal" @click="showExtra = true">Notatki</MButton>
      </div>
    </template>
    <template #extra="{ close }">
      <div class="p-4">
        <MButton variant="text" @click="close">Zamknij</MButton>
      </div>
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

- No default size: without a height the panes cannot scroll on their own and the one-pane mode (`absolute inset-0`) collapses to zero height (source: pkg:src/components/MListDetail.vue:107-111).
- Not binding `v-model:show-detail` means `back()` does nothing visible; also set it to `true` yourself when the user picks an item (source: pkg:src/components/MListDetail.vue:65; pkg:src/__tests__/adaptiveLayouts.test.ts:117-121).
- The breakpoint is 840px of the component's own width, not the window's; a list-detail in a 700px column on a 1400px monitor is one pane (source: pkg:src/components/MListDetail.vue:60).
- In two-pane mode `showDetail` can be `true` or `false` without a visible change; do not use it to mean "something is selected". Keep a separate selected id (inferred from source: pkg:src/components/MListDetail.vue:101-102).
- Both panes are always mounted: heavy detail content (maps, editors) is created even when hidden. Use `v-if` on the detail's content or on a selected id (source: pkg:src/components/MListDetail.vue:99-100).
- A back button shown when `twoPane` is true is redundant and confusing; hide it using the slot prop (source: pkg:src/components/MListDetail.vue:11).
- With `resizable` the list's own width comes from the resize state (inline `width`), not `listWidth` alone: after a user resize, changing `listWidth` does not move the list until the next layout change resets it to the settled anchor (inferred from source: pkg:src/composables/_usePaneResize.ts:77-100).
- `anchors` percentages are of the space left after the 24px handle (and the extra pane when it sits in the row), not of the whole component (source: pkg:src/composables/_usePaneResize.ts:55-58; pkg:src/components/MListDetail.vue:75-79).
- Nested scroll: each pane is `overflow-auto`; a parent with `overflow-y-auto` as well gives two scrollbars (inferred from source: pkg:src/components/MListDetail.vue:108-110).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/layout/MListDetail.vue; site: https://m3ui.dev/components/layout/mlistdetail.
- Example app that uses it: `chat` (source: docs@b784151:src/examples/registry.ts:36).
