---
id: fab-and-fab-menu
title: "FAB and FAB menu"
titlePl: "Przycisk FAB i menu FAB"
devices: [phone, tablet, desktop]
components: [MFab, MFabMenu, MNavigationSuite]
composables: [useWindowSizeClass]
guidelines: [expressive-components, accessibility, interaction-states]
keywords: [fab, floating action button, extended fab, fab menu, speed dial, primary action, add, scan, collapse on scroll, przycisk pływający, akcja główna, dodaj, skanuj, menu przycisku, zwijanie przy przewijaniu]
sources:
  - "https://m3.material.io/components/floating-action-button/overview"
  - "https://m3.material.io/components/floating-action-button-menu/overview"
  - "https://m3.material.io/blog/building-with-m3-expressive"
  - "pkg:src/components/MFab.vue:2-9"
  - "pkg:src/components/MFab.vue:24-60"
  - "pkg:src/components/MFab.vue:114-126"
  - "pkg:src/components/MFab.vue:334-352"
  - "pkg:src/components/MFab.vue:365-396"
  - "pkg:src/components/MFabMenu.vue:2-50"
  - "pkg:src/components/MNavigationSuite.vue:72-106"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## When

Use a FAB for the one action that defines a screen and that people repeat: scan, add a product, start collecting. At most one FAB per screen. Use a FAB menu when that one place needs two to five related actions (add product, add location, import) and you do not want a dialog to choose between them.

Do not use a FAB for a destructive or rare action, or for navigation. If there are several equal actions, use buttons or a toolbar.

## Components

- `MFab`: `icon` (required), `label` (makes it an extended FAB), `expanded` (false collapses an extended FAB to a plain one, for example while scrolling), `color` (`primary`, `secondary`, `tertiary`, `surface`), `size` (`small`, `regular`, `medium`, `large`; with a label, the Expressive extended sizes are 56, 80 and 96 px high), `to` (renders a router link), `disabled`, and a speed dial through `items` and `direction` (source: pkg:src/components/MFab.vue:2-9; pkg:src/components/MFab.vue:24-60; pkg:src/components/MFab.vue:114-126).
- `MFabMenu`: the M3 FAB menu, a thin wrapper over `MFab`. Props `icon` (use a symmetric one like `add`, which the component turns 45 degrees into a cross), `label`, `items` (`{ icon, label, to, onClick, disabled, color }`), `color`, `size`, `itemSize`, `direction` (`up`, `down`), `align` (`start`, `end`), `scrim` (default on), `persistent` (source: pkg:src/components/MFabMenu.vue:2-50).
- `MNavigationSuite` `#fab` slot: places the FAB in the rail's header or floating above the bottom bar (source: pkg:src/components/MNavigationSuite.vue:72-106).

## M3 guideline

