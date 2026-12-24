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
keywords: [stepper, wizard, steps, multi-step, progress steps, step indicator, checkout]
sources:
  - "pkg:src/components/MStepper.vue"
  - "docs@e5c48b9:src/pages/components/navigation/MStepper.vue"
  - "lib@cdd6293:CHANGELOG.md"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A step indicator for a multi-step flow: numbered circles joined by a connector, horizontal or vertical, with completed, active, error and inactive states. It shows where the user is; it does not hold the form data and has no Next/Back buttons (source: pkg:src/components/MStepper.vue:51-175).

## Usage

### When to use

- A short, ordered process on a wide window or tablet (set up a device, check out, onboard).
- A vertical stepper when each step has its own content below its label (the `step-{i}` slot).

### When not to use

- Peer views with no order: `MTabs`. A read-only history of events: `MTimeline`.
- A single long form: `MProgressBar` or sections is lighter.
- Phone screens with more than three or four steps: the horizontal layout puts all labels in one row; prefer vertical or a progress bar (inferred from source: pkg:src/components/MStepper.vue:53-98).
- Material Design 3 has no stepper component; the look is the library's own.

## Anatomy and variants

- `steps`: `StepItem[]` of `{ label, description?, icon?, optional?, error? }` (source: pkg:src/components/MStepper.vue:11-17).
- A 36px circle per step: a check icon when completed, `priority_high` when in error, the step's `icon` when it has one, otherwise the 1-based number (source: pkg:src/components/MStepper.vue:65-77).
- State per step (source: pkg:src/components/MStepper.vue:35-40):
  - `error` when the step has `error: true`, whatever its position;
  - `completed` when its index is lower than `modelValue`;
  - `active` when equal;
  - `inactive` otherwise.
- Colours: active and completed `bg-primary text-on-primary`, error `bg-error text-on-error`, inactive `bg-surface-container-highest text-on-surface-variant`; the connector is `bg-primary` up to the active step, `bg-outline-variant` after it (source: pkg:src/components/MStepper.vue:67-71; pkg:src/components/MStepper.vue:105-108).
- `direction="horizontal"` (default): circle, then label and description centred under it, connectors between steps (flex-1). `direction="vertical"`: circles in a left column with a vertical connector (min 24px), label, description and content on the right (source: pkg:src/components/MStepper.vue:53-111; pkg:src/components/MStepper.vue:114-175).

## Behavior

- `v-model` is the 0-based index of the active step. The component only changes it by click, and only when `linear` is `false` (source: pkg:src/components/MStepper.vue:42-46).
- `linear` (default `true`): steps are not clickable, so only your code (Next/Back buttons) moves `modelValue`. `linear=false`: any step can be clicked and emits `update:modelValue` with its index, the active one included (it repeats the current value) (source: pkg:src/components/MStepper.vue:26-31; pkg:src/components/MStepper.vue:42-46).
- Clickable area: the whole step in horizontal mode; in vertical mode the circle and the text column (source: pkg:src/components/MStepper.vue:59-63; pkg:src/components/MStepper.vue:129; pkg:src/components/MStepper.vue:146-150).
- Vertical only: the slot `step-{i}` (`#step-0`, `#step-1`, ...) is rendered below the label of step `i` while that step is the active one, in a `mt-3` block. Horizontal mode ignores these slots (source: pkg:src/components/MStepper.vue:168-171). The slot does not appear in `api.json` (its `slots` list for `MStepper` is empty) because the name is dynamic; the demo documents it as `#step-{i}` (docs@e5c48b9:src/pages/components/navigation/MStepper.vue).
- Nothing validates a transition: do the validation in your Next handler and set `error: true` on the failing step yourself.
- A `modelValue` at or beyond `steps.length` marks every step completed (inferred from source: pkg:src/components/MStepper.vue:35-40).

## Styling

