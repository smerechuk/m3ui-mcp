---
id: multi-step-wizard
title: "Multi-step wizard flow"
titlePl: "Kreator wielokrokowy"
devices: [phone, tablet, desktop]
components: [MStepper, MButton, MTextField, MSelect, MAlert, MCard]
composables: [useToast]
guidelines: [interaction-states, accessibility, layout-adaptive]
keywords: [wizard, stepper, multi-step, steps, onboarding, linear, validation, kreator, kroki, wielokrokowy, formularz]
sources:
  - "https://m3.material.io/foundations/usability/overview"
  - "pkg:src/components/MStepper.vue:1-70"
  - "pkg:src/components/MStepper.vue:71-173"
  - "pkg:dist/api.json"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## When

Use it when a task naturally splits into 2–5 sequential decisions where each step depends on the previous one (receiving shipment intake, courier manifest creation, warehouse zone setup) and jumping ahead without validation would produce invalid state (source: pkg:src/components/MStepper.vue:1-34).

Do not use a stepper for 1–2 short fields (use `form-validation`) or independent settings sections (use `MTabs` or `settings-page`).

## Components

- `MStepper`: renders `steps` (`StepItem[]` with `label`, `description?`, `icon?`, `optional?`, `error?`), tracks 0-based `v-model` index, supports `direction="horizontal" | "vertical"` and `linear` (when `true`, step headers are not clickable) (source: pkg:src/components/MStepper.vue:12-46).
- `MCard`: wraps the active step form body for clear separation on wider screens.
- `MButton`: Back (`variant="outlined"`), Next / Submit (`variant="filled"`, `loading` on final save).
- `MTextField`, `MSelect`, `MAlert`, `useToast`: per-step inputs, step error state, and final confirmation.

## M3 guideline

Break complex tasks into clear sequential steps with visible progress, an explicit Back action, and immediate inline validation before advancing so users never lose entered work (source: https://m3.material.io/foundations/usability/overview). `MStepper` handles visual progress and completed/active/error states, while validation gating and step panel rendering remain in the host component (source: pkg:src/components/MStepper.vue:30-46).

## Code

### Three-step shipment intake wizard (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const step = ref(0)
const saving = ref(false)
const stepError = ref<string | null>(null)
const toast = useM3Toast()

const form = reactive({
  supplier: '',
  dock: null as string | null,
  notes: '',
})

const docks = [
  { label: 'Rampa A1', value: 'A1' },
  { label: 'Rampa B2', value: 'B2' },
]

const steps = computed(() => [
  { label: 'Dostawca', description: 'Dane dostawy', error: step.value === 0 && !!stepError.value },
  { label: 'Stanowisko', description: 'Wybór rampy', error: step.value === 1 && !!stepError.value },
  { label: 'Podsumowanie', description: 'Zatwierdzenie' },
])

function next() {
  stepError.value = null
  if (step.value === 0 && !form.supplier.trim()) {
    stepError.value = 'Podaj nazwę dostawcy'
    return
  }
  if (step.value === 1 && !form.dock) {
    stepError.value = 'Wybierz rampę rozładunku'
    return
  }
  if (step.value < steps.value.length - 1) step.value += 1
}

function back() {
  stepError.value = null
  if (step.value > 0) step.value -= 1
}

async function finish() {
  saving.value = true
  try {
    await $fetch('/api/intake', { method: 'POST', body: { ...form } })
    toast.success('Przyjęcie zapisane')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="mx-auto flex w-full max-w-2xl flex-col gap-6 p-4">
    <MStepper v-model="step" :steps="steps" direction="horizontal" :linear="true" />

    <MAlert v-if="stepError" type="error" :title="stepError" />

    <MCard variant="outlined" class="p-4">
      <div v-if="step === 0" class="flex flex-col gap-4">
        <MTextField v-model="form.supplier" label="Dostawca" required />
        <MTextField v-model="form.notes" label="Uwagi" multiline :rows="2" />
      </div>

      <div v-else-if="step === 1" class="flex flex-col gap-4">
        <MSelect v-model="form.dock" :options="docks" label="Rampa" required />
      </div>

      <div v-else class="flex flex-col gap-2 text-body-medium">
        <p><strong>Dostawca:</strong> {{ form.supplier }}</p>
        <p><strong>Rampa:</strong> {{ form.dock }}</p>
        <p v-if="form.notes"><strong>Uwagi:</strong> {{ form.notes }}</p>
      </div>
    </MCard>

    <div class="flex items-center justify-between gap-3">
      <MButton variant="outlined" :disabled="step === 0 || saving" @click="back">Wstecz</MButton>
      <MButton v-if="step < steps.length - 1" variant="filled" @click="next">Dalej</MButton>
      <MButton v-else variant="filled" :loading="saving" @click="finish">Zapisz przyjęcie</MButton>
    </div>
  </div>
</template>
```

## Phone

Switch `MStepper` to `direction="vertical"` on compact screens when step labels exceed 2 words, or keep `horizontal` with 3 short 1-word labels and place sticky Back/Next actions at the bottom with `size="md"` buttons.

## Wide window

Keep `direction="horizontal"` inside a centered `max-w-2xl` container with `linear="true"` during data entry, or `linear="false"` when reviewing an already saved draft so managers can jump directly to any step.

## Pitfalls

- `MStepper` has no declared slots (`api.json` lists `slots: []`), but the vertical layout renders a dynamic slot named `step-<index>` (`step-0`, `step-1`, ...) under the label of the active step only; that name is not in the generated API table. In the horizontal layout there is no slot at all, so render the step content outside `MStepper`, driven by `v-model` (source: pkg:dist/api.json; pkg:src/components/MStepper.vue:165-168).
- The word shown under a step with `optional: true` is hard-coded as "Opcional" (Spanish/Portuguese) in both layouts and does not follow the locale. In a Polish app put "(opcjonalnie)" in `label` or `description` and leave `optional` unset (source: pkg:src/components/MStepper.vue:91-93; pkg:src/components/MStepper.vue:161-163).
- `error: true` wins over `active` and `completed` in the circle, so a step in error shows `priority_high` instead of its number or check. Clear `error` as soon as the step validates, and note that later steps are not marked `completed` while an earlier one is in error (they follow the index, not the error) (source: pkg:src/components/MStepper.vue:34-39).
- The stepper root has no `role`, `aria-current` or step count: a screen reader hears plain text labels. Add a visible "Krok 2 z 3" heading or an `aria-live` text outside the stepper, and in the horizontal layout long labels wrap inside their column (`text-center`, no truncation) and narrow the connector lines (source: pkg:src/components/MStepper.vue:50-60; pkg:src/components/MStepper.vue:77-95).
- `MStepper` renders step labels as clickable `<div>` elements without `button` semantics or keyboard handlers when `linear="false"`: keep `linear="true"` and rely on explicit `MButton` controls for keyboard navigation (source: pkg:src/components/MStepper.vue:54-60).
- `StepItem.error` only paints the step circle red (`bg-error text-on-error`) — pair it with `MAlert` or field-level `error` props so screen readers receive the error message (source: pkg:src/components/MStepper.vue:36-41; pkg:src/components/MStepper.vue:63-69).
