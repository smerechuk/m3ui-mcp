---
name: MDatePicker
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Date pickers"
  url: "https://m3.material.io/components/date-pickers/overview"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDatePicker }
related: [MDatePickerModal, MDateRangePicker, MDateRangePickerModal, MTimePicker, MCalendar]
keywords: [date picker, calendar, date input, dropdown calendar, min max date, year picker, kalendarz, wybór daty, data, pole daty, zakres lat]
sources:
  - "pkg:src/components/MDatePicker.vue:18-62"
  - "pkg:src/components/MDatePicker.vue:64-164"
  - "pkg:src/components/MDatePicker.vue:168-280"
  - "pkg:src/components/MDatePickerModal.vue:1-4"
  - "pkg:src/components/MDateRangePicker.vue:219"
  - "pkg:src/components/MTimePicker.vue:167"
  - "pkg:src/components/_MMonthYearButton.vue:28-30"
  - "pkg:src/components/_MYearGrid.vue:33-85"
  - "pkg:src/composables/_useCalendarMonth.ts:24-103"
  - "pkg:src/composables/_popupPosition.ts:15-39"
  - "pkg:src/composables/useFieldBg.ts:57-96"
  - "pkg:src/composables/_fieldLayout.ts:78-80"
  - "pkg:src/composables/useLocale.ts:657-662"
  - "pkg:src/composables/useLocale.ts:688-689"
  - "pkg:src/__tests__/calendarMonth.test.ts:16-146"
  - "pkg:src/__tests__/popupPosition.test.ts:147-183"
  - "pkg:src/__tests__/fieldOverflow.test.ts:95-103"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:27"
  - "lib@9a05736:CHANGELOG.md:64"
  - "lib@9a05736:CHANGELOG.md:80"
  - "lib@9a05736:CHANGELOG.md:439-443"
  - "docs@51b7fdc:src/pages/components/inputs/MDatePicker.vue"
  - "https://m3.material.io/components/date-pickers/overview"
verified: { by: "B1", at: "2026-11-27", method: "source-read" }
---

## Summary

An outlined 56px field that opens a teleported dropdown calendar to pick a single `YYYY-MM-DD` date, with `min`/`max` clamping, a month/year grid switcher and locale-aware formatting (source: pkg:src/components/MDatePicker.vue:18-109; pkg:src/components/MDatePicker.vue:170-279).

## Usage

### When to use

- Picking a single date inside an inline desktop or tablet form where the user benefits from seeing the field in context (delivery date, expiry date, shift filter) (source: pkg:src/components/MDatePicker.vue:168-203).
- Restricting choices to a window with `min`/`max` and letting users jump across distant years via the month title (source: pkg:src/components/MDatePicker.vue:26-33; pkg:src/components/MDatePicker.vue:221-275).

### When not to use

- Full-screen or narrow phone flows where a centered dialog and keyboard date entry (`DD/MM/YYYY`) work better: use `MDatePickerModal` (source: pkg:src/components/MDatePickerModal.vue:1-4).
- Start and end dates together: use `MDateRangePicker` or `MDateRangePickerModal`; for overnight stays with nightly prices and booked nights, use `MAvailabilityCalendar`.
- Typing a fixed numeric date without a calendar grid: `MMaskField`.
- M3 guidance: https://m3.material.io/components/date-pickers/overview

## Anatomy and variants

- Outlined trigger field (`h-14 rounded-xs`) with a leading `calendar_today` `MIcon`, truncated value or placeholder (`placeholder || label || selectDate`), an inline `close` `MIcon` shown whenever `modelValue` is non-empty, and a floating `<label>` over the border cut-out (source: pkg:src/components/MDatePicker.vue:170-199).
- Below the field, `errorLabel` renders when `error` is true, otherwise `hint` renders (source: pkg:src/components/MDatePicker.vue:201-202).
- Teleported dropdown panel (`w-[360px] rounded-[28px] bg-surface-container-high p-4 shadow-elevation-3`): header with the clickable month/year title button and previous/next month `MIconButton`s (hidden while the year grid is open), Monday-first 6-week grid (42 day buttons), and an overlaid 3-column year grid (`1900`–`2100` by default, configurable via `yearRange`) (source: pkg:src/components/MDatePicker.vue:205-279; pkg:src/composables/_useCalendarMonth.ts:50-90).
- Day states: disabled outside `min`/`max` (`text-on-surface/25`), selected (`bg-primary text-on-primary`), today (`border border-primary text-primary`), current month, and adjacent-month filler days (`text-on-surface-variant/50`) (source: pkg:src/components/MDatePicker.vue:249-260).

