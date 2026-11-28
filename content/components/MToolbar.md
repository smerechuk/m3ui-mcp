---
name: MToolbar
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3: { component: "Toolbars", url: "https://m3.material.io/components/toolbars/overview", expressive: true }
since: "0.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MToolbar }
related: [MFab, MIconButton, MButtonGroup, MBottomAppBar, MDivider, MAppBar]
keywords: [toolbar, floating toolbar, docked toolbar, action bar, tool strip, vertical toolbar, fab toolbar, collapse on scroll, pill toolbar, expressive toolbar, pasek narzędzi, pływający pasek narzędzi, przypięty pasek, akcje, zwijanie przy przewijaniu, pasek akcji]
sources:
  - "pkg:src/components/MToolbar.vue:1-330"
  - "pkg:src/__tests__/MToolbar.test.ts:25-157"
  - "pkg:src/components/MFab.vue:101-130"
  - "pkg:src/components/MIconButton.vue:29-32"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:359"
  - "lib@9a05736:CHANGELOG.md:362-363"
  - "lib@9a05736:CHANGELOG.md:372"
  - "lib@9a05736:CHANGELOG.md:810"
  - "lib@9a05736:CHANGELOG.md:1135-1142"
  - "docs@51b7fdc:src/pages/components/navigation/MToolbar.vue"
  - "docs@51b7fdc:src/examples/registry.ts"
  - "https://m3.material.io/components/toolbars/overview"
verified: { by: "B4", at: "2026-11-26", method: "test-read" }
---

## Summary

A container that groups icon buttons and actions: docked to an edge or floating as a rounded pill, horizontal or
vertical, with an optional paired FAB. A floating toolbar can collapse, into its FAB or to its centre (source: pkg:src/components/MToolbar.vue:2-14).

## Usage

### When to use

- Actions for the content on screen that belong together: a drawing or editing tool strip, scan / skip / finish on a picking screen, formatting buttons.
- A pill that floats over content (a list or a map) and gets out of the way on scroll.
- A full-width strip docked to an edge, or a vertical strip beside a canvas.

### When not to use

- Screen title and navigation: `MTopAppBar`. Section switching: `MNavigationBar`, `MShortNavigationBar` or `MNavigationRail`.
- A phone bottom bar in the classic Material 3 shape with a FAB: `MBottomAppBar`.
- A group of mutually related choices (segmented selection): `MButtonGroup` or `MSegmentedButton`.

## Anatomy and variants

