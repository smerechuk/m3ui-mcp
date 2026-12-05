---
name: MRoulette
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.12.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MRoulette }
related: [MRouletteTable, MBetChip, MSpinWheel, settleRoulette]
keywords: [roulette, roulette wheel, european roulette, american roulette, ball, casino, game, spin, ruletka, kasyno, koło ruletki]
sources:
  - "pkg:src/components/MRoulette.vue:1-254"
  - "pkg:src/composables/roulette.ts:11-26"
  - "pkg:src/composables/_gameMotion.ts:1-50"
  - "pkg:src/__tests__/games.test.ts:129-165"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@ed784d6:CHANGELOG.md:24"
  - "docs@a6729cf:src/pages/components/games/MRoulette.vue"
verified: { by: "update-1.13.0", at: "2026-12-05", method: "source-read" }
---

## Summary

`MRoulette` is a roulette wheel, European (37 pockets) or American (38), in the real pocket order. `spin(number)` turns the wheel one way and throws the ball the other; the ball drops from the track, bounces, lands in the pocket you asked for and rides it while the wheel slows down. Without a number it draws one with `crypto.getRandomValues`. Pair it with `MRouletteTable` for the bets and `settleRoulette()` for the payouts (source: pkg:src/components/MRoulette.vue:2-7; lib@ed784d6:CHANGELOG.md:24). Not an M3 component.

## Usage

### When to use

- A roulette game, or a roulette-style draw in a promotion, where the result comes from your server and the wheel only shows it (source: pkg:src/components/MRoulette.vue:5-6).

### When not to use

- A prize wheel with your own slices, labels and odds: `MSpinWheel`.
- The betting layout: `MRouletteTable` (this component draws only the wheel).

## Anatomy and variants

- An SVG wheel: bowl and ball track, a ring of numbered pockets in `rouletteWheel(variant)` order colored by `rouletteColor()`, a cone with a turret, and the ball (source: pkg:src/components/MRoulette.vue:180-232; pkg:src/composables/roulette.ts:21-26).
- `variant`: `'european'` (default) or `'american'` (adds `'00'`) (source: pkg:src/components/MRoulette.vue:21-35).
- `size` sets the diameter in px; without it the wheel is 20rem wide (or what a class gives it), square (source: pkg:src/components/MRoulette.vue:24-25; pkg:src/components/MRoulette.vue:245-253).
- `colors` overrides the pocket colors (`{ red?, black?, green? }`, any CSS color; the defaults are casino red, black and green) (source: pkg:src/components/MRoulette.vue:28-29; pkg:src/components/MRoulette.vue:53).
- `highlightResult` (default `true`) outlines the last pocket in `primary` until the next spin (source: pkg:src/components/MRoulette.vue:30-31; pkg:src/components/MRoulette.vue:208-214).
- `#center` slot: content over the wheel's center (source: pkg:src/components/MRoulette.vue:9; pkg:src/components/MRoulette.vue:233).

## Behavior

- Exposed `spin(number?)` returns a promise that resolves with the number when the ball rests; `spin-start` fires with the number at the start and `end(number, color)` at rest. A call during a spin returns the running promise and ignores its argument (source: pkg:src/components/MRoulette.vue:88-152; pkg:src/components/MRoulette.vue:168).
- `duration` (default 7000 ms) is the time from the throw until the ball rests; with reduced motion the spin takes 600 ms and the wheel makes no extra turns (source: pkg:src/components/MRoulette.vue:26-27; pkg:src/components/MRoulette.vue:93-101).
- The animation is sampled up front and played as Web Animations (compositor), not frame by frame (source: pkg:src/components/MRoulette.vue:132-137; pkg:src/composables/_gameMotion.ts:7-13).
- Exposed `reset()` puts the ball back on the track and clears the marked number; `spinning` is exposed (source: pkg:src/components/MRoulette.vue:157-168).

## Styling

