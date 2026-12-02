---
name: useSpring
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Spring }
ssr: ok
since: "1.0.0"
related: [motionSprings, motionEasings, motionDurations, cubicBezier, useScrollReveal, useContainerTransform, MShape]
keywords: [spring, physics, animation, motion, spatial, effects, damping, stiffness, retarget, bounce, number animation, sprężyna, fizyka, animacja, ruch, tłumienie, sztywność, odbicie, płynne przejście liczb, animacja wartości]
sources:
  - "pkg:src/composables/_useSpring.ts"
  - "pkg:src/composables/motion.ts"
  - "pkg:src/composables/_springAnimation.ts"
  - "pkg:src/__tests__/motion.test.ts"
  - "pkg:src/index.ts"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/composables/useSpring.vue"
  - "docs@b784151:src/pages/MotionPage.vue"
  - "https://m3.material.io/styles/motion/overview/how-it-works"
  - "https://m3ui.dev/composables/usespring.md"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

Springs a list of numbers toward a target: `useSpring(target, apply, spec?)` reads `target()` reactively and, whenever it changes, steps the values with spring physics and calls `apply(values)` once per animation frame, so you can write widths, radii, offsets or a counter to the DOM. It is the loop the library's own components use for shape and size changes, made public in 1.0.0 (source: pkg:src/composables/_useSpring.ts:1-6; pkg:src/composables/_useSpring.ts:21-77; lib@5999b7c:CHANGELOG.md:645).

## Usage

- Use it for values that CSS transitions cannot express well or that must keep velocity when the target changes mid-flight: a pointer follower, a number counting to a new total, a card that grows and rounds its corners together. For a one-off property change a CSS transition with the `ease-*` and `duration-*` tokens is simpler (see `motionEasings`).
- Signature: `target: () => number[]` (read inside a Vue effect, so refs it reads are tracked), `apply: (values: readonly number[]) => void` (writes to the DOM), `spec?: SpringSpec` (default: the Standard fast spatial spring). Take a spec from `motionSprings` (source: pkg:src/composables/_useSpring.ts:21-25; pkg:src/composables/_useSpring.ts:10-11).
- Which spring: M3 uses spatial springs for position, size and shape (a little overshoot is allowed) and effects springs for colour and opacity (no overshoot); Expressive is bouncier than Standard (https://m3.material.io/styles/motion/overview/how-it-works; source: pkg:src/composables/motion.ts:9-13).

## Returns

| Field | Meaning |
|---|---|
| `snap()` | Cancels the animation and jumps to the current target, calling `apply` once (source: pkg:src/composables/_useSpring.ts:64-70) |

## Lifecycle and SSR

- Call it in `setup`: it registers `onMounted` and `onUnmounted`. On mount it calls `apply` with the initial values (no animation); on unmount it cancels the frame loop (source: pkg:src/composables/_useSpring.ts:73-75).
- A change starts the loop only when the joined values differ: it watches `target().join(',')`. Once running, the loop reads `target()` each frame, so a new target is followed without restarting and keeps the current velocity (source: pkg:src/composables/_useSpring.ts:31-34; pkg:src/composables/_useSpring.ts:73).
- If `target()` returns a different number of values, the spring jumps to the new array with zero velocity instead of animating (source: pkg:src/composables/_useSpring.ts:34-38).
- Nothing runs on the server: no `requestAnimationFrame`, `onMounted` does not fire; `apply` is only called in the browser. Apply the first value in the template (or CSS) for the server markup if it matters, because the DOM write happens after mount (inferred from source: pkg:src/composables/_useSpring.ts:73-75).
- Nuxt: auto-imported as `useM3Spring`. `motionSprings` is not auto-imported (only `use*` names are): import it from `@m3ui-vue/m3ui-vue` (source: nuxt:dist/module.mjs:67).

## Behavior

- Integration is semi-implicit Euler in fixed 4 ms substeps, with the frame step capped at 1/30 s so a dropped frame cannot blow up a stiff spring (source: pkg:src/composables/_useSpring.ts:19; pkg:src/composables/_useSpring.ts:30-46).
- Per value: force `-k * (x - target) - c * v` with `k = stiffness` and `c = 2 * dampingRatio * sqrt(stiffness)`. A damping ratio of 1 settles without overshoot; lower bounces (source: pkg:src/composables/_useSpring.ts:39-48; pkg:src/composables/motion.ts:6-7).
- It stops when every value is within 0.05 of its target and its speed is below 0.05 per second, then snaps exactly to the target (source: pkg:src/composables/_useSpring.ts:49-54).
- The absolute threshold of 0.05 is in your units. For values that range 0 to 1 (opacity, scale) it ends the animation visibly early: scale such values (for instance 0-100) and divide inside `apply` (inferred from source: pkg:src/composables/_useSpring.ts:49).
- It does not look at `prefers-reduced-motion`; check it yourself and use `snap()` or a plain assignment when it is set (inferred from source: pkg:src/composables/_useSpring.ts:21-77).
- The library's own enter/exit animations use a different, precomputed Web Animations path (`_springAnimation`) so the compositor runs them; `useSpring` runs on the main thread each frame, so keep `apply` cheap and prefer `transform` writes over layout properties (source: pkg:src/composables/_springAnimation.ts:5-17).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, motionSprings, useSpring } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const box = ref<HTMLElement>()

useSpring(
  () => [open.value ? 240 : 96],
  ([width]) => { if (box.value) box.value.style.width = `${width}px` },
  motionSprings.standard.defaultSpatial,
)
</script>

<template>
  <div ref="box" class="h-16 rounded-xl bg-primary-container" />
  <MButton @click="open = !open">Zmień szerokość</MButton>
</template>
```

### Typical: size and corner radius together, bouncy

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, motionSprings, useSpring } from '@m3ui-vue/m3ui-vue'

const big = ref(false)
const card = ref<HTMLElement>()

// one spring per number; clicking again mid-flight retargets smoothly
useSpring(
  () => (big.value ? [280, 160, 40] : [120, 80, 12]),
  ([width, height, radius]) => {
    const el = card.value
    if (!el) return
    el.style.width = `${width}px`
    el.style.height = `${height}px`
    el.style.borderRadius = `${radius}px`
  },
  motionSprings.expressive.defaultSpatial,
)
</script>

<template>
  <div ref="card" class="bg-secondary-container" />
  <MButton variant="tonal" @click="big = !big">Przełącz</MButton>
</template>
```

### Advanced: pointer follower and a counter with snap

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, motionSprings, useSpring } from '@m3ui-vue/m3ui-vue'

