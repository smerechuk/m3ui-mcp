---
name: MNavigationDrawer
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Navigation drawer"
  url: "https://m3.material.io/components/navigation-drawer/overview"
  expressive: false
since: null
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MNavigationDrawer }
related: [MNavigationRail, MNavigationBar, MNavigationSuite, MAppLayout, MSideSheet, MTopAppBar, MBottomSheet]
keywords: [navigation drawer, sidebar, side menu, side navigation, modal drawer, hamburger menu, collapsed sidebar, nested navigation, szuflada nawigacji, menu boczne, panel boczny, pasek boczny, zwijany panel, nawigacja admin]
sources:
  - "pkg:src/components/MNavigationDrawer.vue"
  - "pkg:src/components/_MDrawerItemList.vue"
  - "pkg:src/__tests__/MNavigationDrawer.test.ts"
  - "pkg:src/composables/_useEscapeStack.ts"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/components/navigation/MNavigationDrawer.vue"
  - "https://m3.material.io/components/navigation-drawer/overview"
verified: { by: "B4", at: "2026-11-26", method: "test-read" }
---

## Summary

A drawer of grouped, nestable navigation items with badges. As a modal it slides over the page behind a scrim and can be swiped away; with `modal` false it is an inline sidebar in the layout that can collapse to an icon-only strip (source: pkg:src/components/MNavigationDrawer.vue:2-6).

## Usage

### When to use

- The admin sidebar on wide windows: `:modal="false"`, optionally `collapsed` (source: pkg:src/components/MNavigationDrawer.vue:632-660).
- The modal drawer behind a menu button on compact windows, with many destinations or nested groups.
- Items with a hierarchy (groups that expand), badges, or a header such as a profile block.

### When not to use

- Three to five top-level destinations on a phone: `MNavigationBar`. A medium window: `MNavigationRail`. To switch between them by window size: `MNavigationSuite`.
- Contextual actions or a form in a side panel: `MSideSheet`. A short action list: `MMenu`.
- Peer views of one screen: `MTabs`.
- The component follows Compose's `ModalNavigationDrawer` for the modal variant (source: pkg:src/components/MNavigationDrawer.vue:210-217); spec page https://m3.material.io/components/navigation-drawer/overview.

## Anatomy and variants

- Data model: `sections: DrawerSection[]`, each `{ title?, icon?, items, collapsible? }`; each item `{ value, label, icon?, badge?, disabled?, to?, children?, iconSize?, labelClass?, py?, click? }` (source: pkg:src/components/MNavigationDrawer.vue:25-45).
- Modal (default `modal: true`): Teleported to `<body>`, `fixed inset-0 z-100`, a `bg-scrim/32` scrim and a `<nav>` panel: `surface-container-low`, elevation 1, 360px (22.5rem) wide by default and at most 85vw, rounded on the inner edge (source: pkg:src/components/MNavigationDrawer.vue:478-500; lib@9a05736:CHANGELOG.md:785).
- `side`: `left` (default), `right`, and for the modal also `top` and `bottom` (full width, up to 85vh, a bottom sheet look). The inline variant only has left or right; `top`/`bottom` fall back to left (source: pkg:src/components/MNavigationDrawer.vue:70-73; pkg:src/components/MNavigationDrawer.vue:184).
- Inline (`modal: false`): `<nav>` in the layout flow, `bg-surface`, a border and rounded corners on the inner edge. `modelValue` false hides it (width 0); `collapsed` makes it a 72px icon strip; `width` sets the expanded width (source: pkg:src/components/MNavigationDrawer.vue:632-645).
- `collapsedLabels` (collapsed only): each label under its icon, the selection on a 56 by 32 pill, like `MNavigationRail`, nested items included (source: pkg:src/components/MNavigationDrawer.vue:62-66; pkg:src/components/MNavigationDrawer.vue:191; pkg:src/__tests__/MNavigationDrawer.test.ts:232-265).
- Header: the `title` prop (small heading) or the `header` slot, which replaces it. `default` slot: free content after all sections inside the scrolling area. `toggle` slot (inline only): a bar at the top for a collapse button, a 72px-wide and 64px-high box with a bottom border, so it lines up with a 64px top bar (source: pkg:src/components/MNavigationDrawer.vue:4-14; pkg:src/components/MNavigationDrawer.vue:511-519; pkg:src/components/MNavigationDrawer.vue:647-663; pkg:src/components/MNavigationDrawer.vue:854-866).
- Badges: a number or text shown at the right of a top-level item that has no `children` (modal, and inline when expanded); when collapsed, a number becomes a count badge on the icon and any other text a dot (source: pkg:src/components/MNavigationDrawer.vue:194-199; pkg:src/components/MNavigationDrawer.vue:597-602; pkg:src/components/MNavigationDrawer.vue:739-745; pkg:src/components/MNavigationDrawer.vue:763-768; pkg:src/__tests__/MNavigationDrawer.test.ts:251-256).

