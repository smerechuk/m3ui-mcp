---
id: mobile-scan-screen
title: "Scan screen for a phone: large targets, one main action, clear feedback"
titlePl: "Ekran skanowania na telefonie: duże cele dotykowe, jedno główne działanie, wyraźna informacja zwrotna"
devices: [phone, tablet]
components: [MTopAppBar, MCard, MIcon, MProgressBar, MTextField, MButton, MBottomSheet, MList, MListItem]
composables: [useWindowSizeClass]
guidelines: [accessibility, interaction-states, layout-adaptive]
packio: true
keywords: [scan, scanner, barcode, ean, warehouse, picking, touch targets, gloves, feedback, haptic, hardware scanner, camera, skan, skaner, kod kreskowy, magazyn, zbieranie, rękawice, informacja zwrotna, czytnik]
sources:
  - "https://m3.material.io/foundations/designing/structure"
  - "https://m3.material.io/foundations/accessible-design/accessibility-basics"
  - "https://m3.material.io/components/buttons/guidelines"
  - "pkg:src/components/MTopAppBar.vue:34-60"
  - "pkg:src/components/MIcon.vue:1-27"
  - "pkg:src/components/MButton.vue:36-47"
  - "pkg:src/components/MButton.vue:136-146"
  - "pkg:src/components/MTextField.vue:140-160"
  - "pkg:src/components/MBottomSheet.vue:24-32"
  - "pkg:src/components/MBottomSheet.vue:51-55"
  - "pkg:src/components/MProgressBar.vue:214-222"
  - "pkg:src/components/MAlert.vue:70-82"
  - "pkg:src/styles/theme.css:51-52"
  - "pkg:src/styles/theme.css:254-255"
  - "packio:app/composables/useHardwareScanner.ts:1-12"
  - "packio:app/components/scan/ScanCodeInput.vue:1-30"
  - "packio:app/components/scan/CameraScanner.vue:94-100"
verified:
  by: "B8"
  at: "2026-11-27"
  method: source-read
---

## When

Use it for every step where a picker or packer confirms a thing by reading its code: a product at a location, a basket label, a parcel. The screen has one job, shows what to scan next, takes the code from a hardware reader, from the camera or typed by hand, and answers within a glance: right, wrong, already done.

Do not use it as a general list screen. If the person must also browse many items, keep the list on its own screen (`list-search-empty-state`) and open this one for the confirmation.

## Components

- `MTopAppBar` (`variant: 'small'`): the title and a back arrow; set `navigation-label` (source: pkg:src/components/MTopAppBar.vue:34-60).
- `MCard` (`variant: 'filled'`): the "scan this now" block; a plain `div` with container tokens for the result block.
- `MIcon`: result icons; decorative by default, so the text carries the meaning (source: pkg:src/components/MIcon.vue:1-27).
- `MProgressBar` (`value`, `label`): "3 of 12"; it renders `role="progressbar"` with `aria-valuenow` (source: pkg:src/components/MProgressBar.vue:214-222).
- `MTextField`: the field a hardware reader types into and the manual fallback. Its element and `focus()` are exposed (`inputEl`, `focus`, `select`) (source: pkg:src/components/MTextField.vue:151-160).
- `MButton` with `size="md"` (56 px, `text-title-medium`): the only large action; the sizes are `xs` 32, `sm` 40, `md` 56, `lg` 96, `xl` 136 px, and the default `sm` is below a 44 px glove target (source: pkg:src/components/MButton.vue:36-47; pkg:src/components/MButton.vue:136-146).
- `MBottomSheet` with `max-height="92vh"`: hosts the camera view; `fullHeight` is deprecated in favour of `max-height` (source: pkg:src/components/MBottomSheet.vue:24-32).
- `MList` and `MListItem`: the last few scans.
- The reader itself is not in M3UI: `MQRCode` and `MBarcode` draw codes, they do not read them. Reading is a keyboard wedge (the reader types the digits and Enter), `BarcodeDetector` or a library on a video stream (see the `camera-scan` recipe).

