---
name: MQuiz
category: advanced
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MQuiz }
related: [MProgressBar, MButton, MIconButton, MRadioGroup, MCheckbox]
keywords: [quiz, assessment, test, questionnaire, onboarding, exam, scoring, test wiedzy, egzamin, szkolenie, pytania]
sources:
  - "pkg:src/components/MQuiz.vue:1-531"
  - "pkg:src/__tests__/MQuiz.test.ts:8-104"
  - "pkg:src/composables/useLocale.ts:624-643"
  - "pkg:src/composables/useLocale.ts:1198-1235"
  - "pkg:src/__tests__/ssr.test.ts:43"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:56-60"
  - "lib@63e26b0:CHANGELOG.md:251"
  - "docs@a6d865f:src/pages/components/advanced/MQuiz.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MQuiz` is a multi-type interactive quiz runner (`single`, `multiple`, `truefalse`, `order`, and `text` questions) with a progress bar, optional countdown `timeLimit`, `immediate` or `end` feedback, optional `passScore` grading, per-question `review`, retry support, `#result` slot customization, and exposed `restart` / `result` handles (source: pkg:src/components/MQuiz.vue:1-88; pkg:src/components/MQuiz.vue:291; pkg:src/__tests__/MQuiz.test.ts:30-104). Not an M3 spec component.

## Usage

### When to use

- Employee onboarding checks, safety trainings, warehouse SOP tests, or interactive assessments combining multiple question formats (`single`, `multiple`, `truefalse`, `order`, `text`) (source: pkg:src/components/MQuiz.vue:10-22; pkg:src/components/MQuiz.vue:38-44).
- Timed or pass/fail exams that compute weighted scores (`points`, `passScore`) and emit `@answer` / `@finish` events (source: pkg:src/components/MQuiz.vue:67-71; pkg:src/components/MQuiz.vue:85-88; pkg:src/components/MQuiz.vue:198-221).

### When not to use

- Multi-step data-entry forms or checkout flows where inputs are persisted rather than graded: use `MStepper` with standard input fields.

## Anatomy and variants

- Root `<div class="m3-quiz flex flex-col gap-4 text-on-surface">` with two states: active question view and finished results view (source: pkg:src/components/MQuiz.vue:295-489).
- Active question header: localized progress text (`quizQuestionOf`), optional `timer` countdown badge (`data-timer`, turns `text-error` when `<= 10` seconds remain), and a linear `role="progressbar"` indicator (source: pkg:src/components/MQuiz.vue:297-314).
- Question body (`key`ed per question, animated via `.m3-quiz__question`): `<h3>` prompt, optional `<img>` (`question.image`), optional type hint (`multiple` / `order`), interactive answer UI, optional feedback banner (`data-feedback`), and `Check` / `Next` / `Finish` `MButton` action (source: pkg:src/components/MQuiz.vue:316-437).
- Results view: `#result` slot (`{ result, retry }`, defaulting to an SVG circular percentage ring, `data-passed` status when `passScore` is defined, `data-score`, and optional retry `MButton`), followed by an optional ordered `review` list showing given vs. expected answers and `explanation` (source: pkg:src/components/MQuiz.vue:439-488).
- Exposes `restart` (`() => void`) and `result` (`QuizResult`) on the component instance (source: pkg:src/components/MQuiz.vue:291; pkg:dist/api.json).

## Behavior

- **Question types & scoring** (default `type` is `'single'`, default `points` is `1`):
  - `single`: `answer` is the 0-based option index.
  - `multiple`: `answer` is an array of indices; requires an exact match of all right indices to score.
  - `truefalse`: `answer` is `true` or `false`.
  - `order`: `options` are supplied in the correct order; `setup()` shuffles them and guarantees an array of length `> 1` never starts already solved; users reorder with up/down `MIconButton` controls.
  - `text`: `answer` is a string or `string[]`; comparison uses NFD Unicode normalization, strips combining marks (accents), lowercases, collapses whitespace, and trims (source: pkg:src/components/MQuiz.vue:2-22; pkg:src/components/MQuiz.vue:112-157; pkg:src/components/MQuiz.vue:203; pkg:src/__tests__/MQuiz.test.ts:44-87).
