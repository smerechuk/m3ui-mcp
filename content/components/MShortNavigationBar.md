---
name: MShortNavigationBar
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3: { component: "Navigation bar", url: "https://m3.material.io/components/navigation-bar/overview", expressive: true }
since: "0.8.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MShortNavigationBar }
related: [MNavigationBar, MNavigationRail, MNavigationSuite, MNavigationDrawer, MBadge, MTabs, MBottomAppBar]
keywords: [short navigation bar, bottom navigation, expressive navigation bar, 64dp bar, centered navigation, landscape navigation, icon beside label, disabled item, link items, nawigacja dolna, krótki pasek nawigacji, pasek nawigacji, nawigacja pozioma, wyłączona pozycja, linki w nawigacji, dolna nawigacja ekspresyjna]
sources:
  - "pkg:src/components/MShortNavigationBar.vue:1-147"
  - "pkg:src/composables/_useItemLink.ts:1-19"
  - "pkg:src/__tests__/MShortNavigationBar.test.ts:10-25"
  - "pkg:src/components/MNavigationBar.vue:28-64"
  - "pkg:src/components/MBadge.vue:37"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md:775"
  - "lib@5999b7c:CHANGELOG.md:778-779"
  - "lib@5999b7c:CHANGELOG.md:907"
  - "docs@b784151:src/pages/components/navigation/MShortNavigationBar.vue"
  - "docs@b784151:src/examples/registry.ts"
  - "https://m3.material.io/components/navigation-bar/overview"
verified: { by: "B4", at: "2026-11-26", method: "test-read" }
---

## Summary

M3 Expressive's shorter navigation bar: 64px instead of the classic 80px, a separate component rather than a size variant,
with link items, disabled items, a centred arrangement for wider screens and an icon-beside-label layout
(source: pkg:src/components/MShortNavigationBar.vue:2-5; lib@5999b7c:CHANGELOG.md:907).

## Usage

### When to use

- The bottom navigation of a phone app (compact width), especially when the items are routes and should be real links, or when a section may be unavailable (`disabled`).
- A compact-height or medium window (landscape phone, foldable, small tablet): `arrangement="centered"` with `iconPosition="start"` (source: pkg:src/components/MShortNavigationBar.vue:31-49; docs@b784151:src/pages/components/navigation/MShortNavigationBar.vue).
- Inside `MNavigationSuite`, which uses this bar at compact width and picks the layout for you (source: lib@5999b7c:CHANGELOG.md:775).

### When not to use

- The classic 80px bar: `MNavigationBar` (simpler; no links or disabled items).
- Large windows: `MNavigationRail` or a drawer. Actions rather than destinations: `MBottomAppBar`.
- More than five or six destinations: the equal split leaves little room per item; use a drawer.

## Anatomy and variants

- Root `<nav>`: `h-16` (64px), `w-full`, `bg-surface-container`, a top `border-outline-variant` border and `shadow-elevation-2` (source: pkg:src/components/MShortNavigationBar.vue:91-94).
- Item (`ShortNavBarItem`): `value`, `label`, `icon`, optional `badge` (count) and badgeDot, `disabled`, and `to` (a router location or a URL string) (source: pkg:src/components/MShortNavigationBar.vue:13-23).
- `iconPosition="top"` (default): a 56px-wide, 32px-high pill with the icon above a separate `label-medium` label, like `MNavigationBar`, but its pill is 56px wide where `MNavigationBar`'s is 64px (source: pkg:src/components/MShortNavigationBar.vue:104-124; pkg:src/components/MShortNavigationBar.vue:64-70).
- `iconPosition="start"`: one 40px-high pill with `px-4` containing icon and label side by side; the selected label then uses the icon's colour (`on-secondary-container`), not the `secondary` label colour of the top layout (source: pkg:src/components/MShortNavigationBar.vue:126-144; lib@5999b7c:CHANGELOG.md:907).
- `arrangement="equal"` (default): items fill the bar edge to edge. `arrangement="centered"`: items are grouped toward the middle with side padding of `(100 - 10 x (n + 3)) / 2` percent per side: 3 items 20%, 4 items 15%, 5 items 10%, 6 items 5%, 7 or more 0 (source: pkg:src/components/MShortNavigationBar.vue:81-87; lib@5999b7c:CHANGELOG.md:907).
- Disabled item: not selectable, icon and label at 38% of the unselected colour (also when selected), no hover, `cursor-not-allowed` (source: pkg:src/components/MShortNavigationBar.vue:61-79; pkg:src/__tests__/MShortNavigationBar.test.ts:11-24).