The FAB is the most prominent control on a screen and stands for its primary action; M3 Expressive adds bigger, extended sizes and the FAB menu, which replaces the old speed dial with labelled rows (source: https://m3.material.io/components/floating-action-button/overview; https://m3.material.io/components/floating-action-button-menu/overview; https://m3.material.io/blog/building-with-m3-expressive). Collapse an extended FAB to its icon while the user scrolls down and bring the label back when they scroll up or reach the top. M3UI covers the sizes, the collapse (you drive `expanded`), the menu and its scrim. It does not position the FAB: you place it with classes, or hand it to `MNavigationSuite`/`MBottomAppBar`.

## Code

### Extended FAB that collapses while scrolling (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const scroller = useTemplateRef<HTMLElement>('scroller')
const expanded = ref(true)
let lastTop = 0

function onScroll() {
  const top = scroller.value?.scrollTop ?? 0
  // Scrolling down collapses the label; scrolling up or reaching the top restores it.
  expanded.value = top < 16 || top < lastTop
  lastTop = top
}
</script>

<template>
  <div class="relative h-dvh">
    <div ref="scroller" class="h-full overflow-auto" @scroll.passive="onScroll">
      <slot />
    </div>
    <MFab
      class="absolute right-4 bottom-4"
      icon="add"
      label="Nowa lokalizacja"
      :expanded="expanded"
      @click="navigateTo('/locations/new')"
    />
  </div>
</template>
```

### FAB menu with several creation actions (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const items = [
  { icon: 'inventory_2', label: 'Dodaj produkt', to: '/products/new' },
  { icon: 'warehouse', label: 'Dodaj lokalizację', to: '/locations/new' },
  { icon: 'upload_file', label: 'Importuj z pliku', onClick: () => navigateTo('/import') }
]
</script>

<template>
  <div class="relative h-dvh">
    <slot />
    <div class="absolute right-4 bottom-4">
      <MFabMenu icon="add" label="Dodaj" :items="items" color="primary" />
    </div>
  </div>
</template>
```

### Main action in the navigation shell, with a name for assistive technology (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const route = useRoute()
const { widthClass } = useM3WindowSizeClass()
const items = [
  { value: '/', label: 'Praca', icon: 'task_alt', to: '/' },
  { value: '/baskets', label: 'Koszyki', icon: 'shopping_basket', to: '/baskets' }
]
const active = computed(() => (route.path.startsWith('/baskets') ? '/baskets' : '/'))
const withLabel = computed(() => widthClass.value === 'compact')
</script>

<template>
  <MNavigationSuite :model-value="active" :items="items" class="h-dvh">
    <template #fab>
      <!-- Always pass label: only then does the button get aria-label; expanded=false hides the text when there is no room. -->
      <MFab to="/scanner" icon="barcode_scanner" label="Skanuj" :expanded="withLabel" color="secondary" />
    </template>
    <slot />
  </MNavigationSuite>
</template>
```

### Plain Vue

```vue
<script setup lang="ts">
import { MFab } from '@m3ui-vue/m3ui-vue'

function add() {
  console.info('add')
}
</script>

<template>
  <div class="relative h-64">
    <MFab class="absolute right-4 bottom-4" icon="add" label="Dodaj" @click="add" />
  </div>
</template>
```

## Phone

Put the FAB at the bottom end, 16 px from the edges, above the bottom bar: in `MNavigationSuite` the `fab` slot does it (`absolute right-4 bottom-4` above the bar) (source: pkg:src/components/MNavigationSuite.vue:72-106). A regular FAB is 56 px, an extended one with a label is at least 80 px wide, so both are comfortable targets with gloves. Use the extended form on screens where the action is new to the user, and collapse it when scrolling. A FAB menu opens its rows upward with a scrim over the content; the row size is set by `itemSize` (default `large`).

## Wide window

In a rail the FAB sits in the rail's header, above the destinations, and the rail's `fab` slot places it there; with the expanded rail (840 px and more) an extended FAB with a label fits. In a content area without a rail keep the FAB at the bottom end of the pane, not at the bottom of a 1600 px window: put it in the relative container of the pane it acts on. For a desktop manager a plain button in the page header is often better than a FAB.

## Pitfalls

- A FAB without `label` has no accessible name. The button sets `aria-label` only when `label` is given and the FAB is not extended or is collapsed; attributes you pass (including `aria-label`) land on the wrapper `div`, because `inheritAttrs` is off and `$attrs` is bound to the root (inferred from source: pkg:src/components/MFab.vue:365-396). Always pass `label`; use `:expanded="false"` for an icon-only look.
- You position the FAB yourself: its root is an `inline-flex` wrapper, not a fixed element (source: pkg:src/components/MFab.vue:365-396). Pass the placement classes to `MFab` (they reach the wrapper) or wrap it.
- The `items` speed dial and `MFabMenu` are different: the speed dial has small round icon buttons (with a label beside each when the item has one), the menu has full rows with icon and label (source: pkg:src/components/MFabMenu.vue:2-50).
- An open FAB (speed dial or menu) closes on an outside click, on scroll away (the observer closes it when it leaves the viewport) and after an item click unless `persistent` is set (source: pkg:src/components/MFab.vue:334-352).
- The menu's trigger icon is rotated 45 degrees on open; a non-symmetric icon (`edit`) looks broken (source: pkg:src/components/MFabMenu.vue:2-50).
- The menu and the speed dial are not keyboard-operable as shipped: `MFab` has no `keydown`/Escape handler, no focus move into the opened panel and no `aria-expanded` or `aria-haspopup` on the trigger. The panel is teleported to `<body>`, so after the trigger the Tab key goes to the next element of the page, not to the menu rows. Speed-dial items act on `pointerdown`, not `click`, so they cannot be activated with Enter or Space. For flows that must work from the keyboard, use `MMenu` or plain buttons, or offer the same actions elsewhere (source: pkg:src/components/MFab.vue:276-280; pkg:src/components/MFab.vue:350-352; pkg:src/components/MFab.vue:398-422; pkg:src/components/MFab.vue:442-449).
- Any `scroll` event, in the capture phase from any element, closes an open FAB, even with `persistent`: the listener sits on `window` and does not check the prop. A menu that is open while a list behind it keeps scrolling (live data, auto-scroll) closes itself (source: pkg:src/components/MFab.vue:276-279; pkg:src/components/MFab.vue:351).
- `MFabMenu` sizes are `small`, `regular` and `large` for both `size` and `itemSize`; `medium` belongs to `MFab` only. Item rows are `whitespace-nowrap` pills (`px-6 py-4` at `large`, the default) without truncation, so a long Polish label widens its row (source: pkg:src/components/MFabMenu.vue:34-37; pkg:src/components/MFabMenu.vue:92-96; pkg:src/components/MFabMenu.vue:139).
- Speed-dial `items` are rendered inside a `<Teleport to="body">` on the first render, invisible (`opacity: 0`, `pointer-events: none`, `position: fixed`). On the server that teleport content is not part of the page HTML in Nuxt (only `#teleports` targets are collected), so an `MFab` with `items` can trigger a hydration warning; `MFabMenu` and `#content` panels render nothing until opened, and are not affected. Wrap a speed-dial FAB in `<ClientOnly>` or prefer `MFabMenu` (inferred from source: pkg:src/components/MFab.vue:398-425; pkg:src/components/MFab.vue:442).
- `to` renders a `RouterLink` by name, so it needs `vue-router` (Nuxt has it); in a plain Vue app without a router the link does not resolve (source: pkg:src/components/MFab.vue:87; pkg:src/components/MFab.vue:369-371).
- Only one primary action: do not combine a FAB with a bottom app bar button of the same meaning. Inside `MBottomAppBar` the FAB takes the `secondary` color by default.
- The FAB overlaps list content at the end of the list. Add bottom padding (`pb-24`) to the scrolling content so the last row can be scrolled above it.
