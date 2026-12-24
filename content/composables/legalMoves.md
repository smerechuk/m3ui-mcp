---
name: legalMoves
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [legal, moves, side, move, those, piece]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/chess.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Legal moves for the side to move, or only those of the piece on `from`.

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

### Against the House

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MChessboard, MButton, MIcon, START_FEN, parseFen, legalMoves, type ChessMove } from '@m3ui-vue/m3ui-vue'

const houseFen = ref(START_FEN)
const houseBoard = ref<InstanceType<typeof MChessboard> | null>(null)
const houseLog = ref<string[]>([])
const thinking = ref(false)

function onHouseMove(e: { move: ChessMove; fen: string }) {
  houseLog.value.unshift(`${e.move.color === 'w' ? 'You' : 'House'}: ${e.move.san}`)
  if (e.move.color !== 'w') return
  const moves = legalMoves(parseFen(e.fen))
  if (!moves.length) return
  thinking.value = true
  // A very lazy opponent: captures when it can, otherwise anything
  setTimeout(() => {
    const captures = moves.filter((m) => m.captured)
    const pool = captures.length ? captures : moves
    houseBoard.value?.move(pool[Math.floor(Math.random() * pool.length)]!.san)
    thinking.value = false
  }, 600)
}
function resetHouse() {
  houseFen.value = START_FEN
  houseLog.value = []
}
</script>

<template>
  <div class="flex w-full flex-col gap-3 sm:flex-row">
    <MChessboard ref="houseBoard" v-model="houseFen" playable="white" class="sm:max-w-sm" @move="onHouseMove" />
    <div class="flex min-w-0 flex-1 flex-col gap-2">
      <p class="flex items-center gap-2 text-title-small">
        <MIcon :name="thinking ? 'hourglass_top' : 'person'" :size="20" />{{ thinking ? 'The house is thinking…' : 'Your move' }}
      </p>
      <ul class="max-h-48 overflow-y-auto text-body-medium">
        <li v-for="(l, i) in houseLog" :key="i">{{ l }}</li>
      </ul>
      <MButton variant="text" icon="restart_alt" class="self-start" @click="resetHouse">Rematch</MButton>
    </div>
  </div>
</template>
```
