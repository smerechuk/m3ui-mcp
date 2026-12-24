---
name: MMenuGroup
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MMenuGroup }
related: [MButton, MIconButton, MMenu, MMenuItem]
keywords: [menu, group, navigation, items, mmenu, mcontextmenu, compose, dropdownmenugroup, optional, title, divider, menudefaults]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MMenuGroup.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A group of items in an MMenu or MContextMenu, Compose's DropdownMenuGroup: an optional title over a divider (MenuDefaults.DropdownMenuGroupLabel), then its items. In an expressive menu each group is its own rounded box, like a `<MMenuDivider gap />` split. With `v-model` its items that have a `value` become one choice (SelectableDropdownMenuItem), or with `multiple` each an on/off setting kept in an array (CheckableDropdownMenuItem). It can also hold anything else (icon buttons, chips, a slider): it then just gives them the group's box.

## Examples

### Groups

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMenu, MButton, MMenuGroup, MMenuItem, MIconButton } from '@m3ui-vue/m3ui-vue'

const sort = ref('name')
const style = ref<string[]>(['bold'])
const zoom = ref(100)
</script>

<template>
  <MMenu variant="expressive">
    <template #trigger>
      <MButton variant="tonal" icon="tune">View</MButton>
    </template>
    <MMenuGroup v-model="sort" title="Sort by">
      <MMenuItem value="name">Name</MMenuItem>
      <MMenuItem value="date" supporting-text="Newest first">Date modified</MMenuItem>
      <MMenuItem value="size">Size</MMenuItem>
    </MMenuGroup>
    <MMenuGroup v-model="style" title="Text" multiple>
      <MMenuItem value="bold" icon="format_bold">Bold</MMenuItem>
      <MMenuItem value="italic" icon="format_italic">Italic</MMenuItem>
    </MMenuGroup>
    <MMenuGroup>
      <div class="flex items-center justify-center gap-1 px-3 py-1">
        <MIconButton icon="remove" variant="tonal" label="Zoom out" @click="zoom -= 10" />
        <span class="w-14 text-center text-label-large">{{ zoom }}%</span>
        <MIconButton icon="add" variant="tonal" label="Zoom in" @click="zoom += 10" />
      </div>
    </MMenuGroup>
  </MMenu>
  <span class="ms-3 text-body-small text-on-surface-variant">sort: {{ sort }} · text: {{ style.join(', ') || 'none' }} · zoom: {{ zoom }}%</span>
</template>
```

## Demo

- No docs page of its own.
