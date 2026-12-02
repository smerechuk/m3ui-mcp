---
name: MTimeScroll
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.9.3"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MTimeScroll }
related: [MScrollField, MTimePickerModal, MTimePicker]
keywords: [time scroll, scroll wheel, time wheel, expressive time picker, am pm, hour minute wheel, rolka czasu, wybór godziny, pokrętło]
sources:
  - "pkg:src/components/MTimeScroll.vue:14-78"
  - "pkg:src/components/MTimeScroll.vue:80-161"
  - "pkg:src/components/MTimePickerModal.vue:431-433"
  - "pkg:src/components/MScrollField.vue:12-35"
  - "pkg:src/components/MScrollField.vue:260-263"
  - "pkg:src/composables/useLocale.ts:698-700"
  - "pkg:src/__tests__/MTimeScroll.test.ts:6-44"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md:568"
  - "lib@5999b7c:CHANGELOG.md:663-665"
  - "docs@b784151:src/pages/components/inputs/MTimeScroll.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

M3 Expressive's scrolling time picker (ported from Compose `TimeScroll`): two endless 120px `MScrollField` wheels for hours and minutes plus a spring-morphed AM/PM toggle in 12-hour mode, emitting 24-hour `HH:MM` live as the wheels turn (source: pkg:src/components/MTimeScroll.vue:1-8; pkg:src/components/MTimeScroll.vue:106-160).

## Usage

### When to use

- Touch-friendly inline time selection inside a sheet, card, or custom dialog where dragging hour and minute wheels feels natural and live `HH:MM` updates are wanted (source: pkg:src/components/MTimeScroll.vue:3-6; lib@5999b7c:CHANGELOG.md:663).
- Inside `MTimePickerModal` automatically when `MTimePickerModal.mode="scroll"` is passed (source: pkg:src/components/MTimePickerModal.vue:431-433).

### When not to use

- When an explicit Cancel/OK confirm step in a modal dialog is needed without building a wrapper: use `MTimePickerModal` with `MTimePickerModal.mode="scroll"`.
- Compact single-line form fields: use `MTimePicker`.
- Custom numeric or text wheels (dates, quantities, weights): use `MScrollField`.
- Material 3 documents `TimeScroll` only in Jetpack Compose M3 Expressive; there is no `m3.material.io` page for it.

## Anatomy and variants

- Inline flex row (`inline-flex items-start select-none`) with two `100×120` `MScrollField` wheels separated by a `:` colon (`display-large`), followed in 12-hour mode (`!use24h`) by a `120px`-tall column of two `56×56` AM/PM radio buttons (source: pkg:src/components/MTimeScroll.vue:107-159).
- `use24h` (`false` default): `false` renders a 12-hour wheel (`01`–`12`, with `12` at index 11) and the AM/PM toggle; `true` renders a 24-hour wheel (`00`–`23`) and hides the toggle (source: pkg:src/components/MTimeScroll.vue:53-78; pkg:src/__tests__/MTimeScroll.test.ts:7-34).
- `minuteStep` (`1` default, clamped internally to `1`–`30`): formats minutes as multiples of `step`, showing `Math.ceil(60 / step)` items on the minute wheel (source: pkg:src/components/MTimeScroll.vue:38; pkg:src/components/MTimeScroll.vue:78; pkg:src/components/MTimeScroll.vue:125).

## Behavior

- **Parsing and null handling**: `modelValue` is 24-hour `HH:MM` or `null`; `null` displays as `00:00` (`12:00 AM` in 12-hour mode, `00:00` in 24-hour mode) and out-of-range numbers clamp to `0..23` and `0..59` (source: pkg:src/components/MTimeScroll.vue:15-16; pkg:src/components/MTimeScroll.vue:33-36). Minutes floor to the nearest lower multiple of `step` (`Math.floor(m / step) * step`) (source: pkg:src/components/MTimeScroll.vue:42-46; pkg:src/__tests__/MTimeScroll.test.ts:36-43).
- **Live emission**: turning the hour wheel, turning the minute wheel, or switching AM/PM emits `update:modelValue` with a 24-hour `HH:MM` string whenever it differs from `props.modelValue` (source: pkg:src/components/MTimeScroll.vue:57-74).
- **Preserving period**: in 12-hour mode, turning the hour wheel keeps the current AM/PM state, and clicking AM or PM shifts `hour` by `±12` (source: pkg:src/components/MTimeScroll.vue:64-74; pkg:src/__tests__/MTimeScroll.test.ts:16-26).
- **Expressive period morph**: AM/PM buttons animate border-radius with a `FAST_SPATIAL` spring (`useSpring`) between a circle (`28px`) and a `12px` rounded square when selected or pressed (source: pkg:src/components/MTimeScroll.vue:94-103).

## Styling

- Each `MScrollField` uses its built-in spring-animated typography and `surface-container-lowest` box (`w-[100px]`, `height: 120`) (source: pkg:src/components/MTimeScroll.vue:108-132; pkg:src/components/MScrollField.vue:78-93).
- The active AM/PM button uses `bg-primary-container font-bold text-on-primary-container`; the inactive one uses `bg-surface-container-lowest text-on-surface-variant`, with 8%/10% hover/active state-layer overlays (12% active before 1.10.0) (source: pkg:src/components/MTimeScroll.vue:147-150).
- `disabled` dims the separator and AM/PM buttons (`opacity-38`) and disables both wheels (source: pkg:src/components/MTimeScroll.vue:114-146).

## Accessibility