- **Feedback modes**: `feedback="immediate"` (default) shows a `Check` button (`data-action="check"`), emits `answer`, reveals correct/wrong styling and `explanation`, and switches to `Next` / `Finish`; `feedback="end"` hides `Check` and inline feedback, validates on `Next`/`Finish`, and reveals results only at completion (source: pkg:src/components/MQuiz.vue:61-62; pkg:src/components/MQuiz.vue:184-196; pkg:src/components/MQuiz.vue:422-436; pkg:src/__tests__/MQuiz.test.ts:75-82).
- **Shuffling**: `shuffle` randomizes question order on each attempt; `shuffleOptions` randomizes option display order for `single` and `multiple` questions while preserving original option indices for grading (source: pkg:src/components/MQuiz.vue:99; pkg:src/components/MQuiz.vue:108-119).
- **Timer & passScore**: `timeLimit` (seconds) counts down every 1000ms and calls `finish()` at `0`, marking unanswered questions wrong; `passed` is `true` when `passScore === undefined` or `percent >= passScore` (rounded integer percentage) (source: pkg:src/components/MQuiz.vue:210-211; pkg:src/components/MQuiz.vue:230-241; pkg:src/__tests__/MQuiz.test.ts:94-103).
- **Reactivity**: watching `props.questions` resets the quiz immediately whenever the `questions` reference changes (source: pkg:src/components/MQuiz.vue:248).

## Styling

- Unscoped `.m3-quiz*` rules style option states via `[data-state="idle" | "selected" | "correct" | "wrong"]` using `--color-outline-variant`, `--color-primary`, `--color-secondary-container`, `--color-success`, and `--color-error`, plus a 3px `--color-secondary` focus-visible outline (source: pkg:src/components/MQuiz.vue:492-521).
- Question entry uses `.m3-quiz__question` slide-fade keyframes (`250ms`), disabled automatically under `prefers-reduced-motion: reduce` (source: pkg:src/components/MQuiz.vue:522-530).

## Accessibility

- Uses `role="progressbar"` (`aria-valuenow`, `aria-valuemin`, `aria-valuemax`), `role="timer"` with localized aria-label, `role="radiogroup"` / `role="radio"` (`single` and `truefalse`), `role="group"` / `role="checkbox"` (`multiple`) with `aria-checked`, `role="status"` on the immediate feedback box, and aria-label attributes on order move buttons and text input (source: pkg:src/components/MQuiz.vue:304-410).
- Question images render with an empty alt attribute (purely decorative relative to the prompt heading) (source: pkg:src/components/MQuiz.vue:318).
- Uses locale keys `quizCheck`..`quizReview` (source: pkg:src/composables/useLocale.ts:624-643; pkg:src/composables/useLocale.ts:1198-1235).

## SSR / Nuxt

- Renders on SSR (`ssr.test.ts` mounts `MQuiz` with a `single` question); the countdown interval is created only when `timeLimit` is set, but it is created during server setup too and `onBeforeUnmount` never runs on the server, so an SSR render with `timeLimit` leaves a live `setInterval` behind (see Pitfalls); render such a quiz client-only (source: pkg:src/__tests__/ssr.test.ts:43; pkg:src/__tests__/ssr.test.ts:65-77; pkg:src/components/MQuiz.vue:230-242).
- When `shuffle`, `shuffleOptions`, or `type: 'order'` is used, `setup()` calls `Math.random()` inside the immediate watcher during SSR, which can produce a different order on client hydration unless rendered client-only or without shuffling on initial SSR render (inferred from source: pkg:src/components/MQuiz.vue:90-125; pkg:src/components/MQuiz.vue:248).
- Auto-imported in Nuxt as `<MQuiz>` (source: nuxt:dist/module.mjs:56-60).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MQuiz } from '@m3ui-vue/m3ui-vue'

type QuizQuestion = InstanceType<typeof MQuiz>['$props']['questions'][number]

const questions: QuizQuestion[] = [
  { id: 1, prompt: 'Which barcode standard encodes alphanumeric text?', options: ['EAN-13', 'Code 128', 'UPC-A'], answer: 1 },
  { id: 2, type: 'truefalse', prompt: 'Damaged parcels must be photographed before sealing.', answer: true },
]
</script>

<template>
  <MQuiz :questions="questions" />
