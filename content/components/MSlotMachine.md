---
name: MSlotMachine
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.12.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MSlotMachine }
related: [MSpinWheel, MScratchCard, MRoulette, useConfetti]
keywords: [slot machine, slots, reels, payline, jackpot, fruit machine, game, casino, automat, jednoręki bandyta, bębny]
sources:
  - "pkg:src/components/MSlotMachine.vue:1-216"
  - "pkg:src/composables/_gameMotion.ts:15-50"
  - "pkg:src/__tests__/games.test.ts:194-206"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@ed784d6:CHANGELOG.md:26"
  - "docs@a6729cf:src/pages/components/games/MSlotMachine.vue"
verified: { by: "update-1.13.0", at: "2026-12-05", method: "source-read" }
---

## Summary

`MSlotMachine` shows reels of symbols that spin and stop one after another, each with a small overshoot as it lands. `spin(['cherry', 'cherry', 'seven'])` stops the reels on those symbols on the middle row; without them each reel picks by `weight` with `crypto.getRandomValues`. Whether that is a win is yours to decide: pass the winning reels to `highlight` to light them (source: pkg:src/components/MSlotMachine.vue:21-32; lib@ed784d6:CHANGELOG.md:26). Not an M3 component.

## Usage

### When to use

- A slot-style draw in a game or a promotion, with the result from your server.

### When not to use

- One prize from a list: `MSpinWheel` is easier to read.
- A reveal of a single code or prize: `MScratchCard`.

## Anatomy and variants

- `symbols: SlotSymbol[]`: `id` (what `spin()` takes and `end` returns), `label` (accessible name), `text` (emoji or short text), `icon` (Material Symbols), `image` (URL), `color` (M3 role or CSS color) and `weight` (how often it shows up when the machine picks, default 1). `#symbol` (`{ symbol, reel, row }`) draws a symbol yourself (source: pkg:src/components/MSlotMachine.vue:1-18; pkg:src/components/MSlotMachine.vue:170-174).
- `reels` (default 3), `rows` (default 3, the middle one is the payline) and `symbolSize` (cell height in px, default 72) (source: pkg:src/components/MSlotMachine.vue:44-49).
- `payline` (default `true`) draws a line across the middle row; `spinButton` (default `true`) shows a full-width spin button under the reels (source: pkg:src/components/MSlotMachine.vue:56-59; pkg:src/components/MSlotMachine.vue:179-195).
- `highlight`: `true` or an array of reel indexes whose payline cell glows (source: pkg:src/components/MSlotMachine.vue:54-55; pkg:src/components/MSlotMachine.vue:150; pkg:src/components/MSlotMachine.vue:168).

## Behavior

- Exposed `spin(ids?)` resolves with the middle-row ids when the last reel stops; `spin-start(ids)`, `reel-stop(reel, id)` and `end(ids)` are emitted. A call during a spin returns the running spin; with `disabled` or no symbols it resolves with `[]` (source: pkg:src/components/MSlotMachine.vue:94-145).
- `duration` (default 1800 ms) is the time until the first reel stops, `stagger` (default 450 ms) the gap between reels; with reduced motion each reel takes 300 ms with no overshoot (source: pkg:src/components/MSlotMachine.vue:50-53; pkg:src/components/MSlotMachine.vue:110; pkg:src/components/MSlotMachine.vue:120-121).
- The highlight shows only when the reels are still, so set it after `end` (source: pkg:src/components/MSlotMachine.vue:168).
- Exposed: `spin` and `spinning` (no `reset`) (source: pkg:src/components/MSlotMachine.vue:147).

## Styling

- Cabinet and reels use `surface-container-highest` and `surface-container-lowest`, the button `primary`, the payline `error` at 70% (source: pkg:src/components/MSlotMachine.vue:154-158; pkg:src/components/MSlotMachine.vue:181-185; pkg:src/components/MSlotMachine.vue:187-191).
- The win glow pulses and stops under `prefers-reduced-motion` (source: pkg:src/components/MSlotMachine.vue:206-215).

## Accessibility

