---
name: MAppLayout
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MAppLayout }
related: [MNavigationDrawer, MTopAppBar, MFab, MAbsolute, MNavigationSuite, MFooter]
keywords: [app shell, layout, app layout, sidebar layout, admin layout, drawer header content footer, page shell, dashboard layout, szkielet aplikacji, układ strony, panel administracyjny, pasek boczny, nagłówek, stopka, układ z menu bocznym]
sources:
  - "pkg:src/components/MAppLayout.vue"
  - "pkg:src/components/MTopAppBar.vue:57-58"
  - "pkg:src/components/MTopAppBar.vue:192-194"
  - "lib@5999b7c:CHANGELOG.md:1347"
  - "lib@5999b7c:CHANGELOG.md:1362"
  - "lib@5999b7c:CHANGELOG.md:1433"
  - "docs@b784151:src/pages/components/layout/MAppLayout.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A plain flex shell for a whole screen: an optional drawer beside a column made of an optional header, a scrolling content area, an optional footer and a slot for floating elements. It carries no logic and no breakpoints (source: pkg:src/components/MAppLayout.vue:2-10; pkg:src/components/MAppLayout.vue:26-52).

## Usage

### When to use

- The frame of desktop admin or back-office screens: a sidebar (`MNavigationDrawer` with `MNavigationDrawer.modal=false`), a top bar and a content area that scrolls on its own.
- Any screen where only the middle must scroll and the top bar and the footer must stay in place.
- Embedding the same shell inside a card, a dialog or a preview frame with `height="100%"` (source: pkg:src/components/MAppLayout.vue:14).

### When not to use

- Navigation that must change shape with the window (bar on a phone, rail on a tablet): `MNavigationSuite`. `MAppLayout` never swaps anything by size.
- A list with a detail pane: `MListDetail`. A main area with a side panel: `MSupportingPane`. Two freely resizable panes: `MSplitter`.
- A footer that belongs to the content of a page (links, legal text): `MFooter` inside the page, not the `footer` slot.
- Narrow phone screens that do not need a permanent sidebar: a top bar and a bottom navigation bar are enough (`MTopAppBar`, `MNavigationSuite`).

## Anatomy and variants

- Root: a `div` with `flex w-full overflow-hidden bg-surface text-on-surface` and an inline `height` (source: pkg:src/components/MAppLayout.vue:20-26).
- `drawer` slot: rendered in an `<aside class="shrink-0">` only when the slot is given; the width is whatever the slotted component has (source: pkg:src/components/MAppLayout.vue:28-30).
- Main column: `relative flex min-w-0 flex-1 flex-col`, holding `header` (`<header>`, `shrink-0`), the default slot in `<main class="min-h-0 flex-1 overflow-y-auto">`, `footer` (`<footer>`, `shrink-0`) and the `fab` slot (source: pkg:src/components/MAppLayout.vue:33-51).
- `drawerRight` puts the drawer after the main column with the CSS `order` classes `order-2` and `order-1` (source: pkg:src/components/MAppLayout.vue:28; pkg:src/components/MAppLayout.vue:33; lib@5999b7c:CHANGELOG.md:1347).
- `height`: any CSS length; default `100dvh` (a falsy value also gives `100dvh`). `100%` fits the parent (source: pkg:src/components/MAppLayout.vue:20-22).
- The `<aside>`, `<header>` and `<footer>` wrappers exist only for the slots you fill, so an empty region takes no space (source: pkg:src/components/MAppLayout.vue:28; pkg:src/components/MAppLayout.vue:35; pkg:src/components/MAppLayout.vue:45).

## Behavior

- Scrolling: only `<main>` scrolls (`overflow-y-auto`); the root and the drawer column do not. The page itself never scrolls while the shell has a fixed height (source: pkg:src/components/MAppLayout.vue:26; pkg:src/components/MAppLayout.vue:40).
- The scroll behavior of `MTopAppBar` listens to `window` unless you set `MTopAppBar.scrollTarget` (source: pkg:src/components/MTopAppBar.vue:192-194). Inside `MAppLayout` the scroller is `<main>`, so pass a selector such as `main` or the element, or the bar will not react (inferred from source: pkg:src/components/MAppLayout.vue:40).
- No state, events or exposed members: it never opens, closes or collapses the drawer. Drive `MNavigationDrawer` yourself (its model and `MNavigationDrawer.collapsed`) (source: pkg:src/components/MAppLayout.vue:11-24).
- Not responsive: the drawer slot is shown whenever it is filled. To hide it on a small window, render the slot conditionally (`<template v-if="wide" #drawer>`) or use a modal `MNavigationDrawer` (inferred from source: pkg:src/components/MAppLayout.vue:28).
- The `fab` slot is output as is, inside the `relative` main column and outside `<main>`; it is not positioned for you. Wrap the button in `MAbsolute` (for example `MAbsolute.placement=bottom-right`) so it floats over the content instead of becoming a flex item (source: pkg:src/components/MAppLayout.vue:49-50; docs@b784151:src/pages/components/layout/MAppLayout.vue:48).

