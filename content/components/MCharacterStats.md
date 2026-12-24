---
name: MCharacterStats
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCharacterStats }
related: [MButton]
keywords: [character, stats, games, sheet, portrait, name, class, level, optional, mexperiencebar, attributes, bars]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MCharacterStats.vue"
  - "docs@e5c48b9:src/pages/components/games/MCharacterStats.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A character sheet: portrait, name, class and level (with an optional MExperienceBar), the attributes as bars and / or a radar chart, and a summary of the equipment. Bonuses from gear show as a lighter end on each bar and on the radar. With `points` (v-model:points) and `allocatable`, each attribute gets a + button that spends a point (v-model:stats), and − to take back the ones spent in this session. Bars and the radar spring to new values. The radar is a plain SVG (no chart dependency) and lays out beside the bars when the container is wide enough. Not an M3 component.

## Examples

### Level Up

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCharacterStats, MButton, type CharacterStat, type CharacterEquipment } from '@m3ui-vue/m3ui-vue'

const level = ref(6)
const xp = ref(320)
const points = ref(3)
const stats = ref<CharacterStat[]>([
  { id: 'str', label: 'Strength', value: 14, max: 30, icon: 'fitness_center', bonus: 3, color: 'error' },
  { id: 'dex', label: 'Dexterity', value: 18, max: 30, icon: 'sprint', bonus: 2, color: 'success' },
  { id: 'int', label: 'Intellect', value: 9, max: 30, icon: 'psychology', color: 'info' },
  { id: 'vit', label: 'Vitality', value: 12, max: 30, icon: 'favorite', bonus: 5, color: 'tertiary' },
  { id: 'luck', label: 'Luck', value: 7, max: 30, icon: 'clover', color: 'warning' },
])
const gear: CharacterEquipment[] = [
  { slot: 'Weapon', name: 'Thornwood Bow', icon: 'architecture', rarity: 'rare' },
  { slot: 'Chest', name: 'Ranger\'s Jerkin', icon: 'apparel', rarity: 'uncommon' },
  { slot: 'Ring', name: 'Band of the Fox', icon: 'diamond', rarity: 'epic' },
  { slot: 'Boots', name: 'Softstep Boots', icon: 'steps', rarity: 'common' },
]
function onLevelUp() {
  points.value += 2
}
</script>

<template>
  <div class="flex w-full max-w-3xl flex-col gap-3">
    <MCharacterStats
      v-model:stats="stats"
      v-model:points="points"
      v-model:level="level"
      v-model:xp="xp"
      name="Wren Ashdown"
      subtitle="Ranger · Thornwood"
      :xp-for-level="500"
      display="both"
      allocatable
      :equipment="gear"
      class="rounded-xl bg-surface-container-low p-4"
      @level-up="onLevelUp"
    />
    <MButton variant="tonal" icon="star" class="self-start" @click="xp += 260">Finish a quest +260 XP</MButton>
  </div>
</template>
```

### Class Select

```vue
<script setup lang="ts">
import { MCharacterStats, type CharacterStat } from '@m3ui-vue/m3ui-vue'

const knight: CharacterStat[] = [
  { id: 'atk', label: 'Attack', value: 72 }, { id: 'def', label: 'Defense', value: 90 }, { id: 'spd', label: 'Speed', value: 35 },
  { id: 'mag', label: 'Magic', value: 20 }, { id: 'hp', label: 'Health', value: 85 }, { id: 'rng', label: 'Range', value: 15 },
]
const sorceress: CharacterStat[] = [
  { id: 'atk', label: 'Attack', value: 40 }, { id: 'def', label: 'Defense', value: 30 }, { id: 'spd', label: 'Speed', value: 55 },
  { id: 'mag', label: 'Magic', value: 95 }, { id: 'hp', label: 'Health', value: 45 }, { id: 'rng', label: 'Range', value: 80 },
]
</script>

<template>
  <div class="grid w-full gap-4 sm:grid-cols-2">
    <MCharacterStats :stats="knight" name="Knight" subtitle="Holds the line" display="radar" color="primary" class="rounded-xl bg-surface-container-low p-4" />
    <MCharacterStats :stats="sorceress" name="Sorceress" subtitle="Strikes from afar" display="radar" color="tertiary" class="rounded-xl bg-surface-container-low p-4" />
  </div>
</template>
```

### Training Profile

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCharacterStats, MButton, type CharacterStat } from '@m3ui-vue/m3ui-vue'

const athlete = ref<CharacterStat[]>([
  { id: 'end', label: 'Endurance', value: 62, icon: 'directions_run' },
  { id: 'pow', label: 'Power', value: 48, icon: 'bolt' },
  { id: 'mob', label: 'Mobility', value: 35, icon: 'self_improvement' },
])
function train() {
  athlete.value = athlete.value.map((s) => ({ ...s, value: Math.min(100, s.value + Math.round(Math.random() * 12)) }))
}
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-3">
    <MCharacterStats :stats="athlete" color="secondary" />
    <MButton variant="tonal" color="secondary" icon="exercise" class="self-start" @click="train">Log a workout</MButton>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/games/MCharacterStats.vue and https://m3ui.dev/components/games/mcharacterstats
