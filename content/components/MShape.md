---
name: MShape
category: layout
entry: "@m3ui-vue/m3ui-vue"
m3: { component: "Shape morph", url: "https://m3.material.io/styles/shape/shape-morph", expressive: true }
since: "0.8.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MShape }
related: [shapeNames, MAspectRatio, MAvatar, MIcon, MLoadingIndicator, useConfetti, vSparkle, useSpring]
keywords: [shape, expressive shape, shape morph, clip path, cookie shape, flower, heart, burst, avatar shape, decorative shape, kształt, kształt ekspresyjny, morfing, przycinanie obrazu, maska, dekoracja, ikona w kształcie, awatar]
sources:
  - "pkg:src/components/MShape.vue:1-127"
  - "pkg:src/__tests__/MShape.test.ts:5-56"
  - "pkg:src/index.ts:263-264"
  - "pkg:dist/api.json"
  - "pkg:package.json:277-279"
  - "lib@5999b7c:CHANGELOG.md:906"
  - "lib@5999b7c:CHANGELOG.md:553-554"
  - "docs@b784151:src/pages/components/layout/MShape.vue"
  - "docs@b784151:src/examples/registry.ts"
  - "https://m3.material.io/styles/shape/shape-morph"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

Clips its content, or draws a solid filled shape when it has none, into one of Material 3's 35 named expressive shapes. Changing `shape` spring-morphs the outline instead of snapping (source: pkg:src/components/MShape.vue:6-10; lib@5999b7c:CHANGELOG.md:906).

## Usage

### When to use

- A decorative M3 Expressive shape behind an icon or an illustration (empty states, onboarding, result screens).
- An image or avatar cropped to a non-circular shape (cookie, flower, gem).
- A shape that morphs when a state changes (for example idle, then success).

### When not to use

- Ordinary rounded corners: corner-radius tokens (`rounded-*`) and the `shape` props of buttons and cards (see `foundations/shape`). A clip path is heavier and clips shadows and focus rings.
- A circular avatar: `MAvatar`.
- Clipping that must keep a hover shadow or an outline visible; the clip cuts everything outside the outline (inferred from source: pkg:src/components/MShape.vue:109).
- Dense task or operational screens: a decorative shape adds visual noise; reserve it for empty, onboarding, and result states.

## Anatomy and variants

- Root: `span.m3-shape` with `position: relative; display: inline-block` defined in `@layer base`, so any class you pass (`absolute`, `block`, `inset-0`) wins (source: pkg:src/components/MShape.vue:99-100; pkg:src/components/MShape.vue:118-126; pkg:src/__tests__/MShape.test.ts:37-45).
- It has no default size: size it with `class` or `style` (`class="h-16 w-16"`) (source: pkg:src/components/MShape.vue:17-19).
- A hidden `<svg width="0" height="0" class="absolute">` holds a clip path in object-bounding-box units, so the clip scales with the rendered size; its id is `m3-shape-<useId()>`, unique per instance (source: pkg:src/components/MShape.vue:46-47; pkg:src/components/MShape.vue:101-107; pkg:src/__tests__/MShape.test.ts:30-35).
- Two modes (source: pkg:src/components/MShape.vue:109-114; pkg:src/__tests__/MShape.test.ts:6-28):
  - Default slot given: a `div.h-full.w-full` with `clip-path: url(#id)` clips the slot content.
  - No slot: an `svg` with a `0 0 100 100` view box draws the shape filled with `fill` (default `currentColor`).
- `shape` is required and is one of the 35 names: Circle, Square, Slanted, Arch, Fan, Arrow, SemiCircle, Oval, Pill, Triangle, Diamond, ClamShell, Pentagon, Gem, Sunny, VerySunny, Cookie4Sided, Cookie6Sided, Cookie7Sided, Cookie9Sided, Cookie12Sided, Ghostish, Clover4Leaf, Clover8Leaf, Burst, SoftBurst, Boom, SoftBoom, Flower, Puffy, PuffyDiamond, PixelCircle, PixelTriangle, Bun, Heart (source: pkg:dist/api.json). The same names are exported at run time as `shapeNames`, and the type as `ShapeName` (source: pkg:src/index.ts:263-264).

