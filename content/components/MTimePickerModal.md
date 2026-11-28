---
name: MTimePickerModal
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Time pickers"
  url: "https://m3.material.io/components/time-pickers/overview"
  expressive: true
since: "0.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTimePickerModal }
related: [MTimePicker, MTimeScroll, MDatePickerModal, MDialog]
keywords: [time picker modal, clock dial, scroll time picker, keyboard time input, am pm, zegar modalny, wybór godziny, tarcza zegara]
sources:
  - "pkg:src/components/MTimePickerModal.vue:17-42"
  - "pkg:src/components/MTimePickerModal.vue:44-293"
  - "pkg:src/components/MTimePickerModal.vue:296-496"
  - "pkg:src/components/MTimePicker.vue:35"
  - "pkg:src/components/MTimeScroll.vue:14-78"
  - "pkg:src/components/MScrollField.vue:257-260"
  - "pkg:src/components/MDialog.vue:51-67"
  - "pkg:src/composables/useLocale.ts:671-677"
  - "pkg:src/__tests__/MTimePickerModal.test.ts:23-52"
  - "pkg:src/__tests__/pickerModals.test.ts:20-66"
  - "pkg:src/__tests__/pickerModals.test.ts:114-127"
  - "pkg:src/__tests__/ssr.test.ts:54-82"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:429-430"
  - "lib@9a05736:CHANGELOG.md:527"
  - "lib@9a05736:CHANGELOG.md:538"
  - "lib@9a05736:CHANGELOG.md:834"
  - "lib@9a05736:CHANGELOG.md:1152"
  - "docs@51b7fdc:src/pages/components/inputs/MTimePickerModal.vue"
  - "https://m3.material.io/components/time-pickers/overview"
verified: { by: "B1", at: "2026-11-27", method: "source-read" }
---

## Summary

A centered modal time picker built on `MDialog` (`bare`), offering an interactive 12h/24h clock dial or M3 Expressive `MTimeScroll` wheels (`mode="scroll"`), plus a keyboard input toggle and Cancel/OK confirmation (source: pkg:src/components/MTimePickerModal.vue:1-9; pkg:src/components/MTimePickerModal.vue:296-496).

## Usage

### When to use

- Picking a time in a centered dialog where the user should review and confirm before updating `modelValue` (source: pkg:src/components/MTimePickerModal.vue:278-287).
- When 12-hour AM/PM selection, a clock dial, M3 Expressive scroll wheels (`mode="scroll"`), or direct keyboard entry is required (source: pkg:src/components/MTimePickerModal.vue:22-36; pkg:src/__tests__/MTimePickerModal.test.ts:30-51).

### When not to use

- Compact inline form fields with a dropdown grid: use `MTimePicker`.
- Embedding scroll wheels directly inside a form or custom sheet without a dialog wrapper: use `MTimeScroll`.
- M3 guidance: https://m3.material.io/components/time-pickers/overview

## Anatomy and variants

- Built on `MDialog` (`MDialog.bare`, max width 328px), inheriting scrim click dismissal, Escape stack, and body scroll lock (source: pkg:src/components/MTimePickerModal.vue:296-297; pkg:src/__tests__/pickerModals.test.ts:20-66).
- `mode="dial"` (default): two `h-20 min-w-[96px]` hour/minute display buttons (`bg-primary-container` on active step), an optional vertical AM/PM toggle when `!use24h`, and a `256×256` SVG-backed clock face with an outer ring (`12, 1..11`) and, when `use24h` is true, an inner ring (`00, 13..23`) (source: pkg:src/components/MTimePickerModal.vue:78-125; pkg:src/components/MTimePickerModal.vue:305-428).
- `mode="scroll"`: embeds `<MTimeScroll>` with `use24h` and `minuteStep` (source: pkg:src/components/MTimePickerModal.vue:431-433; pkg:src/__tests__/MTimePickerModal.test.ts:30-39).
- Keyboard input mode (toggled from the footer `MIconButton`): two `96×80` numeric text inputs (max length 2) plus the AM/PM toggle when `!use24h` (source: pkg:src/components/MTimePickerModal.vue:248-273; pkg:src/components/MTimePickerModal.vue:436-481).
- Footer: mode-toggle `MIconButton` (`keyboard` vs `schedule` or `swipe_vertical`), `Cancel`, and `OK` text buttons (source: pkg:src/components/MTimePickerModal.vue:224-245; pkg:src/components/MTimePickerModal.vue:484-494).

## Behavior

- **Opening and draft sync**: when `show` becomes `true`, the parser reads `modelValue` (defaulting to `12:00`), sets the AM/PM period when `!use24h`, resets the step to `'hour'`, and resets the active input mode to `props.mode`; in `'scroll'` mode, the starting minute floors to the nearest multiple of `minuteStep` (source: pkg:src/components/MTimePickerModal.vue:55-75; pkg:src/__tests__/MTimePickerModal.test.ts:31-35).
- **Dial pointer and click interaction**: dragging with mouse or touch calculates angle and radius (`dist < 0.6` selects the `00`/`13..23` inner ring in 24h hour step) and snaps minutes to `minuteStep`; releasing pointer/touch or clicking an hour button advances the step from `'hour'` to `'minute'` (source: pkg:src/components/MTimePickerModal.vue:128-202).
- **Localized AM/PM labels**: day-period button labels come from `Intl.DateTimeFormat(locale.lang, { hour: 'numeric', hour12: true })` (source: pkg:src/components/MTimePickerModal.vue:228-239; pkg:src/__tests__/pickerModals.test.ts:114-127).
- **Keyboard clamping and confirmation**: blurring an input or clicking `OK` in input mode clamps hours (`0..23` or `1..12`) and minutes (`0..59`, rounded to `minuteStep`); `OK` emits 24-hour `HH:MM` and closes the dialog (source: pkg:src/components/MTimePickerModal.vue:258-287).

