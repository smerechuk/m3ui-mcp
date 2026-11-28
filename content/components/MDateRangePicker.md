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
keywords: [date range picker, range calendar, start end date, date filter, period picker, zakres dat, przedział dat, kalendarz zakresu, okres]
sources:
  - "pkg:src/components/MDateRangePicker.vue:18-71"
  - "pkg:src/components/MDateRangePicker.vue:73-201"
  - "pkg:src/components/MDateRangePicker.vue:204-317"
  - "pkg:src/components/MDateRangePickerModal.vue:1-4"
  - "pkg:src/components/_MMonthYearButton.vue:28-30"
  - "pkg:src/components/_MYearGrid.vue:43-63"
  - "pkg:src/composables/_useCalendarMonth.ts:24-103"
  - "pkg:src/composables/_popupPosition.ts:15-39"
  - "pkg:src/composables/useFieldBg.ts:57-96"
  - "pkg:src/composables/_fieldLayout.ts:78-80"
  - "pkg:src/composables/useLocale.ts:661-662"
  - "pkg:src/composables/useLocale.ts:685-689"
  - "pkg:src/__tests__/calendarMonth.test.ts:135-146"
  - "pkg:src/__tests__/popupPosition.test.ts:147-183"
  - "pkg:src/__tests__/fieldOverflow.test.ts:95-103"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:27"
  - "lib@9a05736:CHANGELOG.md:64"
  - "lib@9a05736:CHANGELOG.md:439-443"
  - "docs@51b7fdc:src/pages/components/inputs/MDateRangePicker.vue"
  - "https://m3.material.io/components/date-pickers/overview"
verified: { by: "B1", at: "2026-11-27", method: "source-read" }
---

## Summary

An outlined 56px field that opens a teleported dropdown calendar for picking a `DateRange` (`{ start, end }` as `YYYY-MM-DD | null`), with hover range preview, `min`/`max` bounds, and a month/year grid (source: pkg:src/components/MDateRangePicker.vue:18-62; pkg:src/components/MDateRangePicker.vue:110-145).

## Usage

### When to use

- Filtering reports, orders, or warehouse dispatches by a start and end date directly inside a toolbar or form (source: pkg:src/components/MDateRangePicker.vue:204-237).
- Choosing an inclusive calendar period where the first click sets the start date and hovering previews the span before picking the end date (source: pkg:src/components/MDateRangePicker.vue:110-134; pkg:src/components/MDateRangePicker.vue:296-297).

### When not to use

- Mobile or dialog-driven flows where users confirm both endpoints before committing: use `MDateRangePickerModal` (source: pkg:src/components/MDateRangePickerModal.vue:1-4).
- Booking overnight stays with per-night pricing, unavailable nights, and min/max stay rules: use `MAvailabilityCalendar`.
- Single date selection: use `MDatePicker`.
- M3 guidance: https://m3.material.io/components/date-pickers/overview

## Anatomy and variants

- Outlined trigger field (`h-14 rounded-xs`) with a leading `date_range` `MIcon`, formatted value (`<start>  →  <end>`, omitting the year) or fallback text (`label || placeholder || selectRange`), an inline `close` `MIcon` when `start` or `end` is set, and a floating `<label>` (source: pkg:src/components/MDateRangePicker.vue:136-142; pkg:src/components/MDateRangePicker.vue:205-234).
- Helper line below the field: `errorLabel` when `error` is true, otherwise `hint` (source: pkg:src/components/MDateRangePicker.vue:236-237).
- Teleported dropdown (`w-[360px] rounded-[28px] bg-surface-container-high p-4 shadow-elevation-3`): prompt banner (`pickStartText ?? locale.pickStart` / `pickEndText ?? locale.pickEnd`), month/year switcher button + prev/next arrows, Monday-first 6-week grid with `bg-primary/12` range band and `bg-primary` endpoints, and overlaid 3-column year grid (`yearRange` default `1900`–`2100`) (source: pkg:src/components/MDateRangePicker.vue:248-314; pkg:src/composables/_useCalendarMonth.ts:50-90).

## Behavior

- **Two-step picking**: opening sets `picking` to `'end'` if `start` is set and `end` is `null`, otherwise `'start'` (source: pkg:src/components/MDateRangePicker.vue:186-188). Clicking a day in `'start'` mode emits `{ start: day.iso, end: null }` and advances to `'end'`; in `'end'` mode, clicking a day earlier than `start` restarts the range (`{ start: day.iso, end: null }`), while clicking a day `>= start` emits `{ start, end: day.iso }`, resets to `'start'`, and closes the panel (source: pkg:src/components/MDateRangePicker.vue:110-125).
- **Hover preview**: while picking the end date (`end` is `null`), hovering any day highlights days strictly between `start` and the hovered day (source: pkg:src/components/MDateRangePicker.vue:127-134; pkg:src/components/MDateRangePicker.vue:296).
- **Clear**: clicking the trailing `close` icon emits `{ start: null, end: null }` and resets `picking` to `'start'` (source: pkg:src/components/MDateRangePicker.vue:144; pkg:src/components/MDateRangePicker.vue:220-226).
- **Positioning and dismissal**: measures panel dimensions on enter to stay within viewport bounds and flips above the trigger when space below is insufficient; closes on outside `mousedown` or ancestor `scroll` (source: pkg:src/components/MDateRangePicker.vue:149-200; pkg:src/composables/_popupPosition.ts:15-39; pkg:src/__tests__/popupPosition.test.ts:147-183).

