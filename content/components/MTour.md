---
name: MTour
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTour }
related: [MTooltip, MDialog, MButton, MIcon]
keywords: [tour, walkthrough, onboarding, coach marks, spotlight, step guide, przewodnik, samouczek, podpowiedzi krok po kroku, wdrożenie]
sources:
  - "pkg:src/components/MTour.vue:1-403"
  - "pkg:src/__tests__/MTour.test.ts:31-102"
  - "pkg:src/__tests__/ssr.test.ts:50"
  - "pkg:src/composables/useLocale.ts:10"
  - "pkg:src/composables/useLocale.ts:17-18"
  - "pkg:src/composables/useLocale.ts:35"
  - "pkg:src/composables/useLocale.ts:656-676"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:263-270"
  - "lib@63e26b0:CHANGELOG.md:546"
  - "lib@63e26b0:CHANGELOG.md:952"
  - "docs@a6d865f:src/pages/components/utility/MTour.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MTour` guides users through a sequence of `TourStep` items, pointing a floating tooltip card with an arrow at each step's `target` element over a dimming scrim—or, in `interactive` mode, leaving the page usable with a pulsing highlight ring that tracks moving targets every animation frame (source: pkg:src/components/MTour.vue:3-19; pkg:src/components/MTour.vue:38-64).

## Usage

### When to use

- First-time onboarding tours pointing out key controls on a screen with Previous / Next / Finish controls (source: pkg:src/components/MTour.vue:3-4).
- Interactive tutorials (`interactive` + `v-model:step`) where the user performs real actions on the page or pans a canvas while the tour ring follows the target and the app advances `step` programmatically (source: pkg:src/components/MTour.vue:6-10; pkg:src/__tests__/MTour.test.ts:44-75).

### When not to use

- Hover/focus hint on a single control: use `MTooltip`.
- Blocking confirmation or form modal: use `MDialog` or `MConfirmDialog`.

## Anatomy and variants

- Teleported overlay (`<Teleport to="body">`): renders a backdrop scrim (`bg-scrim/32`, `z-200`) when `!interactive`, a fixed ring (`.m3-tour-ring`, `z-201`) when `interactive` and a target is visible, and the floating tooltip card (`z-202`, `w-80 max-w-[calc(100vw-1rem)]`, `bg-surface-container-high`, `rounded-xl`, `shadow-elevation-3`) (source: pkg:src/components/MTour.vue:298-373).
- Tooltip sections and slots: step indicator (`#indicator` with `{ index, count }`), close `MIcon` button, `#content` (`{ step, index }`, defaulting to `step.title` and `step.content`), `#progress` dots (`{ index, count }`), and `#actions` (`{ step, index, isFirst, isLast, next, prev, close }`, defaulting to Previous/Next/Finish `MButton`s) (source: pkg:src/components/MTour.vue:322-370).
- `TourStep`: `{ target?: string | (() => Element | null | undefined), title: string, content: string, placement?: 'top' | 'bottom' | 'left' | 'right' }` (source: pkg:src/components/MTour.vue:26-36).

## Behavior

- Target lookup & placement: accepts a CSS selector or getter function, verifies the element has layout (`getClientRects().length > 0`), auto-flips `placement` if space is insufficient, and forces horizontal placements (`left`/`right`) to vertical (`bottom`/`top`) on narrow viewports (source: pkg:src/components/MTour.vue:88-94; pkg:src/components/MTour.vue:163-175).
- Missing or omitted target: when `target` is omitted or resolves to nothing visible, the arrow hides and the tooltip anchors to `step.placement` edge of the viewport (or centers in the viewport if `placement` is omitted) (source: pkg:src/components/MTour.vue:132-153; pkg:src/__tests__/MTour.test.ts:77-84).
- Modal vs `interactive`: by default (`interactive` = `false`), clicking the scrim closes the tour, the target receives `.m3-tour-highlight` (`z-index: 201`, 4px `primary` outline), and `scrollIntoView({ behavior: 'smooth', block: 'center' })` scrolls to it; when `interactive` is `true`, there is no scrim, no auto-scroll, the target element itself is untouched, and a `requestAnimationFrame()` loop repositions both `.m3-tour-ring` and tooltip every frame (source: pkg:src/components/MTour.vue:96-112; pkg:src/components/MTour.vue:230-240; pkg:src/components/MTour.vue:302-306; pkg:src/__tests__/MTour.test.ts:58-75).
- Step & open state: supports controlled `v-model:step` or internal step tracking (which resets to `0` on `close()`). Completing the last step calls `close()` (emitting `update:modelValue` `false`) and emits `finish` (source: pkg:src/components/MTour.vue:66-73; pkg:src/components/MTour.vue:246-264).
- Does **not** close on `Escape` and does not use the Escape stack (source: pkg:src/components/MTour.vue:16-17).

