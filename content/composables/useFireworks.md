---
name: useFireworks
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Fireworks }
ssr: ok
since: "1.2.2"
covers: [launchFireworks]
related: [useConfetti, useReactions, MShape]
keywords: [fireworks, celebration, rockets, burst, heart firework, show, canvas effect, success effect, major milestone, fajerwerki, świętowanie, rakiety, wybuch, serce, pokaz, efekt sukcesu, kamień milowy, wielkie osiągnięcie]
sources:
  - "pkg:src/composables/useFireworks.ts"
  - "pkg:src/composables/_effectCanvas.ts"
  - "pkg:src/__tests__/useFireworks.test.ts"
  - "pkg:src/index.ts"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/composables/useFireworks.vue"
  - "https://m3ui.dev/composables/usefireworks.md"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

Rockets rise from the bottom of the screen and burst, either the classic way (sparks thrown out in every direction that fall as they flicker out) or laid out along an expressive M3 shape (a ring, a heart, a flower); drawn on the same overlay canvas as `useConfetti`. `useFireworks()` returns `launch`, identical to the function `launchFireworks(options)` (source: pkg:src/composables/useFireworks.ts:1-5; pkg:src/composables/useFireworks.ts:283; pkg:src/composables/useFireworks.ts:348-351).

## Usage

- For a bigger moment than confetti (a record, a launch, a month-end target). Like confetti it is a celebration, not feedback: use it seldom and never as the only sign of an outcome.
- Options (`FireworksOptions`): `count` rockets (default 6, started over about 1.5 s; with `duration`, rockets per second), `shapes` (a list of `'classic'` and/or `MShape` names; one is picked per burst), `colors` (CSS colours), `size` (burst radius in px; default a sixth of the smaller screen side, between 70 and 180), `duration` (ms, `Infinity` until stopped) (source: pkg:src/composables/useFireworks.ts:9-24; pkg:src/composables/useFireworks.ts:286-288).
- With no `shapes` it is mostly classic (six of eleven entries) with a ring, heart, flower, sunny and four-leaf clover now and then (source: pkg:src/composables/useFireworks.ts:32).
- Unlike `useConfetti` it has no origin: rockets start at random places along the bottom (10-90 % of the width) and burst in the upper half (source: pkg:src/composables/useFireworks.ts:291-301).

## Returns

| Field | Meaning |
|---|---|
| `launch(options?)` | Starts the show and returns `StopFireworks` (source: pkg:src/composables/useFireworks.ts:283; pkg:src/composables/useFireworks.ts:348-351) |

The stop function ends the launching of a show that has a `duration`; rockets and bursts already in the air finish. For a plain show (no `duration`) it does nothing (source: pkg:src/composables/useFireworks.ts:29-30; pkg:src/composables/useFireworks.ts:334-345; pkg:src/__tests__/useFireworks.test.ts:89-97).

## Lifecycle and SSR

- Browser only: a no-op on the server and under `prefers-reduced-motion: reduce` (checked per call) (source: pkg:src/composables/useFireworks.ts:283-285; pkg:src/__tests__/useFireworks.test.ts:99-103).
- No component lifecycle: state is module level and the canvas, shared with `useConfetti`, is removed after the last burst (source: pkg:src/composables/_effectCanvas.ts:1-3; pkg:src/__tests__/useFireworks.test.ts:51-60). An endless show must be stopped by you when the page goes away (inferred from source: pkg:src/composables/useFireworks.ts:334-345).
- Colours come from the theme roles `primary`, `secondary`, `tertiary`, `primary-container`, `tertiary-container` read on `<html>`, so an `MScheme` does not change them; pass `colors` for that (source: pkg:src/composables/useFireworks.ts:33; pkg:src/composables/useFireworks.ts:286).
- Nuxt: auto-imported as `useM3Fireworks`; import `launchFireworks` directly if you want the function.

## Behavior

