---
name: MFlashcard
category: education
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFlashcard }
related: [MIcon, MMath]
keywords: [flashcard, education, study, card, turns, question, front, answer, back]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MFlashcard.vue"
  - "docs@e5c48b9:src/pages/components/education/MFlashcard.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A study card that turns over in 3D: a question on the front, the answer on the back. A tap, Enter or Space flips it (on a spring, the app's DefaultSpatial); swiping it off to the right marks it known and to the left still learning (or the arrow keys), with a stamp that fades in as it's dragged. The faces take any content through `#front` / `#back`, or plain text through `front` / `back`. MFlashcardDeck stacks these into a study session. Not an M3 component: built from an M3 card (elevated, filled or outlined), its shape and elevation tokens and the motion scheme's springs.

## Examples

### Front and Back

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlashcard } from '@m3ui-vue/m3ui-vue'

const flipped = ref(false)
</script>

<template>
  <div class="grid w-full gap-4 sm:grid-cols-3">
    <MFlashcard v-model:flipped="flipped" front="Mitochondria" back="The powerhouse of the cell: it turns food into ATP." front-caption="Biology" back-caption="Answer" />
    <MFlashcard variant="filled" back-color="tertiary" front="1789" back="The storming of the Bastille starts the French Revolution." front-caption="History" />
    <MFlashcard variant="outlined" back-color="surface" axis="x" front="H₂O" back="Water: two hydrogen atoms bonded to one oxygen." front-caption="Chemistry" />
  </div>
  <p class="text-body-medium text-on-surface-variant">First card: {{ flipped ? 'back' : 'front' }}</p>
</template>
```

### Swipe to Sort

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MFlashcard, MIcon } from '@m3ui-vue/m3ui-vue'

const words = [
  { word: 'serendipity', ipa: '/ˌser.ənˈdɪp.ə.ti/', kind: 'noun', meaning: 'Finding something good without looking for it.', example: 'Meeting her at the station was pure serendipity.' },
  { word: 'ephemeral', ipa: '/ɪˈfem.ər.əl/', kind: 'adjective', meaning: 'Lasting for a very short time.', example: 'Fashions are ephemeral; style is not.' },
  // …
]
const index = ref(0)
const known = ref<string[]>([])
const learning = ref<string[]>([])
const card = computed(() => words[index.value % words.length])
function onMark(dir: 'known' | 'unknown') {
  ;(dir === 'known' ? known : learning).value.push(card.value.word)
  index.value++
}
</script>

<template>
  <div class="mx-auto flex w-full max-w-sm flex-col gap-4">
    <MFlashcard :key="index" class="h-72" @mark="onMark">
      <template #front>
        <span class="text-headline-medium">{{ card.word }}</span>
        <span class="mt-1 text-body-medium text-on-surface-variant">{{ card.ipa }} · {{ card.kind }}</span>
      </template>
      <template #back>
        <span class="text-title-large">{{ card.meaning }}</span>
        <span class="mt-3 text-body-medium italic opacity-80">“{{ card.example }}”</span>
      </template>
    </MFlashcard>
    <div class="flex justify-between text-label-large">
      <span class="flex items-center gap-1 text-error"><MIcon name="arrow_back" :size="18" /> Learning · {{ learning.length }}</span>
      <span class="flex items-center gap-1 text-success">{{ known.length }} · Got it <MIcon name="arrow_forward" :size="18" /></span>
    </div>
  </div>
</template>
```

### Formulas

```vue
<script setup lang="ts">
import { MFlashcard } from '@m3ui-vue/m3ui-vue'
import { MMath } from '@m3ui-vue/m3ui-vue/math-tex'

const formulas = [
  { name: 'Area of a circle', tex: 'A = \\pi r^2' },
  { name: 'Quadratic formula', tex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}' },
  { name: 'Pythagorean theorem', tex: 'a^2 + b^2 = c^2' },
]
</script>

<template>
  <div class="grid w-full gap-4 sm:grid-cols-3">
    <MFlashcard v-for="f in formulas" :key="f.name" :swipeable="false" back-color="primary" front-caption="Formula">
      <template #front><span class="text-title-large">{{ f.name }}</span></template>
      <template #back><MMath :tex="f.tex" display /></template>
    </MFlashcard>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/education/MFlashcard.vue and https://m3ui.dev/components/education/mflashcard
