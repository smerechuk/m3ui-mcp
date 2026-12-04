---
name: MNavigationRail
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3: { component: "Navigation rail", url: "https://m3.material.io/components/navigation-rail/overview", expressive: true }
since: null
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MNavigationRail }
related: [MNavigationBar, MShortNavigationBar, MNavigationDrawer, MNavigationSuite, MFab, MFabMenu, MBadge, MTopAppBar]
keywords: [navigation rail, side navigation, vertical navigation, wide navigation rail, expanded rail, modal rail, sidebar, tablet navigation, desktop navigation, rail with fab, boczna nawigacja, pasek boczny, nawigacja pionowa, szyna nawigacyjna, rozwijana nawigacja, panel boczny, tablet, nawigacja modalna]
sources:
  - "pkg:src/components/MNavigationRail.vue:1-642"
  - "pkg:src/composables/_useItemLink.ts:1-19"
  - "pkg:src/components/MBadge.vue:37"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:520"
  - "lib@63e26b0:CHANGELOG.md:628"
  - "lib@63e26b0:CHANGELOG.md:643"
  - "lib@63e26b0:CHANGELOG.md:751"
  - "lib@63e26b0:CHANGELOG.md:761"
  - "lib@63e26b0:CHANGELOG.md:783"
  - "lib@63e26b0:CHANGELOG.md:833"
  - "lib@63e26b0:CHANGELOG.md:961"
  - "docs@a6d865f:src/pages/components/navigation/MNavigationRail.vue"
  - "docs@a6d865f:src/examples/registry.ts"
  - "https://m3.material.io/components/navigation-rail/overview"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

Compact vertical navigation for tablets and desktops: an 80px rail of icon-over-label items with a pill indicator, an
optional wide state with the label beside the icon, and a modal (flyout) variant that opens the wide rail over the app
with a scrim, optionally sliding in from off-screen and swipeable (source: pkg:src/components/MNavigationRail.vue:2-10).

## Usage

### When to use

- The top-level navigation of medium and wider windows: tablets and the desktop `/admin` interface, three to seven destinations.
- With a FAB or a menu button in the header area above the items (the `#fab` slot).
- Modal mode when the rail must not change the layout grid, or `hideOnCollapse` when there should be no rail on screen until you open it (source: pkg:src/components/MNavigationRail.vue:46-60).

### When not to use

- Phones in portrait: `MShortNavigationBar` or `MNavigationBar`.
- Many destinations, nested items or section headings: `MNavigationDrawer`.
- A single component that swaps bar and rail as the window changes: `MNavigationSuite`.

## Anatomy and variants

- Inline rail: `<nav>` with `h-full`, `w-20` (80px) collapsed, `bg-surface`, a right `border-outline-variant` border; a header area for `#fab`, then a column of 64px item rows (source: pkg:src/components/MNavigationRail.vue:385-393; pkg:src/components/MNavigationRail.vue:403-419).
- Item (`NavRailItem`): `value`, `label`, `icon`, optional `badge` (count) and badgeDot, `disabled`, and `to` (a router location or URL string) (source: pkg:src/components/MNavigationRail.vue:20-29).
- Collapsed: a 56x32 pill around the icon with the label under it (`label-medium`). Expanded: the pill grows to 56px high, hugs icon and label side by side (`label-large`) with 16px padding, and the row height stays 64px so siblings never reflow (source: pkg:src/components/MNavigationRail.vue:457-464; pkg:src/components/MNavigationRail.vue:506-515; lib@63e26b0:CHANGELOG.md:961).
- `expanded` (a model): widens the rail in place to fit the longest label, clamped between 220 and 360px; longer labels end in an ellipsis (source: pkg:src/components/MNavigationRail.vue:107-115; lib@63e26b0:CHANGELOG.md:520).
- `alignment`: `top` (default), `center` or `bottom` places the items along the rail (source: pkg:src/components/MNavigationRail.vue:410-417).
- `modal`: the inline rail stays collapsed (`expanded` no longer widens it) and `expanded` opens a teleported panel: `bg-scrim/32` scrim, a `surface-container` panel with `shadow-elevation-2`, flush with the left edge, rounded on its right side only (source: pkg:src/components/MNavigationRail.vue:69; pkg:src/components/MNavigationRail.vue:532-550).
- `hideOnCollapse` (with `modal`): no inline rail at all; the wide panel slides in from off-screen (items already expanded) and can be swiped away (source: pkg:src/components/MNavigationRail.vue:386; pkg:src/components/MNavigationRail.vue:322-331; lib@63e26b0:CHANGELOG.md:643).
- `#fab`: a FAB or `MFabMenu`, or your menu toggle button, in the header above the items, in the inline rail and in the panel (source: pkg:src/components/MNavigationRail.vue:403-409; pkg:src/components/MNavigationRail.vue:548-552; lib@63e26b0:CHANGELOG.md:761).

