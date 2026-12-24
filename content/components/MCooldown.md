---
name: MCooldown
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.0.3"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCooldown }
related: [MButton, MHealthBar]
keywords: [cooldown, games, game, ability, button, pressing, uses, trigger, shade, sweeps, clockwise, "off"]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MCooldown.vue"
  - "docs@e5c48b9:src/pages/components/games/MCooldown.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A game ability button with a cooldown: pressing it uses the ability (`trigger`), then a shade sweeps clockwise off the icon while the seconds left count down in the middle, and the button flashes when it's ready again. With `maxCharges` it holds several uses that recharge one at a time (the count sits in a corner). While it can't be used it stays focusable, with `aria-disabled`. The sweep plays as a Web Animation of transforms, so the compositor runs it; with reduced motion it steps once per second instead. `listenHotkey` makes the `hotkey` press it from anywhere on the page (not while typing in a field), and `beforeTrigger` can refuse a press (no mana, out of range): the button shakes and announces it, and stays in the tab order, unlike `disabled`.

## Examples

### Action Bar

```vue
<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MCooldown, MHealthBar } from '@m3ui-vue/m3ui-vue'

const abilities = [
  { label: 'Fireball', icon: 'local_fire_department', duration: 2500, cost: 15, color: 'error-container' },
  { label: 'Frost Nova', icon: 'ac_unit', duration: 8000, cost: 30, color: 'info-container' },
  { label: 'Chain Lightning', icon: 'bolt', duration: 6000, cost: 25, color: 'warning-container' },
  { label: 'Blink', icon: 'sprint', duration: 4000, cost: 10, color: 'secondary-container' },
  { label: 'Moon Ward', icon: 'shield_moon', duration: 20000, cost: 40, color: 'tertiary-container' },
  { label: 'Rejuvenate', icon: 'healing', duration: 12000, cost: 35, color: 'success-container' },
]
const mana = ref(100)
const combatLog = ref([{ id: 0, text: 'Your turn.' }])
let logId = 1

function say(text: string) {
  combatLog.value = [{ id: logId++, text }, ...combatLog.value].slice(0, 4)
}
function cast(a: (typeof abilities)[number]) {
  mana.value -= a.cost
  say(`${a.label}, −${a.cost} mana`)
}

const manaRegen = setInterval(() => (mana.value = Math.min(100, mana.value + 1)), 150)
onBeforeUnmount(() => clearInterval(manaRegen))
</script>

<template>
  <div class="flex w-full flex-col items-center gap-3">
    <div class="flex flex-wrap justify-center gap-1.5 rounded-2xl bg-surface-container-highest p-2">
      <MCooldown
        v-for="(a, i) in abilities"
        :key="a.label"
        :label="a.label"
        :icon="a.icon"
        :duration="a.duration"
        :color="a.color"
        :hotkey="String(i + 1)"
        listen-hotkey
        :size="48"
        :before-trigger="() => mana >= a.cost"
        @trigger="cast(a)"
        @refuse="say(`Not enough mana for ${a.label}`)"
      />
    </div>
    <MHealthBar class="w-full max-w-xs" :value="mana" :max="100" size="sm" label="Mana" show-value color="info" :thresholds="false" />
    <ul class="h-20 w-full max-w-xs space-y-0.5 text-body-small text-on-surface-variant">
      <li v-for="(line, i) in combatLog" :key="line.id" :class="i === 0 && 'text-on-surface'">{{ line.text }}</li>
    </ul>
  </div>
</template>
```

### Charges

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCooldown } from '@m3ui-vue/m3ui-vue'

const chargeSkills = ref([
  { label: 'Dash', icon: 'sprint', max: 3, charges: 3, duration: 3000, color: 'secondary-container', key: 'Shift' },
  { label: 'Healing Flask', icon: 'local_drink', max: 2, charges: 2, duration: 10000, color: 'error-container', key: 'Q' },
  { label: 'Grenade', icon: 'bomb', max: 4, charges: 1, duration: 5000, color: 'warning-container', key: 'G' },
])
</script>

<template>
  <div class="flex flex-wrap items-start justify-center gap-8">
    <div v-for="c in chargeSkills" :key="c.label" class="flex flex-col items-center gap-2">
      <MCooldown v-model:charges="c.charges" :label="c.label" :icon="c.icon" :max-charges="c.max" :duration="c.duration" :color="c.color" :hotkey="c.key" :size="72" />
      <div class="flex gap-1" aria-hidden="true">
        <span v-for="n in c.max" :key="n" class="size-2 rounded-full transition-colors" :class="n <= c.charges ? 'bg-primary' : 'bg-surface-container-highest'" />
      </div>
      <span class="text-label-large">{{ c.label }}</span>
    </div>
  </div>
</template>
```

### Ultimate, Synced From the Server

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCooldown, MButton } from '@m3ui-vue/m3ui-vue'

const ult = ref<InstanceType<typeof MCooldown>>()
const ultCooling = ref(false)
</script>

<template>
  <div class="flex flex-col items-center gap-3">
    <MCooldown ref="ult" v-model:cooling="ultCooling" label="Meteor Storm" icon="storm" :duration="90000" :size="88" shape="circle" color="inverse-surface" />
    <span class="text-title-small">{{ ultCooling ? 'Meteor Storm is recharging' : 'Meteor Storm is ready' }}</span>
    <div class="flex flex-wrap justify-center gap-2">
      <MButton variant="tonal" icon="cloud_sync" @click="ult?.start(75000)">Server: 75 s left</MButton>
      <MButton variant="tonal" icon="cloud_sync" @click="ult?.start(6000)">Server: 6 s left</MButton>
      <MButton variant="text" icon="restart_alt" @click="ult?.reset()">Reset</MButton>
    </div>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/games/MCooldown.vue and https://m3ui.dev/components/games/mcooldown
