---
id: editor-toolbar
title: "Editor toolbar: toggle buttons with tooltips, an overflow menu and shortcuts"
devices: [desktop, tablet]
components: [MToolbar, MIconButton, MTooltip, MDivider, MMenu, MMenuItem, MMenuDivider, MHotkeys]
composables: []
guidelines: [accessibility, interaction-states]
keywords: [toolbar, editor toolbar, formatting, bold, italic, text alignment, toggle button, tooltip, overflow menu, more menu, keyboard shortcuts, hotkeys]
sources:
  - "pkg:src/components/MToolbar.vue:21"
  - "pkg:src/components/MIconButton.vue:17-18"
  - "pkg:src/components/MIconButton.vue:57"
  - "pkg:src/components/MIconButton.vue:257"
  - "pkg:src/components/MTooltip.vue:70-77"
  - "pkg:src/components/MTooltip.vue:88-96"
  - "pkg:src/components/MMenu.vue:386-387"
  - "pkg:src/components/MButtonGroup.vue:2-7"
  - "pkg:src/components/MHotkeys.vue:9-16"
  - "pkg:src/components/MHotkeys.vue:79-105"
verified:
  by: "R3"
  at: "2026-12-04"
  method: source-read
---

## When

Use it above a document, a note or a canvas: a row of on/off formatting buttons (bold, italic, list), a one-of-several choice (alignment), and a "Więcej" menu for the rest. Every button has a tooltip with its name and shortcut, and the shortcuts work.

For rich text itself use `MRichTextEditor`, which brings its own formatting toolbar. For two to five page-level actions use the top app bar's actions instead.

## Components

- `MToolbar`: the bar; `variant` `docked` (full width, on an edge) or `floating` (a pill), `align`, and `#leading` / `#trailing` slots (source: pkg:src/components/MToolbar.vue:21).
- `MIconButton` with `v-model:checked` is a toggle (`aria-pressed`); `label` is its accessible name, not a visible tooltip (source: pkg:src/components/MIconButton.vue:17-18; pkg:src/components/MIconButton.vue:57; pkg:src/components/MIconButton.vue:257).
- `MTooltip` wraps one trigger (`text`, `placement`, `delay`) (source: pkg:src/components/MTooltip.vue:70-77).
- `MMenu` with the trigger in `#trigger`, `MMenuItem` (`icon`, `shortcut`, `danger`, `@click`) and `MMenuDivider`. A tooltip-wrapped icon button works as the trigger: the menu opens on any click inside its trigger box (source: pkg:src/components/MMenu.vue:386-387).
- `MHotkeys` binds the shortcuts globally while mounted (`bindings`: `keys` such as `mod+b`, `label`, `handler`) (source: pkg:src/components/MHotkeys.vue:9-16).

## M3 guideline

Icon buttons in a toolbar must say what they do: an accessible name for screen readers and a tooltip for sighted users who do not know the icon. A toggle shows its state (filled container while on). Group related buttons and separate the groups with a vertical divider; move rare actions into an overflow menu rather than shrinking the buttons.

## Code

### Formatting toolbar with alignment, overflow menu and working shortcuts

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDivider, MHotkeys, MIconButton, MMenu, MMenuDivider, MMenuItem, MToolbar, MTooltip } from '@m3ui-vue/m3ui-vue'
import type { HotkeyBinding } from '@m3ui-vue/m3ui-vue'

type Align = 'left' | 'center' | 'right'

const bold = ref(false)
const italic = ref(false)
const bullets = ref(false)
const align = ref<Align>('left')
const aligns: { value: Align, label: string, icon: string }[] = [
  { value: 'left', label: 'Wyrównaj do lewej', icon: 'format_align_left' },
  { value: 'center', label: 'Wyśrodkuj', icon: 'format_align_center' },
  { value: 'right', label: 'Wyrównaj do prawej', icon: 'format_align_right' },
]

