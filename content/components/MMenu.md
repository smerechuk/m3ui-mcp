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
keywords: [menu, dropdown, dropdown menu, popup menu, overflow menu, actions menu, submenu, menu rozwijane, menu kontekstowe, lista rozwijana, podmenu, więcej akcji, trzy kropki, menu akcji]
sources:
  - "pkg:src/components/MMenu.vue"
  - "pkg:src/components/MMenuItem.vue"
  - "pkg:src/__tests__/MMenu.test.ts"
  - "pkg:src/__tests__/MMenuItem.test.ts"
  - "pkg:src/composables/_useEscapeStack.ts"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/components/navigation/MMenu.vue"
  - "https://m3.material.io/components/menus/overview"
verified: { by: "B4", at: "2026-11-26", method: "test-read" }
---

## Summary

A dropdown menu opened by clicking a trigger you provide in the `trigger` slot. The panel is Teleported to `<body>` and holds `MMenuItem`s and `MMenuDivider`s; items can open nested submenus through their children slot (source: pkg:src/components/MMenu.vue:373-380).

## Usage

### When to use

- A short list of actions for one object (row actions, "More" overflow, sort or view options).
- Switching one choice among a few (`MMenuItem selected`) or toggling settings (`MMenuItem checked`) without leaving the screen (source: pkg:src/components/MMenuItem.vue:34-44).
- Submenus on desktop (flyout) or on a phone (`submenu-mode="push"`).

### When not to use

- Picking a value for a form field: `MSelect`, `MAutocomplete`. A primary action with a secondary choice: `MSplitButton`.
- A menu at the pointer on right-click: `MContextMenu`.
- Many long actions on a phone: a `MBottomSheet` with big touch rows is easier to hit than a 44px menu row (see Accessibility).
- The component follows Compose Material 3's dropdown menu (positioning, springs, selectable and checkable items), per the source comments; the specification page is https://m3.material.io/components/menus/overview (not re-read for this card).

## Anatomy and variants

