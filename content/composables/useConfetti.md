---
name: useConfetti
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Confetti }
ssr: ok
since: "1.1.3"
covers: [fireConfetti]
related: [useFireworks, useReactions, MShape, useToast]
keywords: [confetti, celebration, party, success effect, burst, rain, fountain, order placed, task done, canvas effect, konfetti, świętowanie, efekt sukcesu, wystrzał, deszcz konfetti, zamówienie złożone, zadanie ukończone, animacja sukcesu]
sources:
  - "pkg:src/composables/useConfetti.ts"
  - "pkg:src/composables/_effectCanvas.ts"
  - "pkg:src/__tests__/useConfetti.test.ts"
  - "pkg:src/index.ts"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/composables/useConfetti.vue"
  - "https://m3ui.dev/composables/useconfetti.md"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A burst, rain or fountain of confetti pieces in Material 3's expressive shapes and the theme's colours, drawn on one canvas over the page, for the end of a flow (an order placed, a task done). `useConfetti()` returns `fire`; `fireConfetti(origin?, options?)` is the same thing as a plain function for code outside components (source: pkg:src/composables/useConfetti.ts:1-4; pkg:src/composables/useConfetti.ts:111-174).

## Usage

- Call it from a user action, not on page load: a celebration should mark an outcome the user caused. Use it rarely so it keeps its meaning (see `useToast` for ordinary feedback).
- `fire()` accepts an origin first: a click event (burst from the pointer; for a keyboard click from the element's centre), an element (its centre) or a point `{ x, y }` in viewport pixels. Or only options (a burst from the lower middle of the screen, 60 % down, or a rain with `from: 'top'`) (source: pkg:src/composables/useConfetti.ts:168-172; pkg:src/composables/_effectCanvas.ts:96-109; pkg:src/__tests__/useConfetti.test.ts:74-84).
- Options (`ConfettiOptions`): `count` (80, or 160 for `from: 'top'`), `shapes` (names from `MShape`, default ten of them), `colors` (any CSS colours), `from` (`'point'` or `'top'`), `angle` (degrees, 0 = up), `spread` (70), `velocity` (950 px/s), `size` (14 px), `duration` (ms; makes it a rain or fountain, `Infinity` until stopped) (source: pkg:src/composables/useConfetti.ts:8-30; pkg:src/composables/useConfetti.ts:38; pkg:src/composables/useConfetti.ts:123-127).

## Returns

| Field | Meaning |
|---|---|
| `fire(origin?, options?)` | Starts the effect and returns a stop function (`StopConfetti`) (source: pkg:src/composables/useConfetti.ts:167-173) |

`fireConfetti(origin?, options)` has the same behaviour without the origin/options overload (source: pkg:src/composables/useConfetti.ts:115-161). The stop function only matters with `duration`: it ends the emitting, and pieces already out finish falling. For a single burst it does nothing (source: pkg:src/composables/useConfetti.ts:158-160).

## Lifecycle and SSR

- Browser only: on the server `fireConfetti` returns a no-op, and it does nothing when `prefers-reduced-motion: reduce` is set (checked at each call) (source: pkg:src/composables/useConfetti.ts:115-118; pkg:src/__tests__/useConfetti.test.ts:68-72).
- No component lifecycle: the module keeps its pieces and the canvas. The canvas is created for the first effect and removed after the last piece has fallen; it is shared with `useFireworks` (source: pkg:src/composables/_effectCanvas.ts:1-3; pkg:src/composables/_effectCanvas.ts:49-62; pkg:src/__tests__/useConfetti.test.ts:60-66).
- If the page is unmounted while a `duration: Infinity` rain runs, it keeps going: keep the stop function and call it (inferred from source: pkg:src/composables/useConfetti.ts:150-160).
- Nuxt: auto-imported as `useM3Confetti`; `fireConfetti` is not auto-imported, import it from `@m3ui-vue/m3ui-vue`.

## Behavior

- The canvas is `position: fixed` over the whole viewport, `pointer-events: none`, `aria-hidden="true"` and `z-index: 2147483000`, so it sits over dialogs and never blocks clicks (source: pkg:src/composables/_effectCanvas.ts:23-27; pkg:src/__tests__/useConfetti.test.ts:36-47).
- Colours default to the theme's `primary`, `secondary`, `tertiary`, `primary-container` and `tertiary-container`, read from the origin element (so an `MScheme` around it gives its colours); the fallback is a fixed purple set if none is found (source: pkg:src/composables/useConfetti.ts:39; pkg:src/composables/useConfetti.ts:121; pkg:src/composables/_effectCanvas.ts:80-85; pkg:src/__tests__/useConfetti.test.ts:49-58).
- Physics: gravity 1500 px/s², air drag 1.6, each piece spins and flips; a burst's pieces live 2.4-3.6 s and a rain's 4-5.5 s, fading at the end (source: pkg:src/composables/useConfetti.ts:40-41; pkg:src/composables/useConfetti.ts:98; pkg:src/composables/useConfetti.ts:147).
- With `duration`, `count` becomes pieces per second; a point origin then makes a fountain (source: pkg:src/composables/useConfetti.ts:25-29; pkg:src/composables/useConfetti.ts:152-154; pkg:src/__tests__/useConfetti.test.ts:86-99).
- Passing an origin and options: `fire({ x, y })` is recognised as an origin (an object with `x` and `y` and no `from`), so options must go in the second argument: `fire({ x, y }, { count: 40 })` (source: pkg:src/composables/useConfetti.ts:169-171).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MButton, useConfetti } from '@m3ui-vue/m3ui-vue'