- `variant="docked"` (default): attached to an edge, `w-full` (or `h-full w-16` when vertical), with a `border-outline-variant` border on the content side, `px-4` padding. `variant="floating"`: a `rounded-full` pill, `px-2`, shadowless unless it has a FAB, then `shadow-elevation-1` (source: pkg:src/components/MToolbar.vue:275-289; lib@9a05736:CHANGELOG.md:810).
- Thickness is 64px: `h-16` horizontal, `w-16` vertical (source: pkg:src/components/MToolbar.vue:280; pkg:src/components/MToolbar.vue:258).
- `orientation`: `horizontal` (default) or `vertical`. `align` sets the main-axis alignment: `start`, `center` (default), `end`, `between` (source: pkg:src/components/MToolbar.vue:59-69).
- `color`: `surface` (`surface-container`), `primary`, `secondary` or `tertiary` (that role's `-container` with `on-…-container` content) (source: pkg:src/components/MToolbar.vue:49-57).
- Slots: the default slot holds the items (typically `MIconButton` or `MButton`, separated with `MDivider`); `#leading` and `#trailing` split them into a centre that stays and two sides that close; `#fab` holds a FAB (source: pkg:src/components/MToolbar.vue:8-13).
- The FAB renders only when `#fab` is passed and `fabPosition` is `start` or `end`; the default is `none`, which suppresses it (source: pkg:src/components/MToolbar.vue:71; pkg:src/components/MToolbar.vue:26-27).
- The toolbar sizes an `MFab` in `#fab`: 56px square (80px when collapsed), whatever its `size`, square even with a `label` (which then only names it). Its colour defaults to `primary` on a `surface` toolbar and `tertiary` on a coloured one; an explicit `color` on the FAB wins (source: pkg:src/components/MToolbar.vue:76-77; pkg:src/__tests__/MToolbar.test.ts:47-82; lib@9a05736:CHANGELOG.md:372).

## Behavior

- `v-model:expanded` (default `true`) applies to a floating toolbar that has a FAB or `#leading` / `#trailing`; a docked toolbar, or a floating one with only the default slot, never collapses (source: pkg:src/components/MToolbar.vue:45; pkg:src/components/MToolbar.vue:75; pkg:src/__tests__/MToolbar.test.ts:142-151).
- Collapse with a FAB: the pill clips toward the FAB, which grows from 56 to 80px, and the toolbar keeps its footprint so nothing around it moves. Without a FAB, `#leading` and `#trailing` close toward the centre (the default slot), which stays (source: pkg:src/__tests__/MToolbar.test.ts:26-74; pkg:src/components/MToolbar.vue:81-90; lib@9a05736:CHANGELOG.md:362).
- What a collapsed toolbar hides is `inert`, out of reach for keyboard and assistive technology (source: pkg:src/components/MToolbar.vue:79; pkg:src/components/MToolbar.vue:260; pkg:src/__tests__/MToolbar.test.ts:38-41).
- Toggling is yours: bind `v-model:expanded` and flip it from a button, typically the FAB (a FAB that toggles `expanded` hides and shows its toolbar) (source: lib@9a05736:CHANGELOG.md:362).
- `collapseOnScroll` (off by default; `true` for the window, or an element, or a CSS selector): collapses when the content scrolls down and expands when it scrolls back up, with a 40px threshold each way so small back-and-forth scrolls do not flicker; it writes `expanded` and emits `update:expanded` (source: pkg:src/components/MToolbar.vue:181-214; pkg:src/__tests__/MToolbar.test.ts:108-132; lib@9a05736:CHANGELOG.md:363).
- The movement is a spring (Expressive fast spatial) driven by animation frames, writing sizes. With `prefers-reduced-motion: reduce` it jumps without animating (source: pkg:src/components/MToolbar.vue:81-90; pkg:src/components/MToolbar.vue:103; pkg:src/components/MToolbar.vue:151-158).
- Settled expanded, all sizes are cleared and left to layout, so changing items reflows normally; collapsed, a re-render re-measures (source: pkg:src/components/MToolbar.vue:81-84; pkg:src/components/MToolbar.vue:172-179).
- `expanded` set to `false` at first render starts collapsed, including on the server (source: pkg:src/components/MToolbar.vue:227-230; pkg:src/__tests__/MToolbar.test.ts:100-106).

## Styling

- Colours, thickness and paddings follow the Expressive toolbar tokens; use `color` and `variant`, not background classes (source: pkg:src/components/MToolbar.vue:49-57; lib@9a05736:CHANGELOG.md:810).
- A floating toolbar does not position itself: place it with your own classes (`fixed inset-x-0 bottom-4 flex justify-center`, or a positioned wrapper) (inferred from source: pkg:src/components/MToolbar.vue:234-240).
- Do not set a `width` or `height` on the pill or its parts: the collapse writes inline widths while collapsing or collapsed (source: pkg:src/components/MToolbar.vue:107-124).
- Buttons inside a coloured toolbar keep their own colours; pass `MIconButton.contentColor` or use filled/tonal variants for contrast (inferred from source: pkg:src/components/MToolbar.vue:49-57; pkg:src/components/MIconButton.vue:29-32).

## Accessibility

- There is no `role="toolbar"` and no `aria-label` in the template (searched: none). With more than a few actions add `role="toolbar"` and an `aria-label` through attributes (they land on the single root element); arrow-key roving between the buttons is not provided, every button is a Tab stop (inferred from source: pkg:src/components/MToolbar.vue:234-240).
- A collapsed part is `inert`, which removes it from focus order and the accessibility tree; the visible FAB or centre stays reachable (source: pkg:src/__tests__/MToolbar.test.ts:41).
- Icon-only buttons need `MIconButton.label`; an `MFab` with `MFab.label` in the slot is named by it even though it renders square (source: pkg:src/__tests__/MToolbar.test.ts:65-69).
- Motion respects the reduced-motion preference (source: pkg:src/components/MToolbar.vue:103).

## SSR / Nuxt

Renders on the server with starting sizes derived from `expanded` (FAB 56 or 80px, clipped parts at 0), so a collapsed toolbar hydrates without a jump; measuring and the scroll listener run after mount (source: pkg:src/components/MToolbar.vue:166-171; pkg:src/components/MToolbar.vue:216-221; pkg:src/components/MToolbar.vue:227-230). Auto-imported as `<MToolbar>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MIconButton, MToolbar } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MToolbar variant="floating">
    <MIconButton icon="format_bold" label="Pogrubienie" />
    <MIconButton icon="format_italic" label="Kursywa" />
    <MIconButton icon="link" label="Link" />
  </MToolbar>
</template>
```

### Typical: floating toolbar with a FAB that collapses it

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFab, MIconButton, MToolbar } from '@m3ui-vue/m3ui-vue'

