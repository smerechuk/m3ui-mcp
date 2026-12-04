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
  - "pkg:src/plugin.ts"
  - "pkg:src/components/MNavigationDrawer.vue"
  - "pkg:src/components/_MDrawerItemList.vue"
  - "pkg:src/__tests__/MNavigationDrawer.test.ts"
  - "pkg:src/composables/_useEscapeStack.ts"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/components/navigation/MNavigationDrawer.vue"
  - "https://m3.material.io/components/navigation-drawer/overview"
  - "pkg:src/directives/vTooltip.ts:40-58"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A drawer of grouped, nestable navigation items with badges. As a modal it slides over the page behind a scrim and can be swiped away; with `modal` false it is an inline sidebar in the layout that can collapse to an icon-only strip (source: pkg:src/components/MNavigationDrawer.vue:2-6).

## Usage

### When to use

- The admin sidebar on wide windows: `:modal="false"`, optionally `collapsed` (source: pkg:src/components/MNavigationDrawer.vue:644-672).
- The modal drawer behind a menu button on compact windows, with many destinations or nested groups.
- Items with a hierarchy (groups that expand), badges, or a header such as a profile block.

### When not to use

- Three to five top-level destinations on a phone: `MNavigationBar`. A medium window: `MNavigationRail`. To switch between them by window size: `MNavigationSuite`.
- Contextual actions or a form in a side panel: `MSideSheet`. A short action list: `MMenu`.
- Peer views of one screen: `MTabs`.
- The component follows Compose's `ModalNavigationDrawer` for the modal variant (source: pkg:src/components/MNavigationDrawer.vue:222-229); spec page https://m3.material.io/components/navigation-drawer/overview.

## Anatomy and variants

- Data model: `sections: DrawerSection[]`, each `{ title?, icon?, items, collapsible? }`; each item `{ value, label, icon?, badge?, disabled?, to?, children?, iconSize?, labelClass?, py?, click? }` (source: pkg:src/components/MNavigationDrawer.vue:28-48).
- Modal (default `modal: true`): Teleported to `<body>`, `fixed inset-0 z-100`, a `bg-scrim/32` scrim and a `<nav>` panel: `surface-container-low`, elevation 1, 360px (22.5rem) wide by default and at most 85vw, rounded on the inner edge (source: pkg:src/components/MNavigationDrawer.vue:490-512; lib@63e26b0:CHANGELOG.md:928).
- `side`: `start` (default, since 1.9.0), `end`, `left`, `right`, and for the modal also `top` and `bottom` (full width, up to 85vh, a bottom sheet look). `start` is the left edge, or the right one on a `dir="rtl"` page, and `end` the other one; `left` and `right` stay physical. The default was `left` before 1.9.0 (the same result left to right). The inline variant only has left or right; `top`/`bottom` fall back to left (source: pkg:src/components/MNavigationDrawer.vue:73-77; pkg:src/components/MNavigationDrawer.vue:85; pkg:src/components/MNavigationDrawer.vue:189-193; lib@63e26b0:CHANGELOG.md:62; lib@63e26b0:CHANGELOG.md:67).
- Right-to-left: the page direction is read from `<html dir>` after mount; for a server-rendered RTL app pass `createM3UI({ dir: 'rtl' })` (the Nuxt module does it) or the drawer renders on the left on the server and jumps sides once hydrated. The swipe-to-close direction and a collapsed item's tooltip side follow the resolved edge (source: pkg:src/components/MNavigationDrawer.vue:189-204; pkg:src/plugin.ts:100-106; lib@63e26b0:CHANGELOG.md:63).
- Inline (`modal: false`): `<nav>` in the layout flow, `bg-surface`, a border and rounded corners on the inner edge. `modelValue` false hides it (width 0); `collapsed` makes it a 72px icon strip; `width` sets the expanded width (source: pkg:src/components/MNavigationDrawer.vue:644-657).
- `collapsedLabels` (collapsed only): each label under its icon, the selection on a 56 by 32 pill, like `MNavigationRail`, nested items included (source: pkg:src/components/MNavigationDrawer.vue:65-69; pkg:src/components/MNavigationDrawer.vue:200; pkg:src/__tests__/MNavigationDrawer.test.ts:232-265).
- Header: the `title` prop (small heading) or the `header` slot, which replaces it. `default` slot: free content after all sections inside the scrolling area. `toggle` slot (inline only): a bar at the top for a collapse button, a 72px-wide and 64px-high box with a bottom border, so it lines up with a 64px top bar (source: pkg:src/components/MNavigationDrawer.vue:4-14; pkg:src/components/MNavigationDrawer.vue:523-531; pkg:src/components/MNavigationDrawer.vue:659-675; pkg:src/components/MNavigationDrawer.vue:866-878).
- Badges: a number or text shown at the right of a top-level item that has no `children` (modal, and inline when expanded); when collapsed, a number becomes a count badge on the icon and any other text a dot (source: pkg:src/components/MNavigationDrawer.vue:206-211; pkg:src/components/MNavigationDrawer.vue:609-614; pkg:src/components/MNavigationDrawer.vue:751-757; pkg:src/components/MNavigationDrawer.vue:775-780; pkg:src/__tests__/MNavigationDrawer.test.ts:251-256).

