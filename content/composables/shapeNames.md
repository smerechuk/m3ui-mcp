---
name: shapeNames
kind: constant
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "0.8.1"
related: [MShape, useConfetti, useFireworks, vSparkle, useTheme]
keywords: [shape names, expressive shapes, material shapes, shape morph, shape list, cookie shape, clover, flower, heart, burst, nazwy kształtów, kształty ekspresyjne, lista kształtów, morfing kształtów, ikona kształt, avatar kształt, losowy kształt]
sources:
  - "pkg:src/components/MShape.vue"
  - "pkg:src/index.ts"
  - "pkg:src/composables/useConfetti.ts"
  - "pkg:src/directives/vSparkle.ts"
  - "pkg:package.json"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "pkg:src/__tests__/MShape.test.ts"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/components/layout/MShape.vue"
  - "https://m3ui.dev/components/layout/mshape.md"
  - "https://m3.material.io/styles/shape/overview-principles"
  - "pkg:dist/index.d.ts"
verified: { by: "v01-theme-color-adaptive", at: "2026-11-27", method: "source-read" }
---

## Summary

The array of the 35 shape names `MShape` accepts (`'Circle'`, `'Cookie9Sided'`, `'Heart'`, ...), re-exported from the `shape-morph` dependency: the Material 3 Expressive shape set (source: pkg:src/components/MShape.vue:1-3; pkg:src/components/MShape.vue:6-8; pkg:src/index.ts:263).

## Usage

- Use it to build a shape picker, to pick a shape by index or by hash, or to type your own mapping, instead of copying the names (source: docs@a6d865f:src/pages/components/layout/MShape.vue:23).
- The same names are valid for `useConfetti`'s `shapes`, `v-sparkle`'s `shapes` and a firework burst's `shape`, so a list built from it works there too (source: pkg:src/composables/useConfetti.ts:12; pkg:src/directives/vSparkle.ts:16-17; lib@63e26b0:CHANGELOG.md:537).
- M3 principle behind it: the expanded shape family and morphing between shapes (https://m3.material.io/styles/shape/overview-principles). M3UI implements it as `MShape`; app-wide corner radii are a separate scale (`rounded-*` tokens), see `get_guideline` for shape.

### Names

`Circle`, `Square`, `Slanted`, `Arch`, `Fan`, `Arrow`, `SemiCircle`, `Oval`, `Pill`, `Triangle`, `Diamond`, `ClamShell`, `Pentagon`, `Gem`, `Sunny`, `VerySunny`, `Cookie4Sided`, `Cookie6Sided`, `Cookie7Sided`, `Cookie9Sided`, `Cookie12Sided`, `Ghostish`, `Clover4Leaf`, `Clover8Leaf`, `Burst`, `SoftBurst`, `Boom`, `SoftBoom`, `Flower`, `Puffy`, `PuffyDiamond`, `PixelCircle`, `PixelTriangle`, `Bun`, `Heart` (source: pkg:dist/api.json).

## Returns

A constant array of string literals. The element type is the union accepted by `MShape`'s `shape` prop. The package exports that union as the type `ShapeName` (`import type { ShapeName } from '@m3ui-vue/m3ui-vue'`; it is a re-export, so it is not listed in `api.json` `types`); `(typeof shapeNames)[number]` is the same type (source: pkg:src/index.ts:264; pkg:dist/index.d.ts:240; pkg:src/components/MShape.vue:15; pkg:src/components/MShape.vue:20-23).

## Behavior

- It is the same array `shape-morph` exports; nothing is added or filtered by M3UI (source: pkg:src/components/MShape.vue:1-3).
- `shape-morph` is a hard runtime dependency (`^0.4.0`) of the main entry, a small port of androidx `graphics-shapes` (source: pkg:package.json:278; lib@63e26b0:CHANGELOG.md:911).
- Changing `MShape`'s `shape` between two names spring-morphs between them; the list order has no meaning for morphing (source: pkg:src/components/MShape.vue:72-93).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MShape, shapeNames } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MShape v-for="name in shapeNames" :key="name" :shape="name" class="size-12 text-primary" :title="name" />
</template>
```

### Typical: a shape picker

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSelect, MShape, shapeNames } from '@m3ui-vue/m3ui-vue'

type Name = (typeof shapeNames)[number]

const options = shapeNames.map((name) => ({ label: name, value: name }))
const shape = ref<Name>('Cookie9Sided')
const current = computed(() => shape.value)
</script>

<template>
  <MSelect v-model="shape" label="Kształt" :options="options" />
  <MShape :shape="current" class="size-24 text-tertiary" />
</template>
```

### Advanced: a stable shape per record, morphing on change

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { MShape, shapeNames } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ id: string }>()

// A small subset keeps tiles looking related; the hash keeps a record on the same shape between renders
const calm = shapeNames.filter((n) => ['Circle', 'Cookie9Sided', 'Clover4Leaf', 'Flower', 'Pill', 'Oval'].includes(n))

const shape = computed(() => {
  let h = 0
  for (const ch of props.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return calm[h % calm.length]!
})
</script>

<template>
  <!-- Changing `id` morphs into the new outline: MShape springs between shapes -->
  <MShape :shape="shape" class="size-10 text-secondary-container" />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
import { shapeNames } from '@m3ui-vue/m3ui-vue'

const total = shapeNames.length
</script>

<template>
  <p>Dostępnych kształtów: {{ total }}</p>
  <MShape shape="Heart" class="size-8 text-error" />
</template>
```

`MShape` is auto-imported in Nuxt (every component is); `shapeNames` is a constant and is not (source: nuxt:dist/module.mjs:64-69).

### Scenario: a distinct marker per picking zone

Different, calm shapes help tell zones apart without colour alone (a colour-blind picker, a dim aisle), as long as the zone name stays in text. Keep the mapping explicit so it does not shift when the list of shapes changes.

```vue
<script setup lang="ts">
import { MShape, shapeNames } from '@m3ui-vue/m3ui-vue'

type Name = (typeof shapeNames)[number]

defineProps<{ zones: { code: string; shape: Name }[] }>()
</script>

<template>
  <ul class="flex flex-wrap gap-3">
    <li v-for="zone in zones" :key="zone.code" class="flex items-center gap-2">
      <MShape :shape="zone.shape" class="size-6 text-primary" aria-hidden="true" />
      <span>{{ zone.code }}</span>
    </li>
  </ul>
</template>
```

## Pitfalls

- An unknown name is a type error, and what `MShape` does at runtime with one is not documented. Validate names that come from data (for example a stored setting) against the array first (inferred from source: pkg:src/components/MShape.vue:20-23; pkg:src/components/MShape.vue:53).
- Do not rely on array order or index for stored data: a library update can add shapes. Store the name (inferred from source: pkg:src/components/MShape.vue:1-3).
- `MShape` takes its colour from `fill` or `currentColor`, so use a `text-*` class; a `bg-*` class has no effect on it (source: pkg:src/components/MShape.vue:24-29).
- Shape alone should not carry meaning for accessibility; keep a text label next to it (inferred from source: pkg:src/components/MShape.vue:20-23).
- Import it from `@m3ui-vue/m3ui-vue`; there is no separate entry (source: pkg:src/index.ts:263-264).

## Demo

- Docs: https://m3ui.dev/components/layout/mshape.md
- Source: docs@a6d865f:src/pages/components/layout/MShape.vue