- A rocket flies 0.9-1.3 s with a trail, then bursts; a classic burst lasts about 2-2.6 s and a shaped one about 1.6-2.2 s. A shaped burst opens over 0.9 s and sags slightly; a ring also gets a smaller inner ring; a heart is never rotated, other shapes are turned at random (source: pkg:src/composables/useFireworks.ts:36-45; pkg:src/composables/useFireworks.ts:296-326; pkg:src/composables/useFireworks.ts:149).
- 30 % of bursts use two colours alternating (source: pkg:src/composables/useFireworks.ts:309).
- Same overlay canvas properties as `useConfetti`: fixed, `pointer-events: none`, `aria-hidden`, very high `z-index` (source: pkg:src/composables/_effectCanvas.ts:23-27; pkg:src/__tests__/useFireworks.test.ts:51-53).
- Valid shape names are those of `MShape` / `shape-morph`; `ShapeName` is exported as a type (source: pkg:src/index.ts:264).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MButton, useFireworks } from '@m3ui-vue/m3ui-vue'

const { launch } = useFireworks()
</script>

<template>
  <MButton @click="launch()">Fajerwerki</MButton>
</template>
```

### Typical: hearts only, in your colours

```vue
<script setup lang="ts">
import { MButton, useFireworks } from '@m3ui-vue/m3ui-vue'

const { launch } = useFireworks()

function celebrate() {
  launch({ shapes: ['Heart'], count: 4, colors: ['#ffb4ab', '#ffd8e4'] })
}
</script>

<template>
  <MButton variant="tonal" @click="celebrate">Dziękujemy</MButton>
</template>
```

### Advanced: a timed show with early stop

```vue
<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MButton, useFireworks, type StopFireworks } from '@m3ui-vue/m3ui-vue'

const { launch } = useFireworks()
const running = ref(false)
let stop: StopFireworks | null = null

function startShow() {
  // two rockets per second for ten seconds, mixed classic and shaped bursts
  stop = launch({ count: 2, duration: 10_000, shapes: ['classic', 'classic', 'Circle', 'Flower'], size: 140 })
  running.value = true
  setTimeout(() => { running.value = false }, 10_000)
}

function skip() {
  stop?.()
  running.value = false
}

onBeforeUnmount(() => stop?.())
</script>

<template>
  <MButton :disabled="running" @click="startShow">Pokaz</MButton>
  <MButton v-if="running" variant="text" @click="skip">Pomiń</MButton>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const { launch } = useM3Fireworks()
</script>

<template>
  <MButton @click="launch({ shapes: ['classic'] })">Pokaz</MButton>
</template>
```

### Scenario: practical usage

Rare milestones only, for instance when the manager's day target is reached; never on the warehouse phone, where repeated screen-wide effects cost attention and battery.

```vue
<script setup lang="ts">
import { watch } from 'vue'
import { useFireworks } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ done: number; target: number }>()
const { launch } = useFireworks()

// once, on the transition from below to reaching the target
watch(() => props.done >= props.target, (reached, was) => {
  if (reached && !was) launch({ count: 5 })
})
</script>

<template>
  <slot />
</template>
```

## Pitfalls

- Nothing under reduced motion; announce the milestone in text as well.
- A show without `duration` cannot be stopped.
- `stop()` ends only the emitter of a `duration` show. Rockets queued by a plain show (`pending`, spread over about `count * 250` ms) are not cancelled (source: pkg:src/composables/useFireworks.ts:334-345).
- A `duration` show launches its first rocket immediately (`carry: 1`) and then `count` rockets per second (source: pkg:src/composables/useFireworks.ts:336-338; pkg:src/composables/useFireworks.ts:242-246).
- Endless shows (`Infinity`) keep the canvas busy; stop on route change or unmount.
- There is no origin option; for a burst from a clicked element use `useConfetti`.
- The canvas draws many streaks per frame; on low-end phones prefer fewer rockets (`count`) or confetti (inferred from source: pkg:src/composables/useFireworks.ts:34-45).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/composables/useFireworks.vue ; site: https://m3ui.dev/composables/usefireworks. Added in 1.2.2 (source: lib@63e26b0:CHANGELOG.md:429).