## Styling

- Tooltip uses `bg-surface-container-high` and `shadow-elevation-3`; arrow triangles match `var(--color-surface-container-high)` (source: pkg:src/components/MTour.vue:198-223; pkg:src/components/MTour.vue:315).
- Highlight styles (`.m3-tour-highlight` and `.m3-tour-ring`) are global `<style>` rules using `var(--color-primary)`; `.m3-tour-ring` disables its pulse animation under `prefers-reduced-motion: reduce` (source: pkg:src/components/MTour.vue:376-393).

## Accessibility

- Tooltip container sets `role="dialog"` in modal mode or `role="region"` in `interactive` mode, with `aria-label` set to `step.title` (source: pkg:src/components/MTour.vue:313-314).
- Close button uses `locale.close`; navigation buttons use `prevLabel ?? locale.previous`, `nextLabel ?? locale.next`, and `finishLabel ?? locale.finish` (source: pkg:src/components/MTour.vue:329; pkg:src/components/MTour.vue:363-367; pkg:src/composables/useLocale.ts:656-676).
- Does not trap keyboard focus or move focus into the tooltip when opened (inferred from source: pkg:src/components/MTour.vue:266-286; pkg:src/components/MTour.vue:310-317).

## SSR / Nuxt

- Safe under SSR: verified in `ssr.test.ts` with `MTour` mounted; DOM target lookup, `scrollIntoView()`, and `requestAnimationFrame()` run on mount and next tick (source: pkg:src/__tests__/ssr.test.ts:50; pkg:src/components/MTour.vue:266-286).
- Auto-imported in Nuxt as `<MTour>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTour, MButton } from '@m3ui-vue/m3ui-vue'

type StepItem = InstanceType<typeof MTour>['$props']['steps'][number]

const open = ref(false)
const steps: StepItem[] = [
  { target: '#tour-save', title: 'Save', content: 'Click here to save your changes.', placement: 'bottom' },
  { title: 'All set', content: 'You are ready to go.' },
]
</script>

<template>
  <div class="flex gap-2">
    <MButton variant="tonal" @click="open = true">Start tour</MButton>
    <MButton id="tour-save">Save</MButton>
  </div>
  <MTour v-model="open" :steps="steps" />
</template>
```

### Typical: localized labels and finish callback

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTour, MButton, MChip } from '@m3ui-vue/m3ui-vue'

type StepItem = InstanceType<typeof MTour>['$props']['steps'][number]

const open = ref(false)
const done = ref(false)

const steps: StepItem[] = [
  { target: '#btn-scan', title: 'Skaner', content: 'Uruchom skanowanie kodów kreskowych.', placement: 'bottom' },
  { target: '#btn-print', title: 'Etykieta', content: 'Wydrukuj etykietę po spakowaniu.', placement: 'bottom' },
]
</script>

<template>
  <div class="flex items-center gap-3">
    <MButton id="btn-scan" icon="qr_code_scanner">Skanuj</MButton>
    <MButton id="btn-print" variant="tonal" icon="print">Drukuj</MButton>
    <MButton variant="text" @click="open = true">Pokaż przewodnik</MButton>
    <MChip v-if="done">Ukończono</MChip>
  </div>
  <MTour
    v-model="open"
    :steps="steps"
    prev-label="Wstecz"
    next-label="Dalej"
    finish-label="Gotowe"
    @finish="done = true"
  />
