---
name: MEquipmentPanel
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MEquipmentPanel }
related: [MCharacterStats, MChip, MInventoryGrid]
keywords: [equipment, panel, games, paper, doll, slots, around, figure, start, column, end, row]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MEquipmentPanel.vue"
  - "docs@e5c48b9:src/pages/components/games/MEquipmentPanel.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A paper doll: equipment slots around a figure (start column, end column, a row under it). Drag an equipped item to another slot that takes it to move it (onto an equipped one to swap them); with a `dragGroup` shared with an MInventoryGrid, drag items from the inventory onto a slot to equip them (what was there goes back to the inventory, where the new one came from) and from a slot back to the inventory to unequip them. While an item is carried, the slots that take it glow and the one under it shows whether it fits. Mouse, pen and finger (long press) through the library's drag pattern; keyboard: Tab through the slots, Delete or Backspace unequips. Rich tooltips with the `tooltip` slot, the item's name otherwise. `v-model` maps slot ids to items. Not an M3 component.

## Examples

### Gear Up

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MEquipmentPanel, MInventoryGrid, MCharacterStats, MChip, type EquipmentSlot, type EquipmentItem, type InventoryItem, type CharacterStat } from '@m3ui-vue/m3ui-vue'

const slots: EquipmentSlot[] = [
  { id: 'head', label: 'Head', icon: 'face', accept: ['head'], side: 'start' },
  { id: 'neck', label: 'Neck', icon: 'circle', accept: ['neck'], side: 'start' },
  { id: 'chest', label: 'Chest', icon: 'apparel', accept: ['chest'], side: 'start' },
  { id: 'hands', label: 'Hands', icon: 'back_hand', accept: ['hands'], side: 'start' },
  { id: 'cloak', label: 'Cloak', icon: 'checkroom', accept: ['cloak'], side: 'end' },
  { id: 'legs', label: 'Legs', icon: 'airline_seat_legroom_normal', accept: ['legs'], side: 'end' },
  { id: 'feet', label: 'Feet', icon: 'steps', accept: ['feet'], side: 'end' },
  { id: 'ring', label: 'Ring', icon: 'diamond', accept: ['ring'], side: 'end' },
  { id: 'main', label: 'Main hand', icon: 'swords', accept: ['weapon'], side: 'bottom' },
  { id: 'off', label: 'Off hand', icon: 'shield', accept: ['shield', 'weapon'], side: 'bottom' },
]
const equipped = ref<Record<string, EquipmentItem | null | undefined>>({
  chest: { id: 'jerkin', name: 'Leather Jerkin', icon: 'apparel', type: 'chest', rarity: 'common', def: 4 },
  main: { id: 'shortsword', name: 'Shortsword', icon: 'swords', type: 'weapon', rarity: 'common', atk: 6 },
})
const bag = ref<InventoryItem[]>([
  { id: 'helm', name: 'Owl Helm', icon: 'shield_person', type: 'head', rarity: 'rare', def: 5, slot: 0 },
  { id: 'blade', name: 'Moonblade', icon: 'swords', type: 'weapon', rarity: 'epic', atk: 14, slot: 1 },
  // … buckler, boots, amulet, ring, cloak, apples …
])
const log = ref<string[]>([])
const gearStat = (key: 'atk' | 'def') => Object.values(equipped.value).reduce((s, it) => s + (Number(it?.[key]) || 0), 0)
const stats = computed<CharacterStat[]>(() => [
  { id: 'atk', label: 'Attack', value: 10, bonus: gearStat('atk'), max: 60, icon: 'swords', color: 'error' },
  { id: 'def', label: 'Defense', value: 8, bonus: gearStat('def'), max: 60, icon: 'shield', color: 'info' },
])
</script>

<template>
  <div class="flex w-full flex-col gap-4 lg:flex-row lg:items-start">
    <MEquipmentPanel v-model="equipped" :slots="slots" drag-group="hero" class="lg:max-w-md"
      @equip="log.unshift(`Equipped ${$event.item.name}`)" @unequip="log.unshift(`Unequipped ${$event.item.name}`)" />
    <div class="flex min-w-0 flex-1 flex-col gap-3">
      <MInventoryGrid v-model="bag" :rows="3" :cols="6" cell-size="fit" drag-group="hero" />
      <MCharacterStats :stats="stats" />
      <div class="flex flex-wrap gap-1.5">
        <MChip v-for="(l, i) in log.slice(0, 3)" :key="i">{{ l }}</MChip>
      </div>
    </div>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/games/MEquipmentPanel.vue and https://m3ui.dev/components/games/mequipmentpanel
