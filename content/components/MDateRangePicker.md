---
name: MDateRangePicker
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Date pickers"
  url: "https://m3.material.io/components/date-pickers/overview"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDateRangePicker }
related: [MDateRangePickerModal, MDatePicker, MDatePickerModal, MAvailabilityCalendar]
keywords: [date range picker, range calendar, start end date, date filter, period picker]
sources:
  - "pkg:src/components/MDateRangePicker.vue:20-73"
  - "pkg:src/components/MDateRangePicker.vue:75-203"
  - "pkg:src/components/MDateRangePicker.vue:206-319"
  - "pkg:src/components/MDateRangePickerModal.vue:1-4"
  - "pkg:src/components/_MMonthYearButton.vue:28-30"
  - "pkg:src/components/_MYearGrid.vue:44-65"
  - "pkg:src/composables/_useCalendarMonth.ts:24-103"
  - "pkg:src/composables/_popupPosition.ts:15-41"
  - "pkg:src/composables/useFieldBg.ts:61-100"
  - "pkg:src/composables/_fieldLayout.ts:78-80"
  - "pkg:src/composables/useLocale.ts:702-703"
  - "pkg:src/composables/useLocale.ts:726-730"
  - "pkg:src/__tests__/calendarMonth.test.ts:135-146"
  - "pkg:src/__tests__/popupPosition.test.ts:151-187"
  - "pkg:src/__tests__/fieldOverflow.test.ts:95-103"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "lib@9f843a3:CHANGELOG.md:250"
  - "lib@9f843a3:CHANGELOG.md:287"
  - "lib@9f843a3:CHANGELOG.md:662-666"
  - "docs@5c4de07:src/pages/components/inputs/MDateRangePicker.vue"
  - "https://m3.material.io/components/date-pickers/overview"
verified: { by: "B1", at: "2026-11-27", method: "source-read" }
---

## Summary

An outlined 56px field that opens a teleported dropdown calendar for picking a `DateRange` (`{ start, end }` as `YYYY-MM-DD | null`), with hover range preview, `min`/`max` bounds, and a month/year grid (source: pkg:src/components/MDateRangePicker.vue:20-64; pkg:src/components/MDateRangePicker.vue:112-147).

## Usage

### When to use

- Filtering reports, orders, or warehouse dispatches by a start and end date directly inside a toolbar or form (source: pkg:src/components/MDateRangePicker.vue:206-239).
- Choosing an inclusive calendar period where the first click sets the start date and hovering previews the span before picking the end date (source: pkg:src/components/MDateRangePicker.vue:112-136; pkg:src/components/MDateRangePicker.vue:298-299).

### When not to use

- Mobile or dialog-driven flows where users confirm both endpoints before committing: use `MDateRangePickerModal` (source: pkg:src/components/MDateRangePickerModal.vue:1-4).
- Booking overnight stays with per-night pricing, unavailable nights, and min/max stay rules: use `MAvailabilityCalendar`.
- Single date selection: use `MDatePicker`.
- M3 guidance: https://m3.material.io/components/date-pickers/overview

## Anatomy and variants

- Outlined trigger field (`h-14 rounded-xs`) with a leading `date_range` `MIcon`, formatted value (`<start>  →  <end>`, omitting the year) or fallback text (`label || placeholder || selectRange`), an inline `close` `MIcon` when `start` or `end` is set, and a floating `<label>` (source: pkg:src/components/MDateRangePicker.vue:138-144; pkg:src/components/MDateRangePicker.vue:207-236).
- Helper line below the field: `errorLabel` when `error` is true, otherwise `hint` (source: pkg:src/components/MDateRangePicker.vue:238-239).
- Teleported dropdown (`w-[360px] rounded-[28px] bg-surface-container-high p-4 shadow-elevation-3`): prompt banner (`pickStartText ?? locale.pickStart` / `pickEndText ?? locale.pickEnd`), month/year switcher button + prev/next arrows, Monday-first 6-week grid with `bg-primary/12` range band and `bg-primary` endpoints, and overlaid 3-column year grid (`yearRange` default `1900`–`2100`) (source: pkg:src/components/MDateRangePicker.vue:250-316; pkg:src/composables/_useCalendarMonth.ts:50-90).

## Behavior