## Behavior

- `v-model` holds the selected `value`. A click on an enabled item emits `update:modelValue` with its value; a disabled item emits nothing even if the click reaches it (source: pkg:src/components/MShortNavigationBar.vue:102; pkg:src/__tests__/MShortNavigationBar.test.ts:20-23).
- An item with `to` becomes a link: a `RouterLink` when vue-router is installed in the app (detected through the global `RouterLink` component), otherwise a plain `<a>` whose `href` is the `to` string. Items without `to`, and disabled items, stay `<button>` elements (a disabled item is a disabled button) (source: pkg:src/composables/_useItemLink.ts:6-18; lib@5999b7c:CHANGELOG.md:778).
- Clicking a link item still updates `v-model`, so the model can follow the selection even though the router performs the navigation (source: lib@5999b7c:CHANGELOG.md:778; pkg:src/components/MShortNavigationBar.vue:102).
- A `to` that is a location object, used without vue-router, produces an `<a>` with no `href`, which is not a working link (inferred from source: pkg:src/composables/_useItemLink.ts:17).
- With `to`, the active state of the pill still comes from `v-model`, not from the route: keep them in sync (inferred from source: pkg:src/components/MShortNavigationBar.vue:64-70).
- The pill width change on select is a 200 ms CSS transition (source: pkg:src/components/MShortNavigationBar.vue:107).

## Styling

- Colours are fixed roles as in `MNavigationBar`; the bar has no `color` prop. Attributes fall through to the root `<nav>` (inferred from source: pkg:src/components/MShortNavigationBar.vue:91-94).
- In `centered` mode the side padding is an inline style in percent of the bar's width, so a wide window leaves the group in the middle; combine with `iconPosition="start"` to avoid cramped labels (source: pkg:src/components/MShortNavigationBar.vue:93; lib@5999b7c:CHANGELOG.md:907).
- Heights are tokens; there is no 80px option here (source: lib@5999b7c:CHANGELOG.md:907).

## Accessibility

- A `<nav>` landmark with no name: pass `aria-label` through attributes (source: pkg:src/components/MShortNavigationBar.vue:91).
- Items are buttons, or links when `to` is set. A `RouterLink` item gets `aria-current` from vue-router when its route is active; button items, and every item without vue-router, carry no selected state for assistive technology (source: pkg:src/composables/_useItemLink.ts:6-11) (inferred from source: pkg:src/components/MShortNavigationBar.vue:99-103).
- Disabled items are real `disabled` buttons, so they leave the tab order (source: pkg:src/composables/_useItemLink.ts:15).
- Every item has `focus-visible:outline-none` and the template adds no replacement ring, so keyboard focus is not drawn on the item unless your CSS adds one (inferred from source: pkg:src/components/MShortNavigationBar.vue:100).
- Disabled text is the unselected colour at 38%, which by design is below normal contrast; do not use `disabled` for information the user must read (source: pkg:src/components/MShortNavigationBar.vue:61-63).

## SSR / Nuxt

Pure render of its props; the router detection runs in setup with the component instance, the same on both sides, so link items hydrate consistently (inferred from source: pkg:src/composables/_useItemLink.ts:12-13). Auto-imported as `<MShortNavigationBar>`. In a Nuxt app vue-router is installed, so link items render a `RouterLink`, not a `NuxtLink` (inferred from source: pkg:src/composables/_useItemLink.ts:13-16).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MShortNavigationBar } from '@m3ui-vue/m3ui-vue'

const items = [
  { value: 'home', label: 'Start', icon: 'home' },
  { value: 'orders', label: 'Zamówienia', icon: 'receipt_long' },
  { value: 'tasks', label: 'Zadania', icon: 'task_alt' },
]
const active = ref('home')
</script>

<template>
  <MShortNavigationBar v-model="active" :items="items" aria-label="Główna nawigacja" />
