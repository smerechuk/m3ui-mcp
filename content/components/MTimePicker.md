---
name: MTimePicker
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Time pickers"
  url: "https://m3.material.io/components/time-pickers/overview"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTimePicker }
related: [MTimePickerModal, MTimeScroll, MDatePicker, MScrollField]
keywords: [time picker, hour minute, clock input, dropdown time, schedule, wybór czasu, godzina, minuta, zegar, harmonogram]
sources:
  - "pkg:src/components/MTimePicker.vue:14-47"
  - "pkg:src/components/MTimePicker.vue:49-149"
  - "pkg:src/components/MTimePicker.vue:152-263"
  - "pkg:src/components/MTimePickerModal.vue:1-9"
  - "pkg:src/composables/_popupPosition.ts:15-41"
  - "pkg:src/composables/useFieldBg.ts:57-96"
  - "pkg:src/composables/_fieldLayout.ts:78-80"
  - "pkg:src/composables/useLocale.ts:697"
  - "pkg:src/__tests__/popupPosition.test.ts:151-187"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md:165"
  - "lib@5999b7c:CHANGELOG.md:218"
  - "lib@5999b7c:CHANGELOG.md:581"
  - "lib@5999b7c:CHANGELOG.md:1128"
  - "docs@b784151:src/pages/components/inputs/MTimePicker.vue"
  - "https://m3.material.io/components/time-pickers/overview"
verified: { by: "B1", at: "2026-11-27", method: "source-read" }
---

## Summary

An outlined 56px field that opens a teleported dropdown grid to pick an `HH:MM` time in two steps (hours `00`–`23`, then minutes stepped by `minuteStep`), with live emission on hour selection, a clear button, and error/hint support (source: pkg:src/components/MTimePicker.vue:14-91; pkg:src/components/MTimePicker.vue:152-262).

## Usage

### When to use

- Inline forms where users pick a shift start/end time, dispatch cutoff, or reminder time next to a date field (`MDatePicker`) (source: pkg:src/components/MTimePicker.vue:152-187).
- Coarse time slots (`minuteStep` of 5, 10, 15, or 30) where clicking two cells in a 6-column grid is faster than spinning a dial (source: pkg:src/components/MTimePicker.vue:62-67; pkg:src/components/MTimePicker.vue:224-258).

### When not to use

- Centered modal dialogs with an analog clock dial, keyboard entry, or working 12-hour AM/PM mode: use `MTimePickerModal` (source: pkg:src/components/MTimePickerModal.vue:1-9).
- Touch-friendly Expressive scroll wheels: use `MTimeScroll` or `MTimePickerModal` in scroll mode (`MTimePickerModal.mode="scroll"`).
- M3 guidance: https://m3.material.io/components/time-pickers/overview

## Anatomy and variants

- Outlined trigger field (`h-14 rounded-xs`) with a leading `schedule` `MIcon`, monospace `HH:MM` value (or `label || placeholder || locale.selectTime`), an inline `close` `MIcon` when `modelValue` is non-empty, and a floating `<label>` (source: pkg:src/components/MTimePicker.vue:88-91; pkg:src/components/MTimePicker.vue:154-183).
- Helper text below the field shows `errorLabel` when `error` is true, or `hint` otherwise (source: pkg:src/components/MTimePicker.vue:185-186).
- Teleported dropdown (`w-[280px] rounded-[28px] bg-surface-container-high shadow-elevation-3`): a header with clickable hour and minute pills (`bg-primary-container` when active) and a 6-column grid body switching between hours (`00`–`23`) and minutes (`00`–`59` by `minuteStep`) (source: pkg:src/components/MTimePicker.vue:62-67; pkg:src/components/MTimePicker.vue:197-259).

## Behavior

