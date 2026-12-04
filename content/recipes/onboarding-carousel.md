---
id: onboarding-carousel
title: "Onboarding: full-screen slides with progress dots, Skip and Next"
devices: [phone, tablet]
components: [MCarousel, MButton, MIcon]
composables: []
guidelines: [accessibility, motion]
keywords: [onboarding, intro, welcome screens, walkthrough, first run, tutorial slides, page indicator, dots, skip, get started, carousel]
sources:
  - "pkg:src/components/MCarousel.vue:8"
  - "pkg:src/components/MCarousel.vue:84-87"
  - "pkg:src/components/MCarousel.vue:155"
  - "pkg:src/components/MCarousel.vue:330-335"
  - "pkg:src/components/MCarousel.vue:539-544"
  - "pkg:src/components/MCarousel.vue:221-222"
  - "pkg:src/components/MCarousel.vue:500-501"
  - "pkg:src/index.ts:109"
verified:
  by: "R3"
  at: "2026-12-04"
  method: source-read
---

## When

Use it once, on the first start of an app, to show two to four things the user must know before the first task (what the app does, a permission it will ask for). Each slide: one picture, one headline, one or two sentences.

Do not use it to explain the interface piece by piece (point at the real control with `MTour` instead), and never make it the only way to reach information: everything in it must also be in the app.

## Components

- `MCarousel` with `variant="full-screen"`: one item fills the carousel, swiping or the arrow keys move to the next and it snaps one item at a time. `v-model` is the current index: it follows the user's swipes, and setting it scrolls to that item with the carousel's spring (source: pkg:src/components/MCarousel.vue:8; pkg:src/components/MCarousel.vue:330-335; pkg:src/components/MCarousel.vue:539-544).
- The `#item` slot (`{ item, index }`) draws each slide; `label` names the carousel for screen readers (source: pkg:src/components/MCarousel.vue:84-87).
- The library has no page-indicator (dots) component: draw the dots as buttons, as below. `MSimpleCarousel` has dots but is built for images, with arrows that appear on hover.
- `MButton` for "Pomiń" (text) and "Dalej" / "Zaczynamy" (filled), `MIcon` for the picture.

## M3 guideline

One primary action per screen: "Dalej", and "Zaczynamy" on the last slide. "Pomiń" is a text button, always visible except on the last slide. Do not add autoplay: it takes control away and is hard to read.

## Code

### Three slides with dots, Skip and Next

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MCarousel, MIcon } from '@m3ui-vue/m3ui-vue'

interface Slide { icon: string, title: string, text: string }

const slides: Slide[] = [
  { icon: 'qr_code_scanner', title: 'Skanuj i zbieraj', text: 'Zeskanuj lokalizację i produkt, a aplikacja poprowadzi Cię przez listę.' },
  { icon: 'inventory_2', title: 'Pakuj bez pomyłek', text: 'Każda paczka jest sprawdzana pozycja po pozycji.' },
  { icon: 'local_shipping', title: 'Wysyłaj na czas', text: 'Etykiety i statusy zamówień aktualizują się same.' },
]

const emit = defineEmits<{ done: [] }>()
const current = ref(0)
const last = computed(() => current.value === slides.length - 1)

function next() {
  if (last.value) emit('done')
  else current.value++
}
</script>

<template>
  <main class="flex h-dvh flex-col bg-surface">
    <div class="flex h-14 items-center justify-end px-2">
      <MButton v-if="!last" variant="text" @click="emit('done')">Pomiń</MButton>
    </div>

    <MCarousel v-model="current" :items="slides" variant="full-screen" label="Wprowadzenie" class="min-h-0 flex-1">
      <template #item="{ item, index }">
        <section
          class="flex h-full flex-col items-center justify-center gap-8 bg-surface px-8 text-center"
          :aria-label="`Krok ${index + 1} z ${slides.length}`"
        >
          <div class="flex size-40 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
            <MIcon :name="item.icon" :size="80" />
          </div>
          <div class="flex max-w-sm flex-col gap-3">
            <h2 class="text-headline-small text-on-surface">{{ item.title }}</h2>
            <p class="text-body-large text-on-surface-variant">{{ item.text }}</p>
          </div>
        </section>
      </template>
    </MCarousel>

    <div class="flex flex-col items-center gap-6 px-6 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-4">
      <div class="flex gap-1">
        <button
          v-for="(slide, i) in slides"
          :key="slide.title"
          type="button"
          class="flex size-6 items-center justify-center"
          :aria-label="`Krok ${i + 1}`"
          :aria-current="i === current ? 'step' : undefined"
          @click="current = i"
        >
          <span class="h-2 rounded-full transition-all" :class="i === current ? 'w-5 bg-primary' : 'w-2 bg-outline-variant'" />
        </button>
      </div>
      <MButton class="w-full max-w-sm" :icon="last ? undefined : 'arrow_forward'" icon-pos="trailing" @click="next">
        {{ last ? 'Zaczynamy' : 'Dalej' }}
      </MButton>
    </div>
  </main>
</template>
```

Remember that onboarding was seen (a cookie or your storage) and skip it on the next start.

## Phone

Give the carousel the free height with `class="min-h-0 flex-1"` inside a `h-dvh` column: a full-screen carousel has no default height (only the other variants default to 205 px), so without it the slides collapse (source: pkg:src/components/MCarousel.vue:155). The dots are small, so each sits in a 24 px button; the "Dalej" button is the main target, full width at the bottom, above the gesture bar (`env(safe-area-inset-bottom)`).

## Wide window

On a tablet or desktop show the same content in a dialog or a centered card of about 560 px instead of full screen. Keep the slides: they keep the text short, which is the point.

## Pitfalls

- The dots are your own buttons: give each an accessible name and mark the current one (`aria-current="step"`), and keep the touch target at least 24 px even if the dot is 8 px.
- `v-model` drives the carousel in both directions; do not also keep a separate index that you set from `update:modelValue`, or the two fight during the spring animation (source: pkg:src/components/MCarousel.vue:539-544).
- Every slide's box is clipped by the carousel with rounded corners (`--radius-xl`) as it scrolls (source: pkg:src/components/MCarousel.vue:221-222); fill the whole `#item` slot with your own background (`h-full bg-surface`) so the slide does not look like a card.
- Do not put inputs or long text in a slide: swiping is the carousel's gesture, so horizontal scrolling inside a slide fights it.
- The carousel moves with its own spring and does not check `prefers-reduced-motion`: keep the slides themselves still, with no extra animation of your own.
