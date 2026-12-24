---
id: mobile-scan-screen
title: "Scan screen for a phone: large targets, one main action, clear feedback"
devices: [phone, tablet]
components: [MTopAppBar, MCard, MIcon, MProgressBar, MTextField, MButton, MBottomSheet, MQRScanner, MList, MListItem]
composables: [useWindowSizeClass]
guidelines: [accessibility, interaction-states, layout-adaptive]
keywords: [scanner, barcode, warehouse, picking, touch targets, gloves, haptic, hardware scanner, camera]
sources:
  - "https://m3.material.io/foundations/designing/structure"
  - "https://m3.material.io/foundations/accessible-design/accessibility-basics"
  - "https://m3.material.io/components/buttons/guidelines"
  - "pkg:src/components/MTopAppBar.vue:42-107"
  - "pkg:src/components/MIcon.vue:1-59"
  - "pkg:src/components/MButton.vue:82-93"
  - "pkg:src/components/MButton.vue:215-225"
  - "pkg:src/components/MTextField.vue:288-307"
  - "pkg:src/components/MBottomSheet.vue:32-40"
  - "pkg:src/components/MBottomSheet.vue:142-146"
  - "pkg:src/components/MProgressBar.vue:295-301"
  - "pkg:src/components/MAlert.vue:70-82"
  - "pkg:src/styles/theme.css:60-61"
  - "pkg:src/styles/theme.css:331-332"
  - "pkg:src/components/MDialog.vue:189-251"
  - "pkg:src/components/MQRScanner.vue:2-7"
  - "pkg:src/components/MQRScanner.vue:33-48"
  - "lib@cdd6293:CHANGELOG.md"
  - "pkg:src/composables/_useFocusTrap.ts"
  - "pkg:src/composables/_splitAttrs.ts"
verified:
  by: "update-1.11.0"
  at: "2026-12-04"
  method: source-read
---

## When

Use it for every step where a picker or packer confirms a thing by reading its code: a product at a location, a basket label, a parcel. The screen has one job, shows what to scan next, takes the code from a hardware reader, from the camera or typed by hand, and answers within a glance: right, wrong, already done.

Do not use it as a general list screen. If the person must also browse many items, keep the list on its own screen (`list-search-empty-state`) and open this one for the confirmation.

## Components

- `MTopAppBar` (`variant: 'small'`): the title and a back arrow; set `navigation-label` (source: pkg:src/components/MTopAppBar.vue:42-107).
- `MCard` (`variant: 'filled'`): the "scan this now" block; a plain `div` with container tokens for the result block.
- `MIcon`: result icons; decorative by default, so the text carries the meaning (source: pkg:src/components/MIcon.vue:1-59).
- `MProgressBar` (`value`, `label`): "3 of 12"; it renders `role="progressbar"` with `aria-valuenow` (source: pkg:src/components/MProgressBar.vue:295-301).
- `MTextField`: the field a hardware reader types into and the manual fallback. Its element and `focus()` are exposed (`inputEl`, `focus`, `select`) (source: pkg:src/components/MTextField.vue:288-307).
- `MButton` with `size="md"` (56 px, `text-title-medium`): the only large action; the sizes are `xs` 32, `sm` 40, `md` 56, `lg` 96, `xl` 136 px, and the default `sm` is below a 44 px glove target (source: pkg:src/components/MButton.vue:82-93; pkg:src/components/MButton.vue:215-225).
- `MBottomSheet` with `max-height="92vh"`: hosts the camera view; `fullHeight` is deprecated in favour of `max-height` (source: pkg:src/components/MBottomSheet.vue:32-40).
- `MList` and `MListItem`: the last few scans.
- `MQRScanner` reads codes with the camera: QR and barcodes (`formats`), with the browser's `BarcodeDetector` or your own `detector` (jsQR, ZXing) where there is none (Firefox, Safari on desktop). It emits each code once (`detect` with `{ rawValue, format }`, and the v-model), ignores the same code for 2 seconds, and `once` stops the camera after the first read; it needs https or localhost (source: pkg:src/components/MQRScanner.vue:2-7; pkg:src/components/MQRScanner.vue:33-48). It has no torch (flashlight) control. `MQRCode` and `MBarcode` only draw codes. A hardware reader needs no component: it types the digits and Enter into the focused `MTextField`.

## M3 guideline

