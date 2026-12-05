---
name: MMenu
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Menus"
  url: "https://m3.material.io/components/menus/overview"
  expressive: true
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MMenu }
related: [MMenuItem, MMenuDivider, MContextMenu, MSplitButton, MSelect, MIconButton, MBottomSheet]
keywords: [menu, dropdown, dropdown menu, popup menu, overflow menu, actions menu, submenu]
sources:
  - "pkg:src/components/MMenu.vue"
  - "pkg:src/components/MMenuItem.vue"
  - "pkg:src/__tests__/MMenu.test.ts"
  - "pkg:src/__tests__/MMenuItem.test.ts"
  - "pkg:src/composables/_useEscapeStack.ts"
  - "lib@9f843a3:CHANGELOG.md"
  - "docs@5c4de07:src/pages/components/navigation/MMenu.vue"
  - "https://m3.material.io/components/menus/overview"
  - "pkg:src/components/MContextMenu.vue:358-363"
  - "pkg:src/composables/_menuGroups.ts:12-16"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A dropdown menu opened by clicking a trigger you provide in the `trigger` slot. The panel is Teleported to `<body>` and holds `MMenuItem`s and `MMenuDivider`s; items can open nested submenus through their children slot (source: pkg:src/components/MMenu.vue:387-394).

## Usage

### When to use

- A short list of actions for one object (row actions, "More" overflow, sort or view options).
- Switching one choice among a few (`MMenuItem selected`) or toggling settings (`MMenuItem checked`) without leaving the screen (source: pkg:src/components/MMenuItem.vue:38-48).
- Submenus on desktop (flyout) or on a phone (`submenu-mode="push"`).

### When not to use

- Picking a value for a form field: `MSelect`, `MAutocomplete`. A primary action with a secondary choice: `MSplitButton`.
- A menu at the pointer on right-click: `MContextMenu`.
- Many long actions on a phone: a `MBottomSheet` with big touch rows is easier to hit than a 44px menu row (see Accessibility).
- The component follows Compose Material 3's dropdown menu (positioning, springs, selectable and checkable items), per the source comments; the specification page is https://m3.material.io/components/menus/overview (not re-read for this card).

## Anatomy and variants

