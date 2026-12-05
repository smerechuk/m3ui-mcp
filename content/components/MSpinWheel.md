---
name: MSpinWheel
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.12.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MSpinWheel }
related: [MRoulette, MSlotMachine, MScratchCard, useConfetti]
keywords: [spin wheel, prize wheel, wheel of fortune, lucky wheel, raffle, giveaway, reward, game, koło fortuny, koło nagród, losowanie, nagroda]
sources:
  - "pkg:src/components/MSpinWheel.vue:1-430"
  - "pkg:src/composables/_gameMotion.ts:1-91"
  - "pkg:src/__tests__/games.test.ts:69-127"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@ed784d6:CHANGELOG.md:11-17"
  - "lib@ed784d6:CHANGELOG.md:23"
  - "docs@a6729cf:src/pages/components/games/MSpinWheel.vue"
verified: { by: "update-1.13.0", at: "2026-12-05", method: "source-read" }
---

## Summary

`MSpinWheel` is a prize wheel: slices with a label (and an icon) that spin and stop under the pointer on a result. The result comes from you (`spin(index)`, for example from your server) or, without one, is picked by slice `weight` with `crypto.getRandomValues`. The stop is a friction-like deceleration that lands somewhere inside the slice, and the pointer flaps at each slice it passes (source: pkg:src/components/MSpinWheel.vue:19-31; lib@ed784d6:CHANGELOG.md:23). 1.13.0 redesigned it: rounded slices with gaps, a rim with pegs, a centered hub, labels laid out upright or radially, and the other slices dimmed after a spin (source: lib@ed784d6:CHANGELOG.md:11-17). Not an M3 component.

## Usage

### When to use

- A daily bonus, a reward or a raffle in a loyalty or promotion screen, where the server decides the prize and the wheel shows it.
- Picking one item from a short list in a playful way (who presents next, a random category).

### When not to use

- A roulette game with real pockets and bets: `MRoulette` with `MRouletteTable`.
- A plain random pick with no show: compute it and display the result.

## Anatomy and variants

- `segments: SpinWheelSegment[]`, clockwise from the top: `label`, optional `icon` (Material Symbols), `color` (an M3 role such as `'primary-container'` or any CSS color), `textColor`, `weight` (odds when the wheel picks, default 1) and `size` (slice size with `sizeByWeight`) (source: pkg:src/components/MSpinWheel.vue:1-16).
- Without `color` the slices cycle through `primary-container`, `secondary-container`, `tertiary-container` and `surface-container-highest`, avoiding two equal colors at the seam (source: pkg:src/components/MSpinWheel.vue:86-104).
- `sizeByWeight`: slices sized by `size` (or `weight`) instead of equal, so the odds are visible (source: pkg:src/components/MSpinWheel.vue:50-51; pkg:src/components/MSpinWheel.vue:92-94).
- `labels`: `'upright'` (icon at the rim, label across the slice, up to two lines), `'radial'` (hub to rim) or `'auto'` (default: upright where it fits) (source: pkg:src/components/MSpinWheel.vue:60-66).
- `pointer`: `'top'` (default), `'right'`, `'bottom'` or `'left'`; `#pointer` slot replaces its shape (source: pkg:src/components/MSpinWheel.vue:48-49; pkg:src/components/MSpinWheel.vue:364-367).
- `centerButton` (default `true`): a primary round button in the hub that spins the wheel; `#center` (`{ spinning }`) replaces its content (source: pkg:src/components/MSpinWheel.vue:52-53; pkg:src/components/MSpinWheel.vue:381-395).
- `size` in px; without it 20rem wide (or what a class gives), square (source: pkg:src/components/MSpinWheel.vue:42-43; pkg:src/components/MSpinWheel.vue:403-412).

## Behavior

- Exposed `spin(index?)` resolves with the index when the wheel stops; `spin-start(index)`, `tick(index)` for each slice under the pointer, and `end(index, segment)` are emitted. A call during a spin returns the running spin; with `disabled` or no segments it resolves with `-1` (source: pkg:src/components/MSpinWheel.vue:228-275).
- `duration` (default 5000 ms) and `turns` (default 5, at least) set the spin; with reduced motion it takes 500 ms with no extra turns and no flapping pointer (source: pkg:src/components/MSpinWheel.vue:44-47; pkg:src/components/MSpinWheel.vue:240-243; pkg:src/components/MSpinWheel.vue:257).
- `landSpread` (default 0.7): how far from the slice's middle it may stop, 0 to 1 (source: pkg:src/components/MSpinWheel.vue:54-55; pkg:src/components/MSpinWheel.vue:237-238).
- `highlightResult` (default `true`): after a spin the other slices dim to 38% until the next spin (source: pkg:src/components/MSpinWheel.vue:67-68; pkg:src/components/MSpinWheel.vue:420-422).
- Exposed `reset()` stops a spin and returns to the starting angle; `spinning` is exposed (source: pkg:src/components/MSpinWheel.vue:277-289).