## Behavior

- Two-way state: `v-model` is open (modal) or visible (inline). The component never opens itself; for the modal it emits `update:modelValue(false)` on a scrim click, a swipe past the threshold, or the selection of a leaf item (source: pkg:src/components/MNavigationDrawer.vue:142-163).
- Selection is yours: `selected` highlights the item with that `value` (`bg-secondary-container`); a click emits `select(value)` and runs the item's `click` callback, and does not change `selected` on its own (source: pkg:src/components/MNavigationDrawer.vue:145-152; pkg:src/components/_MDrawerItemList.vue:80-88).
- An item with `children` toggles its group on click and still emits `select` with its own value; the modal drawer closes only after a leaf item (source: pkg:src/components/MNavigationDrawer.vue:145-152; pkg:src/components/MNavigationDrawer.vue:153-157).
- `expandSelected` (default true): whenever `selected` changes (and at mount) every group on the path to it is opened. `accordion` keeps one group open per level, siblings close when one opens by hand or by selection. `expandSelected=false` leaves groups to the user (source: pkg:src/components/MNavigationDrawer.vue:117-140; pkg:src/__tests__/MNavigationDrawer.test.ts:187-230; lib@9a05736:CHANGELOG.md:309; lib@9a05736:CHANGELOG.md:348).
- Titled sections with `collapsible` get a header that folds them; the open state is keyed by the section `title` (or its index when untitled), so two sections with the same title share it (source: pkg:src/components/MNavigationDrawer.vue:90-102; pkg:src/components/MNavigationDrawer.vue:533-549).
- Exposed: `openItems`, a reactive map of open item values (source: pkg:src/components/MNavigationDrawer.vue:201).
- Modal swipe (`swipeEnabled`, default true): dragging toward the drawer's own edge moves it; on release it closes when past half its size or flung faster than 400px/s, otherwise it springs back. Vertical drags on a side drawer scroll the list; top and bottom drawers let the list scroll first and follow once it is at its edge. The click that ends a swipe is suppressed (source: pkg:src/components/MNavigationDrawer.vue:208-221; pkg:src/components/MNavigationDrawer.vue:407-425; pkg:src/__tests__/MNavigationDrawer.test.ts:47-185).
- Motion: opens on the DefaultSpatial spring, closes on FastEffects, as Web Animations; with `prefers-reduced-motion` it jumps. The scrim's opacity follows the panel (source: pkg:src/components/MNavigationDrawer.vue:218-288; pkg:src/components/MNavigationDrawer.vue:322-341).
- A modal drawer locks page scroll while open (a counted lock shared with other modal surfaces) (source: pkg:src/components/MNavigationDrawer.vue:207; lib@9a05736:CHANGELOG.md:436).

## Styling

