---
name: MDice
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.12.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDice }
related: [MCoinFlip, MSpinWheel, MSlotMachine]
keywords: [dice, die, roll, d6, 3d dice, board game, random number, game, kości, kostka do gry, rzut kośćmi]
sources:
  - "pkg:src/components/MDice.vue:1-193"
  - "pkg:src/composables/_gameMotion.ts:30-38"
  - "pkg:src/__tests__/games.test.ts:208-217"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@ed784d6:CHANGELOG.md:27"
  - "docs@a6729cf:src/pages/components/games/MDice.vue"
verified: { by: "update-1.13.0", at: "2026-12-05", method: "source-read" }
---

## Summary

`MDice` draws six-sided dice in 3D that tumble and land on their values. `roll([3, 5])` lands on those values (from your server, for anything that matters); `roll()` draws them with `crypto.getRandomValues`. The values are a `v-model`, tapping the dice rolls them (`rollOnClick`), and opposite faces add up to 7 like real dice (source: pkg:src/components/MDice.vue:2-9; lib@ed784d6:CHANGELOG.md:27). Not an M3 component.

## Usage

### When to use

- Board and dice games, a random pick shown as a die, a playful "roll for a discount" (with the value from your server).

### When not to use

- Two outcomes: `MCoinFlip`.
- Dice with other than six sides: this component draws only cubes.

## Anatomy and variants

- One 3D cube per die, with pips on a 3×3 grid (source: pkg:src/components/MDice.vue:52-61; pkg:src/components/MDice.vue:156-175).
- `modelValue` (v-model, `number[]`): the faces showing; its length is the number of dice, otherwise `count` (default 1) (source: pkg:src/components/MDice.vue:18-21; pkg:src/components/MDice.vue:43).
- `size`: edge in px (default 64) (source: pkg:src/components/MDice.vue:22-23).
- `color`: body color, an M3 role or any CSS color (ivory by default, with a red single pip); `pipColor` overrides the pips (source: pkg:src/components/MDice.vue:24-27; pkg:src/components/MDice.vue:172).

## Behavior

- Exposed `roll(to?)` resolves with the values when every die has landed; `roll-start(values)`, `update:modelValue(values)` and `end(values)` are emitted. A call during a roll returns the running roll; with `disabled` it resolves with the current values (source: pkg:src/components/MDice.vue:85-135; pkg:src/components/MDice.vue:141).
- Values outside 1–6 are rounded and clamped (`7` becomes 6, `0` becomes 1) (source: pkg:src/components/MDice.vue:46; pkg:src/components/MDice.vue:89).
- `duration` (default 1400 ms) plus 120 ms per extra die; with reduced motion 300 ms without tumbling (source: pkg:src/components/MDice.vue:28-29; pkg:src/components/MDice.vue:98-106).
- `rollOnClick` (default `true`) makes the dice a button that rolls them with a random result (source: pkg:src/components/MDice.vue:30-31; pkg:src/components/MDice.vue:147-155).
- Exposed: `roll` and `rolling` (source: pkg:src/components/MDice.vue:141).

## Styling

- The root is an inline flex row that wraps; gaps and padding scale with `size` (source: pkg:src/components/MDice.vue:155; pkg:src/components/MDice.vue:182-191).

## Accessibility

- With `rollOnClick` the root is a `<button>` named "Roll. Showing 3, 5" from the locale (`diceRoll`, `diceShowing`); without it, `role="img"` with the showing label. A polite live region announces `diceRolling` and then `diceResult` with the values and the total (source: pkg:src/components/MDice.vue:143-155; pkg:src/components/MDice.vue:132; pkg:src/components/MDice.vue:144; pkg:src/components/MDice.vue:179).

## SSR / Nuxt

- The faces come from `modelValue` (or 1, 2, 3…), so server and client agree; the cubes are turned to those faces in `onMounted`, so before hydration every die shows its front face (inferred from source: pkg:src/components/MDice.vue:71-80). Not part of the library's SSR test.
- Auto-imported in Nuxt as `<MDice>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDice } from '@m3ui-vue/m3ui-vue'

const values = ref([1, 6])
</script>

<template>
  <MDice v-model="values" />
  <p class="text-body-large">Suma: {{ values[0]! + values[1]! }}</p>
</template>
```

### Typical: roll decided by the server

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MDice } from '@m3ui-vue/m3ui-vue'

const dice = ref<InstanceType<typeof MDice> | null>(null)
const values = ref([1, 1])

async function play() {
  const rolled: number[] = await fetch('/api/dice', { method: 'POST' }).then((r) => r.json())
  await dice.value!.roll(rolled)
}
</script>

<template>
  <div class="flex items-center gap-4">
    <MDice ref="dice" v-model="values" :roll-on-click="false" :size="56" />
    <MButton :disabled="dice?.rolling" @click="play">Rzuć</MButton>
  </div>
</template>
```

### Themed dice and a total

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MDice } from '@m3ui-vue/m3ui-vue'

const values = ref([2, 4, 6])
const total = computed(() => values.value.reduce((s, v) => s + v, 0))

function onEnd(v: number[]) {
  console.log('wynik', v)
}
</script>

<template>
  <MDice v-model="values" color="primary" :size="48" @end="onEnd" />
  <p class="text-title-medium">Razem: {{ total }}</p>
</template>
```

## Pitfalls

- Out-of-range values are clamped, not rejected: a server bug that sends `7` shows a 6. Validate before `roll()` (source: pkg:src/components/MDice.vue:46).
- With `rollOnClick` (the default) any click rolls a random result on the client; for server-decided games set `:roll-on-click="false"` and call `roll(values)` yourself (source: pkg:src/components/MDice.vue:30-31; pkg:src/components/MDice.vue:155).
- The number of dice follows `modelValue.length`; `count` is used only without a `v-model` (source: pkg:src/components/MDice.vue:18-21; pkg:src/components/MDice.vue:43).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6729cff7fbc593f6aa7b004e353adb0e874ac86/src/pages/components/games/MDice.vue and https://m3ui.dev/components/games/mdice ; the `casino` example uses two dice for Over / Under.