// 1. follower: the target changes on every pointermove, the spring keeps chasing it
const area = ref<HTMLElement>()
const dot = ref<HTMLElement>()
const pointer = ref<[number, number]>([0, 0])

useSpring(
  () => pointer.value,
  ([x, y]) => { if (dot.value) dot.value.style.transform = `translate(${x}px, ${y}px)` },
  motionSprings.expressive.slowSpatial,
)

function onMove(e: PointerEvent) {
  const r = area.value!.getBoundingClientRect()
  pointer.value = [e.clientX - r.left, e.clientY - r.top]
}

// 2. counter: an effects spring (no overshoot), reset without counting down
const total = ref(0)
const label = ref<HTMLElement>()
const { snap } = useSpring(
  () => [total.value],
  ([v]) => { if (label.value) label.value.textContent = Math.round(v!).toLocaleString('pl-PL') },
  motionSprings.standard.slowEffects,
)

function reset() {
  total.value = 0
  snap()
}
</script>

<template>
  <div ref="area" class="relative h-48 rounded-xl bg-surface-container" @pointermove="onMove">
    <div ref="dot" class="absolute left-0 top-0 size-6 rounded-full bg-primary" />
  </div>
  <p ref="label" class="text-display-small">0</p>
  <MButton @click="total += 250">+250</MButton>
  <MButton variant="text" @click="reset">Zeruj</MButton>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { motionSprings } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const box = ref<HTMLElement>()

useM3Spring(
  () => [open.value ? 200 : 80],
  ([h]) => { if (box.value) box.value.style.height = `${h}px` },
  motionSprings.standard.fastSpatial,
)
</script>

<template>
  <div ref="box" class="overflow-hidden rounded-xl bg-surface-container" @click="open = !open">Dotknij</div>
</template>
```

### Scenario: a progress count that glides

A counter of items picked eases to its new value instead of jumping on each scan. An effects spring never overshoots, so the number never shows more than the real total. The shown value lives in a ref that `apply` writes, so the server markup already has the real number and Vue owns the text node.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { motionSprings, useSpring } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ picked: number }>()
const shown = ref(props.picked)

useSpring(
  () => [props.picked],
  ([v]) => { shown.value = Math.round(v!) },
  motionSprings.standard.fastEffects,
)
</script>

<template>
  <span class="text-display-medium tabular-nums">{{ shown }}</span>
</template>
```

Where the count changes often and must be exact for reading (a scan counter), a plain number is safer than any animation (inferred from source: pkg:src/composables/_useSpring.ts:21-77).

## Pitfalls

- Values in a 0-1 range stop animating early (threshold 0.05); scale them.
- `apply` is the only way the values reach the DOM: forgetting it means nothing moves. Do not mix reactive template bindings and `apply` on the same property.
- Spring values can overshoot (damping below 1): do not use a spatial spring for something that must not exceed its range (an opacity, a progress width).
- Reduced motion is your responsibility (see Behavior).
- Must be called during `setup`; it cannot be created lazily in an event handler without an instance (inferred from source: pkg:src/composables/_useSpring.ts:73-75).
- Avoid driving layout properties (width, height) of many elements per frame; prefer `transform`.
- `target()` runs once during `setup` (to seed the values), so on the server too: it must only read refs and props, never `el.offsetWidth` or `window` (source: pkg:src/composables/_useSpring.ts:26).
- The watcher is not immediate: the first `apply` happens in `onMounted` with the initial values, never during SSR, so server markup shows whatever the template or CSS says (source: pkg:src/composables/_useSpring.ts:73-74).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/composables/useSpring.vue ; site: https://m3ui.dev/composables/usespring. The motion overview page is `src/pages/MotionPage.vue` (source: docs@b784151:src/pages/MotionPage.vue). Made public in 1.0.0 (source: lib@5999b7c:CHANGELOG.md:645).