- The root is `role="group"` named by `label` or the locale's `slotMachineLabel`; the spin button reads the locale's `gameSpin`. A polite live region announces `gameSpinning` and then `gameResult` with the symbols' labels (source: pkg:src/components/MSlotMachine.vue:153; pkg:src/components/MSlotMachine.vue:192-196; pkg:src/components/MSlotMachine.vue:137).
- Images are drawn with an empty `alt`; give every symbol a `label` so the result is announced in words (source: pkg:src/components/MSlotMachine.vue:171; pkg:src/components/MSlotMachine.vue:137).

## SSR / Nuxt

- **Hydration mismatch.** The reels are filled in setup with symbols picked at random, so the server and the browser draw different symbols at rest and Vue warns about a mismatch. Wrap it in `<ClientOnly>` with a placeholder of the same size, or render it only after mount (source: pkg:src/components/MSlotMachine.vue:82-89).
- Auto-imported in Nuxt as `<MSlotMachine>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MSlotMachine, type SlotSymbol } from '@m3ui-vue/m3ui-vue'

const symbols: SlotSymbol[] = [
  { id: 'cherry', text: '🍒', label: 'Wiśnia' },
  { id: 'lemon', text: '🍋', label: 'Cytryna' },
  { id: 'seven', text: '7️⃣', label: 'Siódemka' },
]
</script>

<template>
  <MSlotMachine :symbols="symbols" />
</template>
```

### Typical: server result, winning reels lit

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MSlotMachine, type SlotSymbol } from '@m3ui-vue/m3ui-vue'

const symbols: SlotSymbol[] = [
  { id: 'star', icon: 'star', color: 'tertiary', label: 'Gwiazda' },
  { id: 'heart', icon: 'favorite', color: 'error', label: 'Serce' },
  { id: 'bolt', icon: 'bolt', color: 'primary', label: 'Błyskawica' },
]
const machine = ref<InstanceType<typeof MSlotMachine> | null>(null)
const lit = ref<number[]>([])

async function play() {
  lit.value = []
  const { reels }: { reels: string[] } = await fetch('/api/slots/spin', { method: 'POST' }).then((r) => r.json())
  const ids = await machine.value!.spin(reels)
  if (ids.every((id) => id === ids[0])) lit.value = [0, 1, 2]
}
</script>

<template>
  <MSlotMachine ref="machine" :symbols="symbols" :spin-button="false" :highlight="lit" />
  <MButton class="mt-3" :disabled="machine?.spinning" @click="play">Graj</MButton>
</template>
```

### Advanced: five reels, one row and your own symbols

```vue
<script setup lang="ts">
import { MSlotMachine, type SlotSymbol } from '@m3ui-vue/m3ui-vue'

const symbols: SlotSymbol[] = [
  { id: 'a', label: 'A', weight: 5 },
  { id: 'b', label: 'B', weight: 3 },
  { id: 'c', label: 'C', weight: 1 },
]
</script>

<template>
  <MSlotMachine :symbols="symbols" :reels="5" :rows="1" :symbol-size="56" :payline="false" :stagger="250">
    <template #symbol="{ symbol }">
      <span class="flex size-10 items-center justify-center rounded-full bg-secondary-container text-title-medium text-on-secondary-container">{{ symbol.label }}</span>
    </template>
  </MSlotMachine>
</template>
```

## Pitfalls

- An id that is not in `symbols` is not an error: that reel silently picks a symbol by weight. Check the server's ids against your list (source: pkg:src/components/MSlotMachine.vue:100).
- The machine never decides a win: compare the ids yourself and set `highlight` after `end` (source: pkg:src/components/MSlotMachine.vue:23-25; pkg:src/components/MSlotMachine.vue:168).
- `<ClientOnly>` is a Nuxt component; in plain Vue with SSR render the machine after `onMounted` instead.

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6729cff7fbc593f6aa7b004e353adb0e874ac86/src/pages/components/games/MSlotMachine.vue and https://m3ui.dev/components/games/mslotmachine ; the `casino` example shows a paytable computed from the weights.
