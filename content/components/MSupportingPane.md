---
name: MSupportingPane
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: { component: "Supporting pane layout", url: "https://m3.material.io/foundations/layout/canonical-examples/supporting-pane", expressive: false }
since: "0.8.7"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MSupportingPane }
related: [MListDetail, MBottomSheet, MSideSheet, MSplitter, useWindowSizeClass, MNavigationSuite]
keywords: [supporting pane, side panel, secondary pane, adaptive layout, canonical layout, bottom sheet on phone, summary panel, panel boczny, panel pomocniczy, podsumowanie obok treści, układ adaptacyjny, filtry w arkuszu, koszyk obok produktu, szczegóły obok listy]
sources:
  - "pkg:src/components/MSupportingPane.vue:1-79"
  - "nuxt:README.md:155-163"
  - "pkg:src/composables/viewportHints.ts:21-52"
  - "pkg:src/composables/viewportHints.ts:71-79"
  - "nuxt:dist/runtime/plugin.js:15-18"
  - "nuxt:dist/module.d.mts:41-54"
  - "pkg:src/components/MBottomSheet.vue:218-253"
  - "pkg:src/composables/useWindowSizeClass.ts:9-26"
  - "pkg:src/__tests__/adaptiveLayouts.test.ts:126-157"
  - "lib@9a05736:CHANGELOG.md:639"
  - "lib@9a05736:CHANGELOG.md:472"
  - "docs@51b7fdc:src/pages/components/layout/MSupportingPane.vue"
  - "docs@51b7fdc:src/examples/registry.ts"
  - "https://m3.material.io/foundations/layout/canonical-examples/supporting-pane"
verified: { by: "B3", at: "2026-11-27", method: "test-read" }
---

## Summary

M3's supporting pane layout: the main content plus a narrower pane that supports it (summary, tools, filters, related items). From 840px the supporting pane sits beside the main one; below that it moves under it, or into a bottom sheet with `single-pane="sheet"` (source: pkg:src/components/MSupportingPane.vue:2-11; lib@9a05736:CHANGELOG.md:639).

## Usage

### When to use

- A main task with secondary information that is useful but optional: order contents next to a packing screen, filters next to a table, comments next to a document.
- When the secondary pane should become a bottom sheet on a phone (`single-pane="sheet"`), opened by a button, instead of pushing the main content down.
- Inside a column or a dialog: it measures itself, not the window (source: pkg:src/components/MSupportingPane.vue:42-44).

### When not to use

- Two equal destinations where the detail replaces the list on a phone: `MListDetail`.
- A panel the user drags to resize: `MSplitter`.
- A temporary panel that overlays the content on every size: `MSideSheet` or `MBottomSheet`.
- Content the user must see on a phone together with the main one; `single-pane="below"` makes it a long scrolling column.

## Anatomy and variants

- Root: a `div` with `flex gap-6` (24px spacer). Two panes: `overflow-hidden`. One pane: `flex-col overflow-y-auto`, so the whole component scrolls as a single column (source: pkg:src/components/MSupportingPane.vue:56).
- Main pane: `min-w-0`; in two panes `min-h-0 flex-1 overflow-auto`, in one pane `shrink-0` (source: pkg:src/components/MSupportingPane.vue:61).
- Supporting pane: in two panes `min-h-0 shrink-0 overflow-auto` with the width `supportingWidth`, default `360px` and `412px` from the large class (1200px); in one pane with `singlePane="below"` it follows the main pane in the column (source: pkg:src/components/MSupportingPane.vue:45-47; pkg:src/components/MSupportingPane.vue:64-70).
- `singlePane="sheet"` (one pane only): the supporting slot is rendered inside an `MBottomSheet` with `v-model:open` and `sheetTitle` instead of in the layout; the slot scope then reports `twoPane: false` (source: pkg:src/components/MSupportingPane.vue:48; pkg:src/components/MSupportingPane.vue:71-78).
- The two-pane breakpoint is the expanded width class: 840px of the component's own width (source: pkg:src/components/MSupportingPane.vue:44; pkg:src/composables/useWindowSizeClass.ts:9-16).
- Slots: `main` and `supporting`, both with `{ twoPane }` (source: pkg:src/components/MSupportingPane.vue:37-40).

## Behavior

