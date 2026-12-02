---
name: MMenuItem
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Menus"
  url: "https://m3.material.io/components/menus/overview"
  expressive: true
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MMenuItem }
related: [MMenu, MMenuDivider, MContextMenu, MListItem, MIcon]
keywords: [menu item, menu entry, dropdown item, checkable item, selectable item, submenu item, shortcut, danger action, pozycja menu, element menu, opcja menu, skrót klawiszowy, przełącznik w menu, akcja destrukcyjna]
sources:
  - "pkg:src/components/MMenuItem.vue"
  - "pkg:src/components/MMenu.vue"
  - "pkg:src/__tests__/MMenuItem.test.ts"
  - "pkg:src/__tests__/MMenu.test.ts"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/components/navigation/MMenu.vue"
  - "https://m3.material.io/components/menus/overview"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

One row of an `MMenu` or `MContextMenu`: an optional leading icon, a label, an optional shortcut hint, and a trailing chevron when it holds a submenu. It can also be a radio-like choice (`selected`) or a checkbox-like setting (`checked`) (source: pkg:src/components/MMenuItem.vue:231-293).

## Usage

### When to use

- Every actionable row inside a menu panel. Plain item: an action. `selected`: one choice of several. `checked`: an on/off setting.
- A submenu: put more `MMenuItem`s in its children slot.

### When not to use

- Outside a menu: the item is written against the menu's injected close and navigation functions. Standalone it still emits `click`, but closes nothing (source: pkg:src/components/MMenuItem.vue:119-142; pkg:src/components/MMenuItem.vue:204).
- A navigation list that stays on screen: `MListItem` or `MNavigationDrawer`.
- Selectable and checkable items port Compose's SelectableDropdownMenuItem and CheckableDropdownMenuItem (source: pkg:src/components/MMenuItem.vue:3-7); spec page https://m3.material.io/components/menus/overview.

## Anatomy and variants

- Plain item: `icon` (20px, `text-on-surface-variant`), label, `shortcut`, `danger` (error colour) (source: pkg:src/components/MMenuItem.vue:259-290).
- Selectable (`selected` set to true or false): `menuitemradio`; checkable (`checked` set): `menuitemcheckbox`. A prop left `undefined` means "not a choice": `:selected="false"` (a bound boolean) is still selectable, only omitting it makes a plain item (a bare `selected="false"` attribute is the string "false", which is truthy: always use the bound form) (source: pkg:src/components/MMenuItem.vue:48-61; pkg:src/__tests__/MMenuItem.test.ts:20-34).
- While on, a selectable or checkable item is `bg-tertiary-container text-on-tertiary-container` with 12px corners on all four sides; off, a run of consecutive choices rounds the outer corners of the first (top) and last (bottom) to 12px and keeps 4px between them. The corners morph on a spring (source: pkg:src/components/MMenuItem.vue:78-99; pkg:src/__tests__/MMenuItem.test.ts:51-76).
- Selected icon: with no `icon`, a check icon (or `selectedIcon`) slides in beside the label while on. With an `icon`, that icon stays and turns filled; with `selectedIcon` it is swapped for it (source: pkg:src/components/MMenuItem.vue:62-65; pkg:src/components/MMenuItem.vue:272-289; pkg:src/__tests__/MMenuItem.test.ts:77-84).
- Icon slot (gets `{ on }`): replaces the leading icon with anything that fits the 20px box; it also wins over the sliding check (source: pkg:src/components/MMenuItem.vue:275-281; pkg:src/__tests__/MMenuItem.test.ts:85-101; lib@5999b7c:CHANGELOG.md:446).
- Submenu: when the children slot is used, the shortcut is hidden and a `chevron_right` is shown (source: pkg:src/components/MMenuItem.vue:291-292).

## Behavior

- Click on a leaf item (source: pkg:src/components/MMenuItem.vue:190-205; pkg:src/__tests__/MMenuItem.test.ts:26-49):
  1. a disabled item does nothing;
  2. an item with a children slot opens its submenu (flyout toggle, or a push into the panel when the menu is in `push` mode) and emits no `click`;
  3. a `checked` item emits `update:checked` with the negated value, then `click`;
  4. otherwise it emits `click`;
  5. the menu then closes, unless `keepOpen` is true. `keepOpen` defaults to true for `checked` items, false for everything else (`keepOpen: false` on a checked item closes it).