## Behavior

- **Value format and display**: `modelValue` is an ISO `YYYY-MM-DD` string or `null`, parsed in local midnight (`T00:00:00`) and displayed via `Intl.DateTimeFormat(resolvedLocale, { day: 'numeric', month: 'short', year: 'numeric' })` (source: pkg:src/components/MDatePicker.vue:70-73; pkg:src/components/MDatePicker.vue:105-109).
- **Picking and clearing**: clicking an enabled day emits `update:modelValue` with `day.iso` and closes the dropdown; clicking the trailing `close` icon emits `null` without opening the panel (source: pkg:src/components/MDatePicker.vue:95-103; pkg:src/components/MDatePicker.vue:185-191; lib@9a05736:CHANGELOG.md:80).
- **Month and year navigation**: stepping months moves through the 1st of each month so moving from the 31st never skips a month; picking a year keeps the current month (clamped inside `min`/`max` if needed), closes the year grid and returns focus to the month/year button (source: pkg:src/components/MDatePicker.vue:89-93; pkg:src/composables/_useCalendarMonth.ts:72-101; pkg:src/__tests__/calendarMonth.test.ts:34-42).
- **Popup positioning and dismissal**: on open, the panel measures itself (`maxWidth: window.innerWidth - 16px`), aligns with the field's start/end edge or viewport edge, and flips above the field if there is not enough room below; it closes on outside `mousedown` or ancestor `scroll` (source: pkg:src/components/MDatePicker.vue:114-158; pkg:src/composables/_popupPosition.ts:15-39; pkg:src/__tests__/popupPosition.test.ts:147-183).

## Styling

- Uses outlined M3 surface and border roles (`border-outline`, `border-primary`, `border-error`, `bg-surface-container-high`, `shadow-elevation-3`) (source: pkg:src/components/MDatePicker.vue:173-179; pkg:src/components/MDatePicker.vue:216).
- `useFieldBg` inspects ancestor backgrounds to set `--field-bg` for the floating label cut-out; pass `fieldBg` when placing the picker over a gradient or custom surface (source: pkg:src/components/MDatePicker.vue:68; pkg:src/components/MDatePicker.vue:170; pkg:src/composables/useFieldBg.ts:57-96).
- Classes and attributes fall through to the outer `<div>` wrapper (width, margins) (inferred from source: pkg:src/components/MDatePicker.vue:168).

## Accessibility

- Long selected dates (`truncate` and `min-w-0`, with `v-overflow-title` exposing the full value in a `title` tooltip when cut) and long labels (`truncate` and `max-w-[calc(100%-1.5rem)]`) are clipped without overlapping the icon or border (source: pkg:src/components/MDatePicker.vue:183-184; pkg:src/composables/_fieldLayout.ts:78-117; pkg:src/__tests__/fieldOverflow.test.ts:95-103).
- Month/year toggle exposes `aria-expanded` and `aria-live="polite"`, and the year grid uses `role="radiogroup"` with `role="radio"`, arrow keys (`ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`/`Home`/`End`), and auto-focus on open (source: pkg:src/components/_MMonthYearButton.vue:28-30; pkg:src/components/_MYearGrid.vue:33-85).
- Navigation buttons use `prevMonthLabel` / `nextMonthLabel` or locale keys `previousMonth` / `nextMonth`, and year-grid labels use `dateSwitchToYear` / `dateSwitchToDay` (source: pkg:src/components/MDatePicker.vue:224-231; pkg:src/composables/useLocale.ts:661-662; pkg:src/composables/useLocale.ts:688-689).
- Gaps: the trigger `<button>` does not set the HTML `disabled` attribute when `disabled` is true (it relies on `pointer-events-none` and click guarding), the inline clear icon is not a `<button>`, and the dropdown panel has no `Escape` key handler (inferred from source: pkg:src/components/MDatePicker.vue:138-192).

