---
name: MNavigationSuite
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: { component: "Navigation bar", url: "https://m3.material.io/components/navigation-bar/overview", expressive: true }
since: "0.8.7"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MNavigationSuite }
related: [MShortNavigationBar, MNavigationRail, MNavigationBar, MNavigationDrawer, MFab, MAppLayout, useWindowSizeClass, MListDetail]
keywords: [navigation suite, adaptive navigation, bottom bar, navigation rail, responsive navigation, window size class, nawigacja adaptacyjna, dolny pasek, boczny pasek nawigacji, szyna nawigacji, nawigacja telefon tablet, menu główne aplikacji, ekran magazyniera, zakładki dolne, przełączanie widoków]
sources:
  - "pkg:src/components/MNavigationSuite.vue:34-106"
  - "pkg:src/composables/useWindowSizeClass.ts:10-25"
  - "pkg:src/composables/useWindowSizeClass.ts:50-112"
  - "pkg:src/__tests__/adaptiveLayouts.test.ts:50-85"
  - "pkg:src/__tests__/adaptiveLayouts.test.ts:159-190"
  - "pkg:src/index.ts:182-183"
  - "lib@5999b7c:CHANGELOG.md:775"
  - "lib@5999b7c:CHANGELOG.md:778-779"
  - "lib@5999b7c:CHANGELOG.md:596"
  - "lib@5999b7c:CHANGELOG.md:610"
  - "nuxt:README.md:158-166"
  - "pkg:src/composables/viewportHints.ts:21-52"
  - "pkg:src/composables/viewportHints.ts:71-79"
  - "nuxt:dist/runtime/plugin.js:15-18"
  - "nuxt:dist/module.d.mts:42-55"
  - "nuxt:dist/module.mjs:28-29"
  - "lib@5999b7c:CHANGELOG.md:756"
  - "docs@b784151:src/pages/components/layout/MNavigationSuite.vue"
  - "docs@b784151:src/examples/registry.ts"
  - "https://m3.material.io/components/navigation-bar/overview"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

One navigation for every screen size, after Material 3's `NavigationSuiteScaffold`. You give it destinations and content; it renders a short bottom bar on a phone, the same bar with icons beside labels on a phone in landscape, and a navigation rail on a tablet or wider (source: pkg:src/components/MNavigationSuite.vue:62-69; lib@5999b7c:CHANGELOG.md:775).

## Usage

### When to use

- Responsive phone and tablet shells: three to five top-level destinations that must be reachable with one thumb on a phone and sit in a rail on a tablet.
- Any app shell where the navigation component has to change with the space the shell gets, not with the browser window. It measures itself, so it also adapts inside a column, a dialog or a preview frame (source: pkg:src/components/MNavigationSuite.vue:59-60; pkg:src/composables/useWindowSizeClass.ts:83-104).
- When the content must keep its state (form input, scroll) while the navigation swaps on rotation or resize (source: pkg:src/__tests__/adaptiveLayouts.test.ts:58-75).

### When not to use

- A sidebar with sections, titles and many items, as in the manager's `/admin`: `MNavigationDrawer` inside `MAppLayout`. The suite never renders a drawer (source: pkg:src/components/MNavigationSuite.vue:32).
- Only one fixed navigation, with no adaptation: `MNavigationBar` / `MShortNavigationBar` or `MNavigationRail` directly.
- Navigation between views in a single page region (tabs): `MTabs`.
- More than about five destinations; M3 limits bars and rails to a handful, so group the rest behind one destination (inferred from source: pkg:src/components/MNavigationSuite.vue:20-29).

## Anatomy and variants

- Root: a `div` with `flex overflow-hidden bg-surface`, `flex-col` when a bar is shown and `flex-row` otherwise (a rail, or `none`). It has no height: give it one (`class="h-dvh"`), otherwise the bar does not sit at the bottom (source: pkg:src/components/MNavigationSuite.vue:73-74).
- Content wrapper: a single `relative flex min-h-0 min-w-0 flex-1 flex-col` element holding an `overflow-auto` area with the default slot. It is the same element in every layout, so the content is not remounted when the navigation changes (source: pkg:src/components/MNavigationSuite.vue:86-94).
- `layout` is `auto` by default and resolves to one of five values (source: pkg:src/components/MNavigationSuite.vue:62-67; pkg:src/components/MNavigationSuite.vue:32):