</template>
```

### Typical: all five question types, pass score, and event tracking

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MQuiz } from '@m3ui-vue/m3ui-vue'

type QuizQuestion = InstanceType<typeof MQuiz>['$props']['questions'][number]
type QuizResult = InstanceType<typeof MQuiz>['result']

const questions: QuizQuestion[] = [
  {
    id: 'scan',
    type: 'single',
    prompt: 'What is scanned first at the packing desk?',
    options: ['Carrier label', 'Basket barcode', 'Invoice'],
    answer: 1,
    explanation: 'Scanning the basket barcode loads the active order.',
  },
  {
    id: 'ppe',
    type: 'multiple',
    prompt: 'Select mandatory PPE in the pallet zone:',
    options: ['Safety shoes', 'High-vis vest', 'Sandals'],
    answer: [0, 1],
    points: 2,
  },
  {
    id: 'fragile',
    type: 'truefalse',
    prompt: 'Glass items require void-fill on all sides.',
    answer: true,
  },
  {
    id: 'steps',
    type: 'order',
    prompt: 'Order the packing workflow:',
    options: ['Scan basket', 'Verify items', 'Print shipping label'],
  },
  {
    id: 'code',
    type: 'text',
    prompt: 'Enter the shortcut for damaged goods status:',
    answer: ['DMG', 'damaged'],
  },
]

const summary = ref<QuizResult | null>(null)
</script>

<template>
  <div class="flex flex-col gap-4">
    <MQuiz
      :questions="questions"
      :pass-score="70"
      shuffle-options
      @finish="(res) => (summary = res)"
    />
    <p v-if="summary" class="text-body-small text-on-surface-variant">
      Completed with {{ summary.percent }}% ({{ summary.passed ? 'Passed' : 'Retry needed' }})
    </p>
  </div>
</template>
```

### Advanced: Onboarding test with timer, custom #result slot, and exposed restart in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const quizRef = ref<{ restart: () => void } | null>(null)

const questions = [
  {
    id: 'z1',
    type: 'single' as const,
    prompt: 'Który przycisk zatwierdza spakowanie zamówienia?',
    options: ['Anuluj', 'Zakończ pakowanie', 'Wstrzymaj'],
    answer: 1,
    explanation: 'Po zeskanowaniu wszystkich pozycji użyj "Zakończ pakowanie".',
  },
  {
    id: 'z2',
    type: 'text' as const,
    prompt: 'Wpisz prefiks lokalizacji w strefie A:',
    answer: ['Strefa A', 'A'],
  },
]
</script>

<template>
  <div class="flex flex-col gap-4">
    <MQuiz
      ref="quizRef"
      :questions="questions"
      feedback="end"
      :time-limit="60"
      :pass-score="80"
      :allow-retry="false"
    >
      <template #result="{ result, retry }">
        <div class="flex flex-col items-center gap-3 rounded-lg bg-surface-container p-6 text-center">
          <p class="text-headline-small">
            {{ result.passed ? 'Szkolenie zaliczone' : 'Wymagana powtórka' }}
          </p>
          <p class="text-body-large text-on-surface-variant">
            Wynik: {{ result.score }} / {{ result.total }} ({{ result.percent }}%)
          </p>
          <MButton variant="tonal" icon="replay" @click="retry">Rozpocznij ponownie</MButton>
        </div>
      </template>
    </MQuiz>

    <MButton variant="text" class="self-start" @click="quizRef?.restart()">Resetuj test</MButton>
  </div>
</template>
```

## Pitfalls

- `order` questions do **not** take an `answer` property: `options` itself must be supplied in the correct sequence, and `MQuiz` treats indices `[0, 1, ..., n-1]` as the solution (source: pkg:src/components/MQuiz.vue:7; pkg:src/components/MQuiz.vue:150).
- **The countdown counts ticks, not wall time**: it subtracts 1 every `setInterval` tick, so a background tab (browsers throttle timers) or a busy main thread makes the quiz last longer than `timeLimit` seconds; it is not paused when the tab is hidden (source: pkg:src/components/MQuiz.vue:237-240).
- **Option keys are the index `i`** and answers are keyed by `String(question.id)`: two questions with the same `id` share one answer slot and checked state (source: pkg:src/components/MQuiz.vue:129; pkg:src/components/MQuiz.vue:349).
- The `timeLimit` countdown interval starts immediately inside `setup()` (via the immediate watcher on `questions`), even during SSR setup (`startTimer()` runs synchronously); in SSR apps with `timeLimit`, consider mounting client-only or resetting via `restart()` (inferred from source: pkg:src/components/MQuiz.vue:230-248).
- Watching `props.questions` is shallow (`watch(() => props.questions, setup, { immediate: true })`): mutating the array in place will not restart the quiz, whereas replacing the array reference resets all answers and restarts the timer (source: pkg:src/components/MQuiz.vue:248).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/advanced/MQuiz.vue and https://m3ui.dev/components/advanced/mquiz
- No example app in `src/examples` uses `MQuiz`.
