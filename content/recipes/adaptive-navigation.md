---
id: adaptive-navigation
title: "Adaptive navigation: bar, rail and drawer by window size"
titlePl: "Nawigacja adaptacyjna: pasek, szyna i szuflada według rozmiaru okna"
devices: [phone, tablet, desktop]
components: [MNavigationSuite, MFab, MAppLayout, MTopAppBar, MNavigationDrawer, MNavigationRail]
composables: [useWindowSizeClass]
guidelines: [layout-adaptive, accessibility]
keywords: [navigation, navigation bar, rail, drawer, bottom navigation, adaptive, window size class, layout, app shell, nawigacja, dolny pasek, szyna, szuflada, układ aplikacji, powłoka, menu]
sources:
  - "https://m3.material.io/foundations/layout/applying-layout/window-size-classes"
  - "https://m3.material.io/components/navigation-bar/accessibility"
  - "https://m3.material.io/components/navigation-rail/overview"
  - "https://m3.material.io/components/navigation-drawer/overview"
  - "pkg:src/components/MNavigationSuite.vue:2-13"
  - "pkg:src/components/MNavigationSuite.vue:20-48"
  - "pkg:src/components/MNavigationSuite.vue:59-69"
  - "pkg:src/components/MNavigationSuite.vue:72-106"
  - "pkg:src/components/MNavigationDrawer.vue:39-44"
  - "pkg:src/components/MNavigationDrawer.vue:148-158"
  - "pkg:src/components/MNavigationDrawer.vue:630-646"
  - "pkg:src/components/MAppLayout.vue:2-12"
  - "pkg:src/composables/_useItemLink.ts:1-19"
  - "pkg:src/__tests__/adaptiveLayouts.test.ts"
verified:
  by: "B8"
  at: "2026-11-26"
  method: source-read
---

## When

Use it for the shell of the whole app: the main destinations (3 to 6) that stay visible and switch the top-level screen. Mobile users get a bottom bar on a phone and a rail on a tablet; desktop and admin users get an expanded rail or a persistent drawer next to the content.

Do not use the shell navigation for steps inside one task (wizard recipe) or for filters (tabs, chips). Do not put more than five items in a bar: move the rest into a drawer or an overflow menu.

## Components

- `MNavigationSuite`: one navigation that adapts. `layout="auto"` picks by the component's own size: compact width gives a short bar at the bottom, compact height (a phone in landscape) the bar with icons beside labels, anything else a rail. Slots: default (the content, with the chosen `layout` as slot prop) and `fab`. Items are `{ value, label, icon, badge, badgeDot, disabled, to }`. Give it the app's height (`h-dvh`) (source: pkg:src/components/MNavigationSuite.vue:2-13; pkg:src/components/MNavigationSuite.vue:20-48; pkg:src/components/MNavigationSuite.vue:59-69).
- `layout` can also force `bar`, `bar-medium`, `rail`, `rail-expanded` or `none`; `none` hides the navigation (a full-screen task). The content element is the same in every layout, so it keeps its state when the navigation swaps (source: pkg:src/components/MNavigationSuite.vue:72-106).
- `to` on an item makes it a real link (a `RouterLink` when vue-router is installed), which gives middle-click and `aria-current` (source: pkg:src/composables/_useItemLink.ts:1-19).
- `MNavigationDrawer`: sections of items with badges and children. `modal` (default) is a teleported sheet with a scrim; `:modal="false"` is an inline sidebar that takes part in the layout, and it has width 0 while `modelValue` is false, so pass `true` (source: pkg:src/components/MNavigationDrawer.vue:630-646).
- `MNavigationRail`: used directly when you need the expanded rail or the modal flyout; `MNavigationSuite` embeds it.
- `MAppLayout`: a slot shell (`drawer`, `header`, default, `footer`, `fab`), full viewport height by default (source: pkg:src/components/MAppLayout.vue:2-12).
- `MFab`: the main action, in the suite's `fab` slot.
- `useWindowSizeClass()` (Nuxt: `useM3WindowSizeClass`): when the structure, not only the navigation component, changes.