One screen, one primary action, placed where the thumb is, with the status shown by more than color: an icon and a sentence as well. M3 asks for touch targets of at least 48 dp and for feedback on every action; it recommends the primary action be visually dominant and the rest quieter (source: https://m3.material.io/foundations/accessible-design/accessibility-basics; https://m3.material.io/components/buttons/guidelines). M3UI offers the 56 px button and the container color roles (`success-container`, `error-container`) that carry the result; since 1.11.0 also `warning-container`, so "already scanned" uses the warning role, and each state also has its own icon and wording (source: pkg:src/styles/theme.css:58-68; lib@cdd6293:CHANGELOG.md:683).

## Code

### Scan screen with a reader field, camera and last scans (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
// app/components/ScanStep.vue
interface Line { id: string, ean: string, name: string, location: string, needed: number, scanned: number }
type Outcome
  = | { kind: 'idle' }
    | { kind: 'ok' | 'wrong' | 'duplicate', message: string }

const props = defineProps<{ lines: Line[], blocked?: boolean }>()
const emit = defineEmits<{ scan: [line: Line], close: [] }>()

const field = useTemplateRef<{ focus: () => void }>('field')
const code = ref('')
const cameraOpen = ref(false)
const outcome = ref<Outcome>({ kind: 'idle' })
const recent = ref<{ id: number, text: string, ok: boolean }[]>([])
let counter = 0

const next = computed(() => props.lines.find(line => line.scanned < line.needed))
const total = computed(() => props.lines.reduce((sum, line) => sum + line.needed, 0))
const done = computed(() => props.lines.reduce((sum, line) => sum + Math.min(line.scanned, line.needed), 0))
const percent = computed(() => (total.value ? Math.round((done.value / total.value) * 100) : 0))

const palette = {
  ok: { icon: 'check_circle', box: 'bg-success-container text-on-success-container' },
  wrong: { icon: 'error', box: 'bg-error-container text-on-error-container' },
  duplicate: { icon: 'warning', box: 'bg-warning-container text-on-warning-container' }
} as const

function vibrate(pattern: number | number[]) {
  // API not available (iOS Safari) or blocked: the visual feedback remains.
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(pattern)
}

function handle(raw: string) {
  const value = raw.trim()
  if (!value || props.blocked) return
  const line = props.lines.find(item => item.ean === value)
  if (!line) {
    outcome.value = { kind: 'wrong', message: 'This code is not on this list' }
    vibrate([80, 60, 80])
  }
  else if (line.scanned >= line.needed) {
    outcome.value = { kind: 'duplicate', message: `${line.name}: complete, nothing more needed` }
    vibrate(120)
  }
  else {
    outcome.value = { kind: 'ok', message: line.name }
    vibrate(40)
    emit('scan', line)
  }
  recent.value = [{ id: ++counter, text: value, ok: outcome.value.kind === 'ok' }, ...recent.value].slice(0, 5)
  code.value = ''
  // Focus returns to the field: the next scan from the reader lands immediately.
  nextTick(() => field.value?.focus())
}

function onCamera(value: string) {
  cameraOpen.value = false
  handle(value)
}

onMounted(() => field.value?.focus())
</script>

<template>
  <div class="mx-auto flex min-h-dvh max-w-xl flex-col">
    <MTopAppBar title="Picking" navigation-icon="arrow_back" navigation-label="Back" @navigation="emit('close')" />

    <div class="flex flex-1 flex-col gap-4 p-4">
      <MProgressBar :value="percent" :label="`Picked ${done} of ${total}`" />

      <MCard v-if="next" variant="filled" class="p-4">
        <p class="text-label-large text-on-surface-variant">Scan now</p>
        <p class="text-headline-small text-on-surface">{{ next.name }}</p>
        <p class="text-title-medium text-on-surface-variant">{{ next.location }} · {{ next.needed - next.scanned }} pcs missing</p>
      </MCard>
      <p v-else class="text-title-large text-on-surface">All picked</p>

      <!-- Last scan result: icon and sentence, not color alone. Errors use role="alert", others role="status". -->
      <div
        v-if="outcome.kind !== 'idle'"
        :role="outcome.kind === 'wrong' ? 'alert' : 'status'"
        class="flex items-center gap-3 rounded-lg p-4"
        :class="palette[outcome.kind].box"
      >
        <MIcon :name="palette[outcome.kind].icon" :size="40" :filled="true" />
        <p class="text-title-large">{{ outcome.message }}</p>
      </div>

      <MList v-if="recent.length" :dense="true">
        <MListItem
          v-for="item in recent"
          :key="item.id"
          :icon="item.ok ? 'check' : 'close'"
          :title="item.text"
        />
      </MList>
    </div>

    <!-- Thumb zone: field and main action at the bottom edge, with margin for the system bar. -->
    <div class="sticky bottom-0 flex flex-col gap-3 border-t border-outline-variant bg-surface p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <MTextField
        ref="field"
        v-model="code"
        label="Code from the scanner or typed"
        variant="outlined"
        :disabled="blocked"
        autocomplete="off"
        @keydown.enter="handle(code)"
      />
      <MButton size="md" icon="photo_camera" class="w-full" :disabled="blocked" @click="cameraOpen = true">
        Scan with the camera
      </MButton>
    </div>

    <MBottomSheet v-model="cameraOpen" title="Scan with the camera" max-height="92vh">
      <MQRScanner v-if="cameraOpen" autostart once :formats="['ean_13', 'ean_8', 'code_128', 'qr_code']" @detect="onCamera($event.rawValue)" />
    </MBottomSheet>
  </div>
</template>
```

### Keeping the soft keyboard away on a phone (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
// The field is used by the reader: on a phone the on-screen keyboard must not open on focus.
// Since 1.11.0 these attributes reach the <input> directly.
const field = useTemplateRef<{ focus: () => void }>('field')
const code = defineModel<string>({ default: '' })
const manual = ref(false)

// “Type manually” button: restores the keyboard only on demand.
function typeByHand() {
  manual.value = true
  nextTick(() => field.value?.focus())
}
</script>

<template>
  <div class="flex gap-2">
    <MTextField
      ref="field"
      v-model="code"
      label="Code"
      variant="outlined"
      autocomplete="off"
      :inputmode="manual ? 'text' : 'none'"
      autocapitalize="off"
      autocorrect="off"
      enterkeyhint="go"
      aria-label="Code from the scanner or typed"
      class="min-w-0 flex-1"
    />
    <MIconButton icon="keyboard" label="Type manually" size="md" variant="tonal" @click="typeByHand" />
  </div>
</template>
```

### Plain Vue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MTextField } from '@m3ui-vue/m3ui-vue'

const code = ref('')
const emit = defineEmits<{ scan: [code: string] }>()

function submit() {
  if (!code.value.trim()) return
  emit('scan', code.value.trim())
  code.value = ''
}
</script>

<template>
  <div class="flex flex-col gap-3 p-4">
    <MTextField v-model="code" label="Code" variant="outlined" @keydown.enter="submit" />
    <MButton size="md" class="w-full" @click="submit">Approve</MButton>
  </div>
</template>
```

## Phone

Put what to do next at the top (card with the item and the place), the answer in the middle, the field and the large button at the bottom where the thumb rests. All text of the answer is at least `text-title-large`; the icon is 40 px. Use `100dvh` (`min-h-dvh`), not `100vh`, so the bar of the browser does not hide the bottom controls, and add the safe-area inset under the buttons (the library's sheet does the same for the top, source: pkg:src/components/MBottomSheet.vue:142-146). A vibration pattern distinguishes the three outcomes without looking: one short for right, two for wrong, one longer for already done. Vibration is not available in iOS Safari; the visual answer always stays.

## Wide window

On a tablet (600 px and up) put the list of lines in a second column and keep the scan block in the first, as `list-detail-adaptive` does; the scan column must keep the same bottom action. Do not enlarge the buttons beyond `md`: `lg` and `xl` (96 and 136 px) are for hero actions, not for an app used all day. For a hardware reader on a desktop or a docked tablet, the field with focus is the whole interface; a visible line "Waiting for a scan" tells the person the screen is ready.

## Pitfalls

- A hardware reader types into whatever has focus. Since 1.11.0 `MDialog` and the sheets move focus into themselves and return it to the opener on close, so a scan cannot land in the field behind an open dialog; but when the sheet or dialog was opened by code (not by the field), focus returns to whatever had it, so after the result call `nextTick` then `focus()` on the field (source: pkg:src/composables/_useFocusTrap.ts:3-12). Disable the field (`blocked`) while a dialog or the sheet is open.
- Since 1.11.0 `MTextField` passes `inputmode`, `enterkeyhint`, `autocapitalize` and `aria-label` to its `<input>` as plain attributes (the second example), and `placeholder` is a prop shown while focused. A label is still required (source: pkg:src/composables/_splitAttrs.ts:3-11; lib@cdd6293:CHANGELOG.md:702).
- `@keydown.enter` on `MTextField` works because the event bubbles to the component's root element; it is not a declared event of the component (inferred from source: pkg:src/components/MTextField.vue:156; pkg:src/components/MTextField.vue:288-307).
- `MAlert` has no `role`; for a result that must be announced use your own `role="alert"` (errors) or `role="status"` (the rest), as above (inferred from source: pkg:src/components/MAlert.vue:70-82).
- Use the `warning` role (since 1.11.0) for "already scanned", not a literal color in the template; color alone is not enough, so keep the icon and the sentence (source: pkg:src/styles/theme.css:58-68).
- `MBottomSheet` with `fullHeight` is deprecated; use `max-height="92vh"`. The sheet is for the camera view only; a sheet inside a sheet is hard to close on a phone.
- The result box is one element whose `role` flips between `alert` and `status` and whose text changes. A live region is announced reliably when it is inserted, not when its role changes, and two identical wrong scans in a row produce the same text and no new announcement. Add `:key="counter"` (a number you increase on every scan) to the result box so each scan inserts a fresh element.
- `MDialog` and `MBottomSheet` render their content through `Teleport to="body"`, and `MDialog` renders it on the first render when `modelValue` starts as `true`. For a scan screen that opens a confirmation dialog on load (for example a "resume session" prompt), set the flag in `onMounted` so the server HTML and the first client render match (source: pkg:src/components/MDialog.vue:189-251; pkg:src/components/MBottomSheet.vue:361).
- A camera stream sees the same code on every frame. `MQRScanner` already ignores a repeated code for 2 seconds and `once` closes the reading after the first, as above; with your own video reader count one reading once yourself, or one product becomes five pieces (source: pkg:src/components/MQRScanner.vue:2-7).
- `MQRScanner` has no torch control; in a dark warehouse aisle rely on the hardware reader or typed code, or build your own camera view with `getUserMedia` and the `torch` track constraint.
- Do not rely on sound alone in a warehouse; it is often too loud to hear. Sound and vibration are options, the visual answer is not.
