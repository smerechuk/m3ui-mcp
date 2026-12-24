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
keywords: [toolbar, floating toolbar, docked toolbar, action bar, tool strip, vertical toolbar, fab toolbar, collapse on scroll, pill toolbar, expressive toolbar]
sources:
  - "pkg:src/components/MToolbar.vue:1-564"
  - "pkg:src/__tests__/MToolbar.test.ts:26-321"
  - "pkg:src/components/MFab.vue:163-209"
  - "pkg:src/components/MIconButton.vue:36-39"
  - "pkg:dist/api.json"
  - "lib@cdd6293:CHANGELOG.md:1214"
  - "lib@cdd6293:CHANGELOG.md:1217-1218"
  - "lib@cdd6293:CHANGELOG.md:1227"
  - "lib@cdd6293:CHANGELOG.md:1665"
  - "lib@cdd6293:CHANGELOG.md:1990-1997"
  - "docs@e5c48b9:src/pages/components/navigation/MToolbar.vue"
  - "docs@e5c48b9:src/examples/registry.ts"
  - "https://m3.material.io/components/toolbars/overview"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A container that groups icon buttons and actions: docked to an edge or floating as a rounded pill, horizontal or
vertical, with an optional paired FAB. A floating toolbar can collapse, into its FAB or to its centre (source: pkg:src/components/MToolbar.vue:2-16).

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

