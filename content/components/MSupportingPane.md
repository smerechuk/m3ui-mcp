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
  - "pkg:src/components/MSupportingPane.vue:1-169"
  - "nuxt:README.md:155-163"
  - "pkg:src/composables/viewportHints.ts:21-52"
  - "pkg:src/composables/viewportHints.ts:71-79"
  - "nuxt:dist/runtime/plugin.js:15-18"
  - "nuxt:dist/module.d.mts:41-54"
  - "pkg:src/components/MBottomSheet.vue:218-253"
  - "pkg:src/composables/useWindowSizeClass.ts:10-25"
  - "pkg:src/__tests__/adaptiveLayouts.test.ts:126-157"
  - "lib@5999b7c:CHANGELOG.md:777"
  - "lib@5999b7c:CHANGELOG.md:610"
  - "pkg:src/composables/_usePaneResize.ts"
  - "docs@b784151:src/pages/components/layout/MSupportingPane.vue"
  - "docs@b784151:src/examples/registry.ts"
  - "https://m3.material.io/foundations/layout/canonical-examples/supporting-pane"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

M3's supporting pane layout: the main content plus a narrower pane that supports it (summary, tools, filters, related items). From 840px the supporting pane sits beside the main one; below that it moves under it, or into a bottom sheet with `single-pane="sheet"` (source: pkg:src/components/MSupportingPane.vue:2-15; lib@5999b7c:CHANGELOG.md:777).

## Usage

### When to use

- A main task with secondary information that is useful but optional: order contents next to a packing screen, filters next to a table, comments next to a document.
- When the secondary pane should become a bottom sheet on a phone (`single-pane="sheet"`), opened by a button, instead of pushing the main content down.
- Inside a column or a dialog: it measures itself, not the window (source: pkg:src/components/MSupportingPane.vue:62-64).

### When not to use

- Two equal destinations where the detail replaces the list on a phone: `MListDetail`.
- A free-form splitter (any width, min sizes, a vertical split): `MSplitter`. `MSupportingPane` resizes only the supporting pane, and only to its `anchors` (see `resizable`).
- A temporary panel that overlays the content on every size: `MSideSheet` or `MBottomSheet`.
- Content the user must see on a phone together with the main one; `single-pane="below"` makes it a long scrolling column.

## Anatomy and variants

- Root: a `div` with `flex gap-6` (24px spacer; with `resizable` the drag handle is the spacer and the gap is dropped). Two panes: `overflow-hidden`. One pane: `flex-col overflow-y-auto`, so the whole component scrolls as a single column (source: pkg:src/components/MSupportingPane.vue:108).
- Main pane: `min-w-0`; in two panes `min-h-0 flex-1 overflow-auto`, in one pane `shrink-0` (source: pkg:src/components/MSupportingPane.vue:113).
- Supporting pane: in two panes `min-h-0 shrink-0 overflow-auto` with the width `supportingWidth`, default `360px` and `412px` from the large class (1200px); in one pane with `singlePane="below"` it follows the main pane in the column (source: pkg:src/components/MSupportingPane.vue:65-67; pkg:src/components/MSupportingPane.vue:140-149).
- `singlePane="sheet"` (one pane only): the supporting slot is rendered inside an `MBottomSheet` with `v-model:open` and `sheetTitle` instead of in the layout; the slot scope then reports `twoPane: false` (source: pkg:src/components/MSupportingPane.vue:100; pkg:src/components/MSupportingPane.vue:150-157).
- The two-pane breakpoint is the expanded width class: 840px of the component's own width (source: pkg:src/components/MSupportingPane.vue:64; pkg:src/composables/useWindowSizeClass.ts:10-19).
- Slots: `main` and `supporting`, both with `{ twoPane }`, and `extra` with `{ twoPane, close }` (source: pkg:src/components/MSupportingPane.vue:54-59).
- `resizable` (since 1.10.0): in two-pane mode a 24px `role="separator"` drag handle sits between the panes. Dragging it resizes the supporting pane, and on release it settles to the closest of `anchors` (px numbers or `'NN%'` of the space; default `[0, 360, 412, '50%', '100%']`), or to the closest anchor in the fling's direction when flung faster than 200 px/s. `0` hides the supporting pane and `'100%'` the main one. A tap or Enter on the handle goes to the next wider anchor; `resize` is emitted with the anchor it settled to. `resizeKey` stores it in `localStorage` as `m3-pane-<key>`, otherwise a resize lasts until reload (source: pkg:src/components/MSupportingPane.vue:44-49; pkg:src/components/MSupportingPane.vue:83-99; pkg:src/components/MSupportingPane.vue:121-139; pkg:src/composables/_usePaneResize.ts:4-18; pkg:src/composables/_usePaneResize.ts:103-125; lib@5999b7c:CHANGELOG.md:32).
- Third pane, slot `extra` (since 1.10.0): shown while `showExtra` is `true` (`v-model:show-extra`; `close()` emits `update:showExtra` with `false`). From 1200px it sits beside the main and supporting panes; at 840-1199px it takes the supporting pane's place; below 840px it takes the whole space. Its width is `extraWidth` (default 360px, 412px from the large class) (source: pkg:src/components/MSupportingPane.vue:38-41; pkg:src/components/MSupportingPane.vue:71-82; pkg:src/components/MSupportingPane.vue:158-168; lib@5999b7c:CHANGELOG.md:33).