- **Two-step picking**: opening sets `picking` to `'end'` if `start` is set and `end` is `null`, otherwise `'start'` (source: pkg:src/components/MDateRangePicker.vue:188-190). Clicking a day in `'start'` mode emits `{ start: day.iso, end: null }` and advances to `'end'`; in `'end'` mode, clicking a day earlier than `start` restarts the range (`{ start: day.iso, end: null }`), while clicking a day `>= start` emits `{ start, end: day.iso }`, resets to `'start'`, and closes the panel (source: pkg:src/components/MDateRangePicker.vue:112-127).
- **Hover preview**: while picking the end date (`end` is `null`), hovering any day highlights days strictly between `start` and the hovered day (source: pkg:src/components/MDateRangePicker.vue:129-136; pkg:src/components/MDateRangePicker.vue:298).
- **Clear**: clicking the trailing `close` icon emits `{ start: null, end: null }` and resets `picking` to `'start'` (source: pkg:src/components/MDateRangePicker.vue:146; pkg:src/components/MDateRangePicker.vue:222-228).
- **Positioning and dismissal**: measures panel dimensions on enter to stay within viewport bounds and flips above the trigger when space below is insufficient; closes on outside `mousedown`, or when the field scrolls out of the visible area of its scroll container; while open it follows the field on scroll and resize (`useFollowAnchor`), so page scroll alone does not close it (source: pkg:src/components/MDateRangePicker.vue:151-202; pkg:src/composables/_popupPosition.ts:15-41; pkg:src/__tests__/popupPosition.test.ts:151-187).
- `modelValue` must always be an object `{ start, end }`: it is read as `props.modelValue.start` in setup and in watchers, so `null`/`undefined` throws. Start from `{ start: null, end: null }` (source: pkg:src/components/MDateRangePicker.vue:30; pkg:src/components/MDateRangePicker.vue:119-124).
- The first click already emits `{ start, end: null }` (an incomplete range) and keeps the panel open; only the second click closes it. Bind a watcher or submit logic to a complete range (`start && end`), and note that clicking the same day twice gives a one-day range (`end === start`) (source: pkg:src/components/MDateRangePicker.vue:148-163).
- Validation: `rules`, `required`, `validateOn` (default `blur`), `validateDebounce`, `name`, `error` (boolean or message), `errorLabel`, `validate()` and `resetValidation()` as on the other fields. `required` treats a range with a missing `start` or `end` as empty. `blur` has no payload and is emitted when focus leaves the root while the panel is closed; `name` is not rendered to the DOM (source: pkg:src/components/MDateRangePicker.vue:47-62; pkg:src/components/MDateRangePicker.vue:92-106; pkg:src/components/MDateRangePicker.vue:250-253).

## Styling

- Uses M3 outlined field and surface roles (`border-outline`, `border-primary`, `border-error`, `bg-surface-container-high`, `bg-primary/12`, `shadow-elevation-3`), with `useFieldBg` or `fieldBg` filling the floating label cut-out (source: pkg:src/components/MDateRangePicker.vue:81; pkg:src/components/MDateRangePicker.vue:210-216; pkg:src/components/MDateRangePicker.vue:252; pkg:src/components/MDateRangePicker.vue:287-290).
- Attributes and `class` fall through to the outer wrapper `<div>` (inferred from source: pkg:src/components/MDateRangePicker.vue:206).
- Layout contract: same as `MDatePicker`: the root `div.flex.flex-col.gap-1` takes `class`/`style` (no `inheritAttrs: false`) and fills a block parent; the trigger is `h-14 w-full`; the panel is `w-[360px]` capped by `innerWidth - 16px`, `fixed`, `z-500` (source: pkg:src/components/MDateRangePicker.vue:195; pkg:src/components/MDateRangePicker.vue:257-259).

## Accessibility

- Truncates long labels and formatted range strings while exposing the full text on hover via `v-overflow-title` (source: pkg:src/components/MDateRangePicker.vue:220-221; pkg:src/composables/_fieldLayout.ts:78-117; pkg:src/__tests__/fieldOverflow.test.ts:95-103).
- Month/year toggle uses `aria-expanded` and `aria-live="polite"`, and the year grid uses `role="radiogroup"` with arrow-key navigation (source: pkg:src/components/_MMonthYearButton.vue:28-30; pkg:src/components/_MYearGrid.vue:44-65).
- `prevMonthLabel` and `nextMonthLabel` override the locale's arrow labels (`previousMonth` / `nextMonth`) (source: pkg:src/components/MDateRangePicker.vue:268-269; pkg:src/composables/useLocale.ts:729-730).
- Gaps: `disabled` does not set a native `disabled` attribute on the trigger `<button>`, the inline `close` icon is not a `<button>`, and the dropdown has no `Escape` key handler (inferred from source: pkg:src/components/MDateRangePicker.vue:175-229).

