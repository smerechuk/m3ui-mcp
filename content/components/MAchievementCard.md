---
name: MAchievementCard
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MAchievementCard }
related: [MButton, MChip]
keywords: [achievement, card, games, expressive-shape, badge, rarity, color, title, description, points, either, unlock]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MAchievementCard.vue"
  - "docs@e5c48b9:src/pages/components/games/MAchievementCard.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

An achievement: an M3 expressive-shape badge in its rarity's color, the title, description, points and either the unlock date or the progress toward it (a bar and `3 / 10`). Locked achievements are greyed out with a lock on the badge, and `secret` ones hide their title and description until unlocked. When `unlocked` turns true the card celebrates once: the badge springs and bursts, a shine sweeps across it, confetti flies in the rarity color (`celebrate`), `unlock` is emitted and it's announced. `layout="tile"` stacks it for a grid of trophies. Rarity colors are the games family's (`INVENTORY_RARITY_COLORS`). Not an M3 component.

## Examples

### Unlock It

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MAchievementCard, MButton } from '@m3ui-vue/m3ui-vue'

const kills = ref(7)
const slayer = computed(() => kills.value >= 10)
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-3">
    <MAchievementCard
      title="Wolfbane"
      description="Defeat 10 dire wolves."
      icon="pets"
      rarity="rare"
      :points="25"
      :progress="kills"
      :target="10"
      :unlocked="slayer"
      unlocked-at="2026-12-12"
    />
    <div class="flex gap-2">
      <MButton icon="swords" :disabled="slayer" @click="kills++">Slay a wolf</MButton>
      <MButton variant="text" icon="replay" @click="kills = 7">Reset</MButton>
    </div>
  </div>
</template>
```

### Trophy Case

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MAchievementCard, MButton, MChip, type AchievementRarity } from '@m3ui-vue/m3ui-vue'

interface Trophy { id: string; title: string; description: string; icon: string; rarity: AchievementRarity; unlocked: boolean; points: number; percent: number; secret?: boolean; unlockedAt?: string }
const trophies = ref<Trophy[]>([
  { id: 'first', title: 'First Steps', description: 'Finish the tutorial.', icon: 'footprint', rarity: 'common', unlocked: true, points: 5, percent: 92.4, unlockedAt: '2026-11-02' },
  { id: 'angler', title: 'Angler', description: 'Catch 50 fish.', icon: 'set_meal', rarity: 'uncommon', unlocked: true, points: 10, percent: 41.2, unlockedAt: '2026-11-19' },
  { id: 'cartographer', title: 'Cartographer', description: 'Reveal every region of the map.', icon: 'map', rarity: 'rare', unlocked: false, points: 25, percent: 12.8 },
  { id: 'untouchable', title: 'Untouchable', description: 'Beat a boss without taking damage.', icon: 'shield', rarity: 'epic', unlocked: false, points: 50, percent: 3.1 },
  { id: 'secret', title: 'The Thirteenth Bell', description: 'Ring the bell no one knows about.', icon: 'notifications_active', rarity: 'legendary', unlocked: false, points: 100, percent: 0.4, secret: true },
  { id: 'chef', title: 'Head Chef', description: 'Cook every recipe once.', icon: 'skillet', rarity: 'rare', unlocked: false, points: 25, percent: 8.6 },
])
const score = computed(() => trophies.value.filter((t) => t.unlocked).reduce((s, t) => s + t.points, 0))
function unlockNext() {
  const next = trophies.value.find((t) => !t.unlocked)
  if (next) next.unlocked = true
  if (next) next.unlockedAt = new Date().toISOString()
}
function lockAll() {
  trophies.value.forEach((t, i) => { if (i > 1) t.unlocked = false })
}
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <div class="flex flex-wrap items-center gap-2">
      <MChip tone="primary" icon="military_tech">{{ score }} points</MChip>
      <MButton variant="tonal" icon="lock_open" @click="unlockNext">Unlock next</MButton>
      <MButton variant="text" icon="lock" @click="lockAll">Lock again</MButton>
    </div>
    <div class="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-3">
      <MAchievementCard v-for="t in trophies" :key="t.id" v-bind="t" layout="tile" class="h-full" />
    </div>
  </div>
</template>
```

### Habit Streak

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAchievementCard, MButton } from '@m3ui-vue/m3ui-vue'

const streak = ref(4)
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-3">
    <MAchievementCard title="One Week Strong" description="Meditate seven days in a row." color="tertiary" shape="Flower" :progress="streak" :target="7" :unlocked="streak >= 7" :celebrate="false">
      <template #badge>
        <span class="text-title-large font-bold tabular-nums">{{ Math.min(streak, 7) }}</span>
      </template>
    </MAchievementCard>
    <MButton variant="tonal" color="tertiary" icon="self_improvement" class="self-start" @click="streak = streak >= 7 ? 1 : streak + 1">Log today</MButton>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/games/MAchievementCard.vue and https://m3ui.dev/components/games/machievementcard
