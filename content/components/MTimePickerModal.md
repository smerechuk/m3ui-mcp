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
  - "pkg:src/components/MTimePicker.vue:36"
  - "pkg:src/components/MTimeScroll.vue:14-78"
  - "pkg:src/components/MScrollField.vue:260-263"
  - "pkg:src/components/MDialog.vue:51-67"
  - "pkg:src/composables/useLocale.ts:697-703"
  - "pkg:src/__tests__/MTimePickerModal.test.ts:23-52"
  - "pkg:src/__tests__/pickerModals.test.ts:20-66"
  - "pkg:src/__tests__/pickerModals.test.ts:114-127"
  - "pkg:src/__tests__/ssr.test.ts:54-82"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:572-573"
  - "lib@63e26b0:CHANGELOG.md:670"
  - "lib@63e26b0:CHANGELOG.md:681"
  - "lib@63e26b0:CHANGELOG.md:977"
  - "lib@63e26b0:CHANGELOG.md:1295"
  - "docs@a6d865f:src/pages/components/inputs/MTimePickerModal.vue"
  - "https://m3.material.io/components/time-pickers/overview"
  - "https://nuxt.com/docs/4.x/api/components/teleports"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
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
- The footer toggle `MIconButton` uses localized labels (`timeToggleKeyboard`, `timeToggleDial`, `timeToggleScroll`) (source: pkg:src/components/MTimePickerModal.vue:241-245; pkg:src/composables/useLocale.ts:701-703; lib@63e26b0:CHANGELOG.md:681).
- Gaps: the clock dial surface is mouse/touch only (pointer handlers on the dial; the number buttons are focusable and named by their number, but there is no arrow-key handling), the two keyboard `<input>` elements have no `aria-label` and no `<label>`, and the AM/PM buttons are plain `<button>`s without `aria-pressed` or `role="radio"` (source: pkg:src/components/MTimePickerModal.vue:366-426; pkg:src/components/MTimePickerModal.vue:437-480).
- Neither `MDialog` nor the picker moves focus into the dialog on open or restores it on close (no focus code in `MDialog`); the keyboard-input mode does not autofocus its hour input (source: pkg:src/components/MDialog.vue:112-134; pkg:src/components/MTimePickerModal.vue:50-51).

## SSR / Nuxt

- Auto-imported as `<MTimePickerModal>` in Nuxt. Passes SSR tests both closed and open (`show: true`) (source: pkg:src/__tests__/ssr.test.ts:54-82).
- **Hydration risk checked: none from the clock.** Setup never reads `Date.now()`; the only `Date` use builds fixed dates for the AM/PM labels (`new Date(2000, 0, 1, h)`) and the dial geometry is pure math, so the open markup is deterministic. `MDialog` renders its content only with v-if="modelValue" inside `<Teleport to="body">`, so a closed picker adds nothing to the page (source: pkg:src/components/MTimePickerModal.vue:228-239; pkg:src/components/MTimePickerModal.vue:77-125; pkg:src/components/MDialog.vue:142-147). Only the AM/PM label text can differ if the server's ICU data formats `dayPeriod` differently from the browser (inferred from source: pkg:src/components/MTimePickerModal.vue:228-239).
- Teleported content is not part of the app's own markup, so open the dialog from a click or `onMounted` rather than with `show` initially `true` during SSR (source: pkg:src/components/MDialog.vue:141-147).
- When `mode="scroll"`, the embedded `MTimeScroll` mounts its spring-driven `MScrollField` wheels on the client (source: pkg:src/components/MTimePickerModal.vue:431-433; pkg:src/components/MScrollField.vue:260-263).

- **Nuxt and `Teleport to="body"`**: Nuxt documents SSR support for teleports to the #teleports target only, and expects `<ClientOnly>` for other targets such as `body` (source: https://nuxt.com/docs/4.x/api/components/teleports). While the teleported part is closed (v-if) there is nothing to hydrate, but if a hydration warning ever names the teleport (for example after opening it before hydration finishes), wrap the component in `<ClientOnly>`.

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

- `use24h` defaults to `false` (12-hour AM/PM), unlike `MTimePicker` where `use24h` defaults to `true` (source: pkg:src/components/MTimePickerModal.vue:33; pkg:src/components/MTimePicker.vue:36).
- In `dial` mode, the visible minute labels around the clock face are always fixed at 5-minute marks (`00, 05, ..., 55`); non-5 `minuteStep` values (like `1` or `10`) only apply when dragging on the dial or clamping keyboard input (source: pkg:src/components/MTimePickerModal.vue:106-112; pkg:src/components/MTimePickerModal.vue:150-154; pkg:src/components/MTimePickerModal.vue:407-425).
- Draft state initializes inside `watch(() => props.show)` without `{ immediate: true }`, so mounting with `show` already `true` ignores `modelValue` and shows hour 12 with the `AM` period; in 12-hour mode OK then emits `00:00`, not `12:00` (source: pkg:src/components/MTimePickerModal.vue:46-48; pkg:src/components/MTimePickerModal.vue:61-75; pkg:src/components/MTimePickerModal.vue:280-285).
- `OK` is always enabled. With `modelValue` `null` the dialog opens on 12:00 (`PM` in 12-hour mode) and OK emits `12:00` even if nothing was touched; there is no way to confirm "no time" (source: pkg:src/components/MTimePickerModal.vue:55-69; pkg:src/components/MTimePickerModal.vue:492).
- Keyboard input rounds minutes to `minuteStep` and does not carry into the hour: with the default step 5, `58` becomes `00` of the same hour (source: pkg:src/components/MTimePickerModal.vue:266-268).
- In 12-hour keyboard input the hour is clamped to 1..12 and `0` becomes `1`; use the AM/PM toggle for `00:xx` (source: pkg:src/components/MTimePickerModal.vue:261-265).
- `mode` is read when the dialog opens (and by the footer toggle); changing it while the dialog is open does not switch the view (source: pkg:src/components/MTimePickerModal.vue:73; pkg:src/components/MTimePickerModal.vue:488).
- In `dial` mode the opening minute is kept as is (a `14:32` value shows 32 on the hand even with `minuteStep` 5), while `scroll` mode floors it to a multiple of the step (source: pkg:src/components/MTimePickerModal.vue:70-71).
- The dial is a fixed `h-[256px] w-[256px]` inside `px-6` padding, and the dialog box is at most 328px wide but never wider than the viewport minus `p-4`, so on a 320px screen the content (240px) is narrower than the dial and the bare body scrolls horizontally; the two 96px keyboard inputs plus the AM/PM toggle are wider still (inferred from source: pkg:src/components/MTimePickerModal.vue:297-298; pkg:src/components/MTimePickerModal.vue:368; pkg:src/components/MTimePickerModal.vue:436-442; pkg:src/components/MDialog.vue:148-163).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MTimePickerModal.vue; site: https://m3ui.dev/components/inputs/mtimepickermodal.
