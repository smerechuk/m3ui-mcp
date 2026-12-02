---
name: MNavigationBar
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3: { component: "Navigation bar", url: "https://m3.material.io/components/navigation-bar/overview", expressive: true }
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MNavigationBar }
related: [MShortNavigationBar, MNavigationRail, MNavigationDrawer, MNavigationSuite, MTabs, MBadge, MBottomAppBar]
keywords: [navigation bar, bottom navigation, bottom nav, tab bar, mobile navigation, pill indicator, badge, destinations, nawigacja dolna, pasek nawigacji, dolna nawigacja, zakładki dolne, sekcje aplikacji, plakietka, wskaźnik aktywnej pozycji]
sources:
  - "pkg:src/components/MNavigationBar.vue:1-64"
  - "pkg:src/components/MShortNavigationBar.vue:13-23"
  - "pkg:src/index.ts:325"
  - "pkg:src/components/MBadge.vue:37"
  - "pkg:src/components/MBottomAppBar.vue:162"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md:907"
  - "lib@5999b7c:CHANGELOG.md:921-922"
  - "docs@b784151:src/pages/components/navigation/MNavigationBar.vue"
  - "docs@b784151:src/examples/registry.ts"
  - "https://m3.material.io/components/navigation-bar/overview"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

The classic M3 bottom navigation bar for phones: an 80px bar with up to a handful of destinations, each an icon in a pill
over a label, with count or dot badges, controlled by `v-model` (source: pkg:src/components/MNavigationBar.vue:2-5).

## Usage

### When to use