- **Two-step selection**: opening resets `mode` to `'hour'` and syncs internal hour/minute from `modelValue` (defaulting to `12:00` internally when `modelValue` is `null`) (source: pkg:src/components/MTimePicker.vue:49-60; pkg:src/components/MTimePicker.vue:133-138). Clicking an hour immediately emits `${pad(h)}:${pad(selectedMinute)}` and switches `mode` to `'minute'`; clicking a minute emits `${pad(selectedHour)}:${pad(m)}`, closes the dropdown, and resets `mode` to `'hour'` (source: pkg:src/components/MTimePicker.vue:71-82; lib@5999b7c:CHANGELOG.md:1128).
- **Clear**: clicking the trailing `close` icon emits `null` without opening the panel (source: pkg:src/components/MTimePicker.vue:84-86; pkg:src/components/MTimePicker.vue:169-175).
- **Popup positioning and dismissal**: measures panel width and height on enter (`maxWidth: window.innerWidth - 16px`), aligns within viewport margins, flips above the field when needed, and closes on outside `mousedown`, or when the field scrolls out of the visible area of its scroll container; while open it follows the field on scroll and resize (`useFollowAnchor`), so page scroll alone does not close it (source: pkg:src/components/MTimePicker.vue:96-149; pkg:src/composables/_popupPosition.ts:15-41; pkg:src/__tests__/popupPosition.test.ts:151-187).
- Choosing an hour already emits `update:modelValue` (`HH:MM` with the previously selected minute, `12:00`-based default 00 when empty) and switches the panel to minutes; choosing a minute emits again and closes the panel. So the model changes after the first click, before the user finishes (source: pkg:src/components/MTimePicker.vue:84-91; pkg:src/components/MTimePicker.vue:106-117).
- Empty value shows `12:00`-style defaults inside the panel (`h: 12, m: 0`) but the trigger stays empty until a click emits. A stored minute that is not on the `minuteStep` grid (for example `07` with the default step 5) is displayed in the trigger but no minute button is highlighted (source: pkg:src/components/MTimePicker.vue:84-102; pkg:src/components/MTimePicker.vue:123-126).
- Validation: `rules`, `required`, `validateOn` (default `blur`), `validateDebounce`, `name`, `error` (boolean or message), `errorLabel`, `validate()`, `resetValidation()`. `blur` has no payload and fires when focus leaves the root while the panel is closed; `name` is not rendered in the DOM (source: pkg:src/components/MTimePicker.vue:28-43; pkg:src/components/MTimePicker.vue:59-72; pkg:src/components/MTimePicker.vue:196-199).
- The clear control is an `MIcon` inside the trigger `<button>`, not a button of its own: it is not focusable and has no accessible name (source: pkg:src/components/MTimePicker.vue:221-227).

## Styling

- Uses M3 outlined field and surface tokens (`border-outline`, `border-primary`, `border-error`, `bg-surface-container-high`, `bg-primary-container`, `shadow-elevation-3`) (source: pkg:src/components/MTimePicker.vue:157-253).
- `useFieldBg` auto-detects ancestor backgrounds into `--field-bg` for the floating label cut-out; override with `fieldBg` on custom backgrounds (source: pkg:src/components/MTimePicker.vue:47; pkg:src/composables/useFieldBg.ts:57-96).
- Class and attributes fall through to the outer wrapper `<div>` (inferred from source: pkg:src/components/MTimePicker.vue:153).
- Layout contract: root `div.flex.flex-col.gap-1` (receives `class`/`style`; fills a block parent), trigger `h-14 w-full` with a `truncate`d monospace value, panel `fixed z-500 w-[280px]` capped by `innerWidth - 16px` (source: pkg:src/components/MTimePicker.vue:139; pkg:src/components/MTimePicker.vue:203-219; pkg:src/components/MTimePicker.vue:251).

## Accessibility

- Truncates long labels and values with `v-overflow-title` showing a `title` tooltip only when text overflows (source: pkg:src/components/MTimePicker.vue:167-168; pkg:src/composables/_fieldLayout.ts:78-117).
- Gaps: `disabled` does not add the native `disabled` attribute to the trigger `<button>`, the inline `close` icon is not a `<button>`, the hour/minute header pills and grid buttons have no explicit `aria-label` beyond their two-digit text, and pressing `Escape` does not close the dropdown (inferred from source: pkg:src/components/MTimePicker.vue:120-259).

