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
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/components/navigation/MMenu.vue"
  - "pkg:src/composables/_menuGroups.ts:24-31"
  - "pkg:src/components/MMenuItem.vue:130-131"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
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
- `gap`: a marker the parent reads. In an expressive menu the parent cuts the slot at each gap divider and renders each group in its own 16dp-rounded, elevated box with a gap between them; the divider itself is not drawn. In a standard menu, or with `gap` off, it is a normal line (source: pkg:src/components/MMenu.vue:58-67; pkg:src/components/MMenu.vue:435-442; pkg:src/components/MMenuDivider.vue:8-15).

## Behavior

- The component has no logic: `gap` is declared as a prop but the template never uses it. The effect comes from the parent's slot inspection (source: pkg:src/components/MMenuDivider.vue:6-23).
- Detection lives in `splitMenuGroups` (shared by `MMenu`, `MContextMenu` and `MMenuItem` flyouts): it compares the vnode type with the imported `MMenuDivider` and accepts `gap` as `''` (bare attribute), `true` or `'true'`. Fragments (a `v-for`, a `<template v-if>`) are flattened first (source: pkg:src/composables/_menuGroups.ts:4-16; pkg:src/composables/_menuGroups.ts:24-31).
- Groups with no items are dropped, so a leading, trailing or doubled gap divider adds no empty box (source: pkg:src/components/MMenu.vue:65).
- A grouped menu has no shared panel shadow or background: each group box carries its own `bg-surface-container` and elevation (source: pkg:src/components/MMenu.vue:396-412; pkg:src/components/MMenu.vue:436-442).
- In a `MContextMenu` and in flyout submenus of an expressive `MMenuItem` the grouping uses the same `splitMenuGroups` function (source: pkg:src/components/MContextMenu.vue:55-59; pkg:src/components/MContextMenu.vue:357-362; pkg:src/components/MMenuItem.vue:130-131).

## Styling

- The line is `border-outline-variant`; there is nothing else to configure. To change the gap between expressive groups you would have to override the menu's own classes, which is not supported.

## Accessibility

- A bare `<hr>` has the implicit role `separator`. Because the panel has no `role="menu"`, it is not a separator inside a menu in ARIA terms (inferred from source: pkg:src/components/MMenuDivider.vue:22).
- In a gap group the separation is purely visual (two boxes); there is no `role="group"`.

## SSR / Nuxt

- The divider itself is a static `<hr>`; no browser access. Auto-imported as `<MMenuDivider>` (source: pkg:src/components/MMenuDivider.vue:20-22).
- **Hydration hazard of `gap`.** The component is never rendered where the gap is a marker: `MMenu` calls the slot inside a `computed`, drops every gap divider VNode and renders each remaining group through `<component :is="() => group" />`, a new inline function (so a new component type) on every render of the menu. The group content is therefore unmounted and mounted again whenever the menu re-renders (open, position update, submenu navigation). The reported `Hydration node mismatch` after the first click (Nuxt, even inside `<ClientOnly>`) could not be reproduced by reading the source because the panel is not in the server HTML; this buffering is the only matching mechanism. See the `MMenu` card, SSR / Nuxt (source: pkg:src/components/MMenu.vue:63-67; pkg:src/components/MMenu.vue:436-441).
- **Safe workaround.** Use `<MMenuDivider />` without `gap` (plain `<hr>`, slot rendered directly) or a standard menu. A plain divider in an expressive menu stays inside one group (source: pkg:src/components/MMenu.vue:443; pkg:src/composables/_menuGroups.ts:20-23).
- The same hazard applies to every consumer of `splitMenuGroups`: `MMenu`, `MContextMenu` and flyout submenus in `MMenuItem`. No other grouped component in the library buffers VNodes this way except as noted in `MStack`.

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
- A gap divider hidden inside your own wrapper component is not seen, because only direct vnodes of the slot (and fragments) are compared; keep dividers as direct children. `<LazyMMenuDivider>` (Nuxt lazy component) is a different type and is not recognised either (source: pkg:src/composables/_menuGroups.ts:12-16).
- `gap` is declared but unused in the divider's own template (a prop declared with no template use), so passing `gap` as a dynamic expression only works when it evaluates to `true`/`''`/`'true'`.
- Many gap groups make a menu taller, because each group is a separate box with margins; on a phone keep to two or three groups (inferred from source: pkg:src/components/MMenu.vue:436-442).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/navigation/MMenu.vue (hosts this component); site: https://m3ui.dev/components/navigation/mmenu (there is no separate `mmenudivider` page).