## Styling

- Uses `MDialog`'s `surface-container-high` dialog surface (max width 328px), `surface-container-highest` for the clock face and inactive digit boxes, `primary` for the clock hand/thumb, `primary-container` for the active digit box, and `tertiary-container` for the active AM/PM segment (source: pkg:src/components/MTimePickerModal.vue:297-481).

## Accessibility

- Exposes `role="dialog"`, `aria-modal="true"`, and `aria-label` from `title || locale.selectTime` via `MDialog` (source: pkg:src/components/MTimePickerModal.vue:297; pkg:src/__tests__/pickerModals.test.ts:27-35).
- The footer toggle `MIconButton` uses localized labels (`timeToggleKeyboard`, `timeToggleDial`, `timeToggleScroll`) (source: pkg:src/components/MTimePickerModal.vue:241-245; pkg:src/composables/useLocale.ts:675-677; lib@9a05736:CHANGELOG.md:538).
- Gaps: the clock dial surface is mouse/touch only, individual dial buttons and the two keyboard `<input>` elements have no `aria-label` attributes, and the AM/PM buttons are plain `<button>`s without `aria-pressed` or `role="radio"` (inferred from source: pkg:src/components/MTimePickerModal.vue:337-480).

## SSR / Nuxt

- Auto-imported as `<MTimePickerModal>` in Nuxt. Passes SSR tests both closed and open (`show: true`) (source: pkg:src/__tests__/ssr.test.ts:54-82).
- When `mode="scroll"`, the embedded `MTimeScroll` mounts its spring-driven `MScrollField` wheels on the client (source: pkg:src/components/MTimePickerModal.vue:431-433; pkg:src/components/MScrollField.vue:257-260).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MTimePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const time = ref<string | null>(null)
</script>

<template>
  <MButton @click="show = true">{{ time ?? 'Wybierz godzinę' }}</MButton>
  <MTimePickerModal v-model="time" v-model:show="show" />
</template>
```

### Typical: 24-hour clock dial with 15-minute step

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MTimePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const shiftStart = ref<string | null>('06:00')
</script>

<template>
  <MButton variant="tonal" icon="schedule" @click="show = true">
    Początek zmiany: {{ shiftStart }}
  </MButton>
  <MTimePickerModal
    v-model="shiftStart"
    v-model:show="show"
    title="Godzina rozpoczęcia"
    use24h
    :minute-step="15"
  />
</template>
```

### Advanced: M3 Expressive scroll mode with toggleable format

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MSegmentedButton, MTimePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const time = ref<string | null>('14:30')
const mode = ref<'dial' | 'scroll'>('scroll')
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <MSegmentedButton
      v-model="mode"
      :options="[
        { value: 'scroll', label: 'Rolka' },
        { value: 'dial', label: 'Tarcza' },
      ]"
    />
    <MButton variant="outlined" icon="alarm" @click="show = true">
      Alarm: {{ time }}
    </MButton>
  </div>
  <MTimePickerModal
    v-model="time"
    v-model:show="show"
    title="Ustaw alarm"
    :mode="mode"
    use24h
    :minute-step="5"
  />
</template>
```

### Scenario: setting dispatch cutoff on mobile in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = ref(false)
const cutoff = ref<string | null>('15:30')
</script>

<template>
  <MButton size="md" icon="local_shipping" @click="open = true">
    Odcięcie kuriera: {{ cutoff }}
  </MButton>
  <MTimePickerModal
    v-model="cutoff"
    v-model:show="open"
    title="Godzina odcięcia"
    mode="scroll"
    use24h
    :minute-step="5"
  />
</template>
```

## Pitfalls

- `use24h` defaults to `false` (12-hour AM/PM), unlike `MTimePicker` where `use24h` defaults to `true` (source: pkg:src/components/MTimePickerModal.vue:33; pkg:src/components/MTimePicker.vue:35).
- In `dial` mode, the visible minute labels around the clock face are always fixed at 5-minute marks (`00, 05, ..., 55`); non-5 `minuteStep` values (like `1` or `10`) only apply when dragging on the dial or clamping keyboard input (source: pkg:src/components/MTimePickerModal.vue:106-112; pkg:src/components/MTimePickerModal.vue:150-154; pkg:src/components/MTimePickerModal.vue:407-425).
- Draft state initializes inside `watch(() => props.show)` without `{ immediate: true }`, so mounting with `show` already `true` starts from the fallback `12:00` until `show` toggles (inferred from source: pkg:src/components/MTimePickerModal.vue:61-75).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MTimePickerModal.vue; site: https://m3ui.dev/components/inputs/mtimepickermodal.
