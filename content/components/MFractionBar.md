---
name: MFractionBar
category: math
entry: "@m3ui-vue/m3ui-vue/math"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFractionBar }
related: [MButton]
keywords: [fraction, bar, math, drawn, teaching, circle, cut, denominator, equal, parts, numerator, shaded]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MFractionBar.vue"
  - "docs@e5c48b9:src/pages/components/math/MFractionBar.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A fraction drawn for teaching: a bar or a circle cut into `denominator` equal parts with the numerator's parts shaded. Parts are buttons: by default tapping one shades up to it (v-model: the numerator; tapping the last shaded part takes it back), and with an array model each part toggles on its own. `wholes` draws several bars or circles for fractions greater than one (`7/4`). Stack bars of the same width to compare fractions or show equivalent ones; `simplify` writes the reduced form beside it (`6/8 = 3/4`). Arrow keys move between parts; Enter or Space taps one. From the `/math` entry point. Not an M3 spec component.

## Examples

### Tap to Shade

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFractionBar } from '@m3ui-vue/m3ui-vue/math'

const n = ref(3)
</script>

<template>
  <MFractionBar v-model="n" :denominator="5" part-labels class="w-full" />
</template>
```

### Equivalent Fractions

```vue
<script setup lang="ts">
import { MFractionBar } from '@m3ui-vue/m3ui-vue/math'
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <MFractionBar :model-value="1" :denominator="2" readonly />
    <MFractionBar :model-value="2" :denominator="4" readonly simplify color="secondary" />
    <MFractionBar :model-value="4" :denominator="8" readonly simplify color="tertiary" />
  </div>
</template>
```

### Which Is Bigger?

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MFractionBar } from '@m3ui-vue/m3ui-vue/math'

const twoThirds = ref(0)
const threeFifths = ref(0)
const checked = ref(false)
const verdict = computed(() => twoThirds.value !== 2 || threeFifths.value !== 3
  ? 'Shade 2/3 and 3/5 first.'
  : 'Right: 2/3 is bigger than 3/5 (10/15 against 9/15).')
</script>

<template>
  <MFractionBar v-model="twoThirds" :denominator="3" />
  <MFractionBar v-model="threeFifths" :denominator="5" color="tertiary" />
  <MButton variant="tonal" @click="checked = true">Check</MButton>
  <p v-if="checked">{{ verdict }}</p>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/math/MFractionBar.vue and https://m3ui.dev/components/math/mfractionbar