| Resolved layout | When in `auto` | Rendered as |
|---|---|---|
| `bar` | width class compact (under 600px) | `MShortNavigationBar`, `arrangement=equal`, `icon-position=top` |
| `bar-medium` | height class compact (under 480px) and width not compact | `MShortNavigationBar`, `arrangement=centered`, `icon-position=start` |
| `rail` | everything else | `MNavigationRail` (collapsed) |
| `rail-expanded` | only when forced | `MNavigationRail` with `expanded` |
| `none` | only when forced | no navigation, only the content |

- The width and height classes use the androidx breakpoints: width 600 / 840 / 1200 / 1600, height 480 / 900 (source: pkg:src/composables/useWindowSizeClass.ts:10-25; pkg:src/__tests__/adaptiveLayouts.test.ts:36-43).
- The rail is placed before the content, the bar after it (source: pkg:src/components/MNavigationSuite.vue:75-104).
- Items are `NavigationSuiteItem`: `value`, `label`, `icon`, plus optional `badge`, `badgeDot`, `disabled`, `to` (source: pkg:src/components/MNavigationSuite.vue:20-29).

## Behavior

- v-model: `modelValue` is the selected `value` and is required. Picking a destination emits `update:modelValue` from either navigation; the suite holds no selection of its own (source: pkg:src/components/MNavigationSuite.vue:35-36; pkg:src/components/MNavigationSuite.vue:81; pkg:src/__tests__/adaptiveLayouts.test.ts:77-84).
- Size: measured on the component's root element through a `ResizeObserver` (`offsetWidth`/`offsetHeight`), not on the window. Compact width wins over compact height, so a narrow and short element gets the plain `bar` (source: pkg:src/composables/useWindowSizeClass.ts:87-104; pkg:src/components/MNavigationSuite.vue:64-66).
- The default slot receives `{ layout }`, the resolved value, so the content can differ by navigation (for example hide its own title when a rail is shown) (source: pkg:src/components/MNavigationSuite.vue:52-54; pkg:src/__tests__/adaptiveLayouts.test.ts:54).
- `fab` slot: in a rail layout it becomes the rail's header; in a bar layout it floats `absolute right-4 bottom-4` over the content area, above the bar (source: pkg:src/components/MNavigationSuite.vue:83; pkg:src/components/MNavigationSuite.vue:91-93). A regular or extended `MFab` fits the rail header since 0.8.8 (source: lib@5999b7c:CHANGELOG.md:756).
- Links: an item with `to` is rendered as a real link (`RouterLink` when vue-router is installed, a plain `<a href>` otherwise); a click still emits `update:modelValue`. Items without `to` stay buttons; a disabled item is not selectable (source: pkg:src/__tests__/adaptiveLayouts.test.ts:166-189; lib@5999b7c:CHANGELOG.md:778-779).
- Keyboard, focus and the pill indicator belong to the inner `MShortNavigationBar` and `MNavigationRail`; see their cards (inferred from source: pkg:src/components/MNavigationSuite.vue:75-104).

## Styling

- The root only sets `bg-surface`; the bar and the rail bring their own container colours and indicator (source: pkg:src/components/MNavigationSuite.vue:73).
- Add `class` on the root for height and colour (`h-dvh bg-surface text-on-surface`); attributes fall through to the single root element (inferred from source: pkg:src/components/MNavigationSuite.vue:72-73).
- Sizes of the bar (height) and the rail (width) are fixed by those components; there is no prop on the suite to change them. Use `layout` to pick another one, not CSS overrides.
- Do not add `overflow` or `height` classes meant for the content area: it is internal. Put your own scrolling container inside the slot when you need sticky headers.

## Accessibility

- Roles, labels, `aria-current` and the touch targets come from `MShortNavigationBar` and `MNavigationRail`; the suite adds no ARIA of its own (inferred from source: pkg:src/components/MNavigationSuite.vue:72-105).
- Item labels are always visible (`label` is required in `NavigationSuiteItem`), including in the bar, which satisfies M3's rule that destinations have text labels (source: pkg:src/components/MNavigationSuite.vue:20-23).
- Badges: use `badge` (a count) or `badgeDot`; do not rely on colour alone for state (source: pkg:src/components/MNavigationSuite.vue:24-25).
- The `fab` slot content must carry its own accessible name (`MFab.label`, or `aria-label` for an icon-only one).

