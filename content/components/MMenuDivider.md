---
name: MMenuDivider
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Menus"
  url: "https://m3.material.io/components/menus/overview"
  expressive: true
since: "0.5.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MMenuDivider }
related: [MMenu, MMenuItem, MContextMenu, MDivider]
keywords: [menu divider, separator, menu group, gap, expressive menu, rounded groups, linia w menu, podział menu, grupa pozycji, odstęp]
sources:
  - "pkg:src/components/MMenuDivider.vue"
  - "pkg:src/components/MMenu.vue"
  - "pkg:src/components/MContextMenu.vue"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/components/navigation/MMenu.vue"
verified: { by: "B4", at: "2026-11-26", method: "source-read" }
---

## Summary

A thin separator between groups of items in an `MMenu` or `MContextMenu`. With `gap` in an expressive menu it instead splits the panel into separate rounded boxes (source: pkg:src/components/MMenuDivider.vue:2-5; pkg:src/components/MMenuDivider.vue:21-23).

## Usage

### When to use

- Between logically different groups of items (view options, then actions, then destructive ones).
- `gap` with the expressive variant on a menu to show groups as floating cards.

### When not to use

- Inside a page layout or a list: use `MDivider`. This component's only job is menu separation.

## Anatomy and variants

- Plain: an `<hr>` with `my-1 border-outline-variant` (source: pkg:src/components/MMenuDivider.vue:22).
- `gap`: a marker the parent reads. In an expressive menu the parent cuts the slot at each gap divider and renders each group in its own 16dp-rounded, elevated box with a gap between them; the divider itself is not drawn. In a standard menu, or with `gap` off, it is a normal line (source: pkg:src/components/MMenu.vue:59-79; pkg:src/components/MMenu.vue:421-428; pkg:src/components/MMenuDivider.vue:8-15).

## Behavior

- The component has no logic: `gap` is declared as a prop but the template never uses it. The effect comes from the parent's slot inspection (source: pkg:src/components/MMenuDivider.vue:6-23).
- Detection compares the vnode type with `MMenuDivider` and accepts `gap` as `''` (bare attribute), `true` or `'true'`. Fragments (a `v-for`, a `<template v-if>`) are flattened first (source: pkg:src/components/MMenu.vue:47-63).
- Groups with no items are dropped, so a leading, trailing or doubled gap divider adds no empty box (source: pkg:src/components/MMenu.vue:77).
- A grouped menu has no shared panel shadow or background: each group box carries its own `bg-surface-container` and elevation (source: pkg:src/components/MMenu.vue:383-399; pkg:src/components/MMenu.vue:422-428).
- In a `MContextMenu` the grouping logic is the same code (copied into that file) (source: pkg:src/components/MContextMenu.vue:46-77; pkg:src/components/MContextMenu.vue:370-376).

## Styling

- The line is `border-outline-variant`; there is nothing else to configure. To change the gap between expressive groups you would have to override the menu's own classes, which is not supported.

## Accessibility

- A bare `<hr>` has the implicit role `separator`. Because the panel has no `role="menu"`, it is not a separator inside a menu in ARIA terms (inferred from source: pkg:src/components/MMenuDivider.vue:22).
- In a gap group the separation is purely visual (two boxes); there is no `role="group"`.

## SSR / Nuxt

- A static element rendered inside an opened menu; no browser access. Auto-imported as `<MMenuDivider>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MMenu, MMenuItem, MMenuDivider, MButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MMenu>
    <template #trigger><MButton>Plik</MButton></template>
    <MMenuItem icon="save">Zapisz</MMenuItem>
    <MMenuDivider />
    <MMenuItem icon="logout" danger>Zamknij</MMenuItem>
  </MMenu>
</template>
```

### Typical: expressive menu with grouped boxes

```vue
<script setup lang="ts">
import { MMenu, MMenuItem, MMenuDivider, MIconButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MMenu variant="expressive">
    <template #trigger><MIconButton icon="more_vert" label="Menu" /></template>
    <MMenuItem icon="edit">Edytuj</MMenuItem>
    <MMenuItem icon="content_copy">Duplikuj</MMenuItem>
    <MMenuDivider gap />
    <MMenuItem icon="archive">Archiwizuj</MMenuItem>
    <MMenuDivider gap />
    <MMenuItem icon="delete" danger>Usuń</MMenuItem>
  </MMenu>
</template>
```

### Advanced: a generated list of groups

```vue
<script setup lang="ts">
import { MMenu, MMenuItem, MMenuDivider, MButton } from '@m3ui-vue/m3ui-vue'

const groups = [
  [{ id: 'a', label: 'Otwórz' }, { id: 'b', label: 'Podgląd' }],
  [{ id: 'c', label: 'Pobierz' }],
  [{ id: 'd', label: 'Usuń' }],
]
</script>

<template>
  <MMenu variant="expressive">
    <template #trigger><MButton variant="tonal">Akcje</MButton></template>
    <template v-for="(group, gi) in groups" :key="gi">
      <MMenuDivider v-if="gi > 0" gap />
      <MMenuItem v-for="item in group" :key="item.id">{{ item.label }}</MMenuItem>
    </template>
  </MMenu>
</template>
```

### Scenario: context menu of an order row

```vue
<!-- nuxt -->
<template>
  <MContextMenu variant="expressive">
    <template #trigger>
      <div class="p-3">Wiersz zamówienia</div>
    </template>
    <MMenuItem icon="open_in_new">Otwórz</MMenuItem>
    <MMenuDivider gap />
    <MMenuItem icon="block" danger>Anuluj</MMenuItem>
  </MContextMenu>
</template>
```

## Pitfalls

- `gap` does nothing in a standard menu: you get an ordinary line. Set the expressive variant on the menu, not on the divider.
- A gap divider hidden inside your own wrapper component is not seen, because only direct vnodes of the slot (and fragments) are compared; keep dividers as direct children (source: pkg:src/components/MMenu.vue:59-63).
- Many gap groups make a menu taller, because each group is a separate box with margins; on a phone keep to two or three groups (inferred from source: pkg:src/components/MMenu.vue:422-428).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/navigation/MMenu.vue (hosts this component); site: https://m3ui.dev/components/navigation/mmenu (there is no separate `mmenudivider` page).
