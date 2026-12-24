---
name: MHealthBar
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.3"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MHealthBar }
related: [MAvatar, MButton, MIcon]
keywords: [health, bar, games, game, shield, mana, stamina]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MHealthBar.vue"
  - "docs@e5c48b9:src/pages/components/games/MHealthBar.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A game health bar (HP, shield, mana, stamina). Damage drops the bar at once and leaves the lost chunk behind in a lighter color, which drains away on a spring after a short pause, like a fighting game; healing shows the gained chunk lit up and the bar springs up into it. An optional `shield` adds a segment after the health (pulled back over it when the two don't fit), `segments` draws tick marks every N points, and the color follows the health (healthy / low / critical, M3 primary / tertiary / error by default; `thresholds` false keeps one color for mana or stamina). A meter for assistive technology. Not an M3 spec component.

## Examples

### Boss Fight

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MHealthBar, MButton } from '@m3ui-vue/m3ui-vue'

const boss = ref(6000)
const ward = ref(0)
const bossNote = ref('The Ashen Wyrm awakens.')

function strike(base: number) {
  const crit = Math.random() < 0.25
  const dmg = Math.round(base * (crit ? 2 : 1) * (0.85 + Math.random() * 0.3))
  // The ward soaks up damage before the health does
  const absorbed = Math.min(ward.value, dmg)
  ward.value -= absorbed
  boss.value = Math.max(0, boss.value - (dmg - absorbed))
  bossNote.value = boss.value === 0
    ? 'Victory! The Ashen Wyrm falls.'
    : `${crit ? 'Critical! ' : ''}${dmg} damage${absorbed ? `, ${absorbed} absorbed by the ward` : ''}`
}
function resetBoss() {
  boss.value = 6000
  ward.value = 0
  bossNote.value = 'The Ashen Wyrm awakens.'
}
</script>

<template>
  <div class="flex w-full max-w-lg flex-col gap-4">
    <MHealthBar :value="boss" :shield="ward" :max="6000" :segments="1000" size="lg" show-value>
      <template #label="{ state }">
        Ashen Wyrm
        <span v-if="state !== 'healthy'" class="ms-1 text-label-small font-bold" :class="state === 'critical' ? 'text-error' : 'text-tertiary'">
          {{ state === 'critical' ? 'FINAL PHASE' : 'ENRAGED' }}
        </span>
      </template>
    </MHealthBar>
    <div class="flex flex-wrap gap-2">
      <MButton variant="tonal" icon="swords" :disabled="boss === 0" @click="strike(260)">Slash</MButton>
      <MButton variant="tonal" icon="local_fire_department" :disabled="boss === 0" @click="strike(820)">Fireball</MButton>
      <MButton variant="outlined" icon="shield" :disabled="boss === 0" @click="ward = 1200">Wyrm casts Ward</MButton>
      <MButton variant="text" icon="replay" @click="resetBoss">Reset</MButton>
    </div>
    <p class="text-body-medium text-on-surface-variant">{{ bossNote }}</p>
  </div>
</template>
```

### Hero HUD

```vue
<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MHealthBar, MButton, MAvatar } from '@m3ui-vue/m3ui-vue'

const hp = ref(150)
const mp = ref(120)
const sp = ref(100)

// Mana and stamina regenerate
const regenTimer = setInterval(() => {
  mp.value = Math.min(120, mp.value + 2)
  sp.value = Math.min(100, sp.value + 4)
}, 400)
onBeforeUnmount(() => clearInterval(regenTimer))
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-4">
    <div class="flex items-center gap-4 rounded-3xl bg-surface-container-high p-4">
      <MAvatar name="Lyra Vale" :size="56" />
      <div class="flex min-w-0 flex-1 flex-col gap-2">
        <MHealthBar :value="hp" :max="180" label="Lyra Vale" show-value />
        <MHealthBar :value="mp" :max="120" size="sm" label="Mana" show-value color="info" :thresholds="false" />
        <MHealthBar :value="sp" :max="100" size="sm" label="Stamina" color="success" :thresholds="false" />
      </div>
    </div>
    <div class="flex flex-wrap gap-2">
      <MButton variant="tonal" icon="skull" @click="hp = Math.max(0, hp - 35)">Take a hit</MButton>
      <MButton variant="tonal" icon="local_drink" @click="hp = Math.min(180, hp + 60)">Potion</MButton>
      <MButton variant="tonal" icon="ac_unit" :disabled="mp < 30" @click="mp -= 30">Frostbolt</MButton>
      <MButton variant="tonal" icon="sprint" :disabled="sp < 40" @click="sp -= 40">Sprint</MButton>
    </div>
  </div>
</template>
```

### Raid Frames

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MHealthBar, MButton, MIcon } from '@m3ui-vue/m3ui-vue'

const raid = ref([
  { name: 'Thorn', role: 'Tank', icon: 'shield', hp: 400, max: 400, shield: 0 },
  { name: 'Lyra', role: 'Healer', icon: 'healing', hp: 180, max: 180, shield: 0 },
  { name: 'Wren', role: 'Rogue', icon: 'swords', hp: 150, max: 200, shield: 0 },
  { name: 'Ivo', role: 'Mage', icon: 'local_fire_department', hp: 160, max: 160, shield: 0 },
  { name: 'Kestrel', role: 'Hunter', icon: 'target', hp: 120, max: 190, shield: 0 },
])

function flameBreath() {
  for (const m of raid.value) {
    const dmg = 50 + Math.round(Math.random() * 70)
    const absorbed = Math.min(m.shield, dmg)
    m.shield -= absorbed
    m.hp = Math.max(0, m.hp - (dmg - absorbed))
  }
}
function healingRain() {
  for (const m of raid.value) if (m.hp > 0) m.hp = Math.min(m.max, m.hp + 45)
}
</script>

<template>
  <div class="flex w-full max-w-xl flex-col gap-3">
    <div class="grid gap-2 sm:grid-cols-2">
      <div v-for="m in raid" :key="m.name" class="flex items-center gap-3 rounded-xl bg-surface-container-high p-2.5" :class="m.hp === 0 && 'opacity-50'">
        <MIcon :name="m.icon" :size="20" class="text-on-surface-variant" />
        <MHealthBar class="flex-1" :value="m.hp" :max="m.max" :shield="m.shield" :segments="m.role === 'Tank' ? 100 : 0" size="sm">
          <template #label="{ state, value }">
            {{ m.name }}
            <span v-if="value === 0" class="text-on-surface-variant"> · down</span>
            <span v-else-if="state === 'critical'" class="text-error"> · heal me!</span>
          </template>
        </MHealthBar>
      </div>
    </div>
    <div class="flex flex-wrap gap-2">
      <MButton variant="tonal" icon="local_fire_department" @click="flameBreath">Flame Breath</MButton>
      <MButton variant="tonal" icon="water_drop" @click="healingRain">Healing Rain</MButton>
      <MButton variant="outlined" icon="shield_with_heart" @click="raid[0]!.shield = 150">Shield the tank</MButton>
    </div>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/games/MHealthBar.vue and https://m3ui.dev/components/games/mhealthbar