## Styling

- Colours come from roles: `bg-surface text-on-surface` on the root. Give each child its own surface (`MNavigationDrawer` is `bg-surface` inline, a top app bar uses its own container colour) instead of recolouring the shell (source: pkg:src/components/MAppLayout.vue:26).
- Sizes: set `height` or an ancestor height; there is no width prop. Put `class` on the root for margins or borders (attributes fall through to the single root element) (inferred from source: pkg:src/components/MAppLayout.vue:25-26).
- The height is an inline `style` (`height: 100dvh` unless `height` is given), so a utility class such as `h-screen`, `h-full` or `h-[600px]` on `<MAppLayout>` loses to it. Use the `height` prop; `min-h-*`/`max-h-*` classes still apply (source: pkg:src/components/MAppLayout.vue:20-22; pkg:src/components/MAppLayout.vue:26).
- `<main>` has `overflow-y-auto` and no `overflow-x` value, which CSS then computes as `auto` too: content wider than the main column (a wide table) scrolls horizontally inside `<main>`, not on the page, because the root is `overflow-hidden` (inferred from source: pkg:src/components/MAppLayout.vue:26; pkg:src/components/MAppLayout.vue:40).
- `<main>` is not `relative`; the nearest positioned ancestor for `MAbsolute` content placed in the default slot is the main column (`relative`), which does not scroll with the content, so an `MAbsolute` in the default slot stays put while `<main>` scrolls (inferred from source: pkg:src/components/MAppLayout.vue:33; pkg:src/components/MAppLayout.vue:40).
- Do not add `overflow-*` or `height` classes on `<main>`: you cannot reach it, and the shell depends on `min-h-0 flex-1` to let only the content scroll.

## Accessibility

- Landmarks come for free: `<aside>`, `<header>`, `<main>`, `<footer>` (source: pkg:src/components/MAppLayout.vue:28; pkg:src/components/MAppLayout.vue:35; pkg:src/components/MAppLayout.vue:40; pkg:src/components/MAppLayout.vue:45). There are no labels on them; two `<nav>` elements inside (drawer plus a bar) should each have an `aria-label` from you.
- The `<header>` and `<footer>` sit inside a `div`, not directly under `<body>`; browsers then do not expose them as banner and contentinfo landmarks, so do not rely on them for screen reader navigation (inferred from source: pkg:src/components/MAppLayout.vue:35-47).
- Nothing traps focus or hides the drawer from assistive technology; if you hide the drawer visually, remove it from the DOM rather than only collapsing its width.

## SSR / Nuxt

- Pure markup and CSS: renders the same on the server and the client, no measurement, no hydration risk (source: pkg:src/components/MAppLayout.vue:25-52).
- Auto-imported as `<MAppLayout>`. In Nuxt, use it in a layout file (`layouts/admin.vue`) with `<slot />` as the default content.
- `100dvh` is resolved by the browser; on a very old browser without `dvh` the shell gets no height (inferred from source: pkg:src/components/MAppLayout.vue:21).

## Examples

### Minimal: header and scrolling content

```vue
<script setup lang="ts">
import { MAppLayout, MTopAppBar } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MAppLayout>
    <template #header>
      <MTopAppBar title="Zamówienia" />
    </template>
    <div class="p-4">
      <p class="text-body-large">Treść, która przewija się w obszarze głównym.</p>
    </div>
  </MAppLayout>
</template>
```

### Typical: inline sidebar, top bar and a floating action

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAppLayout, MNavigationDrawer, MTopAppBar, MFab, MAbsolute } from '@m3ui-vue/m3ui-vue'