## SSR / Nuxt

- Auto-imported as `<MDateRangePicker>` in Nuxt. Renders the trigger field on the server without accessing `window` or `document` until mount/open (source: pkg:src/__tests__/ssr.test.ts:65-77; pkg:src/components/MDateRangePicker.vue:188-202).
- `viewDate` and `todayIso` call `new Date()` in setup (current month and today highlight), and the display text goes through `Intl.DateTimeFormat`; both only influence the closed trigger text when a range is set. Pass `locale` explicitly, and expect a "today" highlight difference only when the server and the client are on different calendar days (source: pkg:src/components/MDateRangePicker.vue:119-121; pkg:src/components/MDateRangePicker.vue:146; pkg:src/components/MDateRangePicker.vue:174-180).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDateRangePicker } from '@m3ui-vue/m3ui-vue'

const range = ref<{ start: string | null; end: string | null }>({ start: null, end: null })
</script>

<template>
  <MDateRangePicker v-model="range" label="Date range" />
</template>
```

### Typical: bounded period with German labels

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDateRangePicker } from '@m3ui-vue/m3ui-vue'

const range = ref<{ start: string | null; end: string | null }>({
  start: '2026-11-01',
  end: '2026-11-27',
})
</script>

<template>
  <div class="w-80">
    <MDateRangePicker
      v-model="range"
      label="Report period"
      min="2026-01-01"
      max="2026-12-31"
      locale="de-DE"
      pick-start-text="Pick the start"
      pick-end-text="Pick the end"
      hint="Up to the current year"
    />
  </div>
</template>
```

### Advanced: validating incomplete selection before fetching

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MDateRangePicker } from '@m3ui-vue/m3ui-vue'

const range = ref<{ start: string | null; end: string | null }>({ start: null, end: null })
const incomplete = computed(() => Boolean(range.value.start && !range.value.end))

function applyFilter() {
  if (!range.value.start || !range.value.end) return
  console.log('Filter:', range.value.start, range.value.end)
}
</script>

<template>
  <div class="flex flex-wrap items-start gap-3">
    <MDateRangePicker
      v-model="range"
      label="Shipping period"
      locale="de-DE"
      :year-range="[2024, 2028]"
      :error="incomplete"
      error-label="Pick the end date too"
      class="w-72"
    />
    <MButton class="mt-2" :disabled="!range.start || !range.end" @click="applyFilter">
      Apply
    </MButton>
  </div>
</template>
```

### Scenario: manager dispatch history filter in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const period = ref<{ start: string | null; end: string | null }>({
  start: '2026-11-20',
  end: '2026-11-27',
})
</script>

<template>
  <MDateRangePicker
    v-model="period"
    label="Dispatch date"
    locale="de-DE"
    class="w-72"
  />
</template>
```

## Pitfalls

- `update:modelValue` is emitted immediately after the first click with `{ start, end: null }` while the dropdown remains open; data-fetching watchers must check that both `start` and `end` are non-null (source: pkg:src/components/MDateRangePicker.vue:114-125).
- `displayValue` formats only `{ day: 'numeric', month: 'short' }` (without the year), so a range spanning different years appears without year numbers in the closed field (source: pkg:src/components/MDateRangePicker.vue:138-144).
- When `label` is provided and no range is selected, the field displays `label` instead of `placeholder` (`label || placeholder || selectRange`), unlike `MDatePicker` (source: pkg:src/components/MDateRangePicker.vue:221).
- `disabled` relies on `pointer-events-none` rather than the native `disabled` attribute on the trigger `<button>`, so `Tab` still focuses it (inferred from source: pkg:src/components/MDateRangePicker.vue:208-217).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MDateRangePicker.vue; site: https://m3ui.dev/components/inputs/mdaterangepicker.
- Used by example apps: `dashboard` (https://m3ui.dev/examples).
