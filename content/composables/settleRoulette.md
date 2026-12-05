---
name: settleRoulette
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.12.0"
covers: [EUROPEAN_WHEEL, AMERICAN_WHEEL, RED_NUMBERS, rouletteWheel, rouletteColor, outsideNumbers, roulettePayoutRate, rouletteBetKey]
related: [MRouletteTable, MRoulette, MBetChip]
keywords: [roulette, roulette rules, payout, settle bets, european wheel, american wheel, red numbers, pocket order, bet key, outside bets, ruletka, wypłata, zakłady]
sources:
  - "pkg:src/composables/roulette.ts:1-89"
  - "pkg:src/index.ts:281-286"
  - "pkg:src/__tests__/games.test.ts"
  - "nuxt:dist/module.mjs"
  - "lib@ed784d6:CHANGELOG.md:25"
  - "docs@a6729cf:src/pages/components/games/MRouletteTable.vue"
verified:
  by: "update-1.13.0"
  at: "2026-12-05"
  method: "source-read"
---

## Summary

The roulette rules shared by `MRoulette` (the wheel) and `MRouletteTable` (the betting layout), exported as plain functions and constants with no Vue, so a server can run the same payout math as the client (source: pkg:src/composables/roulette.ts:1-4; lib@ed784d6:CHANGELOG.md:25).

- `settleRoulette(bets, result)` — settles `RouletteBet[]` against the pocket the ball landed in and returns `RouletteSettlement`: `staked` (everything on the table), `returned` (winning stakes plus winnings), `net` (`returned − staked`) and `winners` (source: pkg:src/composables/roulette.ts:65-89).
- `roulettePayoutRate(bet)` — what a winning bet pays per unit, stake not included: `Math.floor(36 / numbers.length) - 1`, so 35 for a number, 17 a split, 11 a street or trio, 8 a corner or first four, 6 the American top line, 5 a line, 2 a column or dozen, 1 the even-money bets (source: pkg:src/composables/roulette.ts:55-59).
- `rouletteColor(n)` — `'green'` for `0` and `'00'`, `'red'` for a number in `RED_NUMBERS`, otherwise `'black'` (source: pkg:src/composables/roulette.ts:23-26).
- `outsideNumbers(kind, index = 0)` — the numbers of an outside bet: `column` and `dozen` take `index` 0–2 (column 0 is 1, 4, 7…), plus `low`, `high`, `even`, `odd`, `red`, `black` (source: pkg:src/composables/roulette.ts:41-53).
- `rouletteBetKey(bet)` — `kind:` plus the sorted numbers: the same key for two bets on the same spot, used to merge chips (source: pkg:src/composables/roulette.ts:61-63).
- `EUROPEAN_WHEEL`, `AMERICAN_WHEEL` — pocket order clockwise from 0 on a real single- and double-zero wheel; `rouletteWheel(variant = 'european')` returns one of them. `RED_NUMBERS` — the 18 red numbers (source: pkg:src/composables/roulette.ts:11-21).

Types: `RouletteNumber` (`number | '00'`), `RouletteVariant` (`'european' | 'american'`), `RouletteColor`, `RouletteBetKind` (`straight`, `split`, `street`, `trio`, `corner`, `first-four`, `top-line`, `line`, `column`, `dozen`, `low`, `high`, `even`, `odd`, `red`, `black`), `RouletteBet` (`{ kind, numbers, amount }`), `RouletteSettlement` (source: pkg:src/composables/roulette.ts:6-37; pkg:src/index.ts:286).

Not auto-imported in Nuxt (the module auto-imports only `use*` values): import them from `@m3ui-vue/m3ui-vue` (source: pkg:src/index.ts:283-285).

## Usage

Take the bets from `MRouletteTable`'s `v-model`, spin `MRoulette` to the result your server drew, then settle. On a server, compute the same settlement from bets you rebuilt yourself.

## Examples

### Settle a spin on the client (play chips)

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MRoulette, MRouletteTable, rouletteColor, settleRoulette, type RouletteBet, type RouletteNumber } from '@m3ui-vue/m3ui-vue'

const wheel = ref<InstanceType<typeof MRoulette> | null>(null)
const bets = ref<RouletteBet[]>([])
const balance = ref(1000)
const last = ref<RouletteNumber | null>(null)

async function spin() {
  const result = await wheel.value!.spin()
  last.value = result
  const { staked, returned } = settleRoulette(bets.value, result)
  balance.value += returned - staked
  bets.value = []
}
</script>

<template>
  <MRoulette ref="wheel" />
  <p v-if="last !== null" class="text-title-medium">{{ last }} ({{ rouletteColor(last) }})</p>
  <MRouletteTable v-model="bets" :chip-value="10" :highlight="last" :disabled="wheel?.spinning" />
  <MButton :disabled="!bets.length" @click="spin">Zakręć</MButton>
</template>
```

### Server: rebuild the numbers from the bet kind before paying

```ts
import { outsideNumbers, settleRoulette, type RouletteBet, type RouletteNumber } from '@m3ui-vue/m3ui-vue'

type OutsideKind = 'column' | 'dozen' | 'low' | 'high' | 'even' | 'odd' | 'red' | 'black'
const OUTSIDE = ['column', 'dozen', 'low', 'high', 'even', 'odd', 'red', 'black']

// Clients send { kind, index?, numbers, amount }; never pay from client numbers as they are
function trusted(bet: RouletteBet & { index?: number }): RouletteBet {
  if (OUTSIDE.includes(bet.kind)) return { kind: bet.kind, numbers: outsideNumbers(bet.kind as OutsideKind, bet.index ?? 0), amount: bet.amount }
  // inside bets: check here that `numbers` form a real split, street, corner… on the layout
  return bet
}

export function pay(bets: (RouletteBet & { index?: number })[], result: RouletteNumber) {
  return settleRoulette(bets.map(trusted), result)
}
```

## Pitfalls

- `settleRoulette` trusts `bet.numbers`: it pays `roulettePayoutRate` from how many numbers a bet covers and never checks them against `kind`. A forged `{ kind: 'red', numbers: [17] }` pays 35 to 1. On a server, rebuild the numbers from the bet kind (`outsideNumbers`) and validate inside bets before settling (source: pkg:src/composables/roulette.ts:59; pkg:src/composables/roulette.ts:77-88).
- Zero loses every outside bet: there is no "la partage" or "en prison" rule for even-money bets on the European wheel (source: pkg:src/composables/roulette.ts:81-87).
- `rouletteColor` is typed for `RouletteNumber`; a number outside 0–36 is reported as `'black'`, not rejected (source: pkg:src/composables/roulette.ts:23-26).
- Results are compared as strings (`String(n) === String(result)`), so `'00'` and `0` are different pockets, as they should be; do not turn `'00'` into a number (source: pkg:src/composables/roulette.ts:83).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6729cff7fbc593f6aa7b004e353adb0e874ac86/src/pages/components/games/MRouletteTable.vue ; site: https://m3ui.dev/components/games/mroulettetable. The `casino` example pays roulette with `settleRoulette()`.