const expanded = ref(true)
</script>

<template>
  <div class="flex justify-center p-4">
    <MToolbar v-model:expanded="expanded" variant="floating" fab-position="end">
      <MIconButton icon="content_cut" label="Wytnij" />
      <MIconButton icon="content_copy" label="Kopiuj" />
      <MIconButton icon="content_paste" label="Wklej" />
      <template #fab>
        <MFab icon="edit" label="Edycja" @click="expanded = !expanded" />
      </template>
    </MToolbar>
  </div>
</template>
```

### Advanced: sides close on scroll, centre stays

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MIconButton, MToolbar } from '@m3ui-vue/m3ui-vue'

const expanded = ref(true)
const rows = Array.from({ length: 60 }, (_, i) => `Wiersz ${i + 1}`)
</script>

<template>
  <div class="relative h-dvh">
    <div id="list" class="h-full overflow-y-auto p-4">
      <p v-for="r in rows" :key="r" class="py-2 text-body-large text-on-surface">{{ r }}</p>
    </div>
    <div class="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
      <MToolbar v-model:expanded="expanded" class="pointer-events-auto" variant="floating" color="primary" collapse-on-scroll="#list">
        <template #leading>
          <MIconButton icon="arrow_back" label="Wstecz" />
        </template>
        <MIconButton icon="add" label="Dodaj" variant="filled" />
        <template #trailing>
          <MIconButton icon="more_vert" label="Więcej" />
        </template>
      </MToolbar>
    </div>
  </div>
</template>
```

### Scenario: picking toolbar over the item list (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const emit = defineEmits<{ scan: []; skip: []; finish: [] }>()
const expanded = ref(true)
</script>

<template>
  <!-- floats over the list on the picker's phone; the scan FAB stays when the pill collapses on scroll -->
  <div class="pointer-events-none fixed inset-x-0 bottom-4 flex justify-center px-4">
    <MToolbar
      v-model:expanded="expanded"
      class="pointer-events-auto"
      variant="floating"
      fab-position="end"
      :collapse-on-scroll="true"
      role="toolbar"
      aria-label="Akcje zbiórki"
    >
      <MIconButton icon="skip_next" label="Pomiń pozycję" @click="emit('skip')" />
      <MIconButton icon="done_all" label="Zakończ zbiórkę" @click="emit('finish')" />
      <template #fab>
        <MFab icon="qr_code_scanner" label="Skanuj" @click="emit('scan')" />
      </template>
    </MToolbar>
  </div>
</template>
```

## Pitfalls

- `#fab` is ignored while `fabPosition` is `none` (the default): set `fabPosition` to `start` or `end` (source: pkg:src/components/MToolbar.vue:71).
- `collapseOnScroll` and `v-model:expanded` only act on a floating toolbar that has a FAB or `#leading` / `#trailing`; elsewhere they do nothing (source: pkg:src/components/MToolbar.vue:75; pkg:src/__tests__/MToolbar.test.ts:134-151).
- `collapseOnScroll` set to `true` follows the window; if the list scrolls inside its own element pass that element or a selector, or nothing happens (source: pkg:src/components/MToolbar.vue:204-214).
- The 40px threshold is measured against the last switch, so a toolbar collapsed by the FAB re-arms from the current scroll position; it does not snap back on the next pixel (source: pkg:src/components/MToolbar.vue:188; pkg:src/components/MToolbar.vue:219-220).
- Passing `size` to the FAB in `#fab` has no effect; the toolbar's box decides the size (source: pkg:src/components/MToolbar.vue:242-246; lib@9a05736:CHANGELOG.md:372).
- Without a FAB and without `#leading` / `#trailing`, `expanded` is meaningless; use the sections or a FAB if you want a collapsing toolbar (source: pkg:src/components/MToolbar.vue:74-75).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/navigation/MToolbar.vue
- Site: https://m3ui.dev/components/navigation/mtoolbar (Markdown: https://m3ui.dev/components/navigation/mtoolbar.md)
- Example apps that use it: photo (docs@51b7fdc:src/examples/registry.ts).
