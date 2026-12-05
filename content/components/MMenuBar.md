---
name: MMenuBar
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.13.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MMenuBar }
related: [MMenu, MMenuItem, MMenuDivider, MWindow, MToolbar, MTopAppBar, MHotkeys]
keywords: [menu bar, menubar, desktop menu, file edit view, application menu, electron, title bar menus, keyboard menus, pasek menu, menu aplikacji]
sources:
  - "pkg:src/components/MMenuBar.vue:1-189"
  - "pkg:src/components/_MMenuBarItems.vue:1-43"
  - "pkg:src/__tests__/MMenuBar.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "nuxtrepo@3a11195:CHANGELOG.md:11"
  - "lib@ed784d6:CHANGELOG.md:11"
  - "docs@a6729cf:src/pages/components/navigation/MMenuBar.vue"
verified: { by: "update-1.13.0", at: "2026-12-05", method: "source-read" }
---

## Summary

`MMenuBar` is a desktop menu bar (File, Edit, View…): a row of menu titles that open M3 menus built from `MMenu`. Once one menu is open, hovering another title opens that one instead; ←/→ move between menus, ↑/↓ and Enter work inside a menu, Escape closes it. Items are data, with icons, shortcut hints, checks, selection, dividers, submenus and `onSelect`. M3 has no menu bar, so this is not a spec component (source: pkg:src/components/MMenuBar.vue:37-45; lib@ed784d6:CHANGELOG.md:11). It fits a title bar (it is what the title bar of the separate `@m3ui-vue/electron` package renders for its `menus`), the actions slot of an `MWindow` or a toolbar (source: pkg:src/components/MMenuBar.vue:42).

## Usage

### When to use

- Desktop-style apps with many commands: editors, admin tools, Electron apps, an app inside `MWindow`.

### When not to use

- A phone layout: use a top app bar with an overflow `MMenu`.
- Navigation between pages: `MNavigationRail`, `MNavigationDrawer` or `MTabs`.

## Anatomy and variants

- `menus: MenuBarMenu[]`: `label`, `items`, optional `icon` (an icon button whose accessible name is `label`, for a ☰ menu) and `disabled` (source: pkg:src/components/MMenuBar.vue:26-33).
- `MenuBarItem`: `label`, `icon`, `shortcut` (a hint only), `disabled`, `danger`, `checked` (on/off look), `selected` (one of several), `children` (a submenu), `divider`, `onSelect` and `id` (yours, to tell items apart in `select`) (source: pkg:src/components/MMenuBar.vue:2-24).
- Each item is an `MMenuItem`, a submenu an `MMenuItem` with its children slot, a divider an `MMenuDivider` (source: pkg:src/components/_MMenuBarItems.vue:17-43).
- `height`: title height in px (default 32) (source: pkg:src/components/MMenuBar.vue:56-57; pkg:src/components/MMenuBar.vue:167).

## Behavior

- Choosing an item calls its `onSelect`, emits `select(item, menuIndex)` and puts the focus back on the menu's title (source: pkg:src/components/_MMenuBarItems.vue:11-14; pkg:src/components/MMenuBar.vue:136-140).
- The menus share one sibling group, so opening one closes the other; with one open, pointing at another title opens it (source: pkg:src/components/MMenuBar.vue:72-100).
- Keys on a title: ←/→ to the next enabled title, ↓ opens the menu, Home/End to the first and last. With a menu open, ←/→ move to the neighbouring menu, except on an item that opens a submenu (→) or inside a submenu (←). Arrow directions follow RTL (source: pkg:src/components/MMenuBar.vue:102-134).
- `checked` and `selected` are only looks: flip them yourself in `onSelect` (or on `select`), and keep `menus` reactive (a `computed`) so the menu shows the new state (source: pkg:src/components/MMenuBar.vue:12-15).
- `shortcut` is only shown: bind the keys yourself, for example with `MHotkeys` (source: pkg:src/components/MMenuBar.vue:7-8).

## Styling

- Titles are pill buttons in `label-large`: `on-surface-variant` at rest, a state layer on hover, `secondary-container` while their menu is open (source: pkg:src/components/MMenuBar.vue:165-167).
- The root is a flex row with a 2 px gap; place it inside your own bar (source: pkg:src/components/MMenuBar.vue:181-188).

## Accessibility