## Behavior

- Two-way state: `v-model` is open (modal) or visible (inline). The component never opens itself; for the modal it emits `update:modelValue(false)` on a scrim click, a swipe past the threshold, or the selection of a leaf item (source: pkg:src/components/MNavigationDrawer.vue:146-167).
- Selection is yours: `selected` highlights the item with that `value` (`bg-secondary-container`); a click emits `select(value)` and runs the item's `click` callback, and does not change `selected` on its own (source: pkg:src/components/MNavigationDrawer.vue:149-156; pkg:src/components/_MDrawerItemList.vue:84-92).
- An item with `children` toggles its group on click and still emits `select` with its own value; the modal drawer closes only after a leaf item (source: pkg:src/components/MNavigationDrawer.vue:149-156; pkg:src/components/MNavigationDrawer.vue:157-161).
- `expandSelected` (default true): whenever `selected` changes (and at mount) every group on the path to it is opened. `accordion` keeps one group open per level, siblings close when one opens by hand or by selection. `expandSelected=false` leaves groups to the user (source: pkg:src/components/MNavigationDrawer.vue:121-144; pkg:src/__tests__/MNavigationDrawer.test.ts:187-230; lib@63e26b0:CHANGELOG.md:452; lib@63e26b0:CHANGELOG.md:491).
- Titled sections with `collapsible` get a header that folds them; the open state is keyed by the section `title` (or its index when untitled), so two sections with the same title share it (source: pkg:src/components/MNavigationDrawer.vue:94-106; pkg:src/components/MNavigationDrawer.vue:545-561).
- Exposed: `openItems`, a reactive map of open item values (source: pkg:src/components/MNavigationDrawer.vue:213).
- Modal swipe (`swipeEnabled`, default true): dragging toward the drawer's own edge moves it; on release it closes when past half its size or flung faster than 400px/s, otherwise it springs back. Vertical drags on a side drawer scroll the list; top and bottom drawers let the list scroll first and follow once it is at its edge. The click that ends a swipe is suppressed (source: pkg:src/components/MNavigationDrawer.vue:220-233; pkg:src/components/MNavigationDrawer.vue:419-437; pkg:src/__tests__/MNavigationDrawer.test.ts:47-185).
- Motion: opens on the DefaultSpatial spring, closes on FastEffects, as Web Animations; with `prefers-reduced-motion` it jumps. The scrim's opacity follows the panel (source: pkg:src/components/MNavigationDrawer.vue:230-300; pkg:src/components/MNavigationDrawer.vue:334-353).
- A modal drawer locks page scroll while open (a counted lock shared with other modal surfaces) (source: pkg:src/components/MNavigationDrawer.vue:219; lib@63e26b0:CHANGELOG.md:579).

## Styling