## SSR / Nuxt

- Auto-imported as `<MTimePicker>` in Nuxt. Renders the closed field cleanly during SSR without touching `window` or `document` until mount/open (source: pkg:src/__tests__/ssr.test.ts:65-77; pkg:src/components/MTimePicker.vue:133-149).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTimePicker } from '@m3ui-vue/m3ui-vue'

const time = ref<string | null>(null)
</script>

<template>
  <MTimePicker v-model="time" label="Godzina" />
</template>
```

### Typical: 15-minute slots with validation error

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTimePicker } from '@m3ui-vue/m3ui-vue'

const cutoff = ref<string | null>('14:30')
const invalid = ref(false)
</script>

<template>
  <div class="w-64">
    <MTimePicker
      v-model="cutoff"
      label="Godzina odcięcia"
      :minute-step="15"
      :error="invalid"
      error-label="Podaj godzinę odcięcia"
      hint="Przedziały co 15 minut"
    />
  </div>
</template>
```

### Advanced: pairing date and time pickers on a filled card

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MCard, MDatePicker, MTimePicker } from '@m3ui-vue/m3ui-vue'

const date = ref<string | null>('2026-11-28')
const time = ref<string | null>('08:00')
const isoTimestamp = computed(() => (date.value && time.value ? `${date.value}T${time.value}:00` : null))
</script>

<template>
  <MCard variant="filled" class="max-w-lg p-4">
    <div class="grid gap-4 sm:grid-cols-2">
      <MDatePicker
        v-model="date"
        label="Data odbioru"
        locale="pl-PL"
        field-bg="var(--color-surface-container-highest)"
      />
      <MTimePicker
        v-model="time"
        label="Godzina odbioru"
        :minute-step="10"
        field-bg="var(--color-surface-container-highest)"
      />
    </div>
    <p class="mt-3 text-body-small text-on-surface-variant">
      Wybrano: {{ isoTimestamp ?? 'brak' }}
    </p>
  </MCard>
</template>
```

### Scenario: courier pickup window in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const pickupStart = ref<string | null>('15:00')
const pickupEnd = ref<string | null>('17:00')
</script>

<template>
  <div class="flex flex-wrap gap-3">
    <MTimePicker v-model="pickupStart" label="Odbiór od" :minute-step="15" class="w-44" />
    <MTimePicker v-model="pickupEnd" label="Odbiór do" :minute-step="15" class="w-44" />
  </div>
</template>
```

## Pitfalls

- `use24h` is declared as a prop (default `true`) and appears in `api.json`, but is never referenced in the component's script or template: passing `:use24h="false"` still renders a 24-hour (`00`–`23`) grid and `HH:MM` display (source: pkg:src/components/MTimePicker.vue:32-36; pkg:src/components/MTimePicker.vue:62-91). Use `MTimePickerModal` or `MTimeScroll` when 12-hour AM/PM selection is needed.
- Clicking an hour emits `update:modelValue` right away using whatever minute was previously held (defaulting to `00` when `modelValue` started as `null`) before the user chooses minutes (source: pkg:src/components/MTimePicker.vue:49-75).
- When `label` is set and `modelValue` is `null`, `placeholder` is ignored because the template checks `label || placeholder || locale.selectTime` (source: pkg:src/components/MTimePicker.vue:168).
- `minuteStep` should be a positive divisor of 60 (`1`, `5`, `10`, `15`, `20`, `30`); non-positive values would loop forever in the `for (let m = 0; m < 60; m += props.minuteStep)` loop (source: pkg:src/components/MTimePicker.vue:63-67).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/inputs/MTimePicker.vue; site: https://m3ui.dev/components/inputs/mtimepicker.
- Used by example apps: `mail`, `shifts` (https://m3ui.dev/examples).
