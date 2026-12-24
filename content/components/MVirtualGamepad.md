---
name: MVirtualGamepad
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MVirtualGamepad }
related: [MIcon]
keywords: [virtual, gamepad, games, on-screen, touch, analog, joystick, dead, zone, d-pad, left, abxy]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MVirtualGamepad.vue"
  - "docs@e5c48b9:src/pages/components/games/MVirtualGamepad.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

An on-screen touch gamepad: an analog joystick (with a dead zone) or a D-pad on the left, ABXY (or A / B) face buttons on the right, optional shoulder buttons, start / select, and an optional right stick. Built for several fingers at once: each cluster follows its own pointer, a finger can slide across the face buttons or the D-pad (diagonals press two directions), and the stick springs back to the center when let go. Emits `stick` with the analog value (x right, y down, -1…1, rescaled outside the dead zone) and `press` / `release` per button; `state()` reads everything at once for a game loop. Haptic feedback on press (the library's `haptic`, which a native shell can replace). Every control is also a real button for keyboards and screen readers (Space / Enter hold a button, arrows push a focused stick). Stays left-to-right in RTL pages. Not an M3 component.

## Examples

### Fly the Ship

```vue
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { MVirtualGamepad, MIcon, type GamepadButton } from '@m3ui-vue/m3ui-vue'

const pad = ref<InstanceType<typeof MVirtualGamepad> | null>(null)
const ship = ref({ x: 50, y: 50, angle: 0 })
const shots = ref<{ id: number; x: number; y: number; a: number; age: number }[]>([])
const readout = ref({ x: 0, y: 0, magnitude: 0, buttons: '' })
let raf = 0
let last = 0
let shotId = 0

function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  const s = pad.value?.state()
  if (s) {
    const v = 38 * (s.buttons.has('b') ? 2 : 1)
    ship.value.x = Math.min(96, Math.max(4, ship.value.x + s.left.x * v * dt))
    ship.value.y = Math.min(92, Math.max(8, ship.value.y + s.left.y * v * dt))
    if (s.left.magnitude) ship.value.angle = s.left.angle
    readout.value = { x: s.left.x, y: s.left.y, magnitude: s.left.magnitude, buttons: [...s.buttons].join(' ') }
  }
  shots.value = shots.value
    .map((p) => ({ ...p, x: p.x + Math.cos((p.a * Math.PI) / 180) * 90 * dt, y: p.y + Math.sin((p.a * Math.PI) / 180) * 90 * dt, age: p.age + dt }))
    .filter((p) => p.age < 1.2)
  raf = requestAnimationFrame(frame)
}
function onShipPress(b: GamepadButton) {
  if (b === 'a') shots.value.push({ id: shotId++, x: ship.value.x, y: ship.value.y, a: ship.value.angle, age: 0 })
}
onMounted(() => { last = performance.now(); raf = requestAnimationFrame(frame) })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template>
  <div class="flex w-full max-w-xl flex-col gap-3">
    <div class="relative h-56 overflow-hidden rounded-xl bg-[radial-gradient(circle_at_30%_20%,#2d3a66,#0d1226)]">
      <span v-for="p in shots" :key="p.id" class="absolute size-1.5 -translate-1/2 rounded-full bg-tertiary" :style="{ left: `${p.x}%`, top: `${p.y}%` }" />
      <span class="absolute grid size-8 place-items-center text-primary-container" :style="{ left: `${ship.x}%`, top: `${ship.y}%`, transform: `translate(-50%, -50%) rotate(${ship.angle + 90}deg)` }">
        <MIcon name="navigation" :size="28" filled />
      </span>
      <code class="absolute start-2 top-2 text-label-small text-white/80">x {{ readout.x }} · y {{ readout.y }} · |{{ readout.magnitude }}| {{ readout.buttons }}</code>
    </div>
    <MVirtualGamepad ref="pad" :shoulders="false" :menu="false" @press="onShipPress" />
  </div>
</template>
```

### Retro D-pad

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MVirtualGamepad, MIcon, type GamepadButton } from '@m3ui-vue/m3ui-vue'

const hero = ref({ col: 3, row: 2 })
const retroLog = ref<string[]>([])
function onRetro(b: GamepadButton) {
  const h = hero.value
  if (b === 'up') h.row = Math.max(0, h.row - 1)
  if (b === 'down') h.row = Math.min(4, h.row + 1)
  if (b === 'left') h.col = Math.max(0, h.col - 1)
  if (b === 'right') h.col = Math.min(6, h.col + 1)
  retroLog.value = [b, ...retroLog.value].slice(0, 8)
}
</script>

<template>
  <div class="flex w-full max-w-md flex-col gap-3">
    <div class="grid grid-cols-7 gap-1 rounded-xl bg-surface-container p-2">
      <span v-for="i in 35" :key="i" class="grid aspect-square place-items-center rounded-sm" :class="(i - 1) % 2 ? 'bg-surface-container-high' : 'bg-surface-container-highest'">
        <MIcon v-if="i - 1 === hero.row * 7 + hero.col" name="person" filled class="text-primary" />
      </span>
    </div>
    <MVirtualGamepad left="dpad" right="ab" :shoulders="false" size="sm" @press="onRetro" />
    <p class="text-body-small text-on-surface-variant">{{ retroLog.join(' · ') || 'Press something' }}</p>
  </div>
</template>
```

### Twin Stick

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MVirtualGamepad, type GamepadStick } from '@m3ui-vue/m3ui-vue'

const sticks = ref<Record<'left' | 'right', GamepadStick>>({
  left: { x: 0, y: 0, magnitude: 0, angle: 0 },
  right: { x: 0, y: 0, magnitude: 0, angle: 0 },
})
const held = ref<string[]>([])
</script>

<template>
  <div class="flex w-full max-w-xl flex-col gap-3">
    <MVirtualGamepad right-stick @stick="sticks[$event.stick] = $event.value" @press="held.push($event)" @release="held = held.filter((b) => b !== $event)" />
    <code class="text-body-small text-on-surface-variant">
      L {{ sticks.left.x }}, {{ sticks.left.y }} · R {{ sticks.right.x }}, {{ sticks.right.y }} · held: {{ held.join(' ') || 'none' }}
    </code>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/games/MVirtualGamepad.vue and https://m3ui.dev/components/games/mvirtualgamepad
