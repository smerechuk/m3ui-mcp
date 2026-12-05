---
name: MPlayingCard
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.12.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MPlayingCard }
related: [MBetChip, MCard]
keywords: [playing card, deck, poker, blackjack, solitaire, card game, suit, rank, joker, karta do gry, talia, karty]
sources:
  - "pkg:src/components/MPlayingCard.vue:1-190"
  - "pkg:src/__tests__/games.test.ts:246-261"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@ed784d6:CHANGELOG.md:28"
  - "docs@a6729cf:src/pages/components/games/MPlayingCard.vue"
verified: { by: "update-1.13.0", at: "2026-12-05", method: "source-read" }
---

## Summary

`MPlayingCard` is a French-suited playing card: corner indices, pips laid out as on a real deck for 2–10, a big suit for the ace, a framed letter for the court cards and a joker. `faceDown` turns it over with a 3D flip; the back is a pattern in a role color, or yours through `#back`. Clickable cards are buttons, `selected` lifts one, and screen readers hear "Queen of hearts" in the app's language (source: pkg:src/components/MPlayingCard.vue:6-15; lib@ed784d6:CHANGELOG.md:28). Not an M3 component.

## Usage

### When to use

- Card games (blackjack, solitaire, poker hands) and anything that shows cards from a deck.

### When not to use

- A content card: `MCard`.

## Anatomy and variants

- `rank: CardRank` (`'A'`, `'2'`…`'10'`, `'J'`, `'Q'`, `'K'`, `'joker'`) and `suit: CardSuit` (`'spades'` default, `'hearts'`, `'diamonds'`, `'clubs'`; ignored for the joker) (source: pkg:src/components/MPlayingCard.vue:1-4; pkg:src/components/MPlayingCard.vue:26-28).
- `width` (default 96 px); the height follows the 2.5 × 3.5 poker ratio (source: pkg:src/components/MPlayingCard.vue:31-32; pkg:src/components/MPlayingCard.vue:53).
- `backColor` (an M3 role or CSS color, default `primary`) with a crosshatch pattern; `#back` replaces it. `#face` (`{ rank, suit }`) replaces the whole face, for decks of your own (source: pkg:src/components/MPlayingCard.vue:12-13; pkg:src/components/MPlayingCard.vue:33-34; pkg:src/components/MPlayingCard.vue:152-160).
- `redColor` and `blackColor` set the suit inks (source: pkg:src/components/MPlayingCard.vue:40-43).
- `selected` lifts the card with a primary outline (source: pkg:src/components/MPlayingCard.vue:35-36; pkg:src/components/MPlayingCard.vue:92).

## Behavior

- Changing `faceDown` flips the card in 450 ms (M3 emphasized decelerate), with no transition under `prefers-reduced-motion` (source: pkg:src/components/MPlayingCard.vue:29-30; pkg:src/components/MPlayingCard.vue:175-188).
- The card is a `<button>` when `clickable` is set or a `click` listener is attached; `disabled` dims it to 38% (source: pkg:src/components/MPlayingCard.vue:37-39; pkg:src/components/MPlayingCard.vue:55; pkg:src/components/MPlayingCard.vue:84-92).

## Styling

- The face is a fixed warm white, also in dark mode; only the back follows the theme through `backColor` (source: pkg:src/components/MPlayingCard.vue:98; pkg:src/components/MPlayingCard.vue:56).
- Suit symbols use the text presentation selector, so they are not drawn as emoji (source: pkg:src/components/MPlayingCard.vue:50-51).

## Accessibility

- Named from the locale: `playingCardName` with the rank and suit names ("Reina de corazones"), `playingCardJoker`, or `playingCardFaceDown` when face down. As a button it has `aria-pressed` from `selected`; otherwise `role="img"` (source: pkg:src/components/MPlayingCard.vue:72-78; pkg:src/components/MPlayingCard.vue:88-90).

## SSR / Nuxt

- Pure template; renders on the server. Not part of the library's SSR test.
- Auto-imported in Nuxt as `<MPlayingCard>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MPlayingCard } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="flex gap-2">
    <MPlayingCard rank="A" suit="spades" />
    <MPlayingCard rank="Q" suit="hearts" />
    <MPlayingCard rank="10" suit="diamonds" face-down />
  </div>
</template>
```

### Typical: pick cards from a hand

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPlayingCard, type CardRank, type CardSuit } from '@m3ui-vue/m3ui-vue'

const hand: { rank: CardRank; suit: CardSuit }[] = [
  { rank: '7', suit: 'clubs' },
  { rank: 'J', suit: 'diamonds' },
  { rank: 'K', suit: 'spades' },
  { rank: '3', suit: 'hearts' },
]
const picked = ref<number[]>([])

function toggle(i: number) {
  picked.value = picked.value.includes(i) ? picked.value.filter((x) => x !== i) : [...picked.value, i]
}
</script>

<template>
  <div class="flex gap-2 pt-3">
    <MPlayingCard
      v-for="(c, i) in hand"
      :key="`${c.rank}${c.suit}`"
      :rank="c.rank"
      :suit="c.suit"
      :width="80"
      :selected="picked.includes(i)"
      @click="toggle(i)"
    />
  </div>
</template>
```

### Advanced: deal with a flip

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MPlayingCard, type CardRank, type CardSuit } from '@m3ui-vue/m3ui-vue'

const hidden = ref(true)
const hole = ref<{ rank: CardRank; suit: CardSuit } | null>(null)

async function reveal() {
  // the hidden card's value comes from the server only when it is turned over
  hole.value = await fetch('/api/table/hole-card').then((r) => r.json())
  hidden.value = false
}
</script>

<template>
  <div class="flex items-end gap-2">
    <MPlayingCard rank="9" suit="clubs" back-color="tertiary" />
    <MPlayingCard :rank="hole?.rank ?? 'A'" :suit="hole?.suit ?? 'spades'" :face-down="hidden" back-color="tertiary" />
    <MButton variant="tonal" :disabled="!hidden" @click="reveal">Odkryj</MButton>
  </div>
</template>
```

## Pitfalls

- A face-down card still renders its face in the DOM (it is only turned away). In a game against other people, do not pass the real rank and suit of a hidden card: send them when it is turned over (source: pkg:src/components/MPlayingCard.vue:95-110).
- The face stays light in dark mode; put cards on a surface that frames them (a felt, `surface-container`) (source: pkg:src/components/MPlayingCard.vue:98).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6729cff7fbc593f6aa7b004e353adb0e874ac86/src/pages/components/games/MPlayingCard.vue and https://m3ui.dev/components/games/mplayingcard ; the `casino` example deals blackjack with it.