- Switching between three to five top-level sections of a phone app, always visible (for example home, orders, scanning, and tasks) (https://m3.material.io/components/navigation-bar/overview).
- When a selected value (not a URL) is the source of truth, and a simple bar is enough.

### When not to use

- Items that must be real links, disabled items, or the Expressive 64px bar: use `MShortNavigationBar` (it has `to`, `disabled`, `arrangement`, `iconPosition`; `MNavigationBar` has none of them) (source: pkg:src/components/MShortNavigationBar.vue:13-23; pkg:src/components/MNavigationBar.vue:10-16).
- Medium and wider windows: a rail or drawer (`MNavigationRail`, `MNavigationDrawer`), or `MNavigationSuite`, which switches between bar and rail for you.
- Contextual actions rather than destinations: `MBottomAppBar`. Switching views inside one screen: `MTabs`.

## Anatomy and variants

- Root `<nav>`: `h-20` (80px), `w-full`, `bg-surface-container`, a top `border-outline-variant` border and `shadow-elevation-2`, items `justify-around` (source: pkg:src/components/MNavigationBar.vue:29).
- One `<button type="button">` per item filling an equal share (`flex-1`), icon pill above a `label-medium` label (source: pkg:src/components/MNavigationBar.vue:30-62).
- Item (`NavBarItem`, a type exported from the package): `value`, `label`, `icon` (a Material Symbols name), optional `badge` (a number shown as a count) and badgeDot field (a dot). `badge` wins when both are given (source: pkg:src/components/MNavigationBar.vue:10-16; pkg:src/components/MNavigationBar.vue:46-52).
- Selected: a 64px-wide pill on `secondary-container` with `on-secondary-container` icon and a `secondary` label. Unselected: the pill has width 0 and grows to 64px with an 8% `on-surface` layer on hover, with an `on-surface-variant` icon and label (source: pkg:src/components/MNavigationBar.vue:38-60; lib@5999b7c:CHANGELOG.md:921).
- No `disabled` item and no `to` link: items are only selectable buttons (source: pkg:src/components/MNavigationBar.vue:10-16).

## Behavior

- `v-model` holds the selected item's `value` (a string or number). Clicking any item, including the selected one, emits `update:modelValue` with its value; the component keeps no state of its own (source: pkg:src/components/MNavigationBar.vue:18-25; pkg:src/components/MNavigationBar.vue:35).
- Navigation is yours: watch the model and push the route, or derive the model from the current route. The bar never navigates (source: pkg:src/components/MNavigationBar.vue:35).
- Selection changes animate the pill's width with a 200 ms CSS transition (source: pkg:src/components/MNavigationBar.vue:39).
- The bar does not position itself and ignores the safe area: put it at the bottom of a flex column, or `fixed bottom-0`, and add the inset yourself (inferred from source: pkg:src/components/MNavigationBar.vue:29); `MBottomAppBar` does add it (source: pkg:src/components/MBottomAppBar.vue:162).

## Styling

- Colours are fixed roles (container, secondary container, on-surface variants); the bar takes no `color` prop. Override only through the theme tokens (palette, dark mode), not with classes on the pill (source: pkg:src/components/MNavigationBar.vue:29-60).
- `class`, `style` and other attributes land on the root `<nav>` (single root) (inferred from source: pkg:src/components/MNavigationBar.vue:29).
- Heights and pill sizes are tokens (80px bar, 64x32 pill); the Expressive 64px bar is a separate component, not a prop here (source: lib@5999b7c:CHANGELOG.md:907).
- Keep three to five items: the equal split gives each item `1/n` of the width and a long label is not truncated (the label span has no `truncate`), so six items on a 360px phone wrap or crowd (inferred from source: pkg:src/components/MNavigationBar.vue:34; pkg:src/components/MNavigationBar.vue:56-61).

## Accessibility

- A `<nav>` landmark, but without a name: pass `aria-label` through attributes ("Główna nawigacja") (source: pkg:src/components/MNavigationBar.vue:29).
- The items are `<button>` elements without `aria-current`, `aria-selected` or any role, so assistive technology does not learn which destination is active; reflect it in the page title or a visible heading (searched the template: none; inferred from source: pkg:src/components/MNavigationBar.vue:30-62).
- Every item is a Tab stop and there is no arrow-key handling (inferred from source: pkg:src/components/MNavigationBar.vue:30-35).
- The buttons set `focus-visible:outline-none` and the template adds no other focus ring, so keyboard focus is not visible on the item unless your CSS adds one (inferred from source: pkg:src/components/MNavigationBar.vue:34).
- A badge is a visual count only; the item's accessible name is its label. If the count matters, put it in the label or announce it elsewhere (inferred from source: pkg:src/components/MNavigationBar.vue:46-61).
- Touch target: each item spans the bar's full 80px height and an equal share of its width (source: pkg:src/components/MNavigationBar.vue:34).

## SSR / Nuxt

A pure render of its props, identical on server and client; nothing touches `window`. Auto-imported as `<MNavigationBar>`; the `NavBarItem` type is exported from `@m3ui-vue/m3ui-vue` although the generated `api.json` type list omits it (source: pkg:src/index.ts:325; pkg:src/components/MNavigationBar.vue:7-25).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MNavigationBar } from '@m3ui-vue/m3ui-vue'

const items = [
  { value: 'home', label: 'Start', icon: 'home' },
  { value: 'orders', label: 'Zamówienia', icon: 'receipt_long' },
  { value: 'tasks', label: 'Zadania', icon: 'task_alt' },
]
const active = ref('home')
</script>

<template>
  <MNavigationBar v-model="active" :items="items" aria-label="Główna nawigacja" />
</template>
```

### Typical: badges and routing

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { MNavigationBar } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ pendingOrders: number; hasAlerts: boolean }>()
const route = useRoute()
const router = useRouter()

const items = computed(() => [
  { value: '/picking', label: 'Zbieranie', icon: 'shopping_basket', badge: props.pendingOrders || undefined },
  { value: '/packing', label: 'Pakowanie', icon: 'inventory_2' },
  { value: '/tasks', label: 'Zadania', icon: 'task_alt', badgeDot: props.hasAlerts },
])

// the route is the source of truth; the bar only reports clicks
const active = computed(() => items.value.find((i) => route.path.startsWith(String(i.value)))?.value ?? '')
</script>

<template>
  <MNavigationBar
    :model-value="active"
    :items="items"
    aria-label="Główna nawigacja"
    @update:model-value="router.push(String($event))"
  />
</template>
```