- Role colours and `label-large` / `body-small` type only; change appearance via the theme. The circle animates colour in 200ms and the connector in 300ms with CSS transitions (source: pkg:src/components/MStepper.vue:66; pkg:src/components/MStepper.vue:106).
- Horizontal mode takes the full width (`w-full`); put it in a container sized to the page, not inside a shrink-wrapped flex item (source: pkg:src/components/MStepper.vue:55).
- Layout through `class` on the root: each direction has a single root `<div>`, so attributes fall through (inferred from source: pkg:src/components/MStepper.vue:53; pkg:src/components/MStepper.vue:114).

## Accessibility

- No `role`, `aria-current="step"`, `aria-label` or list markup. Steps are `<div>`s: with `linear=false` they have a click handler but no `tabindex`, so they are not reachable by keyboard (searched `role=`, `aria-`, `tabindex` in the file) (inferred from source: pkg:src/components/MStepper.vue:59-63).
- State is conveyed by colour plus a distinct icon (check, `priority_high`), so it is not colour-only. The "Optional" text under optional steps comes from the locale (see Pitfalls).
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
const steps = [{ label: 'Account' }, { label: 'Profile' }, { label: 'Done' }]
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
  { label: 'Scan', description: 'Scan the code', icon: 'qr_code_scanner' },
  { label: 'Check', description: 'Check the items', icon: 'fact_check' },
  { label: 'Label', description: 'Print the label', icon: 'print' },
]
const isLast = computed(() => step.value === steps.length - 1)
</script>

<template>
  <MStepper v-model="step" :steps="steps" />
  <div class="mt-4 flex justify-between">
    <MButton variant="text" :disabled="step === 0" @click="step--">Back</MButton>
    <MButton :disabled="isLast" @click="step++">Next</MButton>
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
  { label: 'Delivery address', description: 'Where to send it', error: addressInvalid.value },
  { label: 'Payment', description: 'How to pay' },
  { label: 'Summary' },
])

function next() {
  addressInvalid.value = step.value === 0 && address.value.trim() === ''
  if (!addressInvalid.value) step.value++
}
</script>

<template>
  <MStepper v-model="step" :steps="steps" direction="vertical" :linear="false">
    <template #step-0>
      <MTextField v-model="address" label="Address" />
      <MButton class="mt-2" @click="next">Next</MButton>
    </template>
    <template #step-1>
      <p>Choose a payment.</p>
      <MButton class="mt-2" @click="next">Next</MButton>
    </template>
  </MStepper>
</template>
```

### Scenario: a short setup flow in the admin panel

```vue
<!-- nuxt -->
<script setup lang="ts">
definePageMeta({ title: 'Server connection' })

const step = ref(0)
const steps = [
  { label: 'Token', description: 'Paste the API token', icon: 'key' },
  { label: 'Connection test', icon: 'wifi_tethering' },
  { label: 'First sync', icon: 'sync' },
]
</script>

<template>
  <MStepper v-model="step" :steps="steps" />
</template>
```

## Pitfalls

- `optional: true` prints the locale's `optional` word ("Optional" in English) in both directions. Before 1.13.1 it was a hardcoded Spanish "Opcional": on older versions put your own word in `description` instead (source: pkg:src/components/MStepper.vue:95; pkg:src/components/MStepper.vue:165; lib@cdd6293:CHANGELOG.md:649).
- `linear` defaults to `true`: clicking a step does nothing. If a click handler "does not fire", this is why.
- The `step-{i}` slots exist only for `direction="vertical"`; a horizontal stepper renders no content, so show the active step's body yourself under it.
- Steps are keyed by index; reordering or inserting steps keeps old DOM for the same positions (source: pkg:src/components/MStepper.vue:57; pkg:src/components/MStepper.vue:115).
- Labels are not truncated: long ones wrap inside the centred column and can push step circles apart on a narrow phone.

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/navigation/MStepper.vue; site: https://m3ui.dev/components/navigation/mstepper.
- Example apps that use it: `store` (https://m3ui.dev/examples/store).
