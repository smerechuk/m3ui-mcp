---
name: MContextMenu
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Menus"
  url: "https://m3.material.io/components/menus/overview"
  expressive: true
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MContextMenu }
related: [MMenu, MMenuItem, MMenuDivider, MBottomSheet, MHotkeys]
keywords: [context menu, right click, contextmenu, pointer menu, popup at cursor, menu kontekstowe, prawy przycisk myszy, menu pod kursorem, akcje wiersza, tabela admin]
sources:
  - "pkg:src/components/MContextMenu.vue"
  - "pkg:src/components/MMenu.vue"
  - "pkg:src/components/MMenuItem.vue"
  - "pkg:src/__tests__/MMenu.test.ts"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/components/navigation/MContextMenu.vue"
verified: { by: "B4", at: "2026-11-26", method: "test-read" }
---

## Summary

A menu that opens at the pointer on right-click inside the element you put in its `trigger` slot. It uses the same `MMenuItem`, `MMenuDivider`, variants and submenu modes as `MMenu`; only the anchor differs (source: pkg:src/components/MContextMenu.vue:2-9; pkg:src/components/MContextMenu.vue:320-324).

## Usage

### When to use

- Secondary actions on a row, a card or a canvas for pointer users (admin tables, file lists).
- As an addition to a visible action button, never as the only way to reach an action.

### When not to use

- Touch-first screens such as the warehouse worker's phone: the menu depends on the browser raising a `contextmenu` event, which a long press does not reliably produce everywhere (inferred from source: pkg:src/components/MContextMenu.vue:321). Use `MMenu` on a visible `MIconButton` or an `MBottomSheet`.
- A menu attached to a button: `MMenu`.

## Anatomy and variants

- Same props as `MMenu` minus `align`: `submenuMode` (`flyout` or `push`) and `variant` (`standard` or `expressive`) (source: pkg:src/components/MContextMenu.vue:20-47).
- The trigger wrapper is a plain `<div>` (attributes such as `class` are bound to it) around the `trigger` slot; there is no `open` slot binding and the default slot gets no `close` function (source: pkg:src/components/MContextMenu.vue:320-324; pkg:src/components/MContextMenu.vue:377).
- The panel has the same surface, 192px minimum width, `z-[500]`, corners and expressive grouping as `MMenu` (source: pkg:src/components/MContextMenu.vue:328-333; pkg:src/components/MContextMenu.vue:368-376).

## Behavior

- A `contextmenu` event on the wrapper (or any descendant) is cancelled and the menu opens at the event's pointer coordinates; the browser's own menu does not show there (source: pkg:src/components/MContextMenu.vue:260-263; pkg:src/components/MContextMenu.vue:321).
- Placement: right of and below the point, else flipped left or up, else clamped inside the window. Measured at the window's left edge so a point near the right edge does not squeeze the panel. The open animation grows from the point (source: pkg:src/components/MContextMenu.vue:215-241; lib@9a05736:CHANGELOG.md:445).
- Focus moves to the first enabled item on open; ArrowDown and ArrowUp move among `button:not(:disabled)` and `a[href]` elements with wrap-around (source: pkg:src/components/MContextMenu.vue:240; pkg:src/components/MContextMenu.vue:243-258; pkg:src/components/MContextMenu.vue:288-292).
- Closes on an item click (through the injected close, unless the item has `keepOpen`), a mousedown outside every panel of the menu tree, a scroll outside the panels, Escape, and unmount. Escape uses the library's stack: inside a dialog it closes the menu alone, and a pushed submenu steps back first (source: pkg:src/components/MContextMenu.vue:265-299; pkg:src/__tests__/MMenu.test.ts:119-187; lib@9a05736:CHANGELOG.md:355; lib@9a05736:CHANGELOG.md:1043).
- A right-click on another trigger first closes a sibling menu of the same parent (source: pkg:src/components/MContextMenu.vue:215-222).
- A right-click on the open panel itself is swallowed, so there is no browser menu on the menu (source: pkg:src/components/MContextMenu.vue:336).
- Exposed methods: `show(event)`, `showAt(x, y)` (viewport coordinates) and `hide()`. `showAt` lets you open it from a button, a key or a long-press handler (source: pkg:src/components/MContextMenu.vue:215; pkg:src/components/MContextMenu.vue:260-272).
- The panel is limited to `100vh` minus the edge margin and scrolls inside (source: pkg:src/components/MContextMenu.vue:344-350).

## Styling

