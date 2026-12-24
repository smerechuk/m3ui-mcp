---
name: MQuestTracker
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MQuestTracker }
related: [MButton, MChip]
keywords: [quest, tracker, games, list, quests, objectives, checkboxes, counters, bar, overall, progress, reward]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MQuestTracker.vue"
  - "docs@e5c48b9:src/pages/components/games/MQuestTracker.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A list of quests, each with its objectives (checkboxes or counters like 3 / 5 with a bar), overall progress, reward chips, and a header that collapses it. When a quest's last required objective is done the quest celebrates once: its badge springs and bursts, the card turns to the success color, `complete` is emitted and it's announced (plus confetti with `celebrate`). With `editable`, checkbox objectives toggle and counters step with buttons, written back through `v-model:quests`. Which quests are open is `v-model:expanded` (ids). Not an M3 component.

## Examples

### Quest Log

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MQuestTracker, MButton, MChip, type Quest } from '@m3ui-vue/m3ui-vue'

const startQuests = (): Quest[] => [
  {
    id: 'mill', title: 'The Silent Mill', category: 'Main story', icon: 'castle', color: 'primary',
    description: 'The miller has not been seen for three days. Find out why the wheel stopped turning.',
    objectives: [
      { id: 'talk', label: 'Talk to the miller\'s daughter', done: true },
      { id: 'rats', label: 'Clear the cellar of rats', current: 4, target: 6 },
      { id: 'gear', label: 'Recover the brass gear', done: false },
      { id: 'note', label: 'Read the torn journal', optional: true, done: false },
    ],
    rewards: [{ label: '450 XP', icon: 'star' }, { label: '120 gold', icon: 'paid', color: 'warning' }, { label: 'Miller\'s Key', icon: 'key', color: 'secondary' }],
  },
  {
    id: 'herbs', title: 'Bitterroot Remedy', category: 'Side quest', icon: 'eco', color: 'success',
    objectives: [
      { id: 'root', label: 'Gather bitterroot', current: 7, target: 10 },
      { id: 'moss', label: 'Gather glowmoss', current: 2, target: 3 },
    ],
    rewards: [{ label: '150 XP', icon: 'star' }, { label: 'Healing Draught ×3', icon: 'local_drink', color: 'success' }],
  },
  {
    id: 'daily', title: 'Arena Warmup', category: 'Daily', icon: 'sports_martial_arts', color: 'tertiary',
    objectives: [{ id: 'win', label: 'Win arena matches', current: 0, target: 3 }],
    rewards: [{ label: '1 arena token', icon: 'toll' }],
  },
]
const quests = ref<Quest[]>(startQuests())
const open = ref(['mill', 'herbs'])
const xp = ref(0)
const log = ref<string[]>([])

function onComplete(q: Quest) {
  const reward = q.rewards?.find((r) => r.label.endsWith('XP'))
  xp.value += reward ? parseInt(reward.label) : 0
  log.value.unshift(`${q.title} complete`)
}
function reset() {
  quests.value = startQuests()
  xp.value = 0
  log.value = []
}
</script>

<template>
  <div class="flex w-full max-w-lg flex-col gap-3">
    <div class="flex flex-wrap items-center gap-2">
      <MChip tone="primary" icon="star">{{ xp }} XP earned</MChip>
      <MChip v-for="l in log.slice(0, 2)" :key="l" tone="success" icon="check">{{ l }}</MChip>
      <MButton variant="text" icon="restart_alt" @click="reset">Reset</MButton>
    </div>
    <MQuestTracker v-model:quests="quests" v-model:expanded="open" editable celebrate @complete="onComplete" />
  </div>
</template>
```

### Onboarding Checklist

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MQuestTracker, MButton, type Quest } from '@m3ui-vue/m3ui-vue'

const setup = ref<Quest[]>([
  {
    id: 'account', title: 'Set up your workspace', icon: 'rocket_launch', color: 'secondary',
    objectives: [
      { id: 'profile', label: 'Add a profile photo', done: true },
      { id: 'invite', label: 'Invite two teammates', current: 1, target: 2 },
      { id: 'project', label: 'Create your first project', done: false },
    ],
    rewards: [{ label: '+5 GB storage', icon: 'cloud' }],
  },
])
</script>

<template>
  <MQuestTracker v-model:quests="setup" editable class="max-w-lg">
    <template #actions="{ complete }">
      <MButton :disabled="!complete" icon="redeem" class="self-start">Claim 5 GB</MButton>
    </template>
  </MQuestTracker>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/games/MQuestTracker.vue and https://m3ui.dev/components/games/mquesttracker
