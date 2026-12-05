---
name: MRouletteTable
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.12.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MRouletteTable }
related: [MRoulette, MBetChip, settleRoulette]
keywords: [roulette table, betting layout, bets, chips, split, corner, street, dozen, column, casino, game, stół do ruletki, zakłady, żetony]
sources:
  - "pkg:src/components/MRouletteTable.vue:1-243"
  - "pkg:src/composables/roulette.ts:28-63"
  - "pkg:src/__tests__/games.test.ts:167-192"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@ed784d6:CHANGELOG.md:25"
  - "docs@a6729cf:src/pages/components/games/MRouletteTable.vue"
verified: { by: "update-1.13.0", at: "2026-12-05", method: "source-read" }
---

## Summary

`MRouletteTable` is a roulette betting layout. A tap on a number, on the line between two numbers (split), on the corner of four, on the bottom edge of a column (street) or between two of them (line), or on an outside box puts a chip of `chipValue` there. The bets live in `v-model` as `RouletteBet[]` (numbers covered and amount), which `settleRoulette(bets, number)` pays out. A secondary click (right click, long press) takes a chip back, and `highlight` lights the winning number and every bet that covers it (source: pkg:src/components/MRouletteTable.vue:2-8; lib@ed784d6:CHANGELOG.md:25). Not an M3 component.

## Usage

### When to use

- Taking roulette bets next to `MRoulette`, with the payout computed by `settleRoulette()` on the client (play chips) or on your server.

### When not to use

- A single choice of a number or color: plain `MChip`s or `MSegmentedButton` are simpler.

## Anatomy and variants

- A green felt box with a grid of buttons: zero (or `0` and `00`), numbers 1–36 in three rows, three "2 to 1" columns, three dozens and the six even-money boxes, plus small round tap zones between numbers for inside bets (source: pkg:src/components/MRouletteTable.vue:52-107).
- `variant`: `'european'` (first four `0-1-2-3`) or `'american'` (adds `00`, its splits, the `0-00-2` trio and the top line `0-00-1-2-3`) (source: pkg:src/components/MRouletteTable.vue:22-23; pkg:src/components/MRouletteTable.vue:90-104).
- `insideBets` (default `true`): `false` hides the split, street, corner and line zones (source: pkg:src/components/MRouletteTable.vue:28-29; pkg:src/components/MRouletteTable.vue:77).
- `orientation`: `'horizontal'` (12 columns across) or `'vertical'` (12 rows down, for phones) (source: pkg:src/components/MRouletteTable.vue:34-35; pkg:src/components/MRouletteTable.vue:109-114).
- Chips on a spot are an `MBetChip` with the total amount (source: pkg:src/components/MRouletteTable.vue:212-219).

## Behavior

- A click adds `chipValue` (default 1) to the spot; a right click or a 500 ms touch press removes `chipValue`. `maxBet` caps what one spot may hold. Each change emits `update:modelValue` and `bet(bet, delta)` (source: pkg:src/components/MRouletteTable.vue:24-27; pkg:src/components/MRouletteTable.vue:124-153).
- Bets on the same spot are merged by `rouletteBetKey()`, so `v-model` holds one entry per spot (source: pkg:src/components/MRouletteTable.vue:116-127).
- `disabled` ignores taps (use it while the wheel spins); exposed `clear()` takes every chip off (source: pkg:src/components/MRouletteTable.vue:32-33; pkg:src/components/MRouletteTable.vue:125; pkg:src/components/MRouletteTable.vue:170-174).
- `highlight` (a `RouletteNumber` or `null`) adds a gold glow to every box covering it and to the chips on them (source: pkg:src/components/MRouletteTable.vue:30-31; pkg:src/components/MRouletteTable.vue:121; pkg:src/components/MRouletteTable.vue:194-196).

## Styling

- The felt (a fixed dark green), the white lines and the gold win glow are fixed colors, not theme roles; `colors` changes only the red, black and green number boxes (source: pkg:src/components/MRouletteTable.vue:180; pkg:src/components/MRouletteTable.vue:36-37; pkg:src/components/MRouletteTable.vue:231-242).
- The root is a size container, so the labels scale with the table's width (source: pkg:src/components/MRouletteTable.vue:226-229).

## Accessibility

