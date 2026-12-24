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
keywords: [context menu, right click, contextmenu, pointer menu, popup at cursor]
sources:
  - "pkg:src/components/MContextMenu.vue"
  - "pkg:src/components/MMenu.vue"
  - "pkg:src/components/MMenuItem.vue"
  - "pkg:src/__tests__/MMenu.test.ts"
  - "lib@cdd6293:CHANGELOG.md"
  - "docs@e5c48b9:src/pages/components/navigation/MContextMenu.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A menu that opens at the pointer on right-click inside the element you put in its `trigger` slot. It uses the same `MMenuItem`, `MMenuDivider`, variants and submenu modes as `MMenu`; only the anchor differs (source: pkg:src/components/MContextMenu.vue:3-10; pkg:src/components/MContextMenu.vue:209-213).

## Usage

### When to use

- Secondary actions on a row, a card or a canvas for pointer users (admin tables, file lists).
- As an addition to a visible action button, never as the only way to reach an action.

### When not to use

- Touch-first screens such as the warehouse worker's phone: the menu depends on the browser raising a `contextmenu` event, which a long press does not reliably produce everywhere (inferred from source: pkg:src/components/MContextMenu.vue:210). Use `MMenu` on a visible `MIconButton` or an `MBottomSheet`.
- A menu attached to a button: `MMenu`.

## Anatomy and variants

- Same props as `MMenu` minus `align` and `maxHeight`: `submenuMode` (`flyout` or `push`), `variant` (`standard` or `expressive`) and `color` (`standard` or `vibrant`, since 1.10.0) (source: pkg:src/components/MContextMenu.vue:24-79).
- `color="vibrant"` is the tertiary-based menu (`VibrantMenuTokens`): tertiary-container panel, selected or checked items on solid tertiary; it works with both variants, grouped panels and submenus (source: pkg:src/components/MContextMenu.vue:46-50; pkg:src/components/MContextMenu.vue:205; lib@cdd6293:CHANGELOG.md:734).
- The trigger wrapper is a plain `<div>` (attributes such as `class` are bound to it) around the `trigger` slot; there is no `open` slot binding and the default slot gets no `close` function (source: pkg:src/components/MContextMenu.vue:209-213; pkg:src/components/MContextMenu.vue:261).
- The panel has the same surface, 192px minimum width, `z-[500]`, corners and expressive grouping as `MMenu` (source: pkg:src/components/MContextMenu.vue:217-225; pkg:src/components/MContextMenu.vue:261).

## Behavior

- A `contextmenu` event on the wrapper (or any descendant) is cancelled and the menu opens at the event's pointer coordinates; the browser's own menu does not show there (source: pkg:src/components/MContextMenu.vue:181-187; pkg:src/components/MContextMenu.vue:210).
- Placement: right of and below the point, else flipped left or up, else clamped inside the window. Measured at the window's left edge so a point near the right edge does not squeeze the panel. The open animation grows from the point (source: pkg:src/components/MContextMenu.vue:134-166; lib@cdd6293:CHANGELOG.md:1300).
- Focus moves to the first enabled item on open; ArrowDown and ArrowUp move among `button:not(:disabled)` and `a[href]` elements with wrap-around (source: pkg:src/components/MContextMenu.vue:161; pkg:src/components/MContextMenu.vue:168-176; pkg:src/components/MContextMenu.vue:206).
- Closes on an item click (through the injected close, unless the item has `keepOpen`), a mousedown outside every panel of the menu tree, a scroll outside the panels, Escape, and unmount. Escape uses the library's stack: inside a dialog it closes the menu alone, and a pushed submenu steps back first (source: pkg:src/components/MContextMenu.vue:200-206; pkg:src/__tests__/MMenu.test.ts:120-188; lib@cdd6293:CHANGELOG.md:1210; lib@cdd6293:CHANGELOG.md:1898).
- A right-click on another trigger first closes a sibling menu of the same parent (source: pkg:src/components/MContextMenu.vue:134-143).
- A right-click on the open panel itself is swallowed, so there is no browser menu on the menu (source: pkg:src/components/MContextMenu.vue:228).
- Exposed methods: `show(event)`, `showAt(x, y)` (viewport coordinates) and `hide()`. `showAt` lets you open it from a button, a key or a long-press handler (source: pkg:src/components/MContextMenu.vue:134; pkg:src/components/MContextMenu.vue:181-206).
- The panel is limited to `100vh` minus the edge margin and scrolls inside (source: pkg:src/components/MContextMenu.vue:236-242).

## Styling

