---
name: INVENTORY_RARITY_COLORS
kind: constant
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.0.3"
related: []
keywords: [inventory, rarity, colors, exported, m3ui-vue, see, signature, types]
sources:
  - "pkg:dist/api.json"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Exported by @m3ui-vue/m3ui-vue: see its signature and types.

## Examples

### Custom Items and Rich Tooltips

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MInventoryGrid, INVENTORY_RARITY_COLORS, type InventoryItem } from '@m3ui-vue/m3ui-vue'

type Loot = InventoryItem & { glyph: string; lore: string; durability?: number }

const loot = ref<Loot[]>([
  { id: 'bow', name: 'Elven Bow', glyph: '🏹', slot: 0, rarity: 'rare', durability: 72, lore: 'Strung with moonlit silk.' },
  { id: 'apple', name: 'Golden Apple', glyph: '🍎', slot: 1, quantity: 5, rarity: 'legendary', lore: 'Restores all health.' },
  { id: 'pick', name: 'Miner\'s Pick', glyph: '⛏️', slot: 3, durability: 24, lore: 'Seen better days.' },
  { id: 'map', name: 'Treasure Map', glyph: '🗺️', slot: 6, rarity: 'epic', lore: 'X marks a spot in the Ashen Dunes.' },
  { id: 'gem', name: 'Moonstone', glyph: '💎', slot: 8, quantity: 2, rarity: 'uncommon', lore: 'Cold to the touch, even in summer.' },
])
</script>

<template>
  <MInventoryGrid v-model="loot" class="max-w-xs" :rows="2" :cols="5" cell-size="fit">
    <template #item="{ item, quantity, dragging }">
      <div class="relative flex size-full items-center justify-center transition-transform" :class="dragging && 'scale-110'">
        <span class="text-[28px] leading-none">{{ item.glyph }}</span>
        <span v-if="quantity > 1" class="absolute end-1 top-0.5 text-label-small font-bold">{{ quantity }}</span>
        <span v-if="item.durability != null" class="absolute inset-x-2 bottom-1.5 h-1 rounded-full bg-surface-variant">
          <span class="block h-full rounded-full" :class="item.durability < 35 ? 'bg-error' : 'bg-success'" :style="{ width: `${item.durability}%` }" />
        </span>
      </div>
    </template>
    <template #tooltip="{ item }">
      <p class="text-title-small" :style="{ color: INVENTORY_RARITY_COLORS[item.rarity ?? 'common'] }">{{ item.name }}</p>
      <p class="text-label-small capitalize text-on-surface-variant">{{ item.rarity ?? 'common' }}</p>
      <p class="mt-1 text-body-small">{{ item.lore }}</p>
      <p v-if="item.durability != null" class="mt-1 text-label-small text-on-surface-variant">Durability {{ item.durability }}%</p>
    </template>
  </MInventoryGrid>
</template>
```