## M3 guideline

Switch the navigation component by window width: a bottom navigation bar on compact windows, a navigation rail from medium, and a drawer where there is room and the structure is deep or wide (source: https://m3.material.io/foundations/layout/applying-layout/window-size-classes; https://m3.material.io/components/navigation-rail/overview; https://m3.material.io/components/navigation-drawer/overview). Each destination needs an icon and a label, and the active one must not rely on color alone (source: https://m3.material.io/components/navigation-bar/accessibility). `MNavigationSuite` implements the bar-to-rail switch with the same width classes as M3 (600, 840 px). The drawer on wide windows is not part of the suite: choose it yourself with `useWindowSizeClass`.

## Code

### Mobile-first app: suite with router links and a primary FAB (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
// app/layouts/work.vue
const route = useRoute()

const destinations = [
  { value: '/', label: 'Praca', icon: 'task_alt' },
  { value: '/baskets', label: 'Koszyki', icon: 'shopping_basket' },
  { value: '/products', label: 'Produkty', icon: 'inventory_2' },
  { value: '/me', label: 'Ja', icon: 'person' }
].map(item => ({ ...item, to: item.value }))

// Aktywny cel wynika z adresu, nie z osobnego stanu: odświeżenie i „wstecz” działają bez dodatkowej pracy.
const active = computed(() => {
  const match = destinations.find(item => item.value !== '/' && route.path.startsWith(item.value))
  return match?.value ?? '/'
})

// Ekran pełnoekranowy (skaner) chowa nawigację.
const fullscreen = computed(() => route.meta.fullscreen === true)
const { widthClass } = useM3WindowSizeClass()
const wide = computed(() => !['compact', 'medium'].includes(widthClass.value))
const layout = computed(() => fullscreen.value ? 'none' : wide.value ? 'rail-expanded' : 'auto')
</script>

<template>
  <MNavigationSuite :model-value="active" :items="destinations" :layout="layout" class="h-dvh">
    <template v-if="!fullscreen" #fab>
      <MFab to="/scanner" icon="barcode_scanner" :label="widthClass === 'compact' ? 'Skanuj' : undefined" aria-label="Skanuj" color="secondary" />
    </template>
    <slot />
  </MNavigationSuite>
</template>
```

### Admin layout: top bar and modal drawer, rail, then persistent drawer (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
// app/layouts/admin.vue
const route = useRoute()
const { widthClass } = useM3WindowSizeClass()
const drawerOpen = ref(false)

type Mode = 'modal' | 'rail' | 'inline'
const mode = computed<Mode>(() => widthClass.value === 'compact' ? 'modal' : widthClass.value === 'medium' ? 'rail' : 'inline')

const sections = [
  {
    items: [
      { value: '/admin', label: 'Przegląd', icon: 'dashboard', to: '/admin' },
      { value: '/admin/orders', label: 'Zamówienia', icon: 'receipt_long', to: '/admin/orders' },
      { value: '/admin/products', label: 'Produkty', icon: 'inventory_2', to: '/admin/products' }
    ]
  },
  {
    title: 'Ustawienia',
    items: [
      { value: '/admin/statuses', label: 'Statusy', icon: 'label', to: '/admin/statuses' },
      { value: '/admin/team', label: 'Zespół', icon: 'group', to: '/admin/team' }
    ]
  }
]
const railItems = sections.flatMap(section => section.items)

// Najdłuższy pasujący prefiks: /admin/orders/42 podświetla „Zamówienia”, a nie „Przegląd”.
const selected = computed(() => railItems
  .filter(item => route.path === item.value || route.path.startsWith(`${item.value}/`))
  .sort((a, b) => b.value.length - a.value.length)[0]?.value ?? '/admin')

// Zmiana trybu (obrót tabletu) zamyka szufladę modalną.
watch(mode, () => { drawerOpen.value = false })
</script>

<template>
  <MAppLayout>
    <template #drawer>
      <MNavigationDrawer v-if="mode === 'inline'" :model-value="true" :modal="false" :sections="sections" :selected="selected" title="My App" />
      <MNavigationRail v-else-if="mode === 'rail'" :model-value="selected" :items="railItems" />
    </template>

    <template #header>
      <MTopAppBar
        :title="String(route.meta.title ?? 'My App')"
        :navigation-icon="mode === 'modal' ? 'menu' : undefined"
        navigation-label="Otwórz menu"
        @navigation="drawerOpen = true"
      />
    </template>

    <slot />

    <MNavigationDrawer v-if="mode === 'modal'" v-model="drawerOpen" :sections="sections" :selected="selected" title="My App" />
  </MAppLayout>
</template>
```

### Plain Vue: the suite without a router

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MNavigationSuite } from '@m3ui-vue/m3ui-vue'