- As for `MMenu`: surface `bg-surface-container`, elevation 2 (standard) or per-group elevation (expressive; its panel is on `surface-container-low` since 1.10.0), `bg-tertiary-container` with `color="vibrant"` (source: pkg:src/components/MContextMenu.vue:205).
- Class and attributes go on the trigger wrapper, not the panel (`inheritAttrs: false`, the root is a fragment: wrapper plus Teleport) (source: pkg:src/components/MContextMenu.vue:22; pkg:src/components/MContextMenu.vue:210).
- The panel is `fixed z-[500] min-w-48` with `max-width: calc(100vw - 2 * margin)`. Inside it an inner box with `overflow-y-auto overflow-x-hidden overscroll-contain py-1` carries the background and the corner radius (`rounded-xs` standard, `rounded-lg` expressive); a long menu scrolls there (source: pkg:src/components/MContextMenu.vue:216-247).
- The wrapper is a block `<div>` (no `inline-block` like `MMenu`'s), so it fills the width of its parent; give it the size of the area that should react (source: pkg:src/components/MContextMenu.vue:210).

## Accessibility

- Same gaps as `MMenu`: no `role="menu"` on the panel, no focus return, no type-ahead. Items with `selected` or `checked` carry radio or checkbox roles (see `MMenuItem`).
- A right-click context menu is not reachable by keyboard: there is no key (Shift+F10 or the Menu key) handling in the component, it listens to `contextmenu` only. Browsers raise `contextmenu` for those keys on a focused element, so it may work if the trigger content is focusable, which is a browser behaviour not tested by the library (inferred from source: pkg:src/components/MContextMenu.vue:210).
- Always offer the same actions elsewhere (a visible button), for keyboard, touch and screen-reader users.

## SSR / Nuxt

- Nothing is rendered until shown; listeners are added after mount. Auto-imported as `<MContextMenu>` (source: pkg:src/components/MContextMenu.vue:206; pkg:src/components/MContextMenu.vue:217).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MContextMenu, MMenuItem } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MContextMenu>
    <template #trigger>
      <div class="rounded-lg bg-surface-container p-6">Right-click here</div>
    </template>
    <MMenuItem icon="content_copy">Copy</MMenuItem>
    <MMenuItem icon="delete" danger>Delete</MMenuItem>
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
      <div class="flex items-center gap-3 p-3">File report.pdf</div>
    </template>
    <MMenuItem icon="open_in_new" shortcut="Enter" @click="emit('open')">Open</MMenuItem>
    <MMenuDivider />
    <MMenuItem icon="delete" danger @click="emit('remove')">Delete</MMenuItem>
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
        Task card
        <MIconButton icon="more_vert" label="Actions" @click.stop="openFromButton" />
      </div>
    </template>
    <MMenuItem icon="edit">Edit</MMenuItem>
    <MMenuItem icon="share">Share</MMenuItem>
  </MContextMenu>
</template>
```

### Vibrant color

```vue
<script setup lang="ts">
import { MContextMenu, MMenuItem } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MContextMenu color="vibrant" variant="expressive">
    <template #trigger>
      <div class="rounded-lg bg-surface-container p-6">Right-click here</div>
    </template>
    <MMenuItem icon="content_copy">Copy</MMenuItem>
    <MMenuItem icon="delete" danger>Delete</MMenuItem>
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
    <MMenuItem icon="open_in_new" @click="emit('open')">Open order</MMenuItem>
    <MMenuItem icon="content_copy" @click="emit('copyNumber')">Copy number</MMenuItem>
  </MContextMenu>
</template>
```

Wrap a table `<tr>` only if your table markup allows a `<div>` there; otherwise wrap the row's content cell or use a visible `MMenu` per row.

## Pitfalls

- `variant="expressive"` with `<MMenuDivider gap />` is the risky combination in Nuxt SSR. The default slot is called inside a `computed` (outside the render), the resulting VNodes are split into groups and re-rendered through `<component :is="() => group" />`. A Nuxt project reported `Hydration node mismatch` after the first click with this mode (even inside `<ClientOnly>`); the cause is this VNode buffering, not your markup. Use `variant="standard"` with a plain `<MMenuDivider />`, or render the menu only on the client (`v-if` after mount) when you need grouped panels. The same `() => vnodes` trick renders pushed submenu content and header (source: pkg:src/components/MContextMenu.vue:81-89; pkg:src/components/MContextMenu.vue:258-261).
- The default slot is invoked a second time in `groups` whenever `variant="expressive"` (even without a gap), in addition to the normal `<slot />` render, so side effects in slot content run twice (source: pkg:src/components/MContextMenu.vue:86-89; pkg:src/components/MContextMenu.vue:261).
- `submenuMode` is passed to items once via `provide('m-menu-nav', { mode: props.submenuMode, ... })`, a plain object, so changing the prop after setup does not switch flyout/push. `variant` and `color` are provided as computed refs and do update (source: pkg:src/components/MContextMenu.vue:205).
- The trigger wrapper is a `<div>`: it cannot sit directly inside `<tr>` or `<ul>` without breaking the markup (inferred from source: pkg:src/components/MContextMenu.vue:210).
- Do not rely on it for the worker UI: no touch gesture is implemented, only the `contextmenu` event.
- An action reachable only here is invisible to most users. Duplicate it in a visible control.
- The default slot has no `close`; items close the menu themselves through the injected function. To close from custom content call `hide()` on a template ref (source: pkg:src/components/MContextMenu.vue:205-206; pkg:src/components/MContextMenu.vue:261).
- Scrolling anywhere outside the panel closes the menu (source: pkg:src/components/MContextMenu.vue:206; lib@cdd6293:CHANGELOG.md:1898).
- If the item that was clicked navigates away, the unmount mid-close is handled and the panel is removed (source: pkg:src/__tests__/MMenu.test.ts:120-155; lib@cdd6293:CHANGELOG.md:1564).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/navigation/MContextMenu.vue; site: https://m3ui.dev/components/navigation/mcontextmenu.
- Example apps that use it: `files`, `music`, `photo` (https://m3ui.dev/examples).