- Colours by role: selected `bg-secondary-container text-on-secondary-container`, others `text-on-surface-variant`, hover `bg-on-surface/8`, disabled 38% opacity (source: pkg:src/components/MNavigationDrawer.vue:573-581; pkg:src/components/_MDrawerItemList.vue:80-88).
- Per-item escape hatches: `iconSize` (default 24 at the top level, 20 for nested ones), `labelClass` (default `text-label-large` at the top level, `text-label-medium` for nested ones), `py` (vertical padding class, read only for nested items; top-level rows have a fixed `py-4`). Use them sparingly; otherwise keep the M3 metrics (source: pkg:src/components/MNavigationDrawer.vue:25-37; pkg:src/components/MNavigationDrawer.vue:573; pkg:src/components/MNavigationDrawer.vue:585-586; pkg:src/components/_MDrawerItemList.vue:45-50; pkg:src/components/_MDrawerItemList.vue:82).
- `class`, `style` and `aria-*` go to the `<nav>` (inheritance is turned off and the attributes are bound on it), in both variants (source: pkg:src/components/MNavigationDrawer.vue:488-492; pkg:src/components/MNavigationDrawer.vue:633-634; lib@9a05736:CHANGELOG.md:608).
- Width by the `width` prop (any CSS length), not a class: the modal also has `max-w-[85vw]` (source: pkg:src/components/MNavigationDrawer.vue:68; pkg:src/components/MNavigationDrawer.vue:491-501).

## Accessibility

- Both variants render a `<nav>`; items are `<button>`s (or `RouterLink` anchors with `to`). There is no `aria-current` for the selected item, no `role="dialog"`, `aria-modal` or label on the modal, and no focus trap or focus return; the only ARIA is `aria-hidden` on decorative parts (searched `aria-` and `role=` in the file and the item list) (inferred from source: pkg:src/components/MNavigationDrawer.vue:488-500; pkg:src/components/_MDrawerItemList.vue:94-96).
- Escape does not close the modal drawer (no handler and no Escape-stack entry): offer a visible close path, such as the scrim and a button in the header (searched the file for Escape handling) (inferred from source: pkg:src/components/MNavigationDrawer.vue:207-217).
- In collapsed mode each item gets a `title` attribute with its label, the only name for an icon-only item besides its text, which is hidden (source: pkg:src/components/MNavigationDrawer.vue:718; pkg:src/components/_MDrawerItemList.vue:79).
- Top-level rows are about 56px high in both variants (`py-4` around a 24px icon), so they meet the 48px touch minimum. Nested rows use `py-1.5` with a 20px icon and a `text-label-medium` label, roughly 32px: below 48px, so keep touch-first screens to the top level or set `py` on the nested items (inferred from source: pkg:src/components/MNavigationDrawer.vue:573; pkg:src/components/MNavigationDrawer.vue:723; pkg:src/components/_MDrawerItemList.vue:45-50; pkg:src/components/_MDrawerItemList.vue:82).
- Material Web's reference labs drawer is `role="dialog"` with Escape closing the modal (see `content/material-web/components/navigation-drawer.md`).

## SSR / Nuxt

- Auto-imported as `<MNavigationDrawer>`. The modal variant is Teleported to `<body>`: with `modelValue` true on first render the server emits it through Vue's teleport buffer, so for an initially open modal prefer to open it after mount (for example in an event handler). Nuxt's docs for its teleport component state SSR support only for its dedicated "teleports" container as the target, and this one targets `body` (inferred from source: pkg:src/components/MNavigationDrawer.vue:477-479).
- The inline variant is ordinary markup and renders on the server; an initially collapsed or hidden state that depends on a stored preference needs the same value on the server (keep it in a cookie-backed state) to avoid a hydration mismatch.
- Items with `to` render a `RouterLink`, which Nuxt provides. Without vue-router, avoid `to` and use `click` or `select` (source: pkg:src/components/MNavigationDrawer.vue:203-205; pkg:src/components/_MDrawerItemList.vue:24-26).

## Examples

### Minimal: modal drawer

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MNavigationDrawer, MIconButton } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const selected = ref('orders')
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
  <MIconButton icon="menu" label="Menu" @click="open = true" />
  <MNavigationDrawer v-model="open" :sections="sections" :selected="selected" title="Panel" @select="(v) => (selected = String(v))" />