## Styling

- Default slice colors, the rim, the hub and the center button are theme roles, so the wheel follows the palette and dark mode; slice text takes the role's on-color, or black or white for a CSS color (source: pkg:src/components/MSpinWheel.vue:86-104; pkg:src/composables/_gameMotion.ts:83-91).

## Accessibility

- The root is `role="group"` named by `label` or the locale's `spinWheelLabel`; the drawing is `aria-hidden`. The center button is a real `<button>` named by the locale's `gameSpin`. A polite live region announces `gameSpinning` and then `gameResult` with the slice's label (source: pkg:src/components/MSpinWheel.vue:294-302; pkg:src/components/MSpinWheel.vue:383-389; pkg:src/components/MSpinWheel.vue:247; pkg:src/components/MSpinWheel.vue:269; pkg:src/components/MSpinWheel.vue:398).
- The slices themselves are not read out: if the prizes matter, list them next to the wheel.

## SSR / Nuxt

- Renders on the server as a still wheel; nothing moves before `spin()`. Not part of the library's SSR test.
- Auto-imported in Nuxt as `<MSpinWheel>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MSpinWheel, type SpinWheelSegment } from '@m3ui-vue/m3ui-vue'

const segments: SpinWheelSegment[] = [
  { label: '5% rabatu' },
  { label: 'Darmowa dostawa', icon: 'local_shipping' },
  { label: '10% rabatu' },
  { label: 'Spróbuj jutro' },
]
</script>

<template>
  <MSpinWheel :segments="segments" />
</template>
```

### Typical: prize decided by the server

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MSpinWheel, useConfetti, useToast, type SpinWheelSegment } from '@m3ui-vue/m3ui-vue'

const segments: SpinWheelSegment[] = [
  { label: '50 pkt', icon: 'stars' },
  { label: '100 pkt', icon: 'stars' },
  { label: 'Kupon 20 zł', icon: 'redeem', color: 'tertiary-container' },
  { label: 'Nic', icon: 'sentiment_neutral', color: 'surface-container-highest' },
]
const wheel = ref<InstanceType<typeof MSpinWheel> | null>(null)
const used = ref(false)
const { fire } = useConfetti()
const toast = useToast()

async function play() {
  used.value = true
  const { index }: { index: number } = await fetch('/api/bonus/spin', { method: 'POST' }).then((r) => r.json())
  const won = await wheel.value!.spin(index)
  if (segments[won]!.label !== 'Nic') fire()
  toast.info(`Wynik: ${segments[won]!.label}`)
}
</script>

<template>
  <MSpinWheel ref="wheel" :segments="segments" :center-button="false" :disabled="used" />
  <MButton class="mt-4" :disabled="used" @click="play">Zakręć raz dziennie</MButton>
</template>
```

### Advanced: visible odds and a tick sound

```vue
<script setup lang="ts">
import { MSpinWheel, type SpinWheelSegment } from '@m3ui-vue/m3ui-vue'

const segments: SpinWheelSegment[] = [
  { label: '10 żetonów', weight: 50 },
  { label: '25 żetonów', weight: 30 },
  { label: '100 żetonów', weight: 15, color: 'secondary' },
  { label: '1000 żetonów', weight: 5, color: 'tertiary', icon: 'diamond' },
]
const click = typeof Audio === 'undefined' ? null : new Audio('/sounds/tick.mp3')

function onTick() {
  if (click) {
    click.currentTime = 0
    void click.play()
  }
}
</script>

<template>
  <MSpinWheel :segments="segments" size-by-weight labels="radial" pointer="right" :size="360" @tick="onTick" />
</template>
```

## Pitfalls

- An `index` outside `0…segments.length - 1` is not an error: the wheel silently picks a slice by weight instead. Check the server's index before you spin (source: pkg:src/components/MSpinWheel.vue:236).
- `weight` only matters when the wheel picks the result; with `spin(index)` it is ignored, and it changes the slice size only with `sizeByWeight` (source: pkg:src/components/MSpinWheel.vue:11-14; pkg:src/components/MSpinWheel.vue:92-94).
- With `:center-button="false"` there is no built-in control at all: give keyboard users a button that calls `spin()`.
- Long labels shrink to fit the slice; with many slices use `labels="radial"` or shorter labels (source: pkg:src/components/MSpinWheel.vue:60-66).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6729cff7fbc593f6aa7b004e353adb0e874ac86/src/pages/components/games/MSpinWheel.vue and https://m3ui.dev/components/games/mspinwheel ; the `casino` example uses it for the daily bonus with `sizeByWeight`.
