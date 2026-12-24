---
name: MFlashcardDeck
category: education
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MFlashcardDeck }
related: [MButton]
keywords: [flashcard, deck, education, study, session, mflashcards, stack, next, cards, peek, out, behind]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MFlashcardDeck.vue"
  - "docs@e5c48b9:src/pages/components/education/MFlashcardDeck.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A study session over a deck of MFlashcards: a stack (the next cards peek out behind), a progress bar, "Show answer", then the answer buttons of spaced repetition (Again / Hard / Good / Easy, or any subset), each with an optional hint of when the card comes back. `rate` hands every answer to your scheduler (SM-2, FSRS…); `again` puts the card back a few places later in this session. Swipe right for Good, left for Again; keys 1–4 answer, Space flips. Shuffle and undo included; a summary when the deck is done. Not an M3 component: built from MFlashcard, MProgressBar and M3 buttons.

## Examples

### Spaced Repetition

```vue
<script setup lang="ts">
import { reactive, ref } from 'vue'
import { MFlashcardDeck, type FlashcardItem, type FlashcardRating, type FlashcardRateEvent } from '@m3ui-vue/m3ui-vue'

const spanish: FlashcardItem[] = [
  { id: 'casa', front: 'la casa', back: 'the house', frontCaption: 'Spanish → English' },
  { id: 'madrugada', front: 'la madrugada', back: 'the small hours (after midnight, before dawn)', frontCaption: 'Spanish → English' },
  // …
]

// SM-2: ease factor, interval in days, successful repetitions
interface Sm2 { ease: number; interval: number; reps: number }
const memory = reactive<Record<string, Sm2>>({})
const state = (id: string | number): Sm2 => memory[id] ?? { ease: 2.5, interval: 0, reps: 0 }
const QUALITY: Record<FlashcardRating, number> = { again: 1, hard: 3, good: 4, easy: 5 }
function schedule(s: Sm2, rating: FlashcardRating): Sm2 {
  const q = QUALITY[rating]
  const ease = Math.max(1.3, s.ease + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  if (q < 3) return { ease, interval: 0, reps: 0 }
  const reps = s.reps + 1
  const base = reps === 1 ? 1 : reps === 2 ? 6 : Math.round(s.interval * ease)
  const interval = rating === 'hard' ? Math.max(1, Math.round(base * 0.6)) : rating === 'easy' ? Math.round(base * 1.3) + 1 : base
  return { ease, interval, reps }
}
const days = (d: number) => (d === 0 ? '< 10 min' : d === 1 ? '1 day' : d < 30 ? `${d} days` : `${Math.round(d / 30)} mo`)
const hint = (rating: FlashcardRating, card: FlashcardItem) => days(schedule(state(card.id), rating).interval)

const log = ref<string[]>([])
function onRate(e: FlashcardRateEvent) {
  const next = schedule(state(e.card.id), e.rating)
  memory[e.card.id] = next
  log.value = [`POST /api/reviews { card: "${e.card.id}", rating: "${e.rating}", ms: ${e.ms}, due: "+${days(next.interval)}" }`, ...log.value].slice(0, 6)
}
</script>

<template>
  <div class="mx-auto flex w-full max-w-md flex-col gap-4">
    <MFlashcardDeck :cards="spanish" :hint="hint" @rate="onRate" />
    <pre class="overflow-x-auto rounded-lg bg-surface-container p-3 text-body-small">{{ log.join('\n') || 'Answers are logged here' }}</pre>
  </div>
</template>
```

### Pass or Fail, Custom Faces

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MFlashcardDeck, MButton } from '@m3ui-vue/m3ui-vue'

const capitals = [
  { id: 'jp', flag: '🇯🇵', country: 'Japan', capital: 'Tokyo', fact: 'The largest metropolitan area on Earth.' },
  { id: 'au', flag: '🇦🇺', country: 'Australia', capital: 'Canberra', fact: 'Built as a compromise between Sydney and Melbourne.' },
  // …
]
const deck = ref()
</script>

<template>
  <div class="mx-auto flex w-full max-w-md flex-col gap-4">
    <MFlashcardDeck ref="deck" :cards="capitals" :ratings="['again', 'good']" shuffle variant="outlined" back-color="tertiary" :stack="3">
      <template #front="{ card }">
        <span class="text-display-medium">{{ card.flag }}</span>
        <span class="mt-2 text-title-large">What is the capital of {{ card.country }}?</span>
      </template>
      <template #back="{ card }">
        <span class="text-headline-medium">{{ card.capital }}</span>
        <span class="mt-2 text-body-medium opacity-80">{{ card.fact }}</span>
      </template>
      <template #done="{ summary, restart }">
        <p class="text-headline-small">{{ summary.counts.good }} / {{ summary.total }} on the first try… or so</p>
        <MButton icon="public" @click="restart">Another round</MButton>
      </template>
    </MFlashcardDeck>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/education/MFlashcardDeck.vue and https://m3ui.dev/components/education/mflashcarddeck