- Hour and minute `MScrollField` wheels receive accessible labels `locale.timeHourSelection` and `locale.timeMinuteSelection` (`role="slider"` with `aria-valuetext` inside `MScrollField`) (source: pkg:src/components/MTimeScroll.vue:113; pkg:src/components/MTimeScroll.vue:128; pkg:src/composables/useLocale.ts:698-699).
- The AM/PM toggle is a `role="radiogroup"` (`aria-label` from `locale.timePeriodToggle`) containing two `role="radio"` buttons with `aria-checked`, labeled via `Intl.DateTimeFormat(locale.lang, { hour: 'numeric', hour12: true })` (source: pkg:src/components/MTimeScroll.vue:81-92; pkg:src/components/MTimeScroll.vue:133-159; pkg:src/composables/useLocale.ts:700).
- Root sets `aria-disabled` when `disabled` is true (source: pkg:src/components/MTimeScroll.vue:107).
- Each wheel is a `role="slider"` that handles only ArrowUp and ArrowDown (one item per press, wrapping), the mouse wheel and drag; there is no Home/End/PageUp/PageDown or Left/Right handling. The wheel calls `preventDefault()` on `wheel` events and sets `touch-none`, so the page does not scroll while the pointer or a finger is on a wheel (source: pkg:src/components/MScrollField.vue:242-258; pkg:src/components/MScrollField.vue:282-290).

## SSR / Nuxt

- Auto-imported as `<MTimeScroll>` in Nuxt and renders without error in Node SSR (source: pkg:src/__tests__/ssr.test.ts:65-77).
- **Hydration**: not a mismatch risk. Setup is deterministic (no `Date`, `Math.random` or browser globals; `Intl` only formats fixed dates for the AM/PM labels), and the wheel items get their `translateY` from `style.transform` set by JavaScript in `onMounted`, which is not part of the rendered vnode style, so server and client markup agree (source: pkg:src/components/MTimeScroll.vue:33-47; pkg:src/components/MTimeScroll.vue:81-92; pkg:src/components/MScrollField.vue:78-83; pkg:src/components/MScrollField.vue:260-263).
- **First paint**: until mount the 7 item rows of each wheel (`absolute inset-x-0 top-0`, no transform yet) all sit on top of each other at the top edge, so the server-rendered HTML shows overlapped digits and an unrounded AM/PM pair for a moment (inferred from source: pkg:src/components/MScrollField.vue:59-66; pkg:src/components/MScrollField.vue:301-311).
- Because the inner `MScrollField` wheels position items with `style.transform` after mount and the AM/PM pill spring applies `borderRadius` on the client, wrap in `<ClientOnly>` in Nuxt if avoiding unpositioned first-paint frames matters (inferred from source: pkg:src/components/MTimeScroll.vue:99-103; pkg:src/components/MScrollField.vue:260-263).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTimeScroll } from '@m3ui-vue/m3ui-vue'

const time = ref<string | null>('09:30')
</script>

<template>
  <MTimeScroll v-model="time" />
</template>
```

### Typical: 24-hour mode with 5-minute step

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTimeScroll } from '@m3ui-vue/m3ui-vue'

const shiftStart = ref<string | null>('06:00')
</script>

<template>
  <div class="flex flex-col items-start gap-3">
    <MTimeScroll v-model="shiftStart" use24h :minute-step="5" />
    <p class="text-body-medium text-on-surface-variant">Wybrana godzina: {{ shiftStart }}</p>
  </div>
</template>
```

### Advanced: inline shift-window selector with confirm button

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MCard, MSwitch, MTimeScroll } from '@m3ui-vue/m3ui-vue'

const draft = ref<string | null>('14:15')
const saved = ref('14:15')
const locked = ref(false)

function apply() {
  if (draft.value) saved.value = draft.value
}
</script>

<template>
  <MCard variant="outlined" class="inline-flex flex-col items-center gap-4 p-5">
    <MTimeScroll v-model="draft" use24h :minute-step="15" :disabled="locked" />
    <div class="flex w-full items-center justify-between gap-4">
      <MSwitch v-model="locked" label="Zablokuj" />
      <MButton :disabled="locked" @click="apply">Zapisz ({{ saved }})</MButton>
    </div>
  </MCard>
</template>
```

### Scenario: quick timer wheel on mobile in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const alarmTime = ref<string | null>('16:00')
</script>

<template>
  <div class="flex flex-col items-center gap-2">
    <MTimeScroll v-model="alarmTime" use24h :minute-step="5" />
    <span class="text-label-large text-on-surface-variant">Wysyłka kuriera: {{ alarmTime }}</span>
  </div>
</template>
```

## Pitfalls

- `modelValue` is required (`string | null`) and `use24h` defaults to `false` (12-hour AM/PM), whereas `update:modelValue` always emits 24-hour `HH:MM` (source: pkg:src/components/MTimeScroll.vue:15-30; pkg:src/components/MTimeScroll.vue:60-61).
- Passing `minuteStep` values that do not divide 60 cleanly (for example `7` -> `Math.ceil(60 / 7) = 9` items) still wraps through `00, 07, ..., 56` and then back to `00` (source: pkg:src/components/MTimeScroll.vue:38; pkg:src/components/MTimeScroll.vue:125).
- Initial or external `modelValue` minutes that are not a multiple of `minuteStep` are floored down in the UI (`10:07` with `minuteStep: 5` displays `10:05`), while `props.modelValue` itself stays untouched until the user moves a wheel (source: pkg:src/components/MTimeScroll.vue:42-46; pkg:src/__tests__/MTimeScroll.test.ts:36-43).
- Turning a wheel emits immediately on every step without waiting for a confirm action; use `MTimePickerModal` in scroll mode (`MTimePickerModal.mode="scroll"`) or bind to a local draft ref if confirmation is needed (source: pkg:src/components/MTimeScroll.vue:4-5; pkg:src/components/MTimeScroll.vue:57-74).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/inputs/MTimeScroll.vue; site: https://m3ui.dev/components/inputs/mtimescroll.