- The bowl, track and cone use surface-container and outline roles, so they follow the theme; the pockets keep casino colors unless you pass `colors` (source: pkg:src/components/MRoulette.vue:191-200; pkg:src/components/MRoulette.vue:53).

## Accessibility

- The root is `role="img"` with `label` or the locale's `rouletteLabel`; a polite live region announces `gameSpinning` and then `rouletteResult` ("17 Red") in the app's language (source: pkg:src/components/MRoulette.vue:173-178; pkg:src/components/MRoulette.vue:144-148; pkg:src/components/MRoulette.vue:234).
- There is no built-in spin button: provide your own button that calls `spin()`.

## SSR / Nuxt

- Renders on the server as a static wheel; nothing is drawn or animated before `spin()` (source: pkg:src/components/MRoulette.vue:71-76). Not part of the library's SSR test.
- Auto-imported in Nuxt as `<MRoulette>`.

## Examples

### Minimal: a draw from the server

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MRoulette, type RouletteNumber } from '@m3ui-vue/m3ui-vue'

const wheel = ref<InstanceType<typeof MRoulette> | null>(null)
const result = ref<RouletteNumber | null>(null)

async function play() {
  const drawn: RouletteNumber = await fetch('/api/roulette/spin', { method: 'POST' }).then((r) => r.json())
  result.value = await wheel.value!.spin(drawn)
}
</script>

<template>
  <div class="flex flex-col items-center gap-4">
    <MRoulette ref="wheel" :size="280" />
    <MButton :disabled="wheel?.spinning" @click="play">Losuj</MButton>
    <p v-if="result !== null" class="text-title-medium">Wynik: {{ result }}</p>
  </div>
</template>
```

### American wheel with your own pocket colors

```vue
<script setup lang="ts">
import { MRoulette } from '@m3ui-vue/m3ui-vue'

function onEnd(n: number | '00', color: 'red' | 'black' | 'green') {
  console.log(n, color)
}
</script>

<template>
  <MRoulette variant="american" :colors="{ red: '#b71c1c', black: '#263238' }" @end="onEnd" />
</template>
```

### Result log under the wheel

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MChip, MRoulette, rouletteColor, type RouletteNumber } from '@m3ui-vue/m3ui-vue'

const wheel = ref<InstanceType<typeof MRoulette> | null>(null)
const history = ref<RouletteNumber[]>([])

function onEnd(n: RouletteNumber) {
  history.value = [n, ...history.value].slice(0, 10)
}
</script>

<template>
  <div class="flex flex-col items-center gap-3">
    <MRoulette ref="wheel" :duration="5000" @end="onEnd">
      <template #center>
        <span class="rounded-full bg-surface px-2 text-label-large text-on-surface">{{ history[0] ?? '–' }}</span>
      </template>
    </MRoulette>
    <MButton :disabled="wheel?.spinning" @click="wheel?.spin()">Zakręć</MButton>
    <div class="flex flex-wrap gap-1" aria-label="Ostatnie wyniki">
      <MChip v-for="(n, i) in history" :key="i" :tone="rouletteColor(n) === 'red' ? 'error' : rouletteColor(n) === 'green' ? 'success' : 'neutral'">{{ n }}</MChip>
    </div>
  </div>
</template>
```

## Pitfalls

- A number that is not on the wheel (`'00'` on the European wheel, `37`, a string such as `'17 '`) is not an error: the component silently draws a random pocket instead. Validate the server's result against `rouletteWheel(variant)` before spinning (source: pkg:src/components/MRoulette.vue:91-93).
- `spin()` while a spin runs returns the running promise with the first number; a second result is dropped (source: pkg:src/components/MRoulette.vue:89-90).
- The wheel only shows a result: payouts are yours (`settleRoulette`), and anything with money on it must draw on the server (source: pkg:src/components/MRoulette.vue:5-6).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6729cff7fbc593f6aa7b004e353adb0e874ac86/src/pages/components/games/MRoulette.vue and https://m3ui.dev/components/games/mroulette ; the `casino` example uses it with `MRouletteTable`.