## SSR / Nuxt

- Auto-imported as `<MNavigationSuite>`. Types `NavigationSuiteItem` and `NavigationSuiteLayout` come from `@m3ui-vue/m3ui-vue` (source: pkg:src/index.ts:182-183).
- The server has no window. It renders for the viewport in `initialState`: the `m3-viewport` cookie (any visit after the first), the viewport client hints (only with `viewportHints`), or on a first visit a size standing for the kind of device (phone 412x915, tablet 820x1180, desktop 1280x800, from `Sec-CH-UA-Mobile` and the user agent). With none of those it renders for width 0, which is compact: the bar. While hydrating, the first client frame uses the same size, and the real size is measured after mount (source: pkg:src/composables/useWindowSizeClass.ts:53-59; pkg:src/composables/useWindowSizeClass.ts:83-104; pkg:src/composables/viewportHints.ts:21-52; pkg:src/composables/viewportHints.ts:71-79; nuxt:dist/runtime/plugin.js:15-18; lib@5999b7c:CHANGELOG.md:610).
- The Nuxt module option `cookies` (default `true`) keeps the window size in the `m3-viewport` cookie, so from the second visit the server renders for the real screen. On a first visit it uses the device-kind guess above; `viewportHints` (default `false`, needs `cookies`) additionally makes Chromium send the exact size on the first visit, at the cost of one repeated request (source: nuxt:dist/module.d.mts:42-55; nuxt:dist/module.mjs:28-29; nuxt:README.md:158-166; lib@5999b7c:CHANGELOG.md:596).
- The guess is only a guess: a tablet in a narrow window, or a device the user agent does not identify, can still be corrected once the page is interactive. Do not branch on `layout` in a way that changes layout height, to avoid a visible jump.
- Set `layout` to a fixed value when the screen always uses one navigation; the result is then the same on the server and the client (inferred from source: pkg:src/components/MNavigationSuite.vue:62-63).

## Examples

### Minimal: three destinations

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MNavigationSuite } from '@m3ui-vue/m3ui-vue'

const current = ref<string | number>('home')
const items = [
  { value: 'home', label: 'Start', icon: 'home' },
  { value: 'search', label: 'Szukaj', icon: 'search' },
  { value: 'settings', label: 'Ustawienia', icon: 'settings' },
]
</script>

<template>
  <MNavigationSuite v-model="current" :items="items" class="h-dvh">
    <p class="p-4 text-body-large">Widok: {{ current }}</p>
  </MNavigationSuite>
</template>
```

### Typical: badge, disabled item and a content that reads the layout

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MNavigationSuite } from '@m3ui-vue/m3ui-vue'

const current = ref<string | number>('pick')
const items = [
  { value: 'pick', label: 'Zbieranie', icon: 'shopping_basket', badge: 3 },
  { value: 'pack', label: 'Pakowanie', icon: 'package_2', badgeDot: true },
  { value: 'scan', label: 'Skaner', icon: 'barcode_scanner' },
  { value: 'reports', label: 'Raporty', icon: 'monitoring', disabled: true },
]
</script>

<template>
  <MNavigationSuite v-model="current" :items="items" class="h-dvh">
    <template #default="{ layout }">
      <div class="p-4">
        <h1 class="text-title-large">{{ items.find((i) => i.value === current)?.label }}</h1>
        <p class="text-body-medium text-on-surface-variant">Nawigacja: {{ layout }}</p>
      </div>
    </template>
  </MNavigationSuite>
</template>
```

### Advanced: forced layout, FAB and links

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MNavigationSuite, MFab } from '@m3ui-vue/m3ui-vue'

const current = ref<string | number>('inbox')
const forced = ref<'auto' | 'bar' | 'bar-medium' | 'rail' | 'rail-expanded' | 'none'>('auto')
const compactMode = ref(false)
// Force the plain bar for a screen that is always held in one hand
const layout = computed(() => (compactMode.value ? 'bar' : forced.value))

