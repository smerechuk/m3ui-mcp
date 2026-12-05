---
name: MScratchCard
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.12.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MScratchCard }
related: [MSpinWheel, MSlotMachine, MCard, useConfetti]
keywords: [scratch card, scratch off, reveal, lottery ticket, coupon reveal, promo code, prize, game, zdrapka, kupon, odkryj nagrodę]
sources:
  - "pkg:src/components/MScratchCard.vue:1-242"
  - "pkg:src/__tests__/games.test.ts:230-244"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@ed784d6:CHANGELOG.md:27"
  - "docs@a6729cf:src/pages/components/games/MScratchCard.vue"
verified: { by: "update-1.13.0", at: "2026-12-05", method: "source-read" }
---

## Summary

`MScratchCard` is a scratch-off: the default slot's content sits under a cover that a finger or the mouse scratches away. Once `threshold` of it is gone the rest dissolves and `revealed` fires. The cover is a color (an M3 role by default) with a hint, an image, or both. Keyboard and screen-reader users get a reveal button instead of scratching (source: pkg:src/components/MScratchCard.vue:2-12; lib@ed784d6:CHANGELOG.md:27). Not an M3 component.

## Usage

### When to use

- Revealing a coupon code, a prize or a surprise in a promotion or loyalty screen.

### When not to use

- Hiding a secret: the content is in the page from the start (see Pitfalls). For codes that must stay secret until revealed, fetch them on `revealed`.

## Anatomy and variants

- The default slot (what is under the cover), a `<canvas>` cover on top, an optional `#cover` slot drawn over the cover until the first scratch, and a visually hidden reveal button (source: pkg:src/components/MScratchCard.vue:206-232).
- `coverColor`: an M3 role (default `'surface-container-highest'`) or any CSS color; `coverImage`: an image painted over it; `hint`: the text on the cover (default the locale's `scratchHint`; `''` for none) (source: pkg:src/components/MScratchCard.vue:19-24; pkg:src/components/MScratchCard.vue:54-96).
- `brushSize` (default 36 px) and `threshold` (default 0.55, the share at which the rest clears) (source: pkg:src/components/MScratchCard.vue:25-28).

## Behavior

- Scratching uses pointer events with coalesced points; the cleared share is sampled every sixth stroke and on release, and `progress(share)` is emitted as it changes (source: pkg:src/components/MScratchCard.vue:109-163).
- Exposed `reveal()` clears the cover (a 900 ms fade, lift and blur, or at once with reduced motion), then emits `progress(1)` and `revealed` once (source: pkg:src/components/MScratchCard.vue:165-191).
- Exposed `reset()` paints a fresh cover; `revealed` is exposed too (source: pkg:src/components/MScratchCard.vue:193-203).
- The cover is repainted when its color, image or hint change, or when the card is resized, until the first scratch (source: pkg:src/components/MScratchCard.vue:98-107).
- `disabled` blocks scratching and the reveal button (source: pkg:src/components/MScratchCard.vue:29-30; pkg:src/components/MScratchCard.vue:129; pkg:src/components/MScratchCard.vue:226).

## Styling

- The root is a block with `overflow-hidden rounded-md` and no height of its own: give it a size (`h-40 w-72`) and the content inside `h-full` (source: pkg:src/components/MScratchCard.vue:207-209; pkg:src/components/MScratchCard.vue:235-241).
- With a role as `coverColor` the hint uses its on-color (`on-surface-variant` for surfaces, white for a CSS color) (source: pkg:src/components/MScratchCard.vue:76-79).

## Accessibility

- Until it is revealed the content is `aria-hidden` and `inert`, and the canvas is `aria-hidden`. A button with the locale's `scratchReveal` is visually hidden and appears when focused, so keyboard and screen-reader users reveal it in one step (source: pkg:src/components/MScratchCard.vue:209; pkg:src/components/MScratchCard.vue:215; pkg:src/components/MScratchCard.vue:222-230).

## SSR / Nuxt

- **The prize is visible before hydration.** The server renders the slot content, and the cover is painted on the canvas only in `onMounted`, so the content shows until the page hydrates. Render the card on the client only (`<ClientOnly>` in Nuxt) or put the prize in after mount (source: pkg:src/components/MScratchCard.vue:98-105; pkg:src/components/MScratchCard.vue:209).
- Auto-imported in Nuxt as `<MScratchCard>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MScratchCard } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MScratchCard class="h-40 w-72">
    <div class="flex h-full items-center justify-center bg-tertiary-container text-headline-small text-on-tertiary-container">
      -15%
    </div>
  </MScratchCard>
</template>
```

### Typical: code fetched only when revealed

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MScratchCard, useConfetti } from '@m3ui-vue/m3ui-vue'

const code = ref<string | null>(null)
const { fire } = useConfetti()

async function onRevealed() {
  const res: { code: string } = await fetch('/api/promo/reveal', { method: 'POST' }).then((r) => r.json())
  code.value = res.code
  fire()
}
</script>

<template>
  <MScratchCard class="h-44 w-80" cover-color="secondary" hint="Zdrap, aby odkryć kod" @revealed="onRevealed">
    <div class="flex h-full flex-col items-center justify-center gap-1 bg-surface-container text-on-surface">
      <span class="text-label-large text-on-surface-variant">Twój kod</span>
      <span class="font-mono text-headline-small">{{ code ?? '…' }}</span>
    </div>
  </MScratchCard>
</template>
```

### Advanced: progress bar and a new ticket

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MProgressBar, MScratchCard } from '@m3ui-vue/m3ui-vue'

const card = ref<InstanceType<typeof MScratchCard> | null>(null)
const share = ref(0)

function again() {
  share.value = 0
  card.value?.reset()
}
</script>

<template>
  <div class="flex w-80 flex-col gap-3">
    <MScratchCard ref="card" class="h-44" :threshold="0.4" :brush-size="44" @progress="share = $event">
      <div class="flex h-full items-center justify-center bg-primary-container text-display-small text-on-primary-container">🎁</div>
      <template #cover>
        <div class="flex h-full items-end justify-center pb-3 text-label-large text-on-surface-variant">Bilet nr 0421</div>
      </template>
    </MScratchCard>
    <MProgressBar :value="share * 100" />
    <MButton variant="tonal" :disabled="!card?.revealed" @click="again">Nowy bilet</MButton>
  </div>
</template>
```

## Pitfalls

- The content is in the DOM from the first render, only hidden from assistive technology: anyone can read it in the developer tools. Never put a code that has value there before `revealed` (source: pkg:src/components/MScratchCard.vue:209).
- `coverImage` is loaded with `crossOrigin = 'anonymous'`: an image from another origin needs CORS headers, or it never draws (the cover stays plain and without the hint) (source: pkg:src/components/MScratchCard.vue:84-95).
- Without a height the card is as tall as its content, and the cover with it (source: pkg:src/components/MScratchCard.vue:207-209).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6729cff7fbc593f6aa7b004e353adb0e874ac86/src/pages/components/games/MScratchCard.vue and https://m3ui.dev/components/games/mscratchcard ; the `casino` example has scratch tickets.
