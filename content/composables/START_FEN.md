---
name: START_FEN
kind: constant
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: null
related: []
keywords: [start, fen, exported, m3ui-vue, see, signature, types]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/chess.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Exported by @m3ui-vue/m3ui-vue: see its signature and types.

## Examples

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

### Play Both Sides

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MChessboard, MButton, MChip, START_FEN, parseFen, gameStatus, type ChessMove } from '@m3ui-vue/m3ui-vue'

const fen = ref(START_FEN)
const orientation = ref<'white' | 'black'>('white')
const history = ref<{ fen: string; san: string }[]>([])
const status = computed(() => gameStatus(parseFen(fen.value)))

function onMove(e: { move: ChessMove; fen: string }) {
  history.value.push({ fen: e.fen, san: e.move.san })
}
function undo() {
  history.value.pop()
  fen.value = history.value.at(-1)?.fen ?? START_FEN
}
function newGame() {
  history.value = []
  fen.value = START_FEN
}
const pairs = computed(() => {
  const out: string[] = []
  history.value.forEach((h, i) => {
    if (i % 2 === 0) out.push(`${i / 2 + 1}. ${h.san}`)
    else out[out.length - 1] += ` ${h.san}`
  })
  return out
})
</script>

<template>
  <div class="flex w-full flex-col gap-4 md:flex-row">
    <MChessboard v-model="fen" :orientation="orientation" class="md:max-w-md" @move="onMove" />
    <div class="flex min-w-0 flex-1 flex-col gap-3">
      <div class="flex flex-wrap gap-2">
        <MButton variant="tonal" icon="swap_vert" @click="orientation = orientation === 'white' ? 'black' : 'white'">Flip</MButton>
        <MButton variant="tonal" icon="undo" :disabled="!history.length" @click="undo">Undo</MButton>
        <MButton variant="text" icon="restart_alt" @click="newGame">New game</MButton>
      </div>
      <MChip v-if="status !== 'playing'" :tone="status === 'check' ? 'warning' : 'error'" icon="flag">{{ status }}</MChip>
      <ol class="flex flex-wrap gap-x-3 gap-y-1 text-body-medium tabular-nums">
        <li v-for="p in pairs" :key="p">{{ p }}</li>
      </ol>
      <code class="break-all text-body-small text-on-surface-variant">{{ fen }}</code>
    </div>
  </div>
</template>
```