- Flyout hover: with a mouse the submenu opens on pointer enter and closes on leave when the pointer does not move into the submenu; touch and pen are ignored on purpose so a tap does not close it before its click (source: pkg:src/components/MMenuItem.vue:207-228; lib@5999b7c:CHANGELOG.md:871).
- The flyout panel is Teleported to `<body>`, placed to the right of the item, else to the left, else clamped; `z-index` 501 (source: pkg:src/components/MMenuItem.vue:151-179; pkg:src/components/MMenuItem.vue:296-324).
- `to` renders a `RouterLink` instead of a `<button>` (needs vue-router or Nuxt); the `to` of a disabled item is still passed on (source: pkg:src/components/MMenuItem.vue:117; pkg:src/components/MMenuItem.vue:241-246).
- The item measures its neighbours with a `MutationObserver` on its parent's child list to decide its corner shape; a run is consecutive siblings that are all selectable (source: pkg:src/components/MMenuItem.vue:66-76; pkg:src/components/MMenuItem.vue:101-110).

## Styling

- Plain items: `px-4`, `hover:bg-on-surface/8`; danger items `text-error hover:bg-error/8`. Selectable items sit 4px in from the panel edges with a state layer drawn by a `::before` so it also tints the selected container (source: pkg:src/components/MMenuItem.vue:238-265).
- `danger` has no effect on a selectable or checkable item (the selectable class branch has no error colour) (inferred from source: pkg:src/components/MMenuItem.vue:250-265).
- Keyboard focus is a 2px inset `ring-secondary` (source: pkg:src/components/MMenuItem.vue:249; lib@5999b7c:CHANGELOG.md:926).
- Pass layout classes through `class`; the item's root is a wrapper `<div>` holding the button, so a class lands on the wrapper, not on the button (inferred from source: pkg:src/components/MMenuItem.vue:232-240).

## Accessibility

- Plain items are `<button type="button">`; there is no `role="menuitem"`. Selectable items get `role="menuitemradio"` and checkable `role="menuitemcheckbox"`, both with `aria-checked`; an item with a submenu gets `aria-haspopup="menu"` and `aria-expanded` (source: pkg:src/components/MMenuItem.vue:246-268; pkg:src/__tests__/MMenuItem.test.ts:20-43).
- A mix of plain `button`s and role-carrying items inside a panel without `role="menu"` is not a valid menu pattern; see the `MMenu` card.
- A disabled item uses `disabled` on the button (skipped by Tab) and 38% opacity (source: pkg:src/components/MMenuItem.vue:260; pkg:src/components/MMenuItem.vue:266).
- Rows are about 44px high (`py-2.5` plus `body-large` line) (inferred from source: pkg:src/components/MMenuItem.vue:249).

## SSR / Nuxt

- Renders only inside an opened menu panel, so nothing item-related is in the server HTML. Auto-imported as `<MMenuItem>`. `to` requires the router, which Nuxt provides.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MMenu, MMenuItem, MButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MMenu>
    <template #trigger><MButton>Akcje</MButton></template>
    <MMenuItem icon="content_copy" shortcut="Ctrl+C">Kopiuj</MMenuItem>
    <MMenuItem icon="delete" danger>Usuń</MMenuItem>
    <MMenuItem icon="lock" disabled>Zablokowane</MMenuItem>
  </MMenu>
</template>
```

### Typical: one choice and one setting

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMenu, MMenuItem, MMenuDivider, MIconButton } from '@m3ui-vue/m3ui-vue'

const density = ref<'compact' | 'comfortable'>('comfortable')
const showImages = ref(true)
</script>

<template>
  <MMenu>
    <template #trigger><MIconButton icon="tune" label="Widok" /></template>
    <MMenuItem :selected="density === 'compact'" @click="density = 'compact'">Zwarty</MMenuItem>
    <MMenuItem :selected="density === 'comfortable'" @click="density = 'comfortable'">Wygodny</MMenuItem>
    <MMenuDivider />
    <MMenuItem v-model:checked="showImages">Pokaż zdjęcia</MMenuItem>
  </MMenu>
</template>
```