- The root is `role="menubar"` named by `label` or the locale's `menuBarLabel`; each title is a `role="menuitem"` button with `aria-haspopup="menu"` and `aria-expanded`. Only one title is in the tab order (roving `tabindex`) (source: pkg:src/components/MMenuBar.vue:147-163).
- An icon-only menu gets `label` as its `aria-label` and tooltip (source: pkg:src/components/MMenuBar.vue:163-164).

## SSR / Nuxt

- Renders on the server; the document key listener is added in `onMounted` (source: pkg:src/components/MMenuBar.vue:142-143). Not part of the library's SSR test.
- Auto-imported in Nuxt as `<MMenuBar>` (since `@m3ui-vue/nuxt` 0.8.2) (source: nuxtrepo@3a11195:CHANGELOG.md:11).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MMenuBar, type MenuBarMenu } from '@m3ui-vue/m3ui-vue'

const menus: MenuBarMenu[] = [
  { label: 'Plik', items: [{ label: 'Nowy', icon: 'add', shortcut: 'Ctrl+N' }, { label: 'Otwórz…', icon: 'folder_open' }] },
  { label: 'Edycja', items: [{ label: 'Cofnij', icon: 'undo', shortcut: 'Ctrl+Z' }] },
]
</script>

<template>
  <MMenuBar :menus="menus" @select="(item) => console.log(item.label)" />
</template>
```

### Typical: checks, a choice and submenus

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MMenuBar, type MenuBarMenu } from '@m3ui-vue/m3ui-vue'

const wrap = ref(true)
const zoom = ref(100)

const menus = computed<MenuBarMenu[]>(() => [
  {
    label: 'Plik',
    items: [
      { label: 'Nowy', icon: 'add', shortcut: 'Ctrl+N', id: 'new' },
      { label: 'Ostatnie', icon: 'history', children: [{ label: 'notatki.md', id: 'recent-1' }, { label: 'lista.txt', id: 'recent-2' }] },
      { divider: true },
      { label: 'Zakończ', icon: 'logout', danger: true, id: 'quit' },
    ],
  },
  {
    label: 'Widok',
    items: [
      { label: 'Zawijaj wiersze', checked: wrap.value, onSelect: () => (wrap.value = !wrap.value) },
      { divider: true },
      ...[75, 100, 125].map((z) => ({ label: `${z}%`, selected: zoom.value === z, onSelect: () => (zoom.value = z) })),
    ],
  },
])

function onSelect(item: { id?: string | number }) {
  if (item.id === 'quit') window.close()
}
</script>

<template>
  <header class="flex h-12 items-center gap-2 bg-surface-container px-2">
    <MMenuBar :menus="menus" @select="onSelect" />
  </header>
</template>
```

### Advanced: an icon menu and shortcuts bound with MHotkeys

```vue
<script setup lang="ts">
import { MHotkeys, MMenuBar, type MenuBarMenu } from '@m3ui-vue/m3ui-vue'

function save() {
  console.log('zapisano')
}

const menus: MenuBarMenu[] = [
  { label: 'Menu aplikacji', icon: 'menu', items: [{ label: 'Ustawienia', icon: 'settings' }, { label: 'O programie', icon: 'info' }] },
  { label: 'Plik', items: [{ label: 'Zapisz', icon: 'save', shortcut: 'Ctrl+S', onSelect: save }] },
]
</script>

<template>
  <MHotkeys :bindings="[{ keys: 'mod+s', label: 'Zapisz', handler: save }]" />
  <MMenuBar :menus="menus" :height="36" label="Menu główne" />
</template>
```

## Pitfalls

- A plain array of menus with `checked: wrap.value` is computed once: the check never changes. Build `menus` in a `computed` (source: pkg:src/components/MMenuBar.vue:12-15).
- Shortcut hints do nothing by themselves (source: pkg:src/components/MMenuBar.vue:7-8).
- `select` fires for submenu items too, with the index of the top menu; tell items apart by `id`, not by label (source: pkg:src/components/_MMenuBarItems.vue:27; pkg:src/components/MMenuBar.vue:22-23).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6729cff7fbc593f6aa7b004e353adb0e874ac86/src/pages/components/navigation/MMenuBar.vue and https://m3ui.dev/components/navigation/mmenubar ; the Electron pages show it inside the `@m3ui-vue/electron` title bar (see the `electron-desktop-app` recipe).