## Behavior

- `open` is the sheet's state (`v-model:open`, default `false`); it matters only with `singlePane="sheet"` on a narrow component. It is your job to open it from a button in the main content (source: pkg:src/components/MSupportingPane.vue:34-35; pkg:src/components/MSupportingPane.vue:150-155).
- `update:open` is emitted with `false` when the sheet is dismissed, and also when the component becomes wide enough for two panes while `open` is `true`, so the sheet does not pop up again on the next narrowing (source: pkg:src/components/MSupportingPane.vue:101-104; pkg:src/__tests__/adaptiveLayouts.test.ts:145-156).
- When both panes fit, the supporting slot returns to the layout and the sheet is removed (the slot is rendered again as a normal pane) (source: pkg:src/__tests__/adaptiveLayouts.test.ts:151-155).
- In `below` mode the main pane does not scroll alone: the root scrolls both. Give the root a height to make it a scroll container, or let the page scroll (source: pkg:src/components/MSupportingPane.vue:108-113).
- Resize keyboard (handle focused): Left/Right arrows (swapped on a `dir="rtl"` page) step to the next narrower or wider anchor, Home and End go to the first and last, Enter and Space go to the next wider anchor and wrap to the narrowest after the widest (source: pkg:src/composables/_usePaneResize.ts:246-261).
- Sheet behavior (focus, Escape, scrim, dragging) belongs to `MBottomSheet`; see its card (inferred from source: pkg:src/components/MSupportingPane.vue:150-157).

## Styling

- No colours are applied: the panes are transparent. Give the supporting content its own container (a filled `MCard`, or a `bg-surface-container` block) if you want it set apart (source: pkg:src/components/MSupportingPane.vue:107-149).
- `supportingWidth` accepts any CSS width string, for example `"260px"` (source: pkg:src/components/MSupportingPane.vue:42; pkg:src/components/MSupportingPane.vue:65-67).
- The spacer is fixed at 24px (`gap-6`, or the drag handle with `resizable`); there is no prop for it. Do not set `overflow` on the panes from outside, the component switches it with the layout (source: pkg:src/components/MSupportingPane.vue:108).
- Give the root a height (`class="h-96"`, `h-full` in a sized parent) so each pane scrolls on its own in two-pane mode (source: pkg:src/components/MSupportingPane.vue:109-112).

## Accessibility

- The component adds no landmarks or labels. Mark the supporting area yourself, for example `<aside aria-label="Podsumowanie">` inside the slot (inferred from source: pkg:src/components/MSupportingPane.vue:107-169).
- In sheet mode the supporting content is inside an `MBottomSheet`; `sheetTitle` becomes its visible `<h2>` heading and gives the close button a header to sit in. The sheet panel itself has no `role="dialog"` or `aria-labelledby`, so do not count on screen readers announcing it as a named dialog; set `sheetTitle` anyway for a visible heading (source: pkg:src/components/MSupportingPane.vue:36-37; pkg:src/components/MSupportingPane.vue:153; pkg:src/components/MBottomSheet.vue:218-253).
- The button that opens the sheet must say what it opens (`aria-expanded` can mirror `open`); the pane never adds one for you (inferred from source: pkg:src/components/MSupportingPane.vue:34-35).
- Resize handle: `role="separator"`, `tabindex="0"`, `aria-orientation="vertical"`, `aria-valuenow` (the handle position, 0-100), `aria-valuemin` 0, `aria-valuemax` 100 and the `paneResize` locale string as its label; translate that key (source: pkg:src/components/MSupportingPane.vue:121-134).
- In `below` mode the supporting content sits after the main content in the DOM and in the reading order, which is the right order for "supporting" content (source: pkg:src/components/MSupportingPane.vue:113-149).

## SSR / Nuxt

