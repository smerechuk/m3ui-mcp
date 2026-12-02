---
name: MStepper
category: navigation
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MStepper }
related: [MTimeline, MTabs, MProgressBar, MButton, MDialog]
keywords: [stepper, wizard, steps, multi-step, progress steps, step indicator, checkout, kreator, kroki, wieloetapowy, etapy, wskaźnik kroków, krok po kroku, formularz wieloetapowy]
sources:
  - "pkg:src/components/MStepper.vue"
  - "docs@b784151:src/pages/components/navigation/MStepper.vue"
  - "lib@5999b7c:CHANGELOG.md"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A step indicator for a multi-step flow: numbered circles joined by a connector, horizontal or vertical, with completed, active, error and inactive states. It shows where the user is; it does not hold the form data and has no Next/Back buttons (source: pkg:src/components/MStepper.vue:48-172).

## Usage

### When to use

- A short, ordered process on a wide window or tablet (set up a device, check out, onboard).
- A vertical stepper when each step has its own content below its label (the `step-{i}` slot).

### When not to use

- Peer views with no order: `MTabs`. A read-only history of events: `MTimeline`.
- A single long form: `MProgressBar` or sections is lighter.
- Phone screens with more than three or four steps: the horizontal layout puts all labels in one row; prefer vertical or a progress bar (inferred from source: pkg:src/components/MStepper.vue:50-95).
- Material Design 3 has no stepper component; the look is the library's own.

## Anatomy and variants

- `steps`: `StepItem[]` of `{ label, description?, icon?, optional?, error? }` (source: pkg:src/components/MStepper.vue:10-16).
- A 36px circle per step: a check icon when completed, `priority_high` when in error, the step's `icon` when it has one, otherwise the 1-based number (source: pkg:src/components/MStepper.vue:62-74).
- State per step (source: pkg:src/components/MStepper.vue:34-39):
  - `error` when the step has `error: true`, whatever its position;
  - `completed` when its index is lower than `modelValue`;
  - `active` when equal;
  - `inactive` otherwise.
- Colours: active and completed `bg-primary text-on-primary`, error `bg-error text-on-error`, inactive `bg-surface-container-highest text-on-surface-variant`; the connector is `bg-primary` up to the active step, `bg-outline-variant` after it (source: pkg:src/components/MStepper.vue:64-68; pkg:src/components/MStepper.vue:102-105).
- `direction="horizontal"` (default): circle, then label and description centred under it, connectors between steps (flex-1). `direction="vertical"`: circles in a left column with a vertical connector (min 24px), label, description and content on the right (source: pkg:src/components/MStepper.vue:50-108; pkg:src/components/MStepper.vue:111-172).

## Behavior

- `v-model` is the 0-based index of the active step. The component only changes it by click, and only when `linear` is `false` (source: pkg:src/components/MStepper.vue:41-45).
- `linear` (default `true`): steps are not clickable, so only your code (Next/Back buttons) moves `modelValue`. `linear=false`: any step can be clicked and emits `update:modelValue` with its index, the active one included (it repeats the current value) (source: pkg:src/components/MStepper.vue:25-30; pkg:src/components/MStepper.vue:41-45).
- Clickable area: the whole step in horizontal mode; in vertical mode the circle and the text column (source: pkg:src/components/MStepper.vue:56-60; pkg:src/components/MStepper.vue:126; pkg:src/components/MStepper.vue:143-147).
- Vertical only: the slot `step-{i}` (`#step-0`, `#step-1`, ...) is rendered below the label of step `i` while that step is the active one, in a `mt-3` block. Horizontal mode ignores these slots (source: pkg:src/components/MStepper.vue:165-168). The slot does not appear in `api.json` (its `slots` list for `MStepper` is empty) because the name is dynamic; the demo documents it as `#step-{i}` (docs@b784151:src/pages/components/navigation/MStepper.vue).
- Nothing validates a transition: do the validation in your Next handler and set `error: true` on the failing step yourself.
- A `modelValue` at or beyond `steps.length` marks every step completed (inferred from source: pkg:src/components/MStepper.vue:34-39).

## Styling

- Role colours and `label-large` / `body-small` type only; change appearance via the theme. The circle animates colour in 200ms and the connector in 300ms with CSS transitions (source: pkg:src/components/MStepper.vue:63; pkg:src/components/MStepper.vue:103).
- Horizontal mode takes the full width (`w-full`); put it in a container sized to the page, not inside a shrink-wrapped flex item (source: pkg:src/components/MStepper.vue:52).
- Layout through `class` on the root: each direction has a single root `<div>`, so attributes fall through (inferred from source: pkg:src/components/MStepper.vue:50; pkg:src/components/MStepper.vue:111).