</template>
```

### Typical: inline sidebar with a collapse toggle

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MNavigationDrawer, MIconButton } from '@m3ui-vue/m3ui-vue'

const collapsed = ref(false)
const selected = ref('dashboard')
const sections = [
  {
    items: [
      { value: 'dashboard', label: 'Pulpit', icon: 'dashboard' },
      { value: 'orders', label: 'Zamówienia', icon: 'receipt_long', badge: 12 },
    ],
  },
  {
    title: 'Ustawienia',
    items: [{ value: 'users', label: 'Użytkownicy', icon: 'group' }],
  },
]
</script>

<template>
  <div class="flex h-screen">
    <MNavigationDrawer
      :model-value="true"
      :modal="false"
      :collapsed="collapsed"
      collapsed-labels
      :sections="sections"
      :selected="selected"
      @select="(v) => (selected = String(v))"
    >
      <template #toggle>
        <MIconButton :icon="collapsed ? 'menu' : 'menu_open'" label="Zwiń menu" @click="collapsed = !collapsed" />
      </template>
    </MNavigationDrawer>
    <main class="flex-1 p-4">Treść</main>
  </div>
</template>
```

### Advanced: nested groups, accordion, header slot and a bottom drawer

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MNavigationDrawer, MButton } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const selected = ref('statuses')
const sections = [
  {
    title: 'Konfiguracja',
    collapsible: true,
    items: [
      {
        value: 'integrations',
        label: 'Integracje',
        icon: 'hub',
        children: [
          { value: 'webhooks', label: 'Webhooki' },
          { value: 'statuses', label: 'Statusy' },
        ],
      },
      { value: 'labels', label: 'Etykiety', icon: 'label', disabled: true },
    ],
  },
]
</script>

<template>
  <MButton @click="open = true">Nawigacja</MButton>
  <MNavigationDrawer v-model="open" side="bottom" accordion :sections="sections" :selected="selected" @select="(v) => (selected = String(v))">
    <template #header>
      <div class="px-5 pt-6 pb-2 text-title-small">Konfiguracja aplikacji</div>
    </template>
    <template #default>
      <p class="px-3 py-2 text-body-small text-on-surface-variant">Wersja aplikacji w stopce</p>
    </template>
  </MNavigationDrawer>
</template>
```

### Scenario: admin sidebar driven by the route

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
  <MNavigationDrawer :model-value="true" :modal="false" :sections="sections" :selected="route.path" />
</template>
```

## Pitfalls

- `selected` is not derived from the route or from clicks. Set it from `useRoute()` (item `value` equal to the path) or from `select`, otherwise nothing is highlighted (source: pkg:src/components/MNavigationDrawer.vue:578; pkg:src/components/_MDrawerItemList.vue:85).
- For an inline drawer `v-model` means shown or hidden, not collapsed. Pass `:model-value="true"` for an always-visible sidebar and use `collapsed` for the icon strip (source: pkg:src/components/MNavigationDrawer.vue:639-645).
- `collapsedLabels` and `collapsed` do nothing for the modal variant (source: pkg:src/components/MNavigationDrawer.vue:191-193).
- `side="top"` and `"bottom"` are modal-only; the inline variant silently uses the left (source: pkg:src/components/MNavigationDrawer.vue:184).
- The modal closes on a leaf selection by emitting `update:modelValue(false)`: without `v-model` it stays open (source: pkg:src/components/MNavigationDrawer.vue:142-157).
- No Escape key and no focus management on the modal; do not rely on them (see Accessibility).
- Item values must be unique across the whole tree: open state and selection are keyed by `value` (source: pkg:src/components/MNavigationDrawer.vue:90; pkg:src/components/MNavigationDrawer.vue:104-106).
- Nested items only get indentation and a smaller label; badges on nested items are not drawn in either variant, and a top-level item with `children` shows its chevron instead of the badge (a collapsed inline item still gets the icon badge) (inferred from source: pkg:src/components/_MDrawerItemList.vue:74-112; pkg:src/components/MNavigationDrawer.vue:589-602; pkg:src/components/MNavigationDrawer.vue:757-768).
- The drawer does not derive the active item from the route; set it yourself (see `content/gaps.md`).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/navigation/MNavigationDrawer.vue; site: https://m3ui.dev/components/navigation/mnavigationdrawer.
- Example apps that use it: `files`, `flick`, `mail` (https://m3ui.dev/examples).