- Colours by role: selected `bg-secondary-container text-on-secondary-container`, others `text-on-surface-variant`, hover `bg-on-surface/8`, disabled 38% opacity (source: pkg:src/components/MNavigationDrawer.vue:585-593; pkg:src/components/_MDrawerItemList.vue:84-92).
- Per-item escape hatches: `iconSize` (default 24 at the top level, 20 for nested ones), `labelClass` (default `text-label-large` at the top level, `text-label-medium` for nested ones), `py` (vertical padding class, read only for nested items; top-level rows have a fixed `py-4`). Use them sparingly; otherwise keep the M3 metrics (source: pkg:src/components/MNavigationDrawer.vue:28-40; pkg:src/components/MNavigationDrawer.vue:585; pkg:src/components/MNavigationDrawer.vue:597-598; pkg:src/components/_MDrawerItemList.vue:49-54; pkg:src/components/_MDrawerItemList.vue:86).
- `class`, `style` and `aria-*` go to the `<nav>` (inheritance is turned off and the attributes are bound on it), in both variants (source: pkg:src/components/MNavigationDrawer.vue:500-504; pkg:src/components/MNavigationDrawer.vue:645-646; lib@63e26b0:CHANGELOG.md:751).
- Width by the `width` prop (any CSS length), not a class: the modal also has `max-w-[85vw]` (source: pkg:src/components/MNavigationDrawer.vue:71; pkg:src/components/MNavigationDrawer.vue:503-513).
- The inline `<nav>` is `h-full shrink-0 flex-col` with `overflow: hidden` and an animated `width`; `h-full` needs a parent with a definite height (such as `h-screen` or a flex row). Its direct children carry `min-width: var(--nd-width)`, which is set only from the `width` prop (default `22.5rem`). A `w-*` class passed through `class` therefore narrows the nav but not its content, which is clipped; use `width` (source: pkg:src/components/MNavigationDrawer.vue:645-658; pkg:src/components/MNavigationDrawer.vue:852-864).
- Long labels do not truncate. In the modal drawer the label `<span>` is `flex-1` with normal wrapping, so a long (for example Polish) label wraps and the row grows taller than 56px. In the inline drawer and in nested rows the row is `whitespace-nowrap overflow-hidden` and the label is `min-w-0 flex-1` without `truncate`: the text is clipped at the row edge with no ellipsis and can run under the chevron or badge. Shorten labels or widen the drawer with `width` (source: pkg:src/components/MNavigationDrawer.vue:598-600; pkg:src/components/MNavigationDrawer.vue:731; pkg:src/components/MNavigationDrawer.vue:764-768; pkg:src/components/_MDrawerItemList.vue:84; pkg:src/components/_MDrawerItemList.vue:104).
- The collapsed `collapsedLabels` caption is `w-14 truncate` (56px), so it is the only label that ellipsizes: about 8 characters fit (source: pkg:src/components/MNavigationDrawer.vue:781-785; pkg:src/components/_MDrawerItemList.vue:111-115).

## Accessibility