## Accessibility

- No `role`, `aria-current="step"`, `aria-label` or list markup. Steps are `<div>`s: with `linear=false` they have a click handler but no `tabindex`, so they are not reachable by keyboard (searched `role=`, `aria-`, `tabindex` in the file) (inferred from source: pkg:src/components/MStepper.vue:56-60).
- State is conveyed by colour plus a distinct icon (check, `priority_high`), so it is not colour-only. The text "Opcional" is hardcoded Spanish (see Pitfalls).
- If keyboard movement matters, keep `linear` true and provide real Next/Back `MButton`s; do not rely on clicking steps.

## SSR / Nuxt

- Pure template, no browser APIs: identical on server and client. Auto-imported as `<MStepper>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MStepper } from '@m3ui-vue/m3ui-vue'

const step = ref(1)
const steps = [{ label: 'Konto' }, { label: 'Profil' }, { label: 'Gotowe' }]
</script>

<template>
  <MStepper v-model="step" :steps="steps" />
</template>
```

### Typical: linear wizard with Back and Next

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MStepper, MButton } from '@m3ui-vue/m3ui-vue'

const step = ref(0)
const steps = [
  { label: 'Skan', description: 'Zeskanuj kod', icon: 'qr_code_scanner' },
  { label: 'Kontrola', description: 'Sprawdź pozycje', icon: 'fact_check' },
  { label: 'Etykieta', description: 'Wydrukuj etykietę', icon: 'print' },
]
const isLast = computed(() => step.value === steps.length - 1)
</script>

<template>
  <MStepper v-model="step" :steps="steps" />
  <div class="mt-4 flex justify-between">
    <MButton variant="text" :disabled="step === 0" @click="step--">Wstecz</MButton>
    <MButton :disabled="isLast" @click="step++">Dalej</MButton>
  </div>
</template>
```

### Advanced: vertical, clickable, with an error and step content

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MStepper, MButton, MTextField } from '@m3ui-vue/m3ui-vue'

const step = ref(0)
const address = ref('')
const addressInvalid = ref(false)

const steps = computed(() => [
  { label: 'Adres dostawy', description: 'Dokąd wysłać', error: addressInvalid.value },
  { label: 'Płatność', description: 'Sposób zapłaty' },
  { label: 'Podsumowanie' },
])

function next() {
  addressInvalid.value = step.value === 0 && address.value.trim() === ''
  if (!addressInvalid.value) step.value++
}
</script>

<template>
  <MStepper v-model="step" :steps="steps" direction="vertical" :linear="false">
    <template #step-0>
      <MTextField v-model="address" label="Adres" />
      <MButton class="mt-2" @click="next">Dalej</MButton>
    </template>
    <template #step-1>
      <p>Wybierz płatność.</p>
      <MButton class="mt-2" @click="next">Dalej</MButton>
    </template>
  </MStepper>
</template>
```

### Scenario: a short setup flow in the admin panel

```vue
<!-- nuxt -->
<script setup lang="ts">
definePageMeta({ title: 'Połączenie z Base' })

const step = ref(0)
const steps = [
  { label: 'Token', description: 'Wklej token API', icon: 'key' },
  { label: 'Test połączenia', icon: 'wifi_tethering' },
  { label: 'Pierwsza synchronizacja', icon: 'sync' },
]
</script>

<template>
  <MStepper v-model="step" :steps="steps" />
</template>
```

## Pitfalls

- `optional: true` prints the literal text "Opcional" (Spanish) in both directions; it is hardcoded, not read from the locale. The demo page describes it as "Optional", which is not what the code does. Do not use `optional` in a Polish UI; put "opcjonalny" in `description` instead (source: pkg:src/components/MStepper.vue:91-93; pkg:src/components/MStepper.vue:161-163; docs@b784151:src/pages/components/navigation/MStepper.vue).
- `linear` defaults to `true`: clicking a step does nothing. If a click handler "does not fire", this is why.
- The `step-{i}` slots exist only for `direction="vertical"`; a horizontal stepper renders no content, so show the active step's body yourself under it.
- Steps are keyed by index; reordering or inserting steps keeps old DOM for the same positions (source: pkg:src/components/MStepper.vue:54; pkg:src/components/MStepper.vue:112).
- Labels are not truncated: long ones wrap inside the centred column and can push step circles apart on a narrow phone.

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/navigation/MStepper.vue; site: https://m3ui.dev/components/navigation/mstepper.
- Example apps that use it: `store` (https://m3ui.dev/examples/store).