const { fire } = useConfetti()
</script>

<template>
  <MButton @click="fire($event)">Gotowe</MButton>
</template>
```

### Typical: after a successful action, with the theme's colours

```vue
<script setup lang="ts">
import { MButton, useConfetti, useToast } from '@m3ui-vue/m3ui-vue'

const { fire } = useConfetti()
const toast = useToast()

async function finish(e: MouseEvent) {
  const res = await fetch('/api/finish', { method: 'POST' })
  if (!res.ok) {
    toast.error('Nie udało się zakończyć')
    return
  }
  toast.success('Zakończono')
  fire(e, { count: 60, spread: 90 })   // from the pointer; theme colours
}
</script>

<template>
  <MButton @click="finish">Zakończ</MButton>
</template>
```

### Advanced: rain with a stop, custom shapes and colours

```vue
<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MButton, useConfetti, type StopConfetti } from '@m3ui-vue/m3ui-vue'

const { fire } = useConfetti()
let stop: StopConfetti | null = null
const raining = ref(false)

function start() {
  stop = fire({
    from: 'top',
    duration: Infinity,          // until stop()
    count: 40,                   // pieces per second
    shapes: ['Heart', 'Sunny', 'Flower'],
    colors: ['#ffb4ab', '#ffd8e4', '#eaddff'],
  })
  raining.value = true
}

function end() {
  stop?.()
  stop = null
  raining.value = false
}

onBeforeUnmount(end)   // an endless rain must not outlive the page
</script>

<template>
  <MButton v-if="!raining" @click="start">Deszcz konfetti</MButton>
  <MButton v-else variant="outlined" @click="end">Stop</MButton>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const { fire } = useM3Confetti()
</script>

<template>
  <MButton @click="fire($event)">Świętuj</MButton>
</template>
```

### Scenario: end of a basket

Reserve the effect for completing a whole unit of work (the last item of a basket, a packed order), never per scan: a picker scans hundreds of items and the effect would turn into noise. Keep the primary action reachable: the canvas ignores touches.

```vue
<script setup lang="ts">
import { MButton, useConfetti } from '@m3ui-vue/m3ui-vue'

const { fire } = useConfetti()

function onBasketDone(e: MouseEvent) {
  fire(e, { count: 50, spread: 80 })
}
</script>

<template>
  <MButton size="lg" icon="check" @click="onBasketDone">Koszyk zebrany</MButton>
</template>
```

## Pitfalls

- Nothing is shown under reduced motion; never make the effect the only sign of success.
- A lone `{ x, y }` as the first argument is an origin, not options.
- The canvas is aria-hidden: announce the outcome with text (see `useToast`).
- Endless (`Infinity`) rains need their stop function (see Advanced).
- A single burst cannot be stopped; pieces live a few seconds.
- Piece colours are read from `--color-*` at the origin; passing plain `colors` bypasses theme adaptation.
- After an `await` inside the handler `event.currentTarget` is `null`, so the colour lookup falls back to `event.target` (still inside the same `MScheme` subtree, so colours stay right); the pointer position is still read from the event (source: pkg:src/composables/_effectCanvas.ts:96-102).
- Without an origin (`fire({ count })`) the colours are read on `<html>`, so an `MScheme` wrapper has no effect; pass an element or event as the origin for scheme colours (source: pkg:src/composables/_effectCanvas.ts:107-108).
- The effect needs a 2D canvas context; if the browser returns none, nothing is drawn (source: pkg:src/composables/_effectCanvas.ts:29-33).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/composables/useConfetti.vue ; site: https://m3ui.dev/composables/useconfetti. Added in 1.1.3, `duration` in 1.2.2 (source: lib@63e26b0:CHANGELOG.md:537; lib@63e26b0:CHANGELOG.md:428).
