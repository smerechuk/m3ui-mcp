---
name: MBottomAppBar
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3: { component: "App bars", url: "https://m3.material.io/components/app-bars/overview", expressive: true }
since: "1.0.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MBottomAppBar }
related: [MToolbar, MFab, MIconButton, MNavigationBar, MShortNavigationBar, MTopAppBar]
keywords: [bottom app bar, bottom bar, action bar, bottom actions, fab bar, flexible bottom app bar, docked toolbar, exit always, safe area, dolny pasek aplikacji, pasek akcji, dolny pasek, akcje na dole, przycisk akcji, ukrywanie przy przewijaniu]
sources:
  - "pkg:src/components/MBottomAppBar.vue:1-181"
  - "pkg:src/__tests__/MBottomAppBar.test.ts:15-71"
  - "pkg:src/components/MFab.vue:101-105"
  - "pkg:src/components/MFab.vue:374-376"
  - "pkg:src/components/MToolbar.vue:260"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md:635"
  - "lib@5999b7c:CHANGELOG.md:653"
  - "docs@b784151:src/pages/components/navigation/MBottomAppBar.vue"
  - "https://m3.material.io/components/app-bars/overview"
verified: { by: "B4", at: "2026-11-26", method: "test-read" }
---

## Summary

M3's bottom app bar, ported from Compose's `BottomAppBar`: a few key actions at the bottom of a small screen with an optional
FAB at the end, in a standard 80px bar or Expressive's shorter flexible 64px bar (source: pkg:src/components/MBottomAppBar.vue:2-11).

## Usage

### When to use

- Contextual actions of a phone screen (scan, add, filter, share) kept within reach of the thumb, with one primary action as a FAB.
- A bar that gets out of the way while a long list scrolls (`scrollBehavior="exit-always"`).

### When not to use

- Switching between top-level sections: `MNavigationBar` or `MShortNavigationBar` (this bar holds actions, not destinations).
- A floating pill of actions over content, or a vertical set: `MToolbar`, which also has a docked variant.
- Wide screens: bottom bars are a compact-width pattern; use a rail, a drawer or `MToolbar` there (see the adaptive layout guideline).

## Anatomy and variants