### Advanced: app shell with a bottom bar and the safe area

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MNavigationBar } from '@m3ui-vue/m3ui-vue'

const items = [
  { value: 'scan', label: 'Skaner', icon: 'qr_code_scanner' },
  { value: 'stock', label: 'Stany', icon: 'inventory' },
  { value: 'history', label: 'Historia', icon: 'history', badge: 3 },
  { value: 'settings', label: 'Ustawienia', icon: 'settings' },
]
const active = ref('scan')
</script>

<template>
  <div class="flex h-dvh flex-col bg-surface">
    <main class="min-h-0 flex-1 overflow-y-auto p-4">
      <p class="text-body-large text-on-surface">Ekran: {{ active }}</p>
    </main>
    <!-- the wrapper adds the home-indicator inset the bar does not handle itself -->
    <div class="bg-surface-container pb-[env(safe-area-inset-bottom)]">
      <MNavigationBar v-model="active" :items="items" aria-label="Główna nawigacja" />
    </div>
  </div>
</template>
```

### Scenario: mobile navigation in the default layout (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const route = useRoute()
const items = [
  { value: '/picking', label: 'Zbieranie', icon: 'shopping_basket' },
  { value: '/packing', label: 'Pakowanie', icon: 'package_2' },
  { value: '/scanner', label: 'Skaner', icon: 'qr_code_scanner' },
  { value: '/tasks', label: 'Zadania', icon: 'task_alt' },
]
const active = computed(() => items.find((i) => route.path.startsWith(String(i.value)))?.value ?? '')
</script>

<template>
  <MNavigationBar
    :model-value="active"
    :items="items"
    aria-label="Główna nawigacja"
    @update:model-value="navigateTo(String($event))"
  />
</template>
```

## Pitfalls

- There is no `to`: items cannot be links, so middle-click and "open in new tab" do not work and the active route is not announced. Use `MShortNavigationBar` when you need links (source: pkg:src/components/MShortNavigationBar.vue:20-22; pkg:src/components/MNavigationBar.vue:10-16).
- `v-model` must match an item `value` exactly; a value that matches none leaves every item unselected (inferred from source: pkg:src/components/MNavigationBar.vue:41; pkg:src/components/MNavigationBar.vue:58).
- `badge: 0` shows nothing (`MBadge` renders a count only above 0) and, because `badge` is checked first, it also suppresses badgeDot on that item; pass `undefined` rather than `0` when you want the dot (source: pkg:src/components/MNavigationBar.vue:46-52; pkg:src/components/MBadge.vue:37).
- The bar is `w-full` with a fixed height: inside a flex row it needs its own width, and on a tablet it spreads a handful of items across the whole width. Switch to a rail from the medium window class up (see the adaptive layout guideline).
- Items without enough label space wrap; keep labels to one short word (inferred from source: pkg:src/components/MNavigationBar.vue:56-61).
- Do not rely on the hover growth of the pill on touch devices; the selected pill is the only visible state there (inferred from source: pkg:src/components/MNavigationBar.vue:43).
- The root `<nav>` receives `class` and attrs (no `inheritAttrs: false`). Buttons are `flex-1` without `min-w-0` and the label span has no `truncate`, so a long unbreakable word widens its own button instead of being ellipsised; there is no safe-area padding, and the hover pill (`group-hover:w-16`) shows on inactive items (source: pkg:src/components/MNavigationBar.vue:29-61).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/navigation/MNavigationBar.vue
- Site: https://m3ui.dev/components/navigation/mnavigationbar (Markdown: https://m3ui.dev/components/navigation/mnavigationbar.md)
- Example apps that use it: travel (docs@b784151:src/examples/registry.ts).