</template>
```

### Advanced: interactive guided workflow with v-model:step

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTour, MButton, MTextField } from '@m3ui-vue/m3ui-vue'

type StepItem = InstanceType<typeof MTour>['$props']['steps'][number]

const open = ref(false)
const step = ref(0)
const basketCode = ref('')
const inputWrap = ref<HTMLElement | null>(null)

const steps: StepItem[] = [
  {
    target: () => inputWrap.value,
    title: 'Krok 1: Zeskanuj koszyk',
    content: 'Wpisz kod koszyka, aby przejść dalej.',
    placement: 'bottom',
  },
  {
    target: '#confirm-pack',
    title: 'Krok 2: Zatwierdź',
    content: 'Kliknij przycisk potwierdzenia.',
    placement: 'top',
  },
]

function onBasketInput(val: string) {
  basketCode.value = val
  if (open.value && step.value === 0 && val.trim().length >= 3) {
    step.value = 1
  }
}
</script>

<template>
  <div class="space-y-4">
    <MButton variant="tonal" @click="() => { step = 0; open = true }">Tryb interaktywny</MButton>
    <div ref="inputWrap" class="max-w-xs">
      <MTextField
        :model-value="basketCode"
        label="Kod koszyka"
        @update:model-value="onBasketInput"
      />
    </div>
    <MButton id="confirm-pack" :disabled="!basketCode" @click="open = false">Zatwierdź</MButton>
  </div>

  <MTour v-model="open" v-model:step="step" :steps="steps" interactive>
    <template #actions="{ index, isLast, close, next }">
      <div class="flex justify-end gap-2">
        <MButton variant="text" @click="close">Pomiń</MButton>
        <MButton v-if="isLast || index > 0" @click="next">Zakończ</MButton>
      </div>
    </template>
  </MTour>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const showTour = ref(false)
const steps = [
  { target: '#start-btn', title: 'Nowe zlecenie', content: 'Kliknij, aby rozpocząć przyjęcie.' },
]
</script>

<template>
  <MButton id="start-btn" @click="showTour = true">Start</MButton>
  <MTour v-model="showTour" :steps="steps" />
</template>
```

## Pitfalls

- In non-`interactive` mode, `.m3-tour-highlight` adds `position: relative; z-index: 201 !important;` directly onto the matched target element; if that element sits inside an ancestor with `overflow: hidden` or its own stacking context (`transform`, `z-index`), the target may still be clipped or stay behind the `z-200` scrim (inferred from source: pkg:src/components/MTour.vue:239; pkg:src/components/MTour.vue:377-382).
- The highlight class forces `position: relative` on the target (a `fixed`, `absolute` or `sticky` target such as a FAB or a sticky header loses its positioning while its step is shown), sets `border-radius: 8px` and a `box-shadow` that replaces the target's own shadow. It is added with `classList` outside Vue, so a re-render of the target that rewrites its `class` binding removes it until the step changes again. Use `interactive` (ring only, the target is left alone) for such targets (source: pkg:src/components/MTour.vue:235-240; pkg:src/components/MTour.vue:377-382).
- The tour is a `<Teleport to="body">` and reads `window` / `document` only in `onMounted`, watchers and `requestAnimationFrame`. Do not render it already open on the server (`modelValue` initially true during SSR): the teleported content would be part of the server render and hydrate against `<body>`. Open it from `onMounted` (or `<ClientOnly>` in Nuxt) after the page is hydrated (inferred from source: pkg:src/components/MTour.vue:281-286; pkg:src/components/MTour.vue:299).
- `step.content` and `step.title` are plain text (interpolated, not `v-html`); use the `#content` slot for markup. A `step` index outside `steps` renders nothing (`step` is undefined) while `modelValue` stays true (source: pkg:src/components/MTour.vue:81; pkg:src/components/MTour.vue:338-341; pkg:src/components/MTour.vue:311).
- `target` selectors are resolved with `document.querySelector` on each positioning pass, so the first match wins; a target in a closed panel (`display: none`) counts as missing and the tooltip falls back to the viewport (source: pkg:src/components/MTour.vue:88-94).
- `MTour` does not close when pressing `Escape` (neither in modal nor in `interactive` mode); users close it via the `X` button, scrim click (when `!interactive`), or finishing the last step (source: pkg:src/components/MTour.vue:16-17; pkg:src/components/MTour.vue:302).
- In `interactive` mode, a `requestAnimationFrame()` loop runs continuously while `modelValue` is `true`; ensure `modelValue` is set to `false` when the tour completes or is dismissed (source: pkg:src/components/MTour.vue:96-112; pkg:src/components/MTour.vue:277-280).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/utility/MTour.vue; site: https://m3ui.dev/components/utility/mtour.
- Used by example apps: `circuits`, `travel` (https://m3ui.dev/examples).