## Behavior

- `v-model` holds the selected `value`; a click on an enabled item emits `update:modelValue`. A disabled item emits nothing (source: pkg:src/components/MNavigationRail.vue:425; pkg:src/components/MNavigationRail.vue:89-93).
- The inline rail never emits `update:expanded`; you toggle `expanded` yourself, typically from a menu button in `#fab`. The event exists for the modal panel, where it reports a close (source: pkg:src/components/MNavigationRail.vue:63-66; pkg:src/components/MNavigationRail.vue:86-88).
- Modal panel: closes on a scrim click, on Escape (through the library's Escape stack, so a dialog or menu opened over it takes the key first) and when an item is picked, which emits `update:modelValue` and then `update:expanded` with `false` (source: pkg:src/components/MNavigationRail.vue:86-93; pkg:src/components/MNavigationRail.vue:368; pkg:src/components/MNavigationRail.vue:535; lib@63e26b0:CHANGELOG.md:495).
- While the modal panel is open the page scroll is locked (source: pkg:src/components/MNavigationRail.vue:374; lib@63e26b0:CHANGELOG.md:579).
- Opening animates the panel's width on a spring (damping 0.9, stiffness 1400); the items play their collapsed-to-expanded transition a couple of frames after mount, together with the scrim fade. `hideOnCollapse` slides the panel with a Web Animation, with the scrim following it (source: pkg:src/components/MNavigationRail.vue:129-143; pkg:src/components/MNavigationRail.vue:322-352; lib@63e26b0:CHANGELOG.md:628).
- Swiping (`hideOnCollapse` only): horizontal drags past 8px move the panel; released past half its width, or faster than 125px/s, it closes (in the direction of the fling), otherwise it springs back. Vertical drags scroll the items, and a drag that began on an item does not select it (source: pkg:src/components/MNavigationRail.vue:258-316; lib@63e26b0:CHANGELOG.md:643).
- With reduced motion the `hideOnCollapse` slide jumps instead of animating (source: pkg:src/components/MNavigationRail.vue:240).
- The wide width is measured after mount from the labels' natural widths and again when fonts finish loading or the labels change (source: pkg:src/components/MNavigationRail.vue:117-128).
- Items with `to` render as links (`RouterLink` with vue-router, otherwise `<a href>` for a string); clicking still updates `v-model` (source: pkg:src/composables/_useItemLink.ts:6-18; lib@63e26b0:CHANGELOG.md:783).

## Styling

- Colours are fixed roles: rail `surface`, panel `surface-container`, selected pill `secondary-container` with `on-secondary-container` icon and a `secondary` label (source: pkg:src/components/MNavigationRail.vue:388-393; pkg:src/components/MNavigationRail.vue:460-464; pkg:src/components/MNavigationRail.vue:537-550).
- `class`, `style` and other attributes land on the inline rail's `<nav>`; in modal mode with `hideOnCollapse` that element does not exist, so they have nowhere to go (source: pkg:src/components/MNavigationRail.vue:31; pkg:src/components/MNavigationRail.vue:385-388; lib@63e26b0:CHANGELOG.md:751) (inferred from source: pkg:src/components/MNavigationRail.vue:386).
- The rail is `h-full`: its parent must have a height (a flex row in a `h-dvh` layout, for instance) (source: pkg:src/components/MNavigationRail.vue:389).
- Do not set `width` on the rail: expanded width is written inline from the measured labels (source: pkg:src/components/MNavigationRail.vue:390-392).
- Disabled items are dimmed to 38% opacity with `cursor-not-allowed` (source: pkg:src/components/MNavigationRail.vue:424).

## Accessibility

- Landmark `<nav>`, without a name: pass `aria-label` through attributes (it reaches the inline rail only) (source: pkg:src/components/MNavigationRail.vue:385-388). The modal panel is also a `<nav>` and gets no attributes (source: pkg:src/components/MNavigationRail.vue:537).
- Items are buttons, or links with `to` (then vue-router adds `aria-current` for the active route); there is no selected state otherwise, and no arrow-key handling (searched the template: no `aria-` or `role` attribute) (inferred from source: pkg:src/components/MNavigationRail.vue:418-426).
- Both the collapsed label and the expanded label are in the DOM of each item (one fades out, the other is clipped), so a screen reader may read a label twice; check with a screen reader before relying on it (inferred from source: pkg:src/components/MNavigationRail.vue:490-515).
- Items set `focus-visible:outline-none` and no replacement ring is added: keyboard focus is not drawn unless your CSS adds it (inferred from source: pkg:src/components/MNavigationRail.vue:423).
- The modal panel has no `role="dialog"`, no `aria-modal` and no focus trap, only Escape and the scrim; focus is not moved into it (inferred from source: pkg:src/components/MNavigationRail.vue:532-550).
- Name the menu button you put in `#fab` (`MIconButton.label`) and mirror its state with `aria-expanded` yourself.

## SSR / Nuxt

The inline rail renders on the server. The expanded width cannot be measured there, so the server renders the 220px minimum and the real width is set after mount (inferred from source: pkg:src/components/MNavigationRail.vue:114-115; pkg:src/components/MNavigationRail.vue:123-128). A modal rail whose `expanded` is `true` on first render puts its panel in a `<Teleport to="body">`, which a Nuxt server render does not place; open it after mount (inferred from source: pkg:src/components/MNavigationRail.vue:532-535). Auto-imported as `<MNavigationRail>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MNavigationRail } from '@m3ui-vue/m3ui-vue'

const items = [
  { value: 'home', label: 'Start', icon: 'home' },
  { value: 'orders', label: 'Zamówienia', icon: 'receipt_long' },
  { value: 'settings', label: 'Ustawienia', icon: 'settings' },
]
const active = ref('home')
</script>

<template>
  <div class="h-dvh">
    <MNavigationRail v-model="active" :items="items" aria-label="Główna nawigacja" />
  </div>
</template>
```

### Typical: expandable rail with a menu button and a badge

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MIconButton, MNavigationRail } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ openOrders: number }>()