const selected = ref('orders')
const collapsed = ref(false)
const sections = [
  {
    items: [
      { value: 'orders', label: 'Zamówienia', icon: 'receipt_long' },
      { value: 'products', label: 'Produkty', icon: 'inventory_2' },
    ],
  },
]
</script>

<template>
  <MAppLayout>
    <template #drawer>
      <MNavigationDrawer
        :model-value="true"
        :modal="false"
        :collapsed="collapsed"
        :sections="sections"
        :selected="selected"
        @select="(v) => (selected = String(v))"
      />
    </template>
    <template #header>
      <MTopAppBar
        title="Panel kierownika"
        navigation-icon="menu"
        navigation-label="Zwiń menu"
        scroll-behavior="pinned"
        scroll-target="main"
        @navigation="collapsed = !collapsed"
      />
    </template>
    <div class="p-4">
      <p class="text-body-large">Wybrana pozycja: {{ selected }}</p>
    </div>
    <template #fab>
      <MAbsolute placement="bottom-right" :offset="16">
        <MFab icon="add" label="Nowe zamówienie" />
      </MAbsolute>
    </template>
  </MAppLayout>
</template>
```

### Advanced: right drawer, footer bar and an embedded shell

```vue
<script setup lang="ts">
import { MAppLayout, MNavigationDrawer, MTopAppBar, MCard } from '@m3ui-vue/m3ui-vue'

const sections = [
  { title: 'Szczegóły', items: [{ value: 'info', label: 'Informacje', icon: 'info' }, { value: 'log', label: 'Historia', icon: 'history' }] },
]
</script>

<template>
  <MCard variant="outlined" class="overflow-hidden">
    <!-- height="100%" fits the card instead of the viewport; the card needs a height of its own -->
    <MAppLayout height="420px" drawer-right>
      <template #drawer>
        <MNavigationDrawer :model-value="true" :modal="false" side="right" :sections="sections" selected="info" />
      </template>
      <template #header>
        <MTopAppBar title="Podgląd zamówienia" variant="small" bordered />
      </template>
      <div class="p-4 text-body-medium">Zawartość przewijana</div>
      <template #footer>
        <div class="border-t border-outline-variant px-4 py-2 text-label-medium text-on-surface-variant">Stan zapisu: zapisano</div>
      </template>
    </MAppLayout>
  </MCard>
</template>
```

### Scenario: admin layout file

```vue
<!-- nuxt -->
<script setup lang="ts">
const route = useRoute()

const sections = [
  {
    items: [
      { value: '/admin', label: 'Pulpit', icon: 'dashboard', to: '/admin' },
      { value: '/admin/orders', label: 'Zamówienia', icon: 'receipt_long', to: '/admin/orders' },
    ],
  },
]
</script>

<template>
  <MAppLayout>
    <template #drawer>
      <MNavigationDrawer :model-value="true" :modal="false" :sections="sections" :selected="route.path" />
    </template>
    <template #header>
      <MTopAppBar :title="String(route.meta.title ?? '')" scroll-target="main" />
    </template>
    <slot />
  </MAppLayout>
</template>
```

Mobile or narrow-screen layouts that adapt between bottom bars and rails should use `MNavigationSuite` instead of this shell.

## Pitfalls

- A forgotten `height` is not a problem (it is `100dvh`), but nesting the shell in a parent without a height and passing `height="100%"` collapses it to content height (inferred from source: pkg:src/components/MAppLayout.vue:21).
- `MTopAppBar` scroll effects do nothing until `scrollTarget` points at the `<main>` (see Behavior).
- `fab` content is not positioned; without `MAbsolute` (or your own `absolute` classes) it lands in the flow after the footer (source: pkg:src/components/MAppLayout.vue:49-50).
- The drawer is not hidden on a small window and the shell has no breakpoint; a sidebar beside the content on a phone eats most of the width. Use `MNavigationSuite` for responsive navigation or a modal drawer (inferred from source: pkg:src/components/MAppLayout.vue:28).
- Drawer width was once ignored when set by a prop; fixed in 0.2.4. The width belongs to the drawer component, not to the layout (source: lib@5999b7c:CHANGELOG.md:1362).
- `MAppLayout` does not remember the sidebar width or collapsed state; persist them in your app state or storage if needed.

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/layout/MAppLayout.vue; site: https://m3ui.dev/components/layout/mapplayout.
- No example app uses it directly.
