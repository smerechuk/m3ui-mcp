---
name: MSkillTree
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSkillTree }
related: [MButton, MChip]
keywords: [skill, tree, games, talent, nodes, placed, grid, joined, prerequisites]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MSkillTree.vue"
  - "docs@e5c48b9:src/pages/components/games/MSkillTree.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A talent tree: nodes placed on a grid, joined to their prerequisites. A node is locked until all the nodes it requires are unlocked, available once they are (and there are points to spend), unlocked after spending on it, maxed at its last rank. Clicking (or Enter / Space on) an available node spends its cost: the node springs, bursts, and the line from its prerequisites lights up. Each node has a rich tooltip with its description, rank, cost and missing requirements. Large trees pan and zoom (MZoomable: drag, pinch, Ctrl + wheel, the corner buttons) and fit the view at first. Keyboard: Tab into the tree, arrows jump to the nearest node in that direction (the view follows), Enter or Space unlocks, Delete refunds with `refundable`. Ranks are `v-model` (`{ [id]: rank }`) and the points left are `v-model:points`. Laid out physically (not mirrored in RTL), like a diagram. Not an M3 component.

## Examples

### Mage Talents

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSkillTree, MButton, MChip, type SkillTreeNode } from '@m3ui-vue/m3ui-vue'

const mage: SkillTreeNode[] = [
  { id: 'spark', label: 'Spark', icon: 'bolt', x: 2, y: 0, description: 'Your first spell. A small jolt of raw mana.' },
  { id: 'ember', label: 'Ember', icon: 'local_fire_department', x: 0.5, y: 1, requires: ['spark'], color: 'error', maxRank: 3, description: 'Fire spells deal 5% more damage per rank.' },
  { id: 'frost', label: 'Frostbite', icon: 'ac_unit', x: 2, y: 1, requires: ['spark'], color: 'info', maxRank: 3, description: 'Frost spells slow targets for 1s per rank.' },
  // … fireball, kindle, ice lance, blink, missiles, three ultimates …
  { id: 'archmage', label: 'Archmage', icon: 'school', x: 2, y: 4, requires: ['inferno', 'glacier', 'rift'], cost: 5, shape: 'Cookie9Sided', description: 'Master of all schools.' },
]
const mageRanks = ref<Record<string, number>>({ spark: 1, ember: 1 })
const magePoints = ref(9)
const mageLog = ref<string[]>([])
const spentTotal = computed(() => Object.entries(mageRanks.value).reduce((s, [id, r]) => s + r * (mage.find((n) => n.id === id)?.cost ?? 1), 0))
function respec() {
  magePoints.value += spentTotal.value - 1
  mageRanks.value = { spark: 1 }
  mageLog.value = ['Respec: all points back']
}
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <div class="flex flex-wrap items-center gap-2">
      <MChip tone="primary" icon="stars">{{ magePoints }} points</MChip>
      <MChip icon="bar_chart">{{ spentTotal }} spent</MChip>
      <MButton variant="text" icon="restart_alt" @click="respec">Respec</MButton>
    </div>
    <MSkillTree
      v-model="mageRanks"
      v-model:points="magePoints"
      :nodes="mage"
      refundable
      class="h-[460px] rounded-xl bg-surface-container-low"
      @unlock="mageLog.unshift(`${$event.node.label} rank ${$event.rank}`)"
      @refund="mageLog.unshift(`Refunded ${$event.node.label}`)"
    />
    <p class="text-body-small text-on-surface-variant">{{ mageLog.slice(0, 3).join(' · ') || 'Click a glowing node' }}</p>
  </div>
</template>
```

### Learning Path

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSkillTree, type SkillTreeNode } from '@m3ui-vue/m3ui-vue'

const course: SkillTreeNode[] = [
  { id: 'html', label: 'HTML', icon: 'code', x: 0, y: 0 },
  { id: 'css', label: 'CSS', icon: 'palette', x: 1, y: 0, requires: ['html'] },
  { id: 'js', label: 'JavaScript', icon: 'javascript', x: 2, y: 0, requires: ['html'] },
  { id: 'a11y', label: 'Accessibility', icon: 'accessibility_new', x: 1, y: 1, requires: ['css'] },
  { id: 'ts', label: 'TypeScript', icon: 'data_object', x: 3, y: 0, requires: ['js'] },
  { id: 'vue', label: 'Vue', icon: 'deployed_code', x: 2, y: 1, requires: ['js', 'css'] },
  { id: 'testing', label: 'Testing', icon: 'science', x: 3, y: 1, requires: ['ts', 'vue'] },
  { id: 'ship', label: 'Ship it', icon: 'rocket_launch', x: 2, y: 2, requires: ['vue', 'a11y', 'testing'] },
]
const courseDone = ref<Record<string, number>>({ html: 1, css: 1 })
</script>

<template>
  <MSkillTree v-model="courseDone" :nodes="course" :zoomable="false" :spacing="84" :node-size="48" color="success" shape="Circle">
    <template #tooltip="{ node, state, missing }">
      <p class="text-title-small">{{ node.label }}</p>
      <p class="text-body-medium text-on-surface-variant">
        {{ state === 'locked' ? `Finish ${missing.map((m) => m.label).join(' and ')} first` : state === 'available' ? 'Ready to start' : 'Completed' }}
      </p>
    </template>
  </MSkillTree>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/games/MSkillTree.vue and https://m3ui.dev/components/games/mskilltree