## Behavior

- Morphing: when `shape` changes, an `AnimatedMorph` runs between the previously requested shape and the new one; the path is updated on every frame. With `animate=false` the new path is applied at once (source: pkg:src/components/MShape.vue:72-94).
- Interrupted morph: a change during a running morph disposes it and starts a new one from the previously requested shape (`settledShape` is assigned the new target as soon as the morph starts, although the comment in the source calls it the last settled one), not from the outline currently on screen. A rapid sequence of changes therefore snaps the outline to the previous target before it morphs on (source: pkg:src/components/MShape.vue:72-94).
- Spring: M3 Expressive's DefaultSpatial (damping ratio 0.8, stiffness 380), converted to the morph library's damping coefficient (about 31.2). `speed` multiplies stiffness by speed squared and damping by speed, which time-scales the spring without changing its character; `1` is the default (source: pkg:src/components/MShape.vue:58-70).
- `speed` is read when a morph starts; changing it while a morph runs affects the next one (inferred from source: pkg:src/components/MShape.vue:68-70; pkg:src/components/MShape.vue:83-85).
- The first `shape` is drawn without animation; there is no entry animation (source: pkg:src/components/MShape.vue:53; pkg:src/components/MShape.vue:73).
- `prefers-reduced-motion` is not checked: set `animate` to `false` yourself for users who prefer reduced motion (inferred from source: pkg:src/components/MShape.vue:72-94).
- Cleanup: the morph is disposed on a new change and on unmount (source: pkg:src/components/MShape.vue:74; pkg:src/components/MShape.vue:96).
- Resolution: the path is built at size 100 and scaled down in the clip, so large shapes stay smooth, also while morphing (source: pkg:src/components/MShape.vue:48-52; lib@5999b7c:CHANGELOG.md:554; pkg:src/__tests__/MShape.test.ts:47-55).

## Styling

- Solid shape colour: the `fill` prop (any SVG colour) or a `text-*` class, because the default is `currentColor`. A `bg-*` class on the component has no effect on the drawn shape: it would colour the box, not the outline (source: pkg:src/components/MShape.vue:24-29).
- A solid shape with a token colour: `class="h-24 w-24 text-tertiary-container"` or `fill="var(--color-primary-container)"` (inferred from source: pkg:src/components/MShape.vue:24-29; pkg:src/components/MShape.vue:113).
- With a slot, the colour comes from the content (an image, or a block with `bg-primary-container` filling the box).
- Layering a shape behind an icon: `class="absolute inset-0"` on the shape in a `relative` wrapper (source: pkg:src/__tests__/MShape.test.ts:37-45; lib@5999b7c:CHANGELOG.md:553).
- Do not rely on borders, shadows or outlines of the content: the clip removes everything outside the outline (inferred from source: pkg:src/components/MShape.vue:109).

## Accessibility

- Purely visual: no role, label or focus. The filled `svg` has no title, so treat it as decoration; the content you clip keeps its own semantics (images need `alt`) (inferred from source: pkg:src/components/MShape.vue:99-115).
- Pointer events on content clipped away still do not hit the clipped parts; keep interactive controls well inside the outline, and give them the usual 48px targets (inferred from source: pkg:src/components/MShape.vue:109).
- The morph is not suppressed for reduced motion (see Behavior).

## SSR / Nuxt

- Auto-imported as `<MShape>`; `shapeNames` and the type `ShapeName` are not auto-imported components: import them from `@m3ui-vue/m3ui-vue` (source: pkg:src/index.ts:263-264).
- Renders on the server: the initial path is computed synchronously in setup and the clip id comes from `useId`, which is stable between server and client. The morph runs only on the client (source: pkg:src/components/MShape.vue:46-53; pkg:src/components/MShape.vue:72).
- The library depends on `shape-morph` (a normal dependency of the main entry, not an optional peer), about 50 KB (source: pkg:package.json:277-279; lib@5999b7c:CHANGELOG.md:906).

## Examples

### Minimal: a filled decorative shape

```vue
<script setup lang="ts">
import { MShape } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MShape shape="Cookie9Sided" class="h-24 w-24 text-primary-container" />
</template>
```