- Standard: an `h-20` (80px) row on `surface-container` with `px-1 pt-1`; the actions share a `flex-1` area, the `#fab` slot sits
  at the end, 12px from the top and 16px from the end edge (the library's `pt-2 pr-3` plus the row padding) (source: pkg:src/components/MBottomAppBar.vue:159-178).
- `flexible` (Expressive's `FlexibleBottomAppBar`, `DockedToolbarTokens`): an `h-16` (64px) row with `px-4`, actions only: the template has no FAB slot for this variant (source: pkg:src/components/MBottomAppBar.vue:165-169; lib@5999b7c:CHANGELOG.md:635).
- `arrangement` spreads the actions: `start` (standard bar's default), `between` (flexible default), `around`, `evenly`, and `fixed` (centred, 32px apart) (source: pkg:src/components/MBottomAppBar.vue:46-52; pkg:src/__tests__/MBottomAppBar.test.ts:16-24).
- `color`: `surface` gives `surface-container`; `primary`, `secondary` and `tertiary` give that role's `-container` colour with its `on-…-container` text, a "vibrant" bar (source: pkg:src/components/MBottomAppBar.vue:39-44).
- A bottom safe-area padding (`env(safe-area-inset-bottom)`) is added inside the bar, below its fixed height (source: pkg:src/components/MBottomAppBar.vue:161-163).

## Behavior

- An `MFab` anywhere inside the bar defaults to `secondary` and loses its shadow, as in M3 (the bar provides a flag the FAB reads); an explicit `color` on the FAB still wins, and a FAB outside the bar is unchanged (source: pkg:src/components/MBottomAppBar.vue:36-37; pkg:src/components/MFab.vue:101-105; pkg:src/components/MFab.vue:374-376; pkg:src/__tests__/MBottomAppBar.test.ts:26-35; lib@5999b7c:CHANGELOG.md:653).
- `scrollBehavior="pinned"` (default) does nothing: the bar does not stick or float by itself, you place it (in a flex column below the scroller, or `fixed bottom-0`) (source: pkg:src/__tests__/MBottomAppBar.test.ts:64-70; pkg:src/components/MBottomAppBar.vue:138).
- `exit-always` follows the scrolling element (`scrollTarget`: an element or selector; the window by default): scrolling down shrinks the bar's height from its top edge down to 0 by the scrolled delta, scrolling up grows it back, and a half-way bar snaps to the closer end 150 ms after scrolling stops, on the Fast spatial spring (source: pkg:src/__tests__/MBottomAppBar.test.ts:37-62; pkg:src/components/MBottomAppBar.vue:72-127).
- The collapse changes the bar's own height, so it gives its space back to the layout: in a flex column the list grows. Over fixed positioning nothing reflows (inferred from source: pkg:src/components/MBottomAppBar.vue:70-75; pkg:src/components/MBottomAppBar.vue:160).
- The scroll listener attaches after mount and when `scrollBehavior` or `scrollTarget` change (source: pkg:src/components/MBottomAppBar.vue:136-156).
- Not ported: dragging the bar and fling decay (native momentum is used); the bar is not turned off under a screen reader (source: lib@5999b7c:CHANGELOG.md:635).

## Styling

- Container and text colours are the `-container` roles, not the plain ones `MAppBar` uses; pick `color` rather than a background class, which would fight the colour of the root (source: pkg:src/components/MBottomAppBar.vue:39-44; pkg:src/components/MBottomAppBar.vue:160).
- The root is `w-full shrink-0 overflow-hidden`: it clips anything that spills out of the bar, such as a FAB menu opening upward, a tooltip or a badge outside the box (source: pkg:src/components/MBottomAppBar.vue:160).
- Height, paddings and the FAB offsets are M3 tokens; adjust the FAB's look through the FAB, not the bar.
- The bar has no border or shadow of its own.

## Accessibility

- The root is a `<div>` with no landmark, no `role="toolbar"` and no `aria-label` (searched the template). If the actions are a toolbar for the screen, wrap the bar in a `<nav>` or give the root `role="toolbar"` and `aria-label` through attributes (which land on the root).
- Name every icon-only action (`MIconButton.label`). A FAB with `MFab.label` and `expanded` set to false is icon-only and gets that label as `aria-label` (source: pkg:src/components/MFab.vue:376).
- Contrast pairs come from the colour roles (`on-…-container` on `…-container`).
- A bar that collapses while scrolling takes its actions with it: keep every action reachable another way (the screen's top bar, a menu) (inferred from source: pkg:src/components/MBottomAppBar.vue:70-75).

## SSR / Nuxt

Renders the same on server and client; scrolling code is attached after mount and the target lookup returns `null` without a window (source: pkg:src/components/MBottomAppBar.vue:129-134; pkg:src/components/MBottomAppBar.vue:154). Auto-imported as `<MBottomAppBar>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MBottomAppBar, MIconButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MBottomAppBar>
    <MIconButton icon="edit" label="Edytuj" />
    <MIconButton icon="delete" label="Usuń" />
    <MIconButton icon="share" label="Udostępnij" />
  </MBottomAppBar>
</template>
```

### Typical: screen with a FAB at the end

```vue
<script setup lang="ts">
import { MBottomAppBar, MFab, MIconButton } from '@m3ui-vue/m3ui-vue'

const emit = defineEmits<{ filter: []; sort: []; add: [] }>()
</script>

<template>
  <div class="flex h-dvh flex-col bg-surface">
    <main class="min-h-0 flex-1 overflow-y-auto p-4">
      <slot />
    </main>
    <MBottomAppBar>
      <MIconButton icon="filter_list" label="Filtry" @click="emit('filter')" />
      <MIconButton icon="sort" label="Sortuj" @click="emit('sort')" />
      <template #fab>
        <MFab icon="add" label="Dodaj" :expanded="false" @click="emit('add')" />
      </template>
    </MBottomAppBar>
  </div>
</template>
```

### Advanced: flexible vibrant bar that exits on scroll

```vue
<script setup lang="ts">
import { MBottomAppBar, MIconButton } from '@m3ui-vue/m3ui-vue'

const rows = Array.from({ length: 60 }, (_, i) => `Wiersz ${i + 1}`)
</script>

<template>
  <div class="flex h-dvh flex-col">
    <main id="rows-scroll" class="min-h-0 flex-1 overflow-y-auto p-4">
      <p v-for="r in rows" :key="r" class="py-2 text-body-large text-on-surface">{{ r }}</p>
    </main>
    <!-- 64px, actions spread evenly, hidden while the list scrolls down -->
    <MBottomAppBar flexible arrangement="evenly" color="tertiary" scroll-behavior="exit-always" scroll-target="#rows-scroll">
      <MIconButton icon="inventory_2" label="Produkty" />
      <MIconButton icon="local_shipping" label="Przesyłki" />
      <MIconButton icon="print" label="Etykiety" />
      <MIconButton icon="more_horiz" label="Więcej" />
    </MBottomAppBar>
  </div>
</template>
```

### Scenario: picking screen actions (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const emit = defineEmits<{ undo: []; skip: []; scan: [] }>()
const props = defineProps<{ canUndo: boolean }>()
</script>

<template>
  <!-- thumb-reach actions on the picker's phone; the scan FAB is the one primary action -->
  <MBottomAppBar>
    <MIconButton icon="undo" label="Cofnij" :disabled="!props.canUndo" @click="emit('undo')" />
    <MIconButton icon="skip_next" label="Pomiń pozycję" @click="emit('skip')" />
    <template #fab>
      <MFab icon="qr_code_scanner" label="Skanuj" :expanded="false" @click="emit('scan')" />
    </template>
  </MBottomAppBar>
</template>
```

## Pitfalls

- With `flexible` the `#fab` slot is never rendered; put the primary action in the default slot or use the standard bar (source: pkg:src/components/MBottomAppBar.vue:166-177).
- The bar is not positioned for you. A page that renders it after the list in normal flow shows it at the end of the content, not at the screen bottom; use a flex column with a scrolling `main` or `fixed bottom-0` (inferred from source: pkg:src/components/MBottomAppBar.vue:160).
- `overflow-hidden` clips an `MFabMenu` or any overlay that opens upward from inside the bar; render such overlays outside the bar (inferred from source: pkg:src/components/MBottomAppBar.vue:160).
- `scrollTarget` as a selector is resolved when the bar mounts: the element must already exist (source: pkg:src/components/MBottomAppBar.vue:129-143).
- A `fixed` bar over scrolling content hides the last rows: add bottom padding equal to the bar's height to the content (inferred from source: pkg:src/components/MBottomAppBar.vue:165).
- A collapsed bar has height 0 but its content is still in the DOM and focusable (no `inert` is set), so keyboard users can focus invisible actions (inferred from source: pkg:src/components/MBottomAppBar.vue:72-76); `MToolbar` does set `inert` on what it hides (source: pkg:src/components/MToolbar.vue:260).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/navigation/MBottomAppBar.vue
- Site: https://m3ui.dev/components/navigation/mbottomappbar (Markdown: https://m3ui.dev/components/navigation/mbottomappbar.md)
- Not used by any of the 22 example apps (inferred from a search of `src/examples` at docs@b784151).