const items = [
  { value: 'inbox', label: 'Skrzynka', icon: 'inbox', to: '/inbox' },
  { value: 'sent', label: 'Wysłane', icon: 'send', to: '/sent' },
]
</script>

<template>
  <MNavigationSuite v-model="current" :items="items" :layout="layout" class="h-dvh">
    <template #fab>
      <MFab icon="edit" label="Nowa wiadomość" />
    </template>
    <div class="p-4">Treść zachowuje stan przy zmianie nawigacji.</div>
  </MNavigationSuite>
</template>
```

### Scenario: worker shell driven by the route

```vue
<!-- nuxt -->
<script setup lang="ts">
const route = useRoute()

const items = [
  { value: '/pick', label: 'Zbieranie', icon: 'shopping_basket', to: '/pick' },
  { value: '/pack', label: 'Pakowanie', icon: 'package_2', to: '/pack' },
  { value: '/scan', label: 'Skaner', icon: 'barcode_scanner', to: '/scan' },
]

// The route is the single source of truth; `to` navigates, v-model only reports
const current = computed(() => items.find((i) => route.path.startsWith(i.value))?.value ?? '')
</script>

<template>
  <MNavigationSuite :model-value="current" :items="items" class="h-dvh">
    <slot />
  </MNavigationSuite>
</template>
```

The paths are illustrative; use the real routes of the worker interface.

## Pitfalls

- No default height: without `class="h-dvh"` (or an ancestor height) the bar is not at the bottom and the content does not scroll on its own (source: pkg:src/components/MNavigationSuite.vue:74).
- The height class is measured from the root's own `offsetHeight`. A root with no height is as tall as its content, so a short page (under 480px) on a wide element resolves to `bar-medium` (the landscape-phone bar) instead of a rail, and a tall one flips back. Always give the root a height (source: pkg:src/composables/useWindowSizeClass.ts:91-92; pkg:src/components/MNavigationSuite.vue:59-60; pkg:src/components/MNavigationSuite.vue:64-66).
- `class` and attributes fall through to the root `<div>`, which is `overflow-hidden`; the `fab` slot in bar layouts sits inside the relative content wrapper, so it is clipped by it and does not overlap the bar itself (source: pkg:src/components/MNavigationSuite.vue:73; pkg:src/components/MNavigationSuite.vue:87-94).
- `modelValue` is required and must be one of the `items[].value`; with `to` items, update it yourself or derive it from the route, because the suite does not read the router (source: pkg:src/components/MNavigationSuite.vue:35-36; pkg:src/__tests__/adaptiveLayouts.test.ts:166-177).
- It adapts to its own size, not the window: placed in a narrow column on a desktop it shows the bar, and in a tall wide dialog on a phone in landscape it shows a rail (source: pkg:src/composables/useWindowSizeClass.ts:83-104).
- `auto` never gives the expanded rail or a drawer; use `layout="rail-expanded"` or `MNavigationDrawer` explicitly (source: pkg:src/components/MNavigationSuite.vue:62-67).
- First visit without the viewport cookie or client hints: the server renders for a guessed device size and the layout may switch once the page is interactive (see SSR / Nuxt); with `cookies: false` or an unrecognised request it renders compact. Before 1.0.2 the first client frame did not match the server HTML and content could vanish until a resize; keep the library at 1.0.2 or newer (source: lib@5999b7c:CHANGELOG.md:610).
- A `fab` in bar layouts is absolutely positioned over the content; it can cover the last list row, so leave bottom padding (about 96px) in scrolling content (inferred from source: pkg:src/components/MNavigationSuite.vue:91-93).
- `bar-medium` (compact height) is a landscape-phone layout; a worker holding a phone sideways gets the bar with centred, side-by-side icon and label, not a rail (source: pkg:src/components/MNavigationSuite.vue:65; pkg:src/components/MNavigationSuite.vue:100-101).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/layout/MNavigationSuite.vue; site: https://m3ui.dev/components/layout/mnavigationsuite.
- Example apps that use it: `dashboard`, `feed` (source: docs@b784151:src/examples/registry.ts:45; docs@b784151:src/examples/registry.ts:81).