- Auto-imported as `<MSupportingPane>`.
- On the server and while hydrating it renders for the viewport in `initialState`: the `m3-viewport` cookie (module option `cookies`, default `true`, any visit after the first), the client hints (only with `viewportHints`), or on a first visit a size standing for the kind of device (phone 412x915, tablet 820x1180, desktop 1280x800). Without any of them it renders for width 0, which is compact: one pane, and `singlePane="sheet"` renders the closed `MBottomSheet`. After mount it measures and switches to two panes on a wide window (source: pkg:src/composables/useWindowSizeClass.ts:53-59; pkg:src/composables/viewportHints.ts:21-52; pkg:src/composables/viewportHints.ts:71-79; nuxt:dist/runtime/plugin.js:15-18; nuxt:dist/module.d.mts:41-54; nuxt:README.md:155-163; lib@5999b7c:CHANGELOG.md:610).
- A tablet held upright is guessed at 820px, which is still one pane (under 840px), so on a first visit it can show one pane and then switch to two once measured. With `open: true` on the server the sheet is not meant to be opened initially; keep `open` false at first render (inferred from source: pkg:src/components/MSupportingPane.vue:100).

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

### Resizable supporting pane and a third pane

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSupportingPane, MButton } from '@m3ui-vue/m3ui-vue'

const showExtra = ref(false)
</script>

<template>
  <MSupportingPane
    v-model:show-extra="showExtra"
    resizable
    :anchors="[280, 360, '40%']"
    resize-key="doc-supporting"
    class="h-96"
    @resize="(anchor) => console.log(anchor)"
  >
    <template #main>
      <div class="p-4">
        <MButton variant="tonal" @click="showExtra = true">Historia zmian</MButton>
      </div>
    </template>
    <template #supporting>
      <div class="p-4">Komentarze</div>
    </template>
    <template #extra="{ close }">
      <div class="p-4">
        <MButton variant="text" @click="close">Zamknij</MButton>
      </div>
    </template>
  </MSupportingPane>
</template>
```

## Pitfalls

- The `extra` slot is wrapped in `v-show`, not `v-if`: whenever the slot is provided, its content is mounted and runs its setup (requests, timers) even while `showExtra` is `false`. Guard content that must not load eagerly with your own `v-if` on the same flag you pass as `showExtra`. The main and supporting panes are also kept in the DOM when hidden (`hidden`/`invisible` plus `inert`), not unmounted (source: pkg:src/components/MSupportingPane.vue:113-120; pkg:src/components/MSupportingPane.vue:140-149; pkg:src/components/MSupportingPane.vue:158-167).
- `class` falls through to the root `<div>` (there is no inline height on it), so `h-*` classes work; the supporting pane's width is an inline style (`supportingWidth`), so a `w-*` class on the slot's own wrapper is the only way to change content width, not a class on the component (source: pkg:src/components/MSupportingPane.vue:108; pkg:src/components/MSupportingPane.vue:144).
- `resizable` works only with two panes beside each other: below 840px, or while the `extra` pane takes the supporting pane's place (840-1199px), there is no handle (source: pkg:src/components/MSupportingPane.vue:76; pkg:src/components/MSupportingPane.vue:83).
- `anchors` are the width of the supporting pane (not of the main one), and percentages are of the space left after the 24px handle (and the extra pane when it sits in the row) (source: pkg:src/composables/_usePaneResize.ts:11-13; pkg:src/composables/_usePaneResize.ts:55-58).
- With `singlePane="sheet"` nothing opens the sheet by itself and the supporting content is not in the page until it is open; add an opener in the main slot and show it only when `!twoPane` (source: pkg:src/components/MSupportingPane.vue:100; pkg:src/components/MSupportingPane.vue:150-157).
- `open`, `sheetTitle` and the sheet apply only when `singlePane="sheet"`; with `below` they are ignored (source: pkg:src/components/MSupportingPane.vue:33-37; pkg:src/components/MSupportingPane.vue:100).
- With `singlePane="sheet"` the supporting slot is rendered in one place at a time (layout or sheet), so its state is lost when the component crosses 840px; keep state (filters, input) in the parent, not inside the slot content (inferred from source: pkg:src/components/MSupportingPane.vue:140-157).
- The breakpoint is the component's own width, not the window's (source: pkg:src/components/MSupportingPane.vue:64).
- No height means no independent scroll in two panes; the main and supporting content then grow the page (source: pkg:src/components/MSupportingPane.vue:109-112).
- In `below` mode on a phone the supporting content can be far below the fold; if it matters, use the sheet (source: pkg:src/components/MSupportingPane.vue:113-149).
- Keep the library at 1.0.2 or newer: before it, the first client frame of a server-rendered page did not match the server HTML (source: lib@5999b7c:CHANGELOG.md:610).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/layout/MSupportingPane.vue; site: https://m3ui.dev/components/layout/msupportingpane.
- Example app that uses it: `store` (source: docs@b784151:src/examples/registry.ts:108).