## M3 guideline

One screen, one primary action, placed where the thumb is, with the status shown by more than color: an icon and a sentence as well. M3 asks for touch targets of at least 48 dp and for feedback on every action; it recommends the primary action be visually dominant and the rest quieter (source: https://m3.material.io/foundations/accessible-design/accessibility-basics; https://m3.material.io/components/buttons/guidelines). M3UI offers the 56 px button and the container color roles (`success-container`, `error-container`) that carry the result; it has no warning role (see gaps.md, section "Brak koloru ostrzeżenia"), so "already scanned" uses `tertiary-container`, and each state also has its own icon and wording.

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
  duplicate: { icon: 'info', box: 'bg-tertiary-container text-on-tertiary-container' }
} as const

function vibrate(pattern: number | number[]) {
  // Brak API (iOS Safari) albo zablokowane: informacja wizualna zostaje.
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(pattern)
}

function handle(raw: string) {
  const value = raw.trim()
  if (!value || props.blocked) return
  const line = props.lines.find(item => item.ean === value)
  if (!line) {
    outcome.value = { kind: 'wrong', message: 'Tego kodu nie ma na tej liście' }
    vibrate([80, 60, 80])
  }
  else if (line.scanned >= line.needed) {
    outcome.value = { kind: 'duplicate', message: `${line.name}: komplet, nic więcej nie trzeba` }
    vibrate(120)
  }
  else {
    outcome.value = { kind: 'ok', message: line.name }
    vibrate(40)
    emit('scan', line)
  }
  recent.value = [{ id: ++counter, text: value, ok: outcome.value.kind === 'ok' }, ...recent.value].slice(0, 5)
  code.value = ''
  // Fokus wraca do pola: kolejny skan z czytnika trafia od razu.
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
    <MTopAppBar title="Zbieranie" navigation-icon="arrow_back" navigation-label="Wstecz" @navigation="emit('close')" />

    <div class="flex flex-1 flex-col gap-4 p-4">
      <MProgressBar :value="percent" :label="`Zebrano ${done} z ${total}`" />

      <MCard v-if="next" variant="filled" class="p-4">
        <p class="text-label-large text-on-surface-variant">Zeskanuj teraz</p>
        <p class="text-headline-small text-on-surface">{{ next.name }}</p>
        <p class="text-title-medium text-on-surface-variant">{{ next.location }} · brakuje {{ next.needed - next.scanned }} szt.</p>
      </MCard>
      <p v-else class="text-title-large text-on-surface">Wszystko zebrane</p>

      <!-- Wynik ostatniego skanu: ikona i zdanie, nie sam kolor. Błąd jako alert, reszta jako status. -->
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

    <!-- Strefa kciuka: pole i główne działanie przy dolnej krawędzi, z marginesem na pasek systemowy. -->
    <div class="sticky bottom-0 flex flex-col gap-3 border-t border-outline-variant bg-surface p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <MTextField
        ref="field"
        v-model="code"
        label="Kod z czytnika lub wpisany"
        variant="outlined"
        :disabled="blocked"
        autocomplete="off"
        @keydown.enter="handle(code)"
      />
      <MButton size="md" icon="photo_camera" class="w-full" :disabled="blocked" @click="cameraOpen = true">
        Skanuj aparatem
      </MButton>
    </div>

    <MBottomSheet v-model="cameraOpen" title="Skanuj aparatem" max-height="92vh">
      <slot name="camera" :on-code="onCamera" />
    </MBottomSheet>
  </div>
</template>
```

### Keeping the soft keyboard away on a phone (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
// Pole służy czytnikowi, więc na telefonie klawiatura ekranowa nie ma się otwierać przy fokusie.
// MTextField nie przekazuje atrybutów do <input>: ustawiamy je na wystawionym elemencie (zob. gaps.md).
const field = useTemplateRef<{ inputEl: HTMLInputElement | null }>('field')
const code = defineModel<string>({ default: '' })

onMounted(() => {
  const input = field.value?.inputEl
  if (!input) return
  input.setAttribute('inputmode', 'none')
  input.setAttribute('autocapitalize', 'off')
  input.setAttribute('autocorrect', 'off')
  input.setAttribute('enterkeyhint', 'go')
  input.setAttribute('aria-label', 'Kod z czytnika lub wpisany')
})

// Przycisk „Wpisz ręcznie”: przywraca klawiaturę tylko na prośbę.
function typeByHand() {
  field.value?.inputEl?.setAttribute('inputmode', 'text')
  field.value?.inputEl?.focus()
}
</script>

<template>
  <div class="flex gap-2">
    <MTextField ref="field" v-model="code" label="Kod" variant="outlined" autocomplete="off" class="min-w-0 flex-1" />
    <MIconButton icon="keyboard" label="Wpisz ręcznie" size="md" variant="tonal" @click="typeByHand" />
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
    <MTextField v-model="code" label="Kod" variant="outlined" @keydown.enter="submit" />
    <MButton size="md" class="w-full" @click="submit">Zatwierdź</MButton>
  </div>
</template>
```

## Phone

Put what to do next at the top (card with the item and the place), the answer in the middle, the field and the large button at the bottom where the thumb rests. All text of the answer is at least `text-title-large`; the icon is 40 px. Use `100dvh` (`min-h-dvh`), not `100vh`, so the bar of the browser does not hide the bottom controls, and add the safe-area inset under the buttons (the library's sheet does the same for the top, source: pkg:src/components/MBottomSheet.vue:51-55). A vibration pattern distinguishes the three outcomes without looking: one short for right, two for wrong, one longer for already done. Vibration is not available in iOS Safari; the visual answer always stays.

## Wide window

On a tablet (600 px and up) put the list of lines in a second column and keep the scan block in the first, as `list-detail-adaptive` does; the scan column must keep the same bottom action. Do not enlarge the buttons beyond `md`: `lg` and `xl` (96 and 136 px) are for hero actions, not for an app used all day. For a hardware reader on a desktop or a docked tablet, the field with focus is the whole interface; a visible line "Czeka na skan" tells the person the screen is ready.

## Pitfalls

- A hardware reader types into whatever has focus. After the result, the camera sheet closing or a dialog, focus must return to the field (`nextTick` then `focus()`); `MDialog` does not manage focus, so a scan can land in a field behind it (see gaps.md, section "Fokus w oknach modalnych"). Disable the field (`blocked`) while a dialog or the sheet is open.
- `MTextField` does not pass `inputmode`, `enterkeyhint` or `aria-label` to its `<input>` and has no `placeholder` prop; the second example sets them on `inputEl` after mount (see gaps.md, section "Atrybuty pola tekstowego nie trafiają do inputu"). A label is required.
- `@keydown.enter` on `MTextField` works because the event bubbles to the component's root element; it is not a declared event of the component (inferred from source: pkg:src/components/MTextField.vue:140-160).
- `MAlert` has no `role`; for a result that must be announced use your own `role="alert"` (errors) or `role="status"` (the rest), as above (inferred from source: pkg:src/components/MAlert.vue:70-82).
- There is no warning color role. Do not invent one with a literal color in the template; use `tertiary-container` plus an icon and text, or add the token in `main.css` (see gaps.md).
- `MBottomSheet` with `fullHeight` is deprecated; use `max-height="92vh"`. The sheet is for the camera view only; a sheet inside a sheet is hard to close on a phone.
- A camera stream reports the same code on every frame. Count one reading once (ignore the same code for a second or two) or one product becomes five pieces; a reader or typed code needs no such guard.
- Do not rely on sound alone in a warehouse; it is often too loud to hear. Sound and vibration are options, the visual answer is not.