const tab = ref<string | number>('work')
const items = [
  { value: 'work', label: 'Praca', icon: 'task_alt' },
  { value: 'baskets', label: 'Koszyki', icon: 'shopping_basket', badge: 3 },
  { value: 'me', label: 'Ja', icon: 'person' }
]
</script>

<template>
  <MNavigationSuite v-model="tab" :items="items" class="h-dvh">
    <p class="p-4 text-body-large text-on-surface">Ekran: {{ tab }}</p>
  </MNavigationSuite>
</template>
```

## Phone

The suite shows the 64 px short bar at the bottom with three to five destinations and the FAB floating above it at the bottom end (`absolute right-4 bottom-4`) (source: pkg:src/components/MNavigationSuite.vue:72-106). On a phone held in landscape the height is compact, so the bar becomes the "bar-medium" arrangement with icons beside labels and takes less height. Hide the bar when the on-screen keyboard is open (`layout="none"`), or it eats a quarter of a landscape screen. Fullscreen task views (such as camera/scanner or focus modes) should also use `layout="none"`.

## Wide window

At 600 px and wider the suite shows a rail. From 840 px prefer `rail-expanded` (labels beside icons) when the labels are long, as the first example does; the rail alone is 80 px wide and truncates "Pakowanie" in the library version tested (see the CSS note in the Pitfalls). For an admin or back-office layout with more than six destinations or grouped ones, use the inline `MNavigationDrawer` from 840 px, with sections and a title, and a rail in the 600 to 839 px band. Keep the same order of destinations in all three components so muscle memory carries over.

## Pitfalls

- `MNavigationSuite` has no default height. Without `h-dvh` (or a parent with a height) the bar does not sit at the bottom and the content does not scroll (source: pkg:src/components/MNavigationSuite.vue:2-13).
- The suite classifies its own box. A suite inside a column narrower than 600 px shows a bar even on a desktop (source: pkg:src/components/MNavigationSuite.vue:59-69).
- Without a known window size the server renders compact. With the Nuxt module the `cookies` option (default on) stores the size so the first paint is correct; otherwise a desktop sees the phone layout flash (see the `ssr-and-hydration` Nuxt page).
- An inline `MNavigationDrawer` has width 0 while `modelValue` is false. For a persistent sidebar pass `:model-value="true"` (source: pkg:src/components/MNavigationDrawer.vue:630-646). Selecting an item closes only the modal variant (source: pkg:src/components/MNavigationDrawer.vue:148-158).
- `MNavigationDrawer` takes `selected` as a separate prop and emits `select`; it is not a `v-model` selection like the bar and rail (`v-model` is its open state).
- The `MTopAppBar` navigation button is labelled "Menu" by default; set `navigation-label` when the icon is a back arrow, and do not render the icon at all when the drawer is persistent.
- The tested library version (1.6.0) draws the rail label at the indicator width (56 px) and truncates long labels; if needed, patch it temporarily in CSS (`nav a > span.w-14.truncate`) and remove the workaround after upgrading. Check this on update, and test longer labels at 600 to 839 px.
- Do not use `useDevice().isMobile` to choose the navigation: it is a separate 768 px rule and disagrees with the size classes in the 600 to 840 px band.
