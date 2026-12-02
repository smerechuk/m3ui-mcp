---
name: useReactions
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Reactions }
ssr: ok
since: "1.2.2"
covers: [fireReaction]
related: [useConfetti, useFireworks, MIconButton, MEmojiSelector]
keywords: [reaction, reactions, floating emoji, emoji pop, like animation, heart float, live reaction, thumbs up, favorite, reakcja, reakcje, unoszące się emoji, serduszko, lajk, animacja polubienia, emotikony, pływające emoji, polub]
sources:
  - "pkg:src/composables/useReactions.ts"
  - "pkg:src/composables/_effectCanvas.ts"
  - "pkg:src/__tests__/useReactions.test.ts"
  - "pkg:src/index.ts"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/composables/useReactions.vue"
  - "https://m3ui.dev/composables/usereactions.md"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

An emoji, short text or Material Symbol pops up at a point and floats away swaying, like reactions over a live stream. `useReactions()` returns `react`, the same function as `fireReaction(origin, content, options)` (source: pkg:src/composables/useReactions.ts:1-4; pkg:src/composables/useReactions.ts:118-124).

## Usage

- Small, playful acknowledgement of a tap: a "like", a thumbs-up, a "+1" next to a counter. It is lighter than `useConfetti` and works for repeated taps.
- `react(origin, content, options?)`: `origin` is a click event (the pointer, or the element's centre for a keyboard click), an element, a viewport point `{ x, y }` or `undefined` (the screen's centre-lower point). `content` is a string (any text: `'🎉'`, `'+1'`) or `{ icon, filled?, color? }` for a Material Symbol (source: pkg:src/composables/useReactions.ts:7-8; pkg:src/composables/useReactions.ts:70-72; pkg:src/composables/_effectCanvas.ts:96-109).
- Options (`ReactionOptions`): `count` (default 1), `size` px (32), `distance` px (260), `duration` ms (2200), `sway` px (20) (source: pkg:src/composables/useReactions.ts:10-21).

## Returns

| Field | Meaning |
|---|---|
| `react(origin, content, options?)` | Starts the reaction(s); returns nothing, so they cannot be stopped from outside (source: pkg:src/composables/useReactions.ts:70; pkg:src/composables/useReactions.ts:122-124) |

## Lifecycle and SSR

- Browser only: returns at once without `window`. No component lifecycle (source: pkg:src/composables/useReactions.ts:70-71).
- Each reaction is a `<span>` in one fixed layer (`pointer-events: none`, `aria-hidden`, `overflow: hidden`, `z-index: 2147483000`) created with the first and removed after the last finishes; the movement is a Web Animation, run by the compositor (source: pkg:src/composables/useReactions.ts:1-4; pkg:src/composables/useReactions.ts:26-45; pkg:src/composables/useReactions.ts:107-114).
- Nuxt: auto-imported as `useM3Reactions`; import `fireReaction` directly for the function.

## Behavior

- Motion: rises `distance` px with an ease-out, sways sideways with a sine wave that grows as it climbs, tilts up to 10 degrees, pops in to 1.15 times its size, then shrinks to 0.85 while fading from 65 % of its life. Each reaction varies at random: its duration by up to 10 %, its distance by up to 20 % and its sway by up to 30 % (source: pkg:src/composables/useReactions.ts:47-67; pkg:src/composables/useReactions.ts:94-106).
- With `count > 1` they start 90 ms apart (source: pkg:src/composables/useReactions.ts:107).
- Under reduced motion they do not move: each fades in and out in place for 1.2 s. The check is done per call (source: pkg:src/composables/useReactions.ts:75; pkg:src/composables/useReactions.ts:95-100; pkg:src/__tests__/useReactions.test.ts:45-51).
- An icon is rendered with the class `material-symbols-outlined`, filled by default (`filled: false` to turn off), coloured with `color` or else the theme's `--color-primary` read at the origin (so an `MScheme` around it gives its colour), falling back to `currentColor` (source: pkg:src/composables/useReactions.ts:77-91; pkg:src/__tests__/useReactions.test.ts:29-43).
- `count` below 1 is raised to 1 (source: pkg:src/composables/useReactions.ts:74).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MButton, useReactions } from '@m3ui-vue/m3ui-vue'

const { react } = useReactions()
</script>

<template>
  <MButton @click="react($event, '🎉')">Brawo</MButton>
</template>
```

### Typical: a like button with an icon that floats

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MIconButton, useReactions } from '@m3ui-vue/m3ui-vue'

const { react } = useReactions()
const likes = ref(0)

function like(e: MouseEvent) {
  likes.value++
  react(e, { icon: 'favorite' }, { distance: 200, sway: 14 })
}
</script>

<template>
  <div class="flex items-center gap-2">
    <MIconButton icon="favorite" label="Lubię to" @click="like" />
    <span>{{ likes }}</span>
  </div>
</template>
```

### Advanced: several kinds at once, from a fixed point

`origin` may also be a plain point in viewport pixels, handy when the trigger is not a click (a keyboard shortcut, a socket message). `count` floats several together, 90 ms apart.

```vue
<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import { MButton, useReactions } from '@m3ui-vue/m3ui-vue'

const { react } = useReactions()

function cheerAt(x: number, y: number) {
  react({ x, y }, '👏', { count: 5, size: 28, duration: 2800 })
  react({ x, y }, { icon: 'star', color: '#f5b400' }, { count: 3, distance: 320 })
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'c') cheerAt(window.innerWidth / 2, window.innerHeight * 0.7)
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <MButton @click="cheerAt(160, 400)">Klaszcz</MButton>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const { react } = useM3Reactions()
</script>

<template>
  <MButton @click="react($event, '👍')">OK</MButton>
</template>
```

### Scenario: practical usage

A reaction suits a social-style tap, which a warehouse screen rarely has. One fitting use is a small acknowledgement when a picker marks a task as done from the list, kept short (`duration`) so it never covers the next action.

```vue
<script setup lang="ts">
import { MButton, useReactions } from '@m3ui-vue/m3ui-vue'

const { react } = useReactions()
const emit = defineEmits<{ done: [] }>()

function markDone(e: MouseEvent) {
  react(e, { icon: 'check_circle' }, { distance: 120, duration: 1200 })
  emit('done')
}
</script>

<template>
  <MButton icon="check" @click="markDone">Gotowe</MButton>
</template>
```

## Pitfalls

- Needs the Material Symbols font for icon content (the span uses `material-symbols-outlined`); emoji and text content do not (source: pkg:src/composables/useReactions.ts:87).
- Under reduced motion it only fades in place: nothing is lost, but nothing floats either.
- A component instance is not a valid origin: pass the element (`$el`), the event or a point (source: pkg:src/composables/_effectCanvas.ts:93-108).
- The layer is `overflow: hidden` on the viewport, so a reaction near the top edge is cut off as it rises (inferred from source: pkg:src/composables/useReactions.ts:33).
- Reaction elements are plain `<span>`s appended to `document.body` (through the fixed layer) and styled with inline CSS, so they are not part of the Vue tree and are never touched by hydration (source: pkg:src/composables/useReactions.ts:29-36; pkg:src/composables/useReactions.ts:83-92).
- Many rapid taps create many elements at once (each lives about 2 s); keep `count` low for a tap handler that can repeat quickly (inferred from source: pkg:src/composables/useReactions.ts:82-114).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/composables/useReactions.vue ; site: https://m3ui.dev/composables/usereactions. Added in 1.2.2 (source: lib@5999b7c:CHANGELOG.md:425).
