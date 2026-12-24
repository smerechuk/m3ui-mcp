---
name: isValidFen
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [valid, fen, whether, string, well-formed]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/chess.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Whether a string is a well-formed FEN.

## Examples

### The Engine on Its Own

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MTextField, MChip, parseFen, legalMoves, gameStatus, isValidFen } from '@m3ui-vue/m3ui-vue'

const engineFen = ref('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4')
const engineMoves = computed(() => (isValidFen(engineFen.value) ? legalMoves(parseFen(engineFen.value)) : []))
const engineStatus = computed(() => (isValidFen(engineFen.value) ? gameStatus(parseFen(engineFen.value)) : 'invalid'))
</script>

<template>
  <div class="flex w-full max-w-xl flex-col gap-3">
    <MTextField v-model="engineFen" label="FEN" />
    <p class="text-title-small">{{ engineMoves.length }} legal moves · {{ engineStatus }}</p>
    <div class="flex flex-wrap gap-1.5">
      <MChip v-for="m in engineMoves" :key="m.san" :tone="m.san.endsWith('#') ? 'error' : m.captured ? 'tertiary' : undefined">{{ m.san }}</MChip>
    </div>
  </div>
</template>
```