</template>
```

### Typical: link items, a badge and a disabled section

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { MShortNavigationBar } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ openTasks: number; countingAllowed: boolean }>()
const route = useRoute()

const items = computed(() => [
  { value: '/picking', label: 'Zbieranie', icon: 'shopping_basket', to: '/picking' },
  { value: '/packing', label: 'Pakowanie', icon: 'package_2', to: '/packing' },
  { value: '/tasks', label: 'Zadania', icon: 'task_alt', to: '/tasks', badge: props.openTasks || undefined },
  { value: '/counting', label: 'Inwentaryzacja', icon: 'fact_check', to: '/counting', disabled: !props.countingAllowed },
])

// the route decides which item is selected; clicks are real navigations
const active = computed(() => items.value.find((i) => route.path.startsWith(i.value))?.value ?? '')
</script>

<template>
  <MShortNavigationBar :model-value="active" :items="items" aria-label="Główna nawigacja" />
</template>
```

### Advanced: centred layout for a wide or landscape window

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MShortNavigationBar, useWindowSizeClass } from '@m3ui-vue/m3ui-vue'

const { widthClass, heightClass } = useWindowSizeClass()
// compact width: edge to edge, icon on top; medium width or a short window: grouped, icon beside the label
const roomy = computed(() => widthClass.value !== 'compact' || heightClass.value === 'compact')

const items = [
  { value: 'scan', label: 'Skaner', icon: 'qr_code_scanner' },
  { value: 'stock', label: 'Stany', icon: 'inventory' },
  { value: 'history', label: 'Historia', icon: 'history', badgeDot: true },
  { value: 'settings', label: 'Ustawienia', icon: 'settings' },
]
const active = ref('scan')
</script>

<template>
  <MShortNavigationBar
    v-model="active"
    :items="items"
    :arrangement="roomy ? 'centered' : 'equal'"
    :icon-position="roomy ? 'start' : 'top'"
    aria-label="Główna nawigacja"
  />
</template>
```

### Scenario: worker bar in the default layout (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const route = useRoute()
const { widthClass } = useM3WindowSizeClass()

const items = [
  { value: '/picking', label: 'Zbieranie', icon: 'shopping_basket', to: '/picking' },
  { value: '/packing', label: 'Pakowanie', icon: 'package_2', to: '/packing' },
  { value: '/scanner', label: 'Skaner', icon: 'qr_code_scanner', to: '/scanner' },
  { value: '/tasks', label: 'Zadania', icon: 'task_alt', to: '/tasks' },
]
const active = computed(() => items.find((i) => route.path.startsWith(i.value))?.value ?? '')
</script>

<template>
  <!-- the bar is for compact windows; wider ones get a rail from the layout -->
  <MShortNavigationBar
    v-if="widthClass === 'compact'"
    :model-value="active"
    :items="items"
    aria-label="Główna nawigacja"
  />
</template>
```

## Pitfalls

- The selected pill follows `v-model`, not the route; a link item without a matching `v-model` navigates but does not look selected (inferred from source: pkg:src/components/MShortNavigationBar.vue:64-70).
- Without vue-router, `to` must be a string; an object location yields an `<a>` without `href` (inferred from source: pkg:src/composables/_useItemLink.ts:17).
- `badge: 0` shows nothing and also hides the dot: `badge` is checked before badgeDot and `MBadge` renders a count only above 0 (source: pkg:src/components/MShortNavigationBar.vue:110-116; pkg:src/components/MBadge.vue:37).
- `arrangement="centered"` with seven or more items has no side padding and behaves like `equal` (source: pkg:src/components/MShortNavigationBar.vue:85).
- `iconPosition="start"` puts each label next to its icon in one pill; with four or more items on a 360px phone the labels crowd or truncate, so keep it for wider windows (inferred from source: pkg:src/components/MShortNavigationBar.vue:131-143).
- The bar does not position itself or add the bottom safe-area inset; add both in your layout (inferred from source: pkg:src/components/MShortNavigationBar.vue:91).
- It is a different component from `MNavigationBar`, with a different pill width (56 vs 64px) and height (64 vs 80px); swapping one for the other changes the layout (source: pkg:src/components/MShortNavigationBar.vue:64-70; pkg:src/components/MNavigationBar.vue:29; pkg:src/components/MNavigationBar.vue:42).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/navigation/MShortNavigationBar.vue
- Site: https://m3ui.dev/components/navigation/mshortnavigationbar (Markdown: https://m3ui.dev/components/navigation/mshortnavigationbar.md)
- Example apps that use it: flick, music, recipes (docs@b784151:src/examples/registry.ts).
