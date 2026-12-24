---
name: parseFen
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [parse, fen, reads, string, throws, malformed]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/chess.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Reads a FEN string; throws on a malformed one.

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

### Mate in One

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MChessboard, parseFen, gameStatus, type ChessMove } from '@m3ui-vue/m3ui-vue'

const PUZZLE = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1'
const puzzleFen = ref(PUZZLE)
const puzzleState = ref<'idle' | 'solved' | 'wrong'>('idle')

function onPuzzleMove(e: { move: ChessMove; fen: string }) {
  if (gameStatus(parseFen(e.fen)) === 'checkmate') {
    puzzleState.value = 'solved'
    return
  }
  puzzleState.value = 'wrong'
  setTimeout(() => {
    puzzleFen.value = PUZZLE
    puzzleState.value = 'idle'
  }, 900)
}
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-3">
    <p class="text-title-medium">White to move and mate</p>
    <MChessboard v-model="puzzleFen" playable="white" light-color="#eef0e2" dark-color="#6f8f5a" @move="onPuzzleMove" />
    <p class="text-body-large" :class="puzzleState === 'solved' ? 'text-success' : puzzleState === 'wrong' ? 'text-error' : 'text-on-surface-variant'">
      {{ puzzleState === 'solved' ? 'Checkmate, well played.' : puzzleState === 'wrong' ? 'Not mate. Try again.' : 'Find the back-rank mate.' }}
    </p>
  </div>
</template>
```