## SSR / Nuxt

- Auto-imported as `<MDatePicker>` in Nuxt. Renders the closed trigger button cleanly during SSR without touching `window` or `document` until mount/open (source: pkg:src/__tests__/ssr.test.ts:65-77; pkg:src/components/MDatePicker.vue:151-164).
- When `modelValue` is `null`, the calendar view initializes to `new Date()` on setup; if server and client cross midnight in different time zones, today's highlight can differ until client interaction (inferred from source: pkg:src/components/MDatePicker.vue:70; pkg:src/composables/_useCalendarMonth.ts:67-70).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDatePicker } from '@m3ui-vue/m3ui-vue'

const date = ref<string | null>(null)
</script>

<template>
  <MDatePicker v-model="date" label="Data" />
</template>
```

### Typical: bounded delivery window and Polish locale

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDatePicker } from '@m3ui-vue/m3ui-vue'

const shipDate = ref<string | null>('2026-11-28')
const submitted = ref(false)
</script>

<template>
  <div class="w-80">
    <MDatePicker
      v-model="shipDate"
      label="Data wysyłki"
      min="2026-11-27"
      max="2026-12-31"
      locale="pl-PL"
      :error="submitted && !shipDate"
      error-label="Wybierz datę wysyłki"
      hint="Dni robocze do końca roku"
    />
  </div>
</template>
```

### Advanced: birth date with restricted year range and custom surface

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCard, MDatePicker } from '@m3ui-vue/m3ui-vue'

const birthDate = ref<string | null>(null)
</script>

<template>
  <MCard variant="filled" class="max-w-sm p-4">
    <MDatePicker
      v-model="birthDate"
      label="Data urodzenia"
      placeholder="Wybierz rok z nagłówka"
      min="1940-01-01"
      max="2008-12-31"
      :year-range="[1940, 2008]"
      field-bg="var(--color-surface-container-highest)"
      prev-month-label="Poprzedni miesiąc"
      next-month-label="Następny miesiąc"
    />
  </MCard>
</template>
```

### Scenario: deadline filter in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const deadline = ref<string | null>(null)
</script>

<template>
  <MDatePicker
    v-model="deadline"
    label="Termin realizacji do"
    locale="pl-PL"
    class="w-64"
  />
</template>
```

## Pitfalls

- `placeholder` takes precedence over `label` when `modelValue` is empty (`placeholder || label || selectDate`), whereas `MDateRangePicker` and `MTimePicker` show `label || placeholder` (source: pkg:src/components/MDatePicker.vue:184; pkg:src/components/MDateRangePicker.vue:219; pkg:src/components/MTimePicker.vue:167).
- `disabled` does not add the native `disabled` attribute to the trigger `<button>`, so keyboard focus via `Tab` still lands on it even though clicks are blocked (inferred from source: pkg:src/components/MDatePicker.vue:171-180).
- `min` and `max` are compared lexicographically as `YYYY-MM-DD` strings; non-padded dates (such as `2026-5-1`) will compare incorrectly (source: pkg:src/composables/_useCalendarMonth.ts:44-48).
- Weeks always start on Monday (matching `_useCalendarMonth`); unlike `MAvailabilityCalendar`, `MDatePicker` has no `firstDayOfWeek` prop (source: pkg:src/composables/_useCalendarMonth.ts:53; pkg:dist/api.json).
- Clicking outside triggers dismissal via `mousedown`, and pressing `Escape` does not close the dropdown (source: pkg:src/components/MDatePicker.vue:138-158).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MDatePicker.vue; site: https://m3ui.dev/components/inputs/mdatepicker.
- Used by example apps: `mail`, `roadmap`, `shifts` (https://m3ui.dev/examples).