- `open` is the sheet's state (`v-model:open`, default `false`); it matters only with `singlePane="sheet"` on a narrow component. It is your job to open it from a button in the main content (source: pkg:src/components/MSupportingPane.vue:27-28; pkg:src/components/MSupportingPane.vue:71-76).
- `update:open` is emitted with `false` when the sheet is dismissed, and also when the component becomes wide enough for two panes while `open` is `true`, so the sheet does not pop up again on the next narrowing (source: pkg:src/components/MSupportingPane.vue:49-52; pkg:src/__tests__/adaptiveLayouts.test.ts:145-156).
- When both panes fit, the supporting slot returns to the layout and the sheet is removed (the slot is rendered again as a normal pane) (source: pkg:src/__tests__/adaptiveLayouts.test.ts:151-155).
- In `below` mode the main pane does not scroll alone: the root scrolls both. Give the root a height to make it a scroll container, or let the page scroll (source: pkg:src/components/MSupportingPane.vue:56-61).
- Sheet behavior (focus, Escape, scrim, dragging) belongs to `MBottomSheet`; see its card (inferred from source: pkg:src/components/MSupportingPane.vue:71-78).

## Styling

- No colours are applied: the panes are transparent. Give the supporting content its own container (a filled `MCard`, or a `bg-surface-container` block) if you want it set apart (source: pkg:src/components/MSupportingPane.vue:55-70).
- `supportingWidth` accepts any CSS width string, for example `"260px"` (source: pkg:src/components/MSupportingPane.vue:31; pkg:src/components/MSupportingPane.vue:45-47).
- The spacer is fixed at 24px (`gap-6`); there is no prop for it. Do not set `overflow` on the panes from outside, the component switches it with the layout (source: pkg:src/components/MSupportingPane.vue:56).
- Give the root a height (`class="h-96"`, `h-full` in a sized parent) so each pane scrolls on its own in two-pane mode (source: pkg:src/components/MSupportingPane.vue:57-60).

## Accessibility

- The component adds no landmarks or labels. Mark the supporting area yourself, for example `<aside aria-label="Podsumowanie">` inside the slot (inferred from source: pkg:src/components/MSupportingPane.vue:55-79).
- In sheet mode the supporting content is inside an `MBottomSheet`; `sheetTitle` becomes its visible `<h2>` heading and gives the close button a header to sit in. The sheet panel itself has no `role="dialog"` or `aria-labelledby`, so do not count on screen readers announcing it as a named dialog; set `sheetTitle` anyway for a visible heading (source: pkg:src/components/MSupportingPane.vue:29-30; pkg:src/components/MSupportingPane.vue:74; pkg:src/components/MBottomSheet.vue:218-253).
- The button that opens the sheet must say what it opens (`aria-expanded` can mirror `open`); the pane never adds one for you (inferred from source: pkg:src/components/MSupportingPane.vue:27-28).
- In `below` mode the supporting content sits after the main content in the DOM and in the reading order, which is the right order for "supporting" content (source: pkg:src/components/MSupportingPane.vue:61-70).

## SSR / Nuxt

- Auto-imported as `<MSupportingPane>`.
- On the server and while hydrating it renders for the viewport in `initialState`: the `m3-viewport` cookie (module option `cookies`, default `true`, any visit after the first), the client hints (only with `viewportHints`), or on a first visit a size standing for the kind of device (phone 412x915, tablet 820x1180, desktop 1280x800). Without any of them it renders for width 0, which is compact: one pane, and `singlePane="sheet"` renders the closed `MBottomSheet`. After mount it measures and switches to two panes on a wide window (source: pkg:src/composables/useWindowSizeClass.ts:53-60; pkg:src/composables/viewportHints.ts:21-52; pkg:src/composables/viewportHints.ts:71-79; nuxt:dist/runtime/plugin.js:15-18; nuxt:dist/module.d.mts:41-54; nuxt:README.md:155-163; lib@9a05736:CHANGELOG.md:472).
- A tablet held upright is guessed at 820px, which is still one pane (under 840px), so on a first visit it can show one pane and then switch to two once measured. With `open: true` on the server the sheet is not meant to be opened initially; keep `open` false at first render (inferred from source: pkg:src/components/MSupportingPane.vue:48).

## Examples

### Minimal: main and supporting content

```vue
<script setup lang="ts">
import { MSupportingPane } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MSupportingPane class="h-96">
    <template #main>
      <div class="p-4">
        <h2 class="text-title-large">Treść główna</h2>
        <p class="text-body-medium">Obok na szerokim oknie, pod spodem na wąskim.</p>
      </div>
    </template>
    <template #supporting>
      <aside class="p-4" aria-label="Podsumowanie">Podsumowanie</aside>
    </template>
  </MSupportingPane>
</template>
```

### Typical: supporting card with a custom width

```vue
<script setup lang="ts">
import { MSupportingPane, MCard } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MSupportingPane supporting-width="300px" class="h-dvh p-4">
    <template #main="{ twoPane }">
      <h1 class="text-headline-small">Zamówienie</h1>
      <p class="text-body-medium text-on-surface-variant">
        {{ twoPane ? 'Podsumowanie po prawej' : 'Podsumowanie poniżej' }}
      </p>
    </template>
    <template #supporting>
      <MCard variant="filled" title="Podsumowanie" class="p-4">
        <p class="text-body-medium">Pozycje, kwoty, uwagi.</p>
      </MCard>
    </template>
  </MSupportingPane>
</template>
```

