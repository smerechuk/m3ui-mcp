---
name: loadElements
kind: function
entry: "@m3ui-vue/m3ui-vue/science"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [load, elements, science, all, atomic, number, loaded, once, first, call]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/elements.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

All 118 elements, by atomic number (loaded once, on first call)

## Examples

### Find the Element

```vue
<!-- pseudo: fragment of the docs demo, its data and handlers are left out -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MIcon } from '@m3ui-vue/m3ui-vue'
import { MPeriodicTable, loadElements, type ChemicalElement } from '@m3ui-vue/m3ui-vue/science'

const all = ref<ChemicalElement[]>([])
loadElements().then((e) => { all.value = e; nextQuestion() })
const target = ref<ChemicalElement | null>(null)
const guess = ref<number | null>(null)
const score = ref({ right: 0, tries: 0 })
const answered = computed(() => guess.value != null && guess.value === target.value?.z)
const pool = [1, 2, 6, 7, 8, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 26, 29, 30, 47, 50, 53, 74, 78, 79, 80, 82, 86, 92]
function nextQuestion() {
  const z = pool[Math.floor(Math.random() * pool.length)]
  target.value = all.value.find((e) => e.z === z) ?? null
  guess.value = null
}
function onGuess(z: number | null) {
  if (z == null || !target.value || answered.value) return
  guess.value = z
  score.value = { right: score.value.right + (z === target.value.z ? 1 : 0), tries: score.value.tries + 1 }
}
</script>

<template>
  <MPeriodicTable :model-value="guess" :toolbar="false" :legend="false" :inset="false" class="w-full" @update:model-value="onGuess">
    <template #detail>
      <div class="flex flex-wrap items-center gap-3 rounded-xl bg-surface-container-low p-4">
        <MIcon :name="answered ? 'check_circle' : guess ? 'cancel' : 'help'" :class="answered ? 'text-success' : guess ? 'text-error' : 'text-primary'" />
        <span class="flex-1 text-title-medium">
          {{ answered ? `Yes! ${target.symbol} is number ${target.z}.` : guess ? 'Not that one, try again.' : `Where is ${target?.name}?` }}
        </span>
        <span class="text-label-large text-on-surface-variant">{{ score.right }} / {{ score.tries }}</span>
        <MButton v-if="answered" variant="tonal" icon="arrow_forward" @click="nextQuestion">Next</MButton>
      </div>
    </template>
  </MPeriodicTable>
</template>
```