## Styling

- Uses M3 outlined field and surface roles (`border-outline`, `border-primary`, `border-error`, `bg-surface-container-high`, `bg-primary/12`, `shadow-elevation-3`), with `useFieldBg` or `fieldBg` filling the floating label cut-out (source: pkg:src/components/MDateRangePicker.vue:79; pkg:src/components/MDateRangePicker.vue:208-214; pkg:src/components/MDateRangePicker.vue:250; pkg:src/components/MDateRangePicker.vue:285-288).
- Attributes and `class` fall through to the outer wrapper `<div>` (inferred from source: pkg:src/components/MDateRangePicker.vue:204).

## Accessibility

- Truncates long labels and formatted range strings while exposing the full text on hover via `v-overflow-title` (source: pkg:src/components/MDateRangePicker.vue:218-219; pkg:src/composables/_fieldLayout.ts:78-117; pkg:src/__tests__/fieldOverflow.test.ts:95-103).
- Month/year toggle uses `aria-expanded` and `aria-live="polite"`, and the year grid uses `role="radiogroup"` with arrow-key navigation (source: pkg:src/components/_MMonthYearButton.vue:28-30; pkg:src/components/_MYearGrid.vue:43-63).
- `prevMonthLabel` and `nextMonthLabel` override the locale's arrow labels (`previousMonth` / `nextMonth`) (source: pkg:src/components/MDateRangePicker.vue:266-267; pkg:src/composables/useLocale.ts:688-689).
- Gaps: `disabled` does not set a native `disabled` attribute on the trigger `<button>`, the inline `close` icon is not a `<button>`, and the dropdown has no `Escape` key handler (inferred from source: pkg:src/components/MDateRangePicker.vue:173-227).

## SSR / Nuxt

- Auto-imported as `<MDateRangePicker>` in Nuxt. Renders the trigger field on the server without accessing `window` or `document` until mount/open (source: pkg:src/__tests__/ssr.test.ts:65-77; pkg:src/components/MDateRangePicker.vue:186-200).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDateRangePicker } from '@m3ui-vue/m3ui-vue'

const range = ref<{ start: string | null; end: string | null }>({ start: null, end: null })
</script>

<template>
  <MDateRangePicker v-model="range" label="Zakres dat" />
</template>
```

### Typical: bounded period with Polish labels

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
      label="Okres raportu"
      min="2026-01-01"
      max="2026-12-31"
      locale="pl-PL"
      pick-start-text="Wybierz początek"
      pick-end-text="Wybierz koniec"
      hint="Maksymalnie bieżący rok"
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
  console.log('Filtr:', range.value.start, range.value.end)
}
</script>

<template>
  <div class="flex flex-wrap items-start gap-3">
    <MDateRangePicker
      v-model="range"
      label="Przedział wysyłek"
      locale="pl-PL"
      :year-range="[2024, 2028]"
      :error="incomplete"
      error-label="Wybierz również datę końcową"
      class="w-72"
    />
    <MButton class="mt-2" :disabled="!range.start || !range.end" @click="applyFilter">
      Zastosuj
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
    label="Data wydania"
    locale="pl-PL"
    class="w-72"
  />
</template>
```

## Pitfalls

- `update:modelValue` is emitted immediately after the first click with `{ start, end: null }` while the dropdown remains open; data-fetching watchers must check that both `start` and `end` are non-null (source: pkg:src/components/MDateRangePicker.vue:112-123).
- `displayValue` formats only `{ day: 'numeric', month: 'short' }` (without the year), so a range spanning different years appears without year numbers in the closed field (source: pkg:src/components/MDateRangePicker.vue:136-142).
- When `label` is provided and no range is selected, the field displays `label` instead of `placeholder` (`label || placeholder || selectRange`), unlike `MDatePicker` (source: pkg:src/components/MDateRangePicker.vue:219).
- `disabled` relies on `pointer-events-none` rather than the native `disabled` attribute on the trigger `<button>`, so `Tab` still focuses it (inferred from source: pkg:src/components/MDateRangePicker.vue:206-215).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MDateRangePicker.vue; site: https://m3ui.dev/components/inputs/mdaterangepicker.
- Used by example apps: `dashboard` (https://m3ui.dev/examples).