- Both variants render a `<nav>`; items are `<button>`s (or `RouterLink` anchors with `to`). There is no `aria-current` for the selected item, no `role="dialog"`, `aria-modal` or label on the modal, and no focus trap or focus return; the only ARIA is `aria-hidden` on decorative parts (searched `aria-` and `role=` in the file and the item list) (inferred from source: pkg:src/components/MNavigationDrawer.vue:500-512; pkg:src/components/_MDrawerItemList.vue:98-100).
- Escape does not close the modal drawer (no handler and no Escape-stack entry): offer a visible close path, such as the scrim and a button in the header (searched the file for Escape handling) (inferred from source: pkg:src/components/MNavigationDrawer.vue:219-229).
- In collapsed mode (without `collapsedLabels`) each item gets a `v-tooltip` with its label (a `role="tooltip"` element appended to `<body>` after the 600ms hover or keyboard-focus delay, linked through `aria-describedby`), not a `title` attribute. The label `<span>` stays in the DOM and is only faded to `opacity: 0`, so the accessible name remains the label text. With `collapsedLabels` the tooltip is off (source: pkg:src/components/MNavigationDrawer.vue:690; pkg:src/components/MNavigationDrawer.vue:730; pkg:src/components/MNavigationDrawer.vue:764-768; pkg:src/components/MNavigationDrawer.vue:884-888; pkg:src/components/_MDrawerItemList.vue:83; pkg:src/components/_MDrawerItemList.vue:104; pkg:src/directives/vTooltip.ts:40-58).
- Top-level rows are about 56px high in both variants (`py-4` around a 24px icon), so they meet the 48px touch minimum. Nested rows use `py-1.5` with a 20px icon and a `text-label-medium` label, roughly 32px: below 48px, so keep touch-first screens to the top level or set `py` on the nested items (inferred from source: pkg:src/components/MNavigationDrawer.vue:585; pkg:src/components/MNavigationDrawer.vue:735; pkg:src/components/_MDrawerItemList.vue:49-54; pkg:src/components/_MDrawerItemList.vue:86).
- Material Web's reference labs drawer is `role="dialog"` with Escape closing the modal (see `content/material-web/components/navigation-drawer.md`).

## SSR / Nuxt

- Auto-imported as `<MNavigationDrawer>`. The modal variant is Teleported to `<body>`: with `modelValue` true on first render the server emits it through Vue's teleport buffer, so for an initially open modal prefer to open it after mount (for example in an event handler). Nuxt's docs for its teleport component state SSR support only for its dedicated "teleports" container as the target, and this one targets `body` (inferred from source: pkg:src/components/MNavigationDrawer.vue:489-491).
- The inline variant is ordinary markup and renders on the server; an initially collapsed or hidden state that depends on a stored preference needs the same value on the server (keep it in a cookie-backed state) to avoid a hydration mismatch.
- Items with `to` render a `RouterLink`, which Nuxt provides. Without vue-router, avoid `to` and use `click` or `select` (source: pkg:src/components/MNavigationDrawer.vue:215-217; pkg:src/components/_MDrawerItemList.vue:28-30).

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

- `selected` is not derived from the route or from clicks. Set it from `useRoute()` (item `value` equal to the path) or from `select`, otherwise nothing is highlighted (source: pkg:src/components/MNavigationDrawer.vue:590; pkg:src/components/_MDrawerItemList.vue:89).
- For an inline drawer `v-model` means shown or hidden, not collapsed. Pass `:model-value="true"` for an always-visible sidebar and use `collapsed` for the icon strip (source: pkg:src/components/MNavigationDrawer.vue:651-657).
- `collapsedLabels` and `collapsed` do nothing for the modal variant (source: pkg:src/components/MNavigationDrawer.vue:200-202).
- `side="top"` and `"bottom"` are modal-only; the inline variant silently uses the left (source: pkg:src/components/MNavigationDrawer.vue:188).
- The modal closes on a leaf selection by emitting `update:modelValue(false)`: without `v-model` it stays open (source: pkg:src/components/MNavigationDrawer.vue:146-161).
- No Escape key and no focus management on the modal; do not rely on them (see Accessibility).
- Item values must be unique across the whole tree: open state and selection are keyed by `value` (source: pkg:src/components/MNavigationDrawer.vue:94; pkg:src/components/MNavigationDrawer.vue:108-110).
- Nested items only get indentation and a smaller label; badges on nested items are not drawn in either variant, and a top-level item with `children` shows its chevron instead of the badge (a collapsed inline item still gets the icon badge) (inferred from source: pkg:src/components/_MDrawerItemList.vue:78-116; pkg:src/components/MNavigationDrawer.vue:601-614; pkg:src/components/MNavigationDrawer.vue:769-780).
- The drawer does not derive the active item from the route; set it yourself (see `content/gaps.md`).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/navigation/MNavigationDrawer.vue; site: https://m3ui.dev/components/navigation/mnavigationdrawer.
- Example apps that use it: `files`, `flick`, `mail` (https://m3ui.dev/examples).