const active = ref('orders')
const wide = ref(false)
const items = computed(() => [
  { value: 'orders', label: 'Zamówienia', icon: 'receipt_long', badge: props.openOrders || undefined },
  { value: 'products', label: 'Produkty', icon: 'inventory_2' },
  { value: 'locations', label: 'Lokalizacje', icon: 'warehouse' },
  { value: 'reports', label: 'Raporty', icon: 'monitoring', disabled: true },
])
</script>

<template>
  <div class="flex h-dvh">
    <MNavigationRail v-model="active" v-model:expanded="wide" :items="items" aria-label="Panel kierownika">
      <template #fab>
        <MIconButton icon="menu" :label="wide ? 'Zwiń menu' : 'Rozwiń menu'" @click="wide = !wide" />
      </template>
    </MNavigationRail>
    <main class="min-w-0 flex-1 overflow-y-auto p-6 text-body-large text-on-surface">{{ active }}</main>
  </div>
</template>
```

### Advanced: modal rail that slides in over the content

```vue
<script setup lang="ts">
import { MFab, MNavigationRail, MTopAppBar } from '@m3ui-vue/m3ui-vue'
import { ref } from 'vue'

const open = ref(false)
const active = ref('picking')
const items = [
  { value: 'picking', label: 'Zbieranie', icon: 'shopping_basket' },
  { value: 'packing', label: 'Pakowanie', icon: 'package_2' },
  { value: 'tasks', label: 'Zadania', icon: 'task_alt' },
]
</script>

<template>
  <!-- no rail on screen; the top bar's menu button opens it, a scrim click, Escape, a swipe or a pick closes it -->
  <MTopAppBar title="Magazyn" navigation-icon="menu" navigation-label="Otwórz menu" @navigation="open = true" />
  <MNavigationRail
    v-model="active"
    v-model:expanded="open"
    modal
    hide-on-collapse
    :items="items"
  >
    <template #fab>
      <MFab icon="add" label="Nowe zadanie" />
    </template>
  </MNavigationRail>