### Advanced: nested submenu, icon slot with a colour swatch, keepOpen

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMenu, MMenuItem, MButton } from '@m3ui-vue/m3ui-vue'

const colors = [
  { id: 'red', label: 'Czerwony', css: 'bg-error' },
  { id: 'green', label: 'Zielony', css: 'bg-tertiary' },
]
const color = ref('red')
const selected = ref<string[]>([])
function toggle(id: string) {
  selected.value = selected.value.includes(id) ? selected.value.filter((x) => x !== id) : [...selected.value, id]
}
</script>

<template>
  <MMenu submenu-mode="push">
    <template #trigger><MButton>Oznacz</MButton></template>
    <MMenuItem icon="palette">
      Kolor
      <template #children>
        <MMenuItem v-for="c in colors" :key="c.id" :selected="color === c.id" @click="color = c.id">
          <template #icon><span class="size-4 rounded-full" :class="c.css" /></template>
          {{ c.label }}
        </MMenuItem>
      </template>
    </MMenuItem>
    <MMenuItem icon="label" keep-open @click="toggle('a')">Etykieta A ({{ selected.includes('a') ? 'tak' : 'nie' }})</MMenuItem>
  </MMenu>
</template>
```

### Scenario: sort menu on a phone list

```vue
<!-- nuxt -->
<script setup lang="ts">
const sort = defineModel<'oldest' | 'newest'>({ default: 'oldest' })
</script>

<template>
  <MMenu submenu-mode="push">
    <template #trigger="{ open }">
      <MButton variant="outlined" icon="sort">{{ open ? 'Sortowanie' : 'Sortuj' }}</MButton>
    </template>
    <MMenuItem :selected="sort === 'oldest'" @click="sort = 'oldest'">Najstarsze</MMenuItem>
    <MMenuItem :selected="sort === 'newest'" @click="sort = 'newest'">Najnowsze</MMenuItem>
  </MMenu>
</template>
```

## Pitfalls

- `selected` is a three-state prop in effect: omit it for a plain item. Binding `:selected="false"` makes a (radio) choice, with `role="menuitemradio"`. Bind `selected` only on items that are choices (source: pkg:src/components/MMenuItem.vue:48-61).
- `checked` items stay open and `selected` items close by default; set `keep-open` to keep a radio group open (source: pkg:src/components/MMenuItem.vue:204).
- An item with a submenu never emits `click`; put the action on the children (source: pkg:src/components/MMenuItem.vue:193-200).
- `disabled` together with `to` may still navigate, because a `RouterLink` renders an anchor where `disabled` has no effect and the click handler only skips the emits. If an item must not navigate, drop `to` while disabled (inferred from source: pkg:src/components/MMenuItem.vue:117; pkg:src/components/MMenuItem.vue:190-192). `MNavigationDrawer` does this for you.
- The corner-rounding of runs relies on sibling elements: wrapping every item in your own `<div>` breaks the "run" detection and each item is drawn as a lone one (inferred from source: pkg:src/components/MMenuItem.vue:69-76).
- `shortcut` is only a hint; the component does not bind keys. Use `MHotkeys` for the real shortcut.
- Hydration hazard (same as `MMenu` grouped mode): inside an expressive menu (injected `m-menu-variant`), the `#children` slot of an item with a flyout is called in a `computed`, split at `<MMenuDivider gap />` and rendered through `<component :is="() => group" />` (a new function per render, so the group is re-mounted on every re-render). Flyout panels are Teleported to `<body>` and exist only while open; the workaround is a plain `<MMenuDivider />` (no `gap`) in `#children`, or push mode (the parent menu's `submenuMode` prop set to `push`) (source: pkg:src/components/MMenuItem.vue:126-130; pkg:src/components/MMenuItem.vue:296-317).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/navigation/MMenu.vue (the page hosts `MMenuItem`); site: https://m3ui.dev/components/navigation/mmenu (there is no separate `mmenuitem` page).
- Example apps that use it: see `MMenu`.