### Advanced: filters in a bottom sheet on narrow screens

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSupportingPane, MButton, MChip } from '@m3ui-vue/m3ui-vue'

const filtersOpen = ref(false)
const active = ref<string[]>([])
const options = ['Pilne', 'Do wysyłki', 'Zwroty']

function toggle(o: string) {
  active.value = active.value.includes(o) ? active.value.filter((x) => x !== o) : [...active.value, o]
}
</script>

<template>
  <MSupportingPane
    v-model:open="filtersOpen"
    single-pane="sheet"
    sheet-title="Filtry"
    supporting-width="260px"
    class="h-dvh"
  >
    <template #main="{ twoPane }">
      <div class="p-4">
        <!-- the opener is only needed while the filters are hidden in the sheet -->
        <MButton v-if="!twoPane" variant="tonal" icon="filter_list" @click="filtersOpen = true">Filtry</MButton>
        <p class="mt-4 text-body-medium">Aktywne: {{ active.join(', ') || 'brak' }}</p>
      </div>
    </template>
    <template #supporting>
      <div class="flex flex-wrap gap-2 p-4">
        <MChip
          v-for="o in options"
          :key="o"
          type="filter"
          :selected="active.includes(o)"
          @click="toggle(o)"
        >
          {{ o }}
        </MChip>
      </div>
    </template>
  </MSupportingPane>
</template>
```

### Scenario: packing screen with order contents beside the scanner

```vue
<!-- nuxt -->
<script setup lang="ts">
const contentsOpen = ref(false)
const lines = [
  { id: '1', name: 'Kubek ceramiczny', meta: '2 szt. · SKU: KUB-01' },
  { id: '2', name: 'Zestaw prezentowy', meta: '1 szt. · SKU: ZES-04' },
]
</script>

<template>
  <MSupportingPane
    v-model:open="contentsOpen"
    single-pane="sheet"
    sheet-title="Zawartość zamówienia"
    class="h-full"
  >
    <template #main="{ twoPane }">
      <div class="space-y-4 p-4">
        <MCard variant="outlined" class="p-4">
          <p class="text-title-medium">Skaner stanowiska</p>
          <p class="text-body-small text-on-surface-variant">Zeskanuj kod kreskowy produktu.</p>
        </MCard>
        <MButton v-if="!twoPane" variant="outlined" icon="list" @click="contentsOpen = true">
          Zawartość zamówienia
        </MButton>
      </div>
    </template>
    <template #supporting>
      <MList>
        <MListItem
          v-for="item in lines"
          :key="item.id"
          :title="item.name"
          :subtitle="item.meta"
        />
      </MList>
    </template>
  </MSupportingPane>
</template>
```

On wider viewports (`twoPane`), the supporting order lines render beside the main workspace; on narrow screens (`!twoPane`), they open in a modal sheet via the toggle button.

## Pitfalls

- With `singlePane="sheet"` nothing opens the sheet by itself and the supporting content is not in the page until it is open; add an opener in the main slot and show it only when `!twoPane` (source: pkg:src/components/MSupportingPane.vue:48; pkg:src/components/MSupportingPane.vue:71-78).
- `open`, `sheetTitle` and the sheet apply only when `singlePane="sheet"`; with `below` they are ignored (source: pkg:src/components/MSupportingPane.vue:26-30; pkg:src/components/MSupportingPane.vue:48).
- With `singlePane="sheet"` the supporting slot is rendered in one place at a time (layout or sheet), so its state is lost when the component crosses 840px; keep state (filters, input) in the parent, not inside the slot content (inferred from source: pkg:src/components/MSupportingPane.vue:64-78).
- The breakpoint is the component's own width, not the window's (source: pkg:src/components/MSupportingPane.vue:44).
- No height means no independent scroll in two panes; the main and supporting content then grow the page (source: pkg:src/components/MSupportingPane.vue:57-60).
- In `below` mode on a phone the supporting content can be far below the fold; if it matters, use the sheet (source: pkg:src/components/MSupportingPane.vue:61-70).
- Keep the library at 1.0.2 or newer: before it, the first client frame of a server-rendered page did not match the server HTML (source: lib@9a05736:CHANGELOG.md:472).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/layout/MSupportingPane.vue; site: https://m3ui.dev/components/layout/msupportingpane.
- Example app that uses it: `store` (source: docs@51b7fdc:src/examples/registry.ts:108).