function undo() { /* your editor's undo */ }
function redo() { /* your editor's redo */ }
function clearFormatting() {
  bold.value = false
  italic.value = false
}

const hotkeys: HotkeyBinding[] = [
  { keys: 'mod+b', label: 'Pogrubienie', handler: () => { bold.value = !bold.value } },
  { keys: 'mod+i', label: 'Kursywa', handler: () => { italic.value = !italic.value } },
  { keys: 'mod+z', label: 'Cofnij', handler: undo },
  { keys: 'mod+shift+z', label: 'Ponów', handler: redo },
]
</script>

<template>
  <MHotkeys :bindings="hotkeys" />

  <MToolbar align="start" role="toolbar" aria-label="Formatowanie">
    <MTooltip text="Pogrubienie (Ctrl+B)">
      <MIconButton v-model:checked="bold" icon="format_bold" label="Pogrubienie" />
    </MTooltip>
    <MTooltip text="Kursywa (Ctrl+I)">
      <MIconButton v-model:checked="italic" icon="format_italic" label="Kursywa" />
    </MTooltip>
    <MTooltip text="Lista punktowana">
      <MIconButton v-model:checked="bullets" icon="format_list_bulleted" label="Lista punktowana" />
    </MTooltip>

    <MDivider vertical class="mx-1 h-6" />

    <MTooltip v-for="a in aligns" :key="a.value" :text="a.label">
      <MIconButton :icon="a.icon" :label="a.label" :checked="align === a.value" @click="align = a.value" />
    </MTooltip>

    <MDivider vertical class="mx-1 h-6" />

    <MMenu align="end">
      <template #trigger>
        <MTooltip text="Więcej">
          <MIconButton icon="more_vert" label="Więcej" />
        </MTooltip>
      </template>
      <MMenuItem icon="undo" shortcut="Ctrl+Z" @click="undo">Cofnij</MMenuItem>
      <MMenuItem icon="redo" shortcut="Ctrl+Shift+Z" @click="redo">Ponów</MMenuItem>
      <MMenuDivider />
      <MMenuItem icon="format_clear" @click="clearFormatting">Wyczyść formatowanie</MMenuItem>
    </MMenu>
  </MToolbar>
</template>
```

## Phone

A text-formatting bar on a phone sits above the keyboard and holds only the few most used toggles; everything else goes into the "Więcej" menu. Tooltips need a long press there, so the label must also be clear from the icon or the menu text. Keep the buttons at least 48 dp apart from center to center.

## Wide window

There is room for every group; keep the bar at the top of the document (docked) or float it over a canvas (`variant="floating"`). Show the shortcut in the tooltip and in the menu (`shortcut`), since that is where people learn them.

## Pitfalls

- `MMenuItem`'s `shortcut` is only a hint printed in the menu: it binds nothing. Register the keys with `MHotkeys` (or your editor) as above.
- `MHotkeys` listens on the whole document and calls `preventDefault` on a match; shortcuts without a modifier are skipped while focus is in an input or a textarea, shortcuts with one (`mod+b`) are not, so they also fire while typing in a form on the same page (source: pkg:src/components/MHotkeys.vue:79-105).
- `MToolbar` sets no `role="toolbar"` or name: add both on the component, they fall through to its root `<div>`.
- `MTooltip` renders `role="tooltip"` but does not link it to the trigger with `aria-describedby`; the button's `label` is what screen readers read, so keep the tooltip text the same as the label (plus the shortcut) (source: pkg:src/components/MTooltip.vue:88-96).
- `MButtonGroup` options take only `value`, `label`, `icon` and `disabled`: an icon-only option has no accessible name and no tooltip (source: pkg:src/components/MButtonGroup.vue:2-7). For icon-only alignment buttons use `MIconButton`s with `label` and `checked`, as above; use `MButtonGroup` when the options have visible text.
- A checked `MIconButton` without `v-model:checked` (`:checked` plus your own `@click`) still renders `aria-pressed`, which is right for a one-of-several choice drawn as toggles.