- The root is `role="group"` named by the locale's `rouletteTableLabel`. Every spot is a `<button>` with a name such as "17", "0, 1, 2, 3" or "Red", plus "10 on it" when chips are there (source: pkg:src/components/MRouletteTable.vue:155-168; pkg:src/components/MRouletteTable.vue:178-202).
- Keyboard users can add chips with Enter or Space; taking one back needs the context-menu key, so offer your own "remove" or `clear()` button (inferred from source: pkg:src/components/MRouletteTable.vue:203-208).

## SSR / Nuxt

- Pure template; renders on the server. Not part of the library's SSR test.
- Auto-imported in Nuxt as `<MRouletteTable>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MRouletteTable, type RouletteBet } from '@m3ui-vue/m3ui-vue'

const bets = ref<RouletteBet[]>([])
</script>

<template>
  <MRouletteTable v-model="bets" :chip-value="5" />
</template>
```

### Typical: chip rack, limits and a phone layout

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MBetChip, MButton, MRouletteTable, useWindowSizeClass, type RouletteBet } from '@m3ui-vue/m3ui-vue'

const values = [1, 5, 25, 100]
const chip = ref(5)
const bets = ref<RouletteBet[]>([])
const table = ref<InstanceType<typeof MRouletteTable> | null>(null)
const { widthClass } = useWindowSizeClass()
const staked = computed(() => bets.value.reduce((s, b) => s + b.amount, 0))
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex gap-2" role="group" aria-label="Wartość żetonu">
      <MBetChip v-for="v in values" :key="v" :value="v" :selected="chip === v" @click="chip = v" />
    </div>
    <MRouletteTable
      ref="table"
      v-model="bets"
      :chip-value="chip"
      :max-bet="500"
      :orientation="widthClass === 'compact' ? 'vertical' : 'horizontal'"
    />
    <div class="flex items-center gap-3">
      <span class="text-body-large">Postawiono: {{ staked }}</span>
      <MButton variant="text" :disabled="!bets.length" @click="table?.clear()">Wyczyść</MButton>
    </div>
  </div>
</template>
```

### Show the winning spots after a spin

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MRoulette, MRouletteTable, settleRoulette, type RouletteBet, type RouletteNumber } from '@m3ui-vue/m3ui-vue'

const wheel = ref<InstanceType<typeof MRoulette> | null>(null)
const bets = ref<RouletteBet[]>([])
const lastBets = ref<RouletteBet[]>([])
const result = ref<RouletteNumber | null>(null)
const net = ref(0)

async function spin() {
  result.value = null
  lastBets.value = bets.value
  const n = await wheel.value!.spin()
  net.value = settleRoulette(bets.value, n).net
  result.value = n
}

function newRound() {
  result.value = null
  bets.value = []
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <MRoulette ref="wheel" :size="240" class="self-center" />
    <MRouletteTable v-model="bets" :highlight="result" :disabled="wheel?.spinning || result !== null" />
    <p v-if="result !== null" class="text-title-medium">{{ net >= 0 ? `Wygrana: ${net}` : `Przegrana: ${-net}` }}</p>
    <div class="flex gap-2">
      <MButton :disabled="!bets.length || wheel?.spinning || result !== null" @click="spin">Zakręć</MButton>
      <MButton variant="outlined" :disabled="result === null" @click="newRound">Nowa runda</MButton>
      <MButton variant="text" :disabled="!lastBets.length || result === null" @click="result = null; bets = lastBets">Powtórz zakład</MButton>
    </div>
  </div>
</template>
```

## Pitfalls

- The table does not know the player's balance: it keeps adding chips. Check the stake against the balance in `update:modelValue` (or before the spin) yourself (source: pkg:src/components/MRouletteTable.vue:124-138).
- `maxBet` clamps: a tap that would exceed it raises the spot to `maxBet`, and a spot already at the limit ignores the tap (source: pkg:src/components/MRouletteTable.vue:129-131).
- Long press removes a chip on touch, because iOS does not fire `contextmenu`; the following click is swallowed so it does not add the chip back (source: pkg:src/components/MRouletteTable.vue:140-153).
- A bet's `numbers` come from the client: never settle on a server with them as they are (see `settleRoulette`).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6729cff7fbc593f6aa7b004e353adb0e874ac86/src/pages/components/games/MRouletteTable.vue and https://m3ui.dev/components/games/mroulettetable ; the `casino` example pays it with `settleRoulette()`.