- Trigger wrapper (`inline-block` `<div>`) containing the `trigger` slot, which gets `{ open }`; the panel, minimum 192px wide (`min-w-48`), `z-500`, with the items inside (source: pkg:src/components/MMenu.vue:387-402).
- `variant="standard"` (default): 4dp corners, `bg-surface-container`, elevation 2 (M3 baseline menu). `variant="expressive"`: 16dp corners (M3's rounder vertical menu); with `<MMenuDivider gap />` the panel splits into independently-rounded group boxes, each with its own shadow and a small gap (source: pkg:src/components/MMenu.vue:34-45; pkg:src/components/MMenu.vue:59-68; pkg:src/components/MMenu.vue:397-413; pkg:src/components/MMenu.vue:437-443).
- `align`: which edge of the trigger the panel aligns to: `end` (default) or `start`, which follow the reading direction (`end` is the right edge, the left one on a `dir="rtl"` page), or the physical `right` / `left`. The default was `right` before 1.9.0 (same result left to right) (source: pkg:src/components/MMenu.vue:22-26; pkg:src/components/MMenu.vue:55; lib@9f843a3:CHANGELOG.md:147).
- Vertical side: below the trigger if the whole menu fits there, else above if it fits there, else on the roomier side where it scrolls (Compose's `DropdownMenuPositionProvider`); this replaced the old "above when under 200px below" rule in 1.10.0 (source: pkg:src/components/MMenu.vue:244-252; lib@9f843a3:CHANGELOG.md:132).
- `color`: `standard` (default) or `vibrant`, the tertiary-based menu (`VibrantMenuTokens`): tertiary-container panel, selected or checked items on solid tertiary, leading icon turning tertiary on hover. Works with both variants, grouped panels and submenus (source: pkg:src/components/MMenu.vue:46-51; pkg:src/components/MMenu.vue:333; lib@9f843a3:CHANGELOG.md:102).
- `maxHeight`: the tallest the panel gets before it scrolls, in px (default 400, Compose's 400dp); raise it for custom content, the panel still stays inside the window (source: pkg:src/components/MMenu.vue:52-55; pkg:src/components/MMenu.vue:249; lib@9f843a3:CHANGELOG.md:120).
- `submenuMode="flyout"` (default): a side panel next to the item, opened by click or by mouse hover. `"push"`: the whole panel is replaced by the submenu with a back header (`arrow_back` and the parent's label); no positioning, works on touch (source: pkg:src/components/MMenu.vue:27-33; pkg:src/components/MMenu.vue:421-435; pkg:src/components/MMenuItem.vue:191-201).
- Item types, in `MMenuItem`: plain, `selected` (radio-like, closes the menu), `checked` (checkbox-like, two-way bound with v-model on `checked`, keeps it open), `danger`, `disabled`, `icon` or the icon slot, `shortcut`, `to` (see the `MMenuItem` card).

## Behavior

- A click anywhere in the trigger wrapper toggles the menu, so any element in `trigger` works (button, avatar). Opening moves focus to the first enabled item (source: pkg:src/components/MMenu.vue:309-322; pkg:src/components/MMenu.vue:387).
- ArrowDown and ArrowUp move focus among the panel's `button:not(:disabled)` and `a[href]` elements, wrapping at both ends. Home, End and type-ahead are not implemented (source: pkg:src/components/MMenu.vue:288-307; pkg:src/components/MMenu.vue:363-367; lib@9f843a3:CHANGELOG.md:1040).
- Closes on: a click on an item (unless it `keepOpen`s), a mousedown outside the trigger and every panel of the menu tree, a scroll outside the panels, Escape, and an unmount (source: pkg:src/components/MMenu.vue:337-357; pkg:src/components/MMenuItem.vue:205).
- Escape goes through the library's Escape stack: a menu opened inside an `MDialog` or `MOverlay` closes alone, and a pushed submenu steps back one level before the menu closes (source: pkg:src/components/MMenu.vue:359-361; pkg:src/__tests__/MMenu.test.ts:157-188; lib@9f843a3:CHANGELOG.md:578).
- Only one child menu of the same parent stays open at a time (an "accordion" of sibling pickers); unrelated top-level menus are independent (source: pkg:src/components/MMenu.vue:213-222; pkg:src/components/MMenu.vue:311-315).
- A menu nested in another menu's slot shares one panel registry, so a click inside the inner panel does not close the outer one (source: pkg:src/components/MMenu.vue:193-207).
- Position: the vertical side comes from the trigger, the horizontal one from the panel's measured width, kept on screen (aligned edge, else the other edge, else against the window edge); max height is the room available, at most `maxHeight` (400px by default), and the panel scrolls inside (source: pkg:src/components/MMenu.vue:229-286; lib@9f843a3:CHANGELOG.md:665).
- Push submenus go back with a swipe right on touch when swiped past a third of the panel or flung (source: pkg:src/__tests__/MMenu.test.ts:50-118; lib@9f843a3:CHANGELOG.md:544).
- Open and close animate as the time-reverse of one spring trajectory (scale 0.8 to 1, alpha 0 to 1) played as a Web Animation; a mid-close unmount removes the panel from `<body>` (source: pkg:src/components/MMenu.vue:72-186; pkg:src/__tests__/MMenu.test.ts:18-48).
- Exposed: `close()` and `open` (the open state). Use a template ref to close from outside; the default slot also gets `{ close }` (source: pkg:src/components/MMenu.vue:335; pkg:src/components/MMenu.vue:444).

## Styling

- Surface `bg-surface-container` (the expressive variant is on `bg-surface-container-low` since 1.10.0; `color="vibrant"` on `bg-tertiary-container`), items `text-on-surface`, destructive items `text-error`; selected or checked items `bg-tertiary-container` (source: pkg:src/components/MMenu.vue:408-413; pkg:src/components/MMenuItem.vue:250-266).
- `class`, `style` and `aria-*` passed to `<MMenu>` go to the trigger wrapper, not the panel (attribute inheritance is switched off and the attributes are bound on the wrapper). The panel cannot be styled through them (source: pkg:src/components/MMenu.vue:18; pkg:src/components/MMenu.vue:387; lib@9f843a3:CHANGELOG.md:831).
- Do not set `overflow` or a shadow on the panel through global CSS: the clip and the shadow live on separate nested boxes on purpose, otherwise the shadow is cut (source: pkg:src/components/MMenu.vue:403-407).

## Accessibility

- The trigger wrapper and the panel have no `role="menu"` or `aria-expanded`; plain items have no `role="menuitem"`. Only `selected` items (`menuitemradio`) and `checked` items (`menuitemcheckbox`) have roles, both with `aria-checked`, and items with a submenu set `aria-haspopup="menu"` and `aria-expanded` (searched `role=` in both files) (inferred from source: pkg:src/components/MMenu.vue:386-452; pkg:src/components/MMenuItem.vue:248-269).
- Give an icon-only trigger (`MIconButton`) an accessible `label`; the menu adds nothing to it.
- Focus is not returned to the trigger after closing, and there is no focus trap: Tab leaves the open panel (the panel is at the end of `<body>`) (inferred from source: pkg:src/components/MMenu.vue:324-327).
- Material Web's reference menu is a full ARIA `menu` with type-ahead and focus return (see `content/material-web/components/menu.md`); M3UI covers positioning, arrows and Escape only.
- Items are `py-2.5` rows (about 44px with `body-large`), close to but under 48px (inferred from source: pkg:src/components/MMenuItem.vue:250).

## SSR / Nuxt

- Nothing renders until opened (a `v-if` on the open state), so the server HTML contains only the trigger wrapper. Listeners are added after mount. Auto-imported as `<MMenu>`, `<MMenuItem>`, `<MMenuDivider>` (source: pkg:src/components/MMenu.vue:369-373; pkg:src/components/MMenu.vue:393-394).
- The template has two roots (the trigger `<div>` and a `<Teleport to="body">`); attrs are bound to the trigger wrapper only. The `Teleport` has no client guard, but the panel inside it is rendered only while the menu is open, which is false on the server and on the first client render, so hydration only sees the trigger and an empty teleport. Nothing in the panel reads `window`/`document` during setup or render; measuring happens in the enter hook (source: pkg:src/components/MMenu.vue:18; pkg:src/components/MMenu.vue:230-286; pkg:src/components/MMenu.vue:389-395).
- **Grouped expressive mode (`variant="expressive"` + `<MMenuDivider gap />`) buffers VNodes.** Conditions, verified in source: (1) the default slot is called inside a `computed` with `{ close }` and its VNodes are cut into groups at each gap divider; (2) with at least two groups each group is rendered through `<component :is="() => group" />`, an inline arrow function created on every render of `MMenu`. Vue sees a new component type each time, so the whole group content is unmounted and mounted again whenever `MMenu` re-renders (it re-renders when it opens, after the enter hook writes `dropStyle`/`originX`, and on submenu navigation); item hover, focus and flyout state do not survive that. The VNodes in the cached computed are reused objects created outside the render pass (source: pkg:src/components/MMenu.vue:64-68; pkg:src/components/MMenu.vue:437-442; pkg:src/components/MMenu.vue:230-286).
- **Reported hydration problem** (`Hydration node mismatch` after the first click in Nuxt, even inside `<ClientOnly>`): this card could not reproduce it by reading the source, because the panel is never part of the server HTML. The only code that matches the symptom is the buffering above. Treat it as a known hazard of that path, not as a verified cause.
- **Safe workaround**: keep `variant="expressive"` but separate groups with a plain `<MMenuDivider />` (no `gap`), or use `variant="standard"`; both render the slot directly (`<slot v-else :close="close" />`). If you need the rounded gap groups, build them as separate `MMenu` panels or keep the slot free of reactive state and wrap the menu in a `v-if` that flips on after `onMounted`. (source: pkg:src/components/MMenu.vue:444)
- The same buffering exists in `MContextMenu` (expressive grouped mode and push submenus), in `MMenuItem` flyout submenus when the menu is expressive, and in push submenus of every `MMenu` variant. No other component in the library uses `<component :is="() => ...">` for slot content except `MStack` (see its card) (source: pkg:src/components/MContextMenu.vue:56-60; pkg:src/components/MContextMenu.vue:358-363; pkg:src/components/MMenuItem.vue:131-132; pkg:src/components/MMenuItem.vue:316-318).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MMenu, MMenuItem, MIconButton } from '@m3ui-vue/m3ui-vue'

function edit() {
  console.log('Edit')
}
</script>

<template>
  <MMenu>
    <template #trigger>
      <MIconButton icon="more_vert" label="More actions" />
    </template>
    <MMenuItem icon="edit" @click="edit">Edit</MMenuItem>
    <MMenuItem icon="delete" danger>Delete</MMenuItem>
  </MMenu>
</template>
```

### Typical: groups, a shortcut and a checked setting

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMenu, MMenuItem, MMenuDivider, MButton } from '@m3ui-vue/m3ui-vue'

const showArchived = ref(false)
const sort = ref('date')
</script>

<template>
  <MMenu align="left">
    <template #trigger="{ open }">
      <MButton variant="outlined" :icon="open ? 'expand_less' : 'expand_more'">View</MButton>
    </template>
    <MMenuItem :selected="sort === 'date'" @click="sort = 'date'">Data</MMenuItem>
    <MMenuItem :selected="sort === 'name'" @click="sort = 'name'">Name</MMenuItem>
    <MMenuDivider />
    <MMenuItem v-model:checked="showArchived">Show archived</MMenuItem>
    <MMenuItem icon="download" shortcut="Ctrl+E">Export</MMenuItem>
  </MMenu>
</template>
```

### Vibrant color and a taller panel

```vue
<script setup lang="ts">
import { MMenu, MMenuItem, MButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MMenu color="vibrant" align="start" :max-height="560">
    <template #trigger>
      <MButton variant="tonal">Actions</MButton>
    </template>
    <MMenuItem icon="edit">Edit</MMenuItem>
    <MMenuItem icon="share">Share</MMenuItem>
  </MMenu>
</template>
```

### Advanced: expressive variant, push submenus and closing from code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMenu, MMenuItem, MMenuDivider, MButton } from '@m3ui-vue/m3ui-vue'

const menu = ref<InstanceType<typeof MMenu> | null>(null)
const language = ref('de')

function pick(code: string) {
  language.value = code
  menu.value?.close()
}
</script>

<template>
  <MMenu ref="menu" variant="expressive" submenu-mode="push">
    <template #trigger>
      <MButton variant="tonal">Options</MButton>
    </template>
    <MMenuItem icon="language">
      Language
      <template #children>
        <MMenuItem :selected="language === 'de'" @click="pick('de')">Deutsch</MMenuItem>
        <MMenuItem :selected="language === 'en'" @click="pick('en')">English</MMenuItem>
      </template>
    </MMenuItem>
    <MMenuDivider gap />
    <MMenuItem icon="logout" danger>Sign out</MMenuItem>
  </MMenu>
</template>
```

### Scenario: row actions in the admin table

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{ orderId: string }>()
const emit = defineEmits<{ open: [id: string], cancel: [id: string] }>()
</script>

<template>
  <MMenu>
    <template #trigger>
      <MIconButton icon="more_vert" label="Order actions" />
    </template>
    <MMenuItem icon="open_in_new" @click="emit('open', props.orderId)">Open</MMenuItem>
    <MMenuDivider />
    <MMenuItem icon="block" danger @click="emit('cancel', props.orderId)">Cancel</MMenuItem>
  </MMenu>
</template>
```

For a destructive action open a confirmation dialog from the handler rather than acting on the click immediately.

## Pitfalls

- The panel is Teleported and not a child of your component: scoped CSS and parent `class` do not reach it (see Styling).
- A menu whose only content is conditionally rendered `MMenuItem`s inside a wrapper component loses `gap` grouping: only a `<MMenuDivider gap />` that is a direct (or fragment-level) child of the slot is recognised, because the check compares the vnode type with the imported `MMenuDivider` (so a `<LazyMMenuDivider>` or a duplicate copy of the package is not recognised and draws a plain line) (source: pkg:src/composables/_menuGroups.ts:12-16; pkg:src/composables/_menuGroups.ts:24-31).
- `variant="expressive"` with `<MMenuDivider gap />` is the one slot-buffering path and the suspected source of `Hydration node mismatch` reports; see SSR / Nuxt for the exact conditions and the workaround. Without `gap` (or with `variant="standard"`) the items go through a plain `<slot>` (source: pkg:src/components/MMenu.vue:64-68; pkg:src/components/MMenu.vue:444).
- `submenu-mode="push"` also buffers: the pushed level's header and content are stored as functions and rendered in every variant; since 1.11.0 through a stable functional component, so they keep their DOM and focus when the panel re-renders (before, an inline `<component :is>` re-created them each time) (source: pkg:src/components/MMenu.vue:431-434).
- Wrapping a trigger in a `<button>` that itself nests another `<button>` is invalid HTML; pass one element.
- Flyout submenus open on mouse hover and click; on touch only the click path works, so use `submenu-mode="push"` for phone-first screens (source: pkg:src/components/MMenuItem.vue:208-215).
- Scrolling the page closes the menu (any scroll outside the panels): fine for pointer UIs, surprising when a trigger sits in an auto-scrolling list (source: pkg:src/components/MMenu.vue:349-357; lib@9f843a3:CHANGELOG.md:967).
- An item that navigates away (a `to` item, or a handler calling the router) can unmount the menu while its close animation runs; this is handled and the panel is removed from `<body>` (source: pkg:src/__tests__/MMenu.test.ts:18-48; lib@9f843a3:CHANGELOG.md:932).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/navigation/MMenu.vue; site: https://m3ui.dev/components/navigation/mmenu (also covers `MMenuItem` and `MMenuDivider`).
- Example apps that use it: `chat`, `circuits`, `feed`, `files`, `flick`, `floor`, `forge`, `mail`, `music`, `photo`, `roadmap`, `sketchbook` (https://m3ui.dev/examples).