- `variant="docked"` (default): attached to an edge, `w-full` (or `h-full w-16` when vertical), with a `border-outline-variant` border on the content side, `px-4` padding. `variant="floating"`: a `rounded-full` pill, `px-2`, shadowless unless it has a FAB, then `shadow-elevation-1` (source: pkg:src/components/MToolbar.vue:505-523; lib@cdd6293:CHANGELOG.md:1665).
- Thickness is 64px: `h-16` horizontal, `w-16` vertical (source: pkg:src/components/MToolbar.vue:511; pkg:src/components/MToolbar.vue:488).
- `orientation`: `horizontal` (default) or `vertical`. `align` sets the main-axis alignment: `start`, `center` (default), `end`, `between` (source: pkg:src/components/MToolbar.vue:104-119).
- `color`: `surface` (`surface-container`), `primary`, `secondary` or `tertiary` (that role's `-container` with `on-…-container` content) (source: pkg:src/components/MToolbar.vue:93-101).
- Slots: the default slot holds the items (typically `MIconButton` or `MButton`, separated with `MDivider`); `#leading` and `#trailing` split them into a centre that stays and two sides that close; `#fab` holds a FAB (source: pkg:src/components/MToolbar.vue:10-15).
- The FAB renders only when `#fab` is passed and `fabPosition` is `start` or `end`; the default is `none`, which suppresses it (source: pkg:src/components/MToolbar.vue:121; pkg:src/components/MToolbar.vue:37-38).
- The toolbar sizes an `MFab` in `#fab`: 56px square (80px when collapsed), whatever its `size`, square even with a `label` (which then only names it). Its colour defaults to `primary` on a `surface` toolbar and `tertiary` on a coloured one; an explicit `color` on the FAB wins (source: pkg:src/components/MToolbar.vue:126-127; pkg:src/__tests__/MToolbar.test.ts:48-83; lib@cdd6293:CHANGELOG.md:1227).

## Behavior

- `v-model:expanded` (default `true`) applies to a floating toolbar that has a FAB or `#leading` / `#trailing`; a docked toolbar, or a floating one with only the default slot, never collapses (source: pkg:src/components/MToolbar.vue:89; pkg:src/components/MToolbar.vue:125; pkg:src/__tests__/MToolbar.test.ts:143-152).
- Collapse with a FAB: the pill clips toward the FAB, which grows from 56 to 80px, and the toolbar keeps its footprint so nothing around it moves. Without a FAB, `#leading` and `#trailing` close toward the centre (the default slot), which stays (source: pkg:src/__tests__/MToolbar.test.ts:27-75; pkg:src/components/MToolbar.vue:137-146; lib@cdd6293:CHANGELOG.md:1217).
- What a collapsed toolbar hides is `inert`, out of reach for keyboard and assistive technology (source: pkg:src/components/MToolbar.vue:129; pkg:src/components/MToolbar.vue:490; pkg:src/__tests__/MToolbar.test.ts:39-42).
- Toggling is yours: bind `v-model:expanded` and flip it from a button, typically the FAB (a FAB that toggles `expanded` hides and shows its toolbar) (source: lib@cdd6293:CHANGELOG.md:1217).
- `collapseOnScroll` (off by default; `true` for the window, or an element, or a CSS selector): collapses when the content scrolls down and expands when it scrolls back up, with a 40px threshold each way so small back-and-forth scrolls do not flicker; it writes `expanded` and emits `update:expanded` (source: pkg:src/components/MToolbar.vue:285-322; pkg:src/__tests__/MToolbar.test.ts:109-133; lib@cdd6293:CHANGELOG.md:1218).
- The movement is a spring (Expressive fast spatial) driven by animation frames, writing sizes. With `prefers-reduced-motion: reduce` it jumps without animating (source: pkg:src/components/MToolbar.vue:137-146; pkg:src/components/MToolbar.vue:160; pkg:src/components/MToolbar.vue:214-221).
- Settled expanded, all sizes are cleared and left to layout, so changing items reflows normally; collapsed, a re-render re-measures (source: pkg:src/components/MToolbar.vue:137-140; pkg:src/components/MToolbar.vue:276-283).
- `expanded` set to `false` at first render starts collapsed, including on the server (source: pkg:src/components/MToolbar.vue:436-439; pkg:src/__tests__/MToolbar.test.ts:101-107).

## Styling

- Colours, thickness and paddings follow the Expressive toolbar tokens; use `color` and `variant`, not background classes (source: pkg:src/components/MToolbar.vue:93-101; lib@cdd6293:CHANGELOG.md:1665).
- A floating toolbar does not position itself: place it with your own classes (`fixed inset-x-0 bottom-4 flex justify-center`, or a positioned wrapper) (inferred from source: pkg:src/components/MToolbar.vue:446-459).
- Layout contract. The root is `<div class="flex items-center gap-2">` plus `flex-row`/`flex-col`, so it is a block-level flex container that fills the width of its parent; it has no `justify-*`, so the pill (floating) or the FAB-and-pill group sits at the start edge. `class`, `style` and attrs (`role`, `aria-label`) fall through to that root (no `inheritAttrs: false`). To centre a floating toolbar put `class="justify-center"` on `<MToolbar>` (it lands on the root flex container) or wrap it in `flex justify-center`; `align` only aligns items inside the pill (source: pkg:src/components/MToolbar.vue:446-459; pkg:src/components/MToolbar.vue:505-523).
- The pill never wraps or scrolls. Without a FAB the body is `flex h-16` (or `w-16` vertical) with `gap-1` (no gap when `#leading`/`#trailing` are used) and takes the width of its content. With a FAB, the pill sits in a `region` (`flex shrink-0`) and its box is `overflow-hidden rounded-full h-16`; the strip inside is `shrink-0 w-max h-16 px-2` (vertical: `h-max w-16 py-2`), so a long list of buttons is clipped at the pill edge, not wrapped, and the strip will not shrink to fit a narrow parent. Do not add `w-full` to the toolbar to "stretch" it: the strip is `w-max` and stays at its natural width, anchored per `fabPosition` (`justify-end` for `end`, otherwise start), so the pill content slides toward the start/FAB instead of centring (source: pkg:src/components/MToolbar.vue:470-501).
- A docked toolbar is `w-full` (vertical: `h-full w-16`) and has a fixed top border (`border-t`, vertical: `border-e`) whatever edge you dock it to; the border side is not configurable, and `h-full` needs a parent with a height (source: pkg:src/components/MToolbar.vue:520-521).
- `#fab` is also rendered next to a docked toolbar when `fabPosition` is `start`/`end` (a 56px `size-14` box beside the strip), but nothing collapses: collapse needs `variant="floating"` (source: pkg:src/components/MToolbar.vue:121-125; pkg:src/components/MToolbar.vue:461; pkg:src/components/MToolbar.vue:558).
- Do not set a `width` or `height` on the pill or its parts: the collapse writes inline widths while collapsing or collapsed (source: pkg:src/components/MToolbar.vue:164-187).
- Buttons inside a coloured toolbar keep their own colours; pass `MIconButton.contentColor` or use filled/tonal variants for contrast (inferred from source: pkg:src/components/MToolbar.vue:93-101; pkg:src/components/MIconButton.vue:36-39).

## Accessibility

- There is no `role="toolbar"` and no `aria-label` in the template (searched: none). With more than a few actions add `role="toolbar"` and an `aria-label` through attributes (they land on the single root element); arrow-key roving between the buttons is not provided, every button is a Tab stop (inferred from source: pkg:src/components/MToolbar.vue:446-459).
- A collapsed part is `inert`, which removes it from focus order and the accessibility tree; the visible FAB or centre stays reachable (source: pkg:src/__tests__/MToolbar.test.ts:42).
- Icon-only buttons need `MIconButton.label`; an `MFab` with `MFab.label` in the slot is named by it even though it renders square (source: pkg:src/__tests__/MToolbar.test.ts:66-70).
- Motion respects the reduced-motion preference (source: pkg:src/components/MToolbar.vue:160).

## SSR / Nuxt

Renders on the server with starting sizes derived from `expanded` (FAB 56 or 80px, clipped parts at 0), so a collapsed toolbar hydrates without a jump; measuring and the scroll listener run after mount (source: pkg:src/components/MToolbar.vue:229-234; pkg:src/components/MToolbar.vue:324-330; pkg:src/components/MToolbar.vue:436-439). Auto-imported as `<MToolbar>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MIconButton, MToolbar } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MToolbar variant="floating">
    <MIconButton icon="format_bold" label="Bold" />
    <MIconButton icon="format_italic" label="Italic" />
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
      <MIconButton icon="content_cut" label="Cut" />
      <MIconButton icon="content_copy" label="Copy" />
      <MIconButton icon="content_paste" label="Paste" />
      <template #fab>
        <MFab icon="edit" label="Edit" @click="expanded = !expanded" />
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
const rows = Array.from({ length: 60 }, (_, i) => `Row ${i + 1}`)
</script>

<template>
  <div class="relative h-dvh">
    <div id="list" class="h-full overflow-y-auto p-4">
      <p v-for="r in rows" :key="r" class="py-2 text-body-large text-on-surface">{{ r }}</p>
    </div>
    <div class="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center">
      <MToolbar v-model:expanded="expanded" class="pointer-events-auto" variant="floating" color="primary" collapse-on-scroll="#list">
        <template #leading>
          <MIconButton icon="arrow_back" label="Back" />
        </template>
        <MIconButton icon="add" label="Add" variant="filled" />
        <template #trailing>
          <MIconButton icon="more_vert" label="More" />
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
      aria-label="Picking actions"
    >
      <MIconButton icon="skip_next" label="Skip item" @click="emit('skip')" />
      <MIconButton icon="done_all" label="Finish picking" @click="emit('finish')" />
      <template #fab>
        <MFab icon="qr_code_scanner" label="Scan" @click="emit('scan')" />
      </template>
    </MToolbar>
  </div>
</template>
```

## Pitfalls

- `#fab` is ignored while `fabPosition` is `none` (the default): set `fabPosition` to `start` or `end` (source: pkg:src/components/MToolbar.vue:121).
- `collapseOnScroll` and `v-model:expanded` only act on a floating toolbar that has a FAB or `#leading` / `#trailing`; elsewhere they do nothing (source: pkg:src/components/MToolbar.vue:125; pkg:src/__tests__/MToolbar.test.ts:135-152).
- `collapseOnScroll` set to `true` follows the window; if the list scrolls inside its own element pass that element or a selector, or nothing happens (source: pkg:src/components/MToolbar.vue:312-322).
- The 40px threshold is measured against the last switch, so a toolbar collapsed by the FAB re-arms from the current scroll position; it does not snap back on the next pixel (source: pkg:src/components/MToolbar.vue:292; pkg:src/components/MToolbar.vue:328-329).
- A floating toolbar renders at the left (start) of a full-width parent, not centred: centre it with `class="justify-center"` or a flex wrapper (source: pkg:src/components/MToolbar.vue:446-459).
- The strip inside a FAB toolbar is `shrink-0 w-max`: too many buttons for the available width overflow and are clipped by the pill, they do not shrink or wrap (source: pkg:src/components/MToolbar.vue:492-496).
- Passing `size` to the FAB in `#fab` has no effect; the toolbar's box decides the size (source: pkg:src/components/MToolbar.vue:461-465; lib@cdd6293:CHANGELOG.md:1227).
- Without a FAB and without `#leading` / `#trailing`, `expanded` is meaningless; use the sections or a FAB if you want a collapsing toolbar (source: pkg:src/components/MToolbar.vue:124-125).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/navigation/MToolbar.vue
- Site: https://m3ui.dev/components/navigation/mtoolbar (Markdown: https://m3ui.dev/components/navigation/mtoolbar.md)
- Example apps that use it: photo (docs@e5c48b9:src/examples/registry.ts).
