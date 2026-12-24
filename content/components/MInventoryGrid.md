---
name: MInventoryGrid
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.3"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MInventoryGrid }
related: [MIcon]
keywords: [inventory, grid, games, rpg-style, rows, cols, slots, holding, items, v-model, icon, image]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MInventoryGrid.vue"
  - "docs@e5c48b9:src/pages/components/games/MInventoryGrid.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

An RPG-style inventory: `rows` × `cols` slots holding items (v-model), each with an icon or image, a quantity, a rarity color and a size in cells. Drag an item to another slot to move it, onto another item to swap them, or onto a stack of the same item to merge into it (up to `maxStack`). Works with a mouse, a finger (long press, so a swipe still scrolls) and the keyboard (arrows move between slots, Space picks an item up, arrows choose where, Space drops, Escape cancels), with screen reader announcements. `accept` keeps items out of slots they don't belong in (equipment slots). `cellSize="fit"` sizes the slots to fill the container's width, and the `cell` slot draws in each slot under the items (an equipment slot's label or placeholder icon).

## Examples

### Backpack

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MInventoryGrid, type InventoryItem, type InventoryDropKind } from '@m3ui-vue/m3ui-vue'

const bag = ref<InventoryItem[]>([
  { id: 'sword', name: 'Iron Sword', icon: 'swords', slot: 0, h: 2, rarity: 'common' },
  { id: 'hp', name: 'Health Potion', icon: 'local_drink', slot: 1, quantity: 12, rarity: 'uncommon' },
  { id: 'hp', name: 'Health Potion', icon: 'local_drink', slot: 2, quantity: 7, rarity: 'uncommon' },
  { id: 'mana', name: 'Mana Potion', icon: 'water_drop', slot: 3, quantity: 4, rarity: 'rare' },
  { id: 'gold', name: 'Gold Coins', icon: 'paid', slot: 5, quantity: 250, maxStack: 9999, rarity: 'legendary' },
  { id: 'aegis', name: 'Aegis', icon: 'shield', slot: 8, w: 2, h: 2, rarity: 'epic' },
  { id: 'sunstone', name: 'Sunstone', icon: 'diamond', slot: 11, quantity: 3, rarity: 'legendary' },
  { id: 'key', name: 'Crypt Key', icon: 'key', slot: 18, maxStack: 1, rarity: 'rare' },
  { id: 'bread', name: 'Bread', icon: 'bakery_dining', slot: 20, quantity: 5 },
  { id: 'scroll', name: 'Scroll of Return', icon: 'history_edu', slot: 23, quantity: 2, rarity: 'uncommon' },
])
const bagNote = ref('Drag something')

function onBagMove(e: { item: InventoryItem; kind: InventoryDropKind; other?: InventoryItem }) {
  bagNote.value = e.kind === 'stack' ? `Stacked ${e.item.name}`
    : e.kind === 'swap' ? `Swapped ${e.item.name} with ${e.other?.name}`
    : `Moved ${e.item.name}`
}
</script>

<template>
  <div class="flex w-full max-w-sm flex-col items-center gap-3">
    <MInventoryGrid v-model="bag" :rows="4" :cols="6" cell-size="fit" :max-stack="20" @move="onBagMove" />
    <span class="text-body-medium text-on-surface-variant">{{ bagNote }}</span>
  </div>
</template>
```

### Equipment Slots

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MInventoryGrid, MIcon, type InventoryItem } from '@m3ui-vue/m3ui-vue'

type Gear = InventoryItem & { kind: 'head' | 'body' | 'weapon' | 'ring' | 'feet'; atk?: number; def?: number }

const equipSlots = [
  { kind: 'head', label: 'Head', icon: 'crown' },
  { kind: 'body', label: 'Body', icon: 'apparel' },
  { kind: 'weapon', label: 'Weapon', icon: 'swords' },
  { kind: 'ring', label: 'Ring', icon: 'diamond' },
  { kind: 'feet', label: 'Feet', icon: 'hiking' },
]
// Slots 0 to 4 are the gear row: each takes one kind. The rest is a bag
const fits = (item: Gear, slot: number) => slot >= 5 || item.kind === equipSlots[slot]!.kind

const gear = ref<Gear[]>([
  { id: 'circlet', name: 'Iron Circlet', icon: 'crown', slot: 0, kind: 'head', def: 6, rarity: 'rare' },
  { id: 'plate', name: 'Plate Armor', icon: 'apparel', slot: 1, kind: 'body', def: 24, rarity: 'rare' },
  { id: 'sword', name: 'Rusty Sword', icon: 'swords', slot: 2, kind: 'weapon', atk: 8 },
  { id: 'wand', name: 'Starfall Wand', icon: 'wand_stars', slot: 6, kind: 'weapon', atk: 21, rarity: 'epic' },
  { id: 'robe', name: 'Silk Robe', icon: 'checkroom', slot: 7, kind: 'body', def: 9, rarity: 'uncommon' },
  { id: 'ring', name: 'Ring of Ember', icon: 'diamond', slot: 9, kind: 'ring', atk: 6, rarity: 'legendary' },
  { id: 'boots', name: 'Swift Boots', icon: 'hiking', slot: 12, kind: 'feet', def: 4, rarity: 'uncommon' },
  { id: 'crown', name: 'Crown of Ash', icon: 'crown', slot: 16, kind: 'head', def: 12, atk: 4, rarity: 'legendary' },
])
const stats = computed(() => gear.value
  .filter((g) => g.slot < 5)
  .reduce((s, g) => ({ atk: s.atk + (g.atk ?? 0), def: s.def + (g.def ?? 0) }), { atk: 0, def: 0 }))

const gearNote = ref('')
let gearNoteTimer: ReturnType<typeof setTimeout> | undefined
function onReject(e: { item: Gear; slot: number }) {
  gearNote.value = `${e.item.name} doesn't go there`
  clearTimeout(gearNoteTimer)
  gearNoteTimer = setTimeout(() => (gearNote.value = ''), 2500)
}
</script>

<template>
  <div class="flex w-full max-w-xs flex-col items-center gap-2">
    <MInventoryGrid v-model="gear" :rows="4" :cols="5" cell-size="fit" :accept="fits" label="Equipment and bag" @reject="onReject">
      <template #cell="{ slot }">
        <span v-if="slot < 5" class="flex size-full flex-col items-center justify-center gap-0.5 rounded-sm bg-primary/8">
          <MIcon :name="equipSlots[slot]!.icon" :size="20" class="opacity-60" />
          <span class="text-[10px] leading-none">{{ equipSlots[slot]!.label }}</span>
        </span>
      </template>
    </MInventoryGrid>
    <div class="mt-1 flex gap-5 text-label-large">
      <span class="flex items-center gap-1"><MIcon name="swords" :size="18" /> Attack {{ stats.atk }}</span>
      <span class="flex items-center gap-1"><MIcon name="shield" :size="18" /> Defense {{ stats.def }}</span>
    </div>
    <span class="h-5 text-body-small text-error">{{ gearNote }}</span>
  </div>
</template>
```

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

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/games/MInventoryGrid.vue and https://m3ui.dev/components/games/minventorygrid
