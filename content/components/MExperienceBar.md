---
name: MExperienceBar
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.3"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MExperienceBar }
related: [MButton, MIcon, MIconButton]
keywords: [experience, bar, games, level, badge, progress, toward, next]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MExperienceBar.vue"
  - "docs@e5c48b9:src/pages/components/games/MExperienceBar.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

An experience bar: the level in a badge, the progress toward the next one in a bar. When the XP crosses a level (the parent raises `level`, or passes more `xp` than the level needs) the bar fills up, the badge bursts, the bar starts again from empty and goes on to the new progress, once per level gained, emitting `level-up` each time. XP within a level that needs `xpForLevel(level)`; a lower level or XP just jumps there. With `v-model:level` and `v-model:xp` the carried-over values are written back, so the parent's state matches the bar: pass the XP gained as `xp += 250` and read the new level from `level`. Not an M3 spec component.

## Examples

### Quest Rewards

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MExperienceBar, MButton, MIcon } from '@m3ui-vue/m3ui-vue'

// Kept in sync by the bar: XP past a level rolls into the next one
const questLevel = ref(1)
const questXp = ref(60)
const xpCurve = (level: number) => 100 + (level - 1) * 75
const rewards: Record<number, string> = { 2: 'Sprint', 3: 'The forge', 5: 'A mount', 8: 'Second talent row', 10: 'Raids' }
const unlocked = ref<{ level: number; reward: string }[]>([])

function onLevelUp(level: number) {
  unlocked.value = [{ level, reward: rewards[level] ?? '+1 talent point' }, ...unlocked.value].slice(0, 3)
}
function newCharacter() {
  questLevel.value = 1
  questXp.value = 0
  unlocked.value = []
}
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-4">
    <MExperienceBar v-model:level="questLevel" v-model:xp="questXp" :xp-for-level="xpCurve" size="lg" @level-up="onLevelUp" />
    <div class="flex flex-wrap gap-2">
      <MButton variant="tonal" icon="pets" @click="questXp += 40">Slay a wolf +40</MButton>
      <MButton variant="tonal" icon="assignment_turned_in" @click="questXp += 350">Finish a quest +350</MButton>
      <MButton icon="castle" @click="questXp += 2500">Clear the keep +2500</MButton>
      <MButton variant="text" icon="replay" @click="newCharacter">New character</MButton>
    </div>
    <code class="text-body-small text-on-surface-variant">save → { level: {{ questLevel }}, xp: {{ questXp }} }</code>
    <ul class="min-h-20 space-y-1 text-body-medium">
      <li v-for="u in unlocked" :key="u.level" class="flex items-center gap-2">
        <MIcon name="lock_open" :size="18" class="text-primary" />
        Level {{ u.level }}: {{ u.reward }}
      </li>
    </ul>
  </div>
</template>
```

### Synced From the Server

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MExperienceBar, MButton } from '@m3ui-vue/m3ui-vue'

const player = ref({ level: 7, xp: 820 })

// What the server answers after a play session elsewhere
function syncPlayer() {
  player.value = { level: player.value.level + 1 + Math.floor(Math.random() * 2), xp: Math.floor(Math.random() * 900) }
}
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-4">
    <MExperienceBar v-model:xp="player.xp" v-model:level="player.level" :xp-for-level="1000" color="tertiary" badge-shape="SoftBurst" />
    <div class="flex flex-wrap gap-2">
      <MButton variant="tonal" color="tertiary" icon="sync" @click="syncPlayer">Sync from server</MButton>
      <MButton variant="text" color="tertiary" icon="redeem" @click="player.xp += 400">Daily bonus +400</MButton>
    </div>
    <code class="text-body-small text-on-surface-variant">GET /api/me → {{ JSON.stringify(player) }}</code>
  </div>
</template>
```

### Skills

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MExperienceBar, MIconButton, type ShapeName } from '@m3ui-vue/m3ui-vue'

const skillCurve = (level: number) => 60 * level
const skills = ref<{ name: string; icon: string; color: string; shape: ShapeName; xp: number }[]>([
  { name: 'Mining', icon: 'hardware', color: '#8d6e63', shape: 'Gem', xp: 140 },
  { name: 'Fishing', icon: 'set_meal', color: 'info', shape: 'Clover8Leaf', xp: 40 },
  { name: 'Cooking', icon: 'skillet', color: 'error', shape: 'Sunny', xp: 300 },
  { name: 'Magic', icon: 'wand_stars', color: 'tertiary', shape: 'Flower', xp: 610 },
])
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-3">
    <div v-for="s in skills" :key="s.name" class="flex items-center gap-2">
      <span class="w-16 shrink-0 text-label-large">{{ s.name }}</span>
      <MExperienceBar class="min-w-0 flex-1" :xp="s.xp" :xp-for-level="skillCurve" :color="s.color" :badge-shape="s.shape" size="sm" />
      <MIconButton :icon="s.icon" :label="`Train ${s.name}`" variant="tonal" @click="s.xp += 35" />
    </div>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/games/MExperienceBar.vue and https://m3ui.dev/components/games/mexperiencebar