### Typical: an image cropped to a shape

```vue
<script setup lang="ts">
import { MShape } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MShape shape="Flower" class="h-32 w-32">
    <img src="/images/sample.jpg" alt="Przykładowe zdjęcie" class="h-full w-full object-cover" />
  </MShape>
</template>
```

### Advanced: a morph on state change, with reduced motion respected

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MShape, MIcon, MButton, shapeNames } from '@m3ui-vue/m3ui-vue'

type ShapeName = (typeof shapeNames)[number]

const done = ref(false)
const shape = computed<ShapeName>(() => (done.value ? 'Sunny' : 'Cookie6Sided'))

// MShape does not read the preference itself
const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
</script>

<template>
  <div class="flex flex-col items-center gap-4">
    <div class="relative h-28 w-28">
      <MShape
        :shape="shape"
        :animate="!reduce"
        :speed="1.2"
        class="absolute inset-0 text-secondary-container"
      />
      <span class="absolute inset-0 flex items-center justify-center text-on-secondary-container">
        <MIcon :name="done ? 'check' : 'hourglass_top'" :size="40" />
      </span>
    </div>
    <MButton variant="tonal" @click="done = !done">{{ done ? 'Cofnij' : 'Zakończ' }}</MButton>
  </div>
</template>
```

### Advanced: choose from every shape

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MShape, MSelect, shapeNames } from '@m3ui-vue/m3ui-vue'

type ShapeName = (typeof shapeNames)[number]

const current = ref<ShapeName>('Heart')
const options = shapeNames.map((s) => ({ label: s, value: s }))
</script>

<template>
  <div class="flex items-center gap-6">
    <MShape :shape="current" class="h-20 w-20 text-tertiary" />
    <MSelect v-model="current" :options="options" label="Kształt" />
  </div>
</template>
```

### Scenario: shape behind an icon in an empty state

```vue
<!-- nuxt -->
<template>
  <div class="flex flex-col items-center gap-3 p-8 text-center">
    <div class="relative h-24 w-24">
      <MShape shape="SoftBurst" class="absolute inset-0 text-secondary-container" />
      <span class="absolute inset-0 flex items-center justify-center text-on-secondary-container">
        <MIcon name="inventory_2" :size="40" />
      </span>
    </div>
    <p class="text-title-medium">Brak zamówień do zebrania</p>
  </div>
</template>
```

## Pitfalls

- `bg-*` classes colour the box, not the shape: use `fill` or `text-*` for solid shapes (source: pkg:src/components/MShape.vue:24-29).
- No default size: an `MShape` without `h-*`/`w-*` collapses to nothing (source: pkg:src/components/MShape.vue:17-19).
- A conflict between your layout classes and the root's defaults is resolved in your favour since 1.1.1 (defaults live in `@layer base`); older versions let `relative` win over `absolute` (source: lib@5999b7c:CHANGELOG.md:553).
- The shape names are case-sensitive PascalCase strings (`'Cookie9Sided'`), and `shape` has no default (source: pkg:dist/api.json).
- A rapid sequence of `shape` changes restarts each morph from the previous target, so the outline can visibly jump (see Behavior) (source: pkg:src/components/MShape.vue:72-94).
- The component takes its size from the box you give it: the clipped slot wrapper and the filled `svg` are both `h-full w-full` of the `inline-block` root, so a percentage height only resolves when the root has a definite height (`h-*`, or a flex/grid parent that stretches it) (source: pkg:src/components/MShape.vue:109-114; pkg:src/components/MShape.vue:121-126).
- Shadows, outlines and focus rings of clipped content are cut off (see Styling).
- The morph does not follow `prefers-reduced-motion` (see Behavior).
- Because the clip id is generated with `useId`, copying rendered HTML between apps with fixed ids is not a use case; keep using the component (inferred from source: pkg:src/components/MShape.vue:46).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/layout/MShape.vue; site: https://m3ui.dev/components/layout/mshape.
- Example apps that use it: `desktop`, `recipes` (source: docs@b784151:src/examples/registry.ts:27; docs@b784151:src/examples/registry.ts:135).