- As for `MMenu`: surface `bg-surface-container`, elevation 2 (standard) or per-group elevation (expressive). Class and attributes go on the trigger wrapper, not the panel (source: pkg:src/components/MContextMenu.vue:16; pkg:src/components/MContextMenu.vue:321).
- The wrapper is a block `<div>` (no `inline-block` like `MMenu`'s), so it fills the width of its parent; give it the size of the area that should react (source: pkg:src/components/MContextMenu.vue:321).

## Accessibility

- Same gaps as `MMenu`: no `role="menu"` on the panel, no focus return, no type-ahead. Items with `selected` or `checked` carry radio or checkbox roles (see `MMenuItem`).
- A right-click context menu is not reachable by keyboard: there is no key (Shift+F10 or the Menu key) handling in the component, it listens to `contextmenu` only. Browsers raise `contextmenu` for those keys on a focused element, so it may work if the trigger content is focusable, which is a browser behaviour not tested by the library (inferred from source: pkg:src/components/MContextMenu.vue:321).
- Always offer the same actions elsewhere (a visible button), for keyboard, touch and screen-reader users.

## SSR / Nuxt

- Nothing is rendered until shown; listeners are added after mount. Auto-imported as `<MContextMenu>` (source: pkg:src/components/MContextMenu.vue:305-309; pkg:src/components/MContextMenu.vue:328).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MContextMenu, MMenuItem } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MContextMenu>
    <template #trigger>
      <div class="rounded-lg bg-surface-container p-6">Kliknij prawym przyciskiem</div>
    </template>
    <MMenuItem icon="content_copy">Kopiuj</MMenuItem>
    <MMenuItem icon="delete" danger>Usuń</MMenuItem>
  </MContextMenu>
</template>
```

### Typical: row actions with a divider and a handler

```vue
<script setup lang="ts">
import { MContextMenu, MMenuItem, MMenuDivider } from '@m3ui-vue/m3ui-vue'

const emit = defineEmits<{ open: [], remove: [] }>()
</script>

<template>
  <MContextMenu>
    <template #trigger>
      <div class="flex items-center gap-3 p-3">Plik raport.pdf</div>
    </template>
    <MMenuItem icon="open_in_new" shortcut="Enter" @click="emit('open')">Otwórz</MMenuItem>
    <MMenuDivider />
    <MMenuItem icon="delete" danger @click="emit('remove')">Usuń</MMenuItem>
  </MContextMenu>
</template>
```

### Advanced: opened from code, plus a visible button for touch and keyboard

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MContextMenu, MMenuItem, MIconButton } from '@m3ui-vue/m3ui-vue'

const menu = ref<InstanceType<typeof MContextMenu> | null>(null)

function openFromButton(e: MouseEvent) {
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  menu.value?.showAt(rect.left, rect.bottom)
}
</script>

<template>
  <MContextMenu ref="menu" variant="expressive" submenu-mode="push">
    <template #trigger>
      <div class="flex items-center justify-between p-3">
        Karta zadania
        <MIconButton icon="more_vert" label="Akcje" @click.stop="openFromButton" />
      </div>
    </template>
    <MMenuItem icon="edit">Edytuj</MMenuItem>
    <MMenuItem icon="share">Udostępnij</MMenuItem>
  </MContextMenu>
</template>
```

### Scenario: admin table row

```vue
<!-- nuxt -->
<script setup lang="ts">
defineProps<{ orderId: string }>()
const emit = defineEmits<{ open: [], copyNumber: [] }>()
</script>

<template>
  <MContextMenu>
    <template #trigger>
      <slot />
    </template>
    <MMenuItem icon="open_in_new" @click="emit('open')">Otwórz zamówienie</MMenuItem>
    <MMenuItem icon="content_copy" @click="emit('copyNumber')">Kopiuj numer</MMenuItem>
  </MContextMenu>
</template>
```

Wrap a table `<tr>` only if your table markup allows a `<div>` there; otherwise wrap the row's content cell or use a visible `MMenu` per row.

## Pitfalls

- The trigger wrapper is a `<div>`: it cannot sit directly inside `<tr>` or `<ul>` without breaking the markup (inferred from source: pkg:src/components/MContextMenu.vue:321).
- Do not rely on it for the worker UI: no touch gesture is implemented, only the `contextmenu` event.
- An action reachable only here is invisible to most users. Duplicate it in a visible control.
- The default slot has no `close`; items close the menu themselves through the injected function. To close from custom content call `hide()` on a template ref (source: pkg:src/components/MContextMenu.vue:270-272; pkg:src/components/MContextMenu.vue:377).
- Scrolling anywhere outside the panel closes the menu (source: pkg:src/components/MContextMenu.vue:295-299; lib@9a05736:CHANGELOG.md:1043).
- If the item that was clicked navigates away, the unmount mid-close is handled and the panel is removed (source: pkg:src/__tests__/MMenu.test.ts:119-154; lib@9a05736:CHANGELOG.md:709).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/navigation/MContextMenu.vue; site: https://m3ui.dev/components/navigation/mcontextmenu.
- Example apps that use it: `files`, `music`, `photo` (https://m3ui.dev/examples).