- Trigger wrapper (`inline-block` `<div>`) containing the `trigger` slot, which gets `{ open }`; the panel, minimum 192px wide (`min-w-48`), `z-500`, with the items inside (source: pkg:src/components/MMenu.vue:373-388).
- `variant="standard"` (default): 4dp corners, `bg-surface-container`, elevation 2 (M3 baseline menu). `variant="expressive"`: 16dp corners (M3's rounder vertical menu); with `<MMenuDivider gap />` the panel splits into independently-rounded group boxes, each with its own shadow and a small gap (source: pkg:src/components/MMenu.vue:29-40; pkg:src/components/MMenu.vue:59-79; pkg:src/components/MMenu.vue:383-399; pkg:src/components/MMenu.vue:422-428).
- `align`: which edge of the trigger the panel aligns to (`right` default, `left`). The panel opens below the trigger, or above when there is less than 200px below and more room above (source: pkg:src/components/MMenu.vue:20-21; pkg:src/components/MMenu.vue:244).
- `submenuMode="flyout"` (default): a side panel next to the item, opened by click or by mouse hover. `"push"`: the whole panel is replaced by the submenu with a back header (`arrow_back` and the parent's label); no positioning, works on touch (source: pkg:src/components/MMenu.vue:22-28; pkg:src/components/MMenu.vue:407-420; pkg:src/components/MMenuItem.vue:167-177).
- Item types, in `MMenuItem`: plain, `selected` (radio-like, closes the menu), `checked` (checkbox-like, two-way bound with v-model on `checked`, keeps it open), `danger`, `disabled`, `icon` or the icon slot, `shortcut`, `to` (see the `MMenuItem` card).

## Behavior

- A click anywhere in the trigger wrapper toggles the menu, so any element in `trigger` works (button, avatar). Opening moves focus to the first enabled item (source: pkg:src/components/MMenu.vue:299-312; pkg:src/components/MMenu.vue:373).
- ArrowDown and ArrowUp move focus among the panel's `button:not(:disabled)` and `a[href]` elements, wrapping at both ends. Home, End and type-ahead are not implemented (source: pkg:src/components/MMenu.vue:278-297; pkg:src/components/MMenu.vue:349-353; lib@9a05736:CHANGELOG.md:817).
- Closes on: a click on an item (unless it `keepOpen`s), a mousedown outside the trigger and every panel of the menu tree, a scroll outside the panels, Escape, and an unmount (source: pkg:src/components/MMenu.vue:323-343; pkg:src/components/MMenuItem.vue:181).
- Escape goes through the library's Escape stack: a menu opened inside an `MDialog` or `MOverlay` closes alone, and a pushed submenu steps back one level before the menu closes (source: pkg:src/components/MMenu.vue:345-347; pkg:src/__tests__/MMenu.test.ts:156-187; lib@9a05736:CHANGELOG.md:355).
- Only one child menu of the same parent stays open at a time (an "accordion" of sibling pickers); unrelated top-level menus are independent (source: pkg:src/components/MMenu.vue:223-232; pkg:src/components/MMenu.vue:301-305).
- A menu nested in another menu's slot shares one panel registry, so a click inside the inner panel does not close the outer one (source: pkg:src/components/MMenu.vue:203-217).
- Position: the vertical side comes from the trigger, the horizontal one from the panel's measured width, kept on screen (aligned edge, else the other edge, else against the window edge); max height is the room available, at most 400px, and the panel scrolls inside (source: pkg:src/components/MMenu.vue:239-276; lib@9a05736:CHANGELOG.md:442).
- Push submenus go back with a swipe right on touch when swiped past a third of the panel or flung (source: pkg:src/__tests__/MMenu.test.ts:49-117; lib@9a05736:CHANGELOG.md:321).
- Open and close animate as the time-reverse of one spring trajectory (scale 0.8 to 1, alpha 0 to 1) played as a Web Animation; a mid-close unmount removes the panel from `<body>` (source: pkg:src/components/MMenu.vue:83-196; pkg:src/__tests__/MMenu.test.ts:17-47).
- Exposed: `close()` and `open` (the open state). Use a template ref to close from outside; the default slot also gets `{ close }` (source: pkg:src/components/MMenu.vue:321; pkg:src/components/MMenu.vue:429).

## Styling

- Surface `bg-surface-container`, items `text-on-surface`, destructive items `text-error`; selected or checked items `bg-tertiary-container` (source: pkg:src/components/MMenu.vue:394-399; pkg:src/components/MMenuItem.vue:225-237).
- `class`, `style` and `aria-*` passed to `<MMenu>` go to the trigger wrapper, not the panel (attribute inheritance is switched off and the attributes are bound on the wrapper). The panel cannot be styled through them (source: pkg:src/components/MMenu.vue:16; pkg:src/components/MMenu.vue:373; lib@9a05736:CHANGELOG.md:608).
- Do not set `overflow` or a shadow on the panel through global CSS: the clip and the shadow live on separate nested boxes on purpose, otherwise the shadow is cut (source: pkg:src/components/MMenu.vue:389-393).

## Accessibility

- The trigger wrapper and the panel have no `role="menu"` or `aria-expanded`; plain items have no `role="menuitem"`. Only `selected` items (`menuitemradio`) and `checked` items (`menuitemcheckbox`) have roles, both with `aria-checked`, and items with a submenu set `aria-haspopup="menu"` and `aria-expanded` (searched `role=` in both files) (inferred from source: pkg:src/components/MMenu.vue:372-437; pkg:src/components/MMenuItem.vue:223-240).
- Give an icon-only trigger (`MIconButton`) an accessible `label`; the menu adds nothing to it.
- Focus is not returned to the trigger after closing, and there is no focus trap: Tab leaves the open panel (the panel is at the end of `<body>`) (inferred from source: pkg:src/components/MMenu.vue:314-317).
- Material Web's reference menu is a full ARIA `menu` with type-ahead and focus return (see `content/material-web/components/menu.md`); M3UI covers positioning, arrows and Escape only.
- Items are `py-2.5` rows (about 44px with `body-large`), close to but under 48px (inferred from source: pkg:src/components/MMenuItem.vue:225).

## SSR / Nuxt

- Nothing renders until opened (a `v-if` on the open state), so the server HTML contains only the trigger wrapper. Listeners are added after mount. Auto-imported as `<MMenu>`, `<MMenuItem>`, `<MMenuDivider>` (source: pkg:src/components/MMenu.vue:355-359; pkg:src/components/MMenu.vue:379-380).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MMenu, MMenuItem, MIconButton } from '@m3ui-vue/m3ui-vue'

function edit() {
  console.log('Edytuj')
}
</script>

<template>
  <MMenu>
    <template #trigger>
      <MIconButton icon="more_vert" label="Więcej akcji" />
    </template>
    <MMenuItem icon="edit" @click="edit">Edytuj</MMenuItem>
    <MMenuItem icon="delete" danger>Usuń</MMenuItem>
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
      <MButton variant="outlined" :icon="open ? 'expand_less' : 'expand_more'">Widok</MButton>
    </template>
    <MMenuItem :selected="sort === 'date'" @click="sort = 'date'">Data</MMenuItem>
    <MMenuItem :selected="sort === 'name'" @click="sort = 'name'">Nazwa</MMenuItem>
    <MMenuDivider />
    <MMenuItem v-model:checked="showArchived">Pokaż archiwalne</MMenuItem>
    <MMenuItem icon="download" shortcut="Ctrl+E">Eksportuj</MMenuItem>
  </MMenu>
</template>
```

### Advanced: expressive variant, push submenus and closing from code

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMenu, MMenuItem, MMenuDivider, MButton } from '@m3ui-vue/m3ui-vue'

const menu = ref<InstanceType<typeof MMenu> | null>(null)
const language = ref('pl')

function pick(code: string) {
  language.value = code
  menu.value?.close()
}
</script>

<template>
  <MMenu ref="menu" variant="expressive" submenu-mode="push">
    <template #trigger>
      <MButton variant="tonal">Opcje</MButton>
    </template>
    <MMenuItem icon="language">
      Język
      <template #children>
        <MMenuItem :selected="language === 'pl'" @click="pick('pl')">Polski</MMenuItem>
        <MMenuItem :selected="language === 'en'" @click="pick('en')">English</MMenuItem>
      </template>
    </MMenuItem>
    <MMenuDivider gap />
    <MMenuItem icon="logout" danger>Wyloguj</MMenuItem>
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
      <MIconButton icon="more_vert" label="Akcje zamówienia" />
    </template>
    <MMenuItem icon="open_in_new" @click="emit('open', props.orderId)">Otwórz</MMenuItem>
    <MMenuDivider />
    <MMenuItem icon="block" danger @click="emit('cancel', props.orderId)">Anuluj</MMenuItem>
  </MMenu>
</template>
```

For a destructive action open a confirmation (`useConfirm` in Packio) from the handler rather than acting on the click.

## Pitfalls

- The panel is Teleported and not a child of your component: scoped CSS and parent `class` do not reach it (see Styling).
- A menu whose only content is conditionally rendered `MMenuItem`s inside a wrapper component loses `gap` grouping: only a `<MMenuDivider gap />` that is a direct (or fragment-level) child of the slot is recognised, because the check compares the vnode type (source: pkg:src/components/MMenu.vue:47-63).
- Wrapping a trigger in a `<button>` that itself nests another `<button>` is invalid HTML; pass one element.
- Flyout submenus open on mouse hover and click; on touch only the click path works, so use `submenu-mode="push"` for phone-first screens (source: pkg:src/components/MMenuItem.vue:184-191).
- Scrolling the page closes the menu (any scroll outside the panels): fine for pointer UIs, surprising when a trigger sits in an auto-scrolling list (source: pkg:src/components/MMenu.vue:335-343; lib@9a05736:CHANGELOG.md:744).
- An item that navigates away (a `to` item, or a handler calling the router) can unmount the menu while its close animation runs; this is handled and the panel is removed from `<body>` (source: pkg:src/__tests__/MMenu.test.ts:17-47; lib@9a05736:CHANGELOG.md:709).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/navigation/MMenu.vue; site: https://m3ui.dev/components/navigation/mmenu (also covers `MMenuItem` and `MMenuDivider`).
- Example apps that use it: `chat`, `circuits`, `feed`, `files`, `flick`, `floor`, `forge`, `mail`, `music`, `photo`, `roadmap`, `sketchbook` (https://m3ui.dev/examples).