</template>
```

### Scenario: admin layout, rail on wide windows (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const route = useRoute()
const { widthClass } = useM3WindowSizeClass()
const wide = ref(false)

const items = [
  { value: '/admin/orders', label: 'Zamówienia', icon: 'receipt_long', to: '/admin/orders' },
  { value: '/admin/products', label: 'Produkty', icon: 'inventory_2', to: '/admin/products' },
  { value: '/admin/locations', label: 'Lokalizacje', icon: 'warehouse', to: '/admin/locations' },
]
const active = computed(() => items.find((i) => route.path.startsWith(i.value))?.value ?? '')
</script>

<template>
  <div class="flex h-dvh">
    <MNavigationRail
      v-if="widthClass !== 'compact'"
      :model-value="active"
      v-model:expanded="wide"
      :items="items"
      aria-label="Panel kierownika"
    >
      <template #fab>
        <MIconButton icon="menu" :label="wide ? 'Zwiń menu' : 'Rozwiń menu'" @click="wide = !wide" />
      </template>
    </MNavigationRail>
    <main class="min-w-0 flex-1 overflow-y-auto"><slot /></main>
  </div>
</template>
```

## Pitfalls

- `v-model:expanded` on a non-modal rail does not toggle by itself; flip the model from your own button (source: pkg:src/components/MNavigationRail.vue:63-66; pkg:src/components/MNavigationRail.vue:86-88).
- In `modal` mode `expanded` never widens the inline rail; it opens the panel (source: pkg:src/components/MNavigationRail.vue:69).
- `hideOnCollapse` removes the inline rail, so there is nothing to click until you open it from your own button (source: pkg:src/components/MNavigationRail.vue:386; pkg:src/components/MNavigationRail.vue:57-59).
- Closing the modal panel by picking an item emits two events, `update:modelValue` and `update:expanded`; a link item also navigates (source: pkg:src/components/MNavigationRail.vue:89-93).
- Without a height on the parent the rail collapses to its content height (source: pkg:src/components/MNavigationRail.vue:389).
- Item `badge: 0` hides the badge and any badgeDot on that item: `badge` is checked first (source: pkg:src/components/MNavigationRail.vue:467-472; pkg:src/components/MBadge.vue:37).
- Labels longer than the 360px rail minus the item chrome (272px of text) are cut with an ellipsis; keep labels short (source: pkg:src/components/MNavigationRail.vue:107-115).
- Collapsed rail (80px): the label under the icon is a separate single-line caption fixed at `w-14` (56px), `truncate text-center text-label-medium`, at `top-[42px]` of the 64px row. It never wraps and does not widen the rail, so a long (for example Polish) label such as "Zamowienia klientow" is cut with an ellipsis to roughly 7-8 characters; there is no tooltip. Use short labels, or expand the rail (`expanded`) where the full label (at most 272px, `whitespace-nowrap text-ellipsis`) is shown. The collapsed and expanded labels are two separate elements cross-faded by `railExpanded` (source: pkg:src/components/MNavigationRail.vue:491-515; pkg:src/components/MNavigationRail.vue:107-113).
- The expanded width is the longest label's measured width plus 88px chrome, clamped to 220-360px, and the rail grows with a `transition-[width]`; the item pill hugs its content (not full row width) and is anchored at the start edge, so short labels leave empty space inside the rail (source: pkg:src/components/MNavigationRail.vue:112-115; pkg:src/components/MNavigationRail.vue:457-465).
- Item rows are fixed `h-16` (64px) in both states and the item list is a `flex-1` column (`gap-1 px-3 py-3`) that does not scroll by itself: with many items on a short screen the nav overflows its `h-full` box; give the rail a parent with a height and keep to about 3-7 destinations (source: pkg:src/components/MNavigationRail.vue:410-423).
- The `#fab` header slot is wrapped in a `min-h-10 min-w-14` box in a `px-3 pt-3 pb-2` column; a large or extended FAB grows the wrapper instead of overflowing (source: pkg:src/components/MNavigationRail.vue:403-407).
- `alignment` (`top`, `center`, `bottom`) is `justify-*` on the item column, not on the rail (source: pkg:src/components/MNavigationRail.vue:410-417).
- `class` or `aria-label` on a `modal` plus `hideOnCollapse` rail is dropped, since the inline `<nav>` is not rendered (inferred from source: pkg:src/components/MNavigationRail.vue:386-388).
- The pill and label markup exists twice, for the inline rail and for the modal panel; custom CSS selectors that depend on its structure must cover both (source: pkg:src/components/MNavigationRail.vue:572-625).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/navigation/MNavigationRail.vue
- Site: https://m3ui.dev/components/navigation/mnavigationrail (Markdown: https://m3ui.dev/components/navigation/mnavigationrail.md)
- Example apps that use it: recipes, travel (docs@a6d865f:src/examples/registry.ts).
