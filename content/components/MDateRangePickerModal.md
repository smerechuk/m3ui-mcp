---
name: MDateRangePickerModal
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Date pickers"
  url: "https://m3.material.io/components/date-pickers/overview"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDateRangePickerModal }
related: [MDateRangePicker, MDatePickerModal, MDatePicker, MAvailabilityCalendar, MDialog]
keywords: [date range modal, modal range picker, dialog date range, period dialog, zakres dat modalny, okno wyboru zakresu, okres, kalendarz]
sources:
  - "pkg:src/components/MDateRangePickerModal.vue:18-46"
  - "pkg:src/components/MDateRangePickerModal.vue:60-145"
  - "pkg:src/components/MDateRangePickerModal.vue:149-247"
  - "pkg:src/components/MDialog.vue:51-67"
  - "pkg:src/composables/_useCalendarMonth.ts:24-103"
  - "pkg:src/composables/useLocale.ts:684"
  - "pkg:src/composables/useLocale.ts:711-715"
  - "pkg:src/__tests__/pickerModals.test.ts:20-66"
  - "pkg:src/__tests__/calendarMonth.test.ts:148-162"
  - "pkg:src/__tests__/ssr.test.ts:54-82"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:207"
  - "lib@63e26b0:CHANGELOG.md:572-573"
  - "docs@a6d865f:src/pages/components/inputs/MDateRangePickerModal.vue"
  - "https://m3.material.io/components/date-pickers/overview"
  - "pkg:src/components/_MYearGrid.vue:43-53"
  - "https://nuxt.com/docs/4.x/api/components/teleports"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A centered modal date range picker built on `MDialog` (`bare`), holding draft `start` and `end` dates inside clickable header cards until both endpoints are selected and confirmed with OK (source: pkg:src/components/MDateRangePickerModal.vue:1-8; pkg:src/components/MDateRangePickerModal.vue:149-247).

## Usage

### When to use

- Picking a date range from a chip, filter button, or mobile screen where an explicit draft-and-confirm dialog prevents half-picked ranges from triggering data fetches (source: pkg:src/components/MDateRangePickerModal.vue:135-140; pkg:src/components/MDateRangePickerModal.vue:150).

### When not to use

- Inline form fields where the chosen period stays visible inside an outlined input: use `MDateRangePicker`.
- Overnight stays with per-night pricing, unavailable nights, and min/max stay validation: use `MAvailabilityCalendar`.
- Single dates (with optional keyboard text entry): use `MDatePickerModal`.
- M3 guidance: https://m3.material.io/components/date-pickers/overview

## Anatomy and variants

- Built on `MDialog` (`MDialog.bare`, max width 360px), inheriting scrim click dismissal, Escape stack, and scroll lock (source: pkg:src/components/MDateRangePickerModal.vue:149-150; pkg:src/__tests__/pickerModals.test.ts:20-66).
- Header: `title` (or `selectRange`) above two side-by-side endpoint cards (`pickStart` and `pickEnd`) showing formatted dates (`month: 'short', day: 'numeric'` or `'—'`); the active endpoint uses `bg-primary-container text-on-primary-container` (source: pkg:src/components/MDateRangePickerModal.vue:126-130; pkg:src/components/MDateRangePickerModal.vue:152-175).
- Calendar: month/year button + prev/next month arrows (hidden while the year grid is open), Monday-first 6-week day grid with `bg-primary` endpoints and `bg-primary/12` in-range highlight, and overlaid 3-column year grid (`yearRange` default `1900`–`2100`) (source: pkg:src/components/MDateRangePickerModal.vue:180-239; pkg:src/composables/_useCalendarMonth.ts:50-90).
- Footer: `Cancel` and `OK` text `MButton`s; `OK` is disabled until both `start` and `end` are set (source: pkg:src/components/MDateRangePickerModal.vue:242-245).

## Behavior

- **Draft state**: when `show` becomes `true`, `start` and `end` copy from `modelValue`, picking mode becomes `'end'` if `start` exists without `end` (otherwise `'start'`), the year picker closes, and the calendar jumps to `start` or today (source: pkg:src/components/MDateRangePickerModal.vue:66-76).
- **Selecting endpoints**: clicking a day in `'start'` mode sets `start`, clears `end`, and switches to `'end'`; in `'end'` mode, clicking a day earlier than `start` restarts `start` (clearing `end`), while clicking a day `>= start` sets `end` and switches back to `'start'` without closing (source: pkg:src/components/MDateRangePickerModal.vue:100-115).
- **Header card switching and hover preview**: clicking the start card activates start picking; clicking the end card activates end picking only when `start` is already chosen. Hovering in `'end'` mode previews the range band (source: pkg:src/components/MDateRangePickerModal.vue:117-123; pkg:src/components/MDateRangePickerModal.vue:157-173; pkg:src/components/MDateRangePickerModal.vue:222).
- **Confirm and cancel**: clicking `OK` emits `update:modelValue` with `{ start, end }` and `update:show` with `false`; Cancel, Escape, or scrim click closes without emitting `update:modelValue` (source: pkg:src/components/MDateRangePickerModal.vue:133-145; pkg:src/__tests__/pickerModals.test.ts:37-52).

## Styling

- Uses `MDialog`'s `surface-container-high` surface (max width 360px), `primary-container` for the active endpoint header card, `primary` for selected endpoint days, `primary/12` for in-range/preview days, and `outline-variant` divider (source: pkg:src/components/MDateRangePickerModal.vue:150-220).

## Accessibility

- Exposes `role="dialog"`, `aria-modal="true"`, and `aria-label` from `title || locale.selectRange` via `MDialog` (source: pkg:src/components/MDateRangePickerModal.vue:150; pkg:src/__tests__/pickerModals.test.ts:27-35).
- The month/year button (`aria-expanded`, `aria-live="polite"`) and year grid (`role="radiogroup"`, arrow keys) match `MDatePickerModal` (source: pkg:src/components/MDateRangePickerModal.vue:182-237; pkg:src/__tests__/calendarMonth.test.ts:148-162).
- Gap: the two header endpoint cards are clickable `<div>` elements with no `tabindex` or role, so keyboard users cannot switch between start and end cards directly (source: pkg:src/components/MDateRangePickerModal.vue:157-173).
- The day cells are plain `<button>`s named only by the day number: no full-date `aria-label`, no `aria-pressed`, no arrow-key navigation between days, and nothing announces the range band; only the year grid has arrow keys (source: pkg:src/components/MDateRangePickerModal.vue:203-226; pkg:src/components/_MYearGrid.vue:43-53).
- Neither `MDialog` nor the picker moves focus into the dialog on open or restores it on close; only opening the year grid focuses a year (source: pkg:src/components/MDialog.vue:112-134; pkg:src/components/_MYearGrid.vue:33-41).

## SSR / Nuxt

- Auto-imported as `<MDateRangePickerModal>` in Nuxt. Passes SSR rendering both closed and with `show: true` without touching browser globals before mount (source: pkg:src/__tests__/ssr.test.ts:54-82).
- **Hydration risk checked: not a problem while closed.** Setup calls `new Date()` (`viewDate`, `todayIso`) and the calendar uses `Intl`, but `MDialog` renders its content only with v-if="modelValue" inside `<Teleport to="body">`, so a closed picker outputs no markup that could differ between server and client (source: pkg:src/components/MDateRangePickerModal.vue:64; pkg:src/components/MDateRangePickerModal.vue:98; pkg:src/components/MDialog.vue:142-147). Keep `show` false on the server and set it from a click or `onMounted`.
- With `show` already `true` during SSR the grid (today's circle, month on view) comes from the server's clock and is teleported to `body`, outside the app's own markup, and `start`/`end` are not filled from `modelValue` (the watcher is not `immediate`); open it after mount (source: pkg:src/components/MDateRangePickerModal.vue:66-76; pkg:src/components/MDialog.vue:141-147).

- **Nuxt and `Teleport to="body"`**: Nuxt documents SSR support for teleports to the #teleports target only, and expects `<ClientOnly>` for other targets such as `body` (source: https://nuxt.com/docs/4.x/api/components/teleports). While the teleported part is closed (v-if) there is nothing to hydrate, but if a hydration warning ever names the teleport (for example after opening it before hydration finishes), wrap the component in `<ClientOnly>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MDateRangePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const range = ref<{ start: string | null; end: string | null }>({ start: null, end: null })
</script>

<template>
  <MButton @click="show = true">Wybierz okres</MButton>
  <MDateRangePickerModal v-model="range" v-model:show="show" />
</template>
```

### Typical: filter chip opening the modal with bounded dates

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MChip, MDateRangePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const range = ref<{ start: string | null; end: string | null }>({
  start: '2026-11-20',
  end: '2026-11-27',
})
const label = computed(() =>
  range.value.start && range.value.end ? `${range.value.start} → ${range.value.end}` : 'Okres',
)
</script>

<template>
  <MChip
    type="filter"
    icon="date_range"
    :selected="Boolean(range.start && range.end)"
    @click="show = true"
  >
    {{ label }}
  </MChip>
  <MDateRangePickerModal
    v-model="range"
    v-model:show="show"
    title="Okres zestawienia"
    min="2026-01-01"
    max="2026-12-31"
    locale="pl-PL"
  />
</template>
```

### Advanced: planning a stocktake window across months

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MDateRangePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const stocktake = ref<{ start: string | null; end: string | null }>({ start: null, end: null })

function reset() {
  stocktake.value = { start: null, end: null }
}
</script>

<template>
  <div class="flex items-center gap-2">
    <MButton variant="tonal" icon="inventory_2" @click="show = true">
      {{ stocktake.start ? `${stocktake.start} – ${stocktake.end}` : 'Zaplanuj inwentaryzację' }}
    </MButton>
    <MButton v-if="stocktake.start" variant="text" @click="reset">Wyczyść</MButton>
  </div>
  <MDateRangePickerModal
    v-model="stocktake"
    v-model:show="show"
    title="Termin inwentaryzacji"
    min="2026-11-27"
    :year-range="[2026, 2028]"
    locale="pl-PL"
  />
</template>
```

### Scenario: mobile shift-report period selector in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = ref(false)
const range = ref<{ start: string | null; end: string | null }>({
  start: '2026-11-21',
  end: '2026-11-27',
})
</script>

<template>
  <MButton size="md" variant="outlined" icon="date_range" @click="open = true">
    {{ range.start && range.end ? `${range.start} → ${range.end}` : 'Wybierz zakres' }}
  </MButton>
  <MDateRangePickerModal
    v-model="range"
    v-model:show="open"
    title="Zakres raportu zmian"
    locale="pl-PL"
  />
</template>
```

## Pitfalls

- `MDateRangePickerModal` has no text-input mode (unlike `MDatePickerModal`) and no `pickStartText`/`pickEndText`/`prevMonthLabel`/`nextMonthLabel` props (unlike `MDateRangePicker`) — those labels come strictly from `useLocale()` (source: pkg:src/components/MDateRangePickerModal.vue:23-44; pkg:src/components/MDateRangePickerModal.vue:162-191).
- Header cards show `{ month: 'short', day: 'numeric' }` without the year (source: pkg:src/components/MDateRangePickerModal.vue:126-130).
- Confirming requires both `start` and `end` to be selected (a single-day range is allowed by clicking the same day twice, because `day.iso >= start`), and there is no clear button inside the modal (source: pkg:src/components/MDateRangePickerModal.vue:107-113; pkg:src/components/MDateRangePickerModal.vue:244).
- Draft state initializes inside `watch(() => props.show)` without `{ immediate: true }`, so mounting with `show` already `true` does not populate `start`/`end` from `modelValue` until `show` toggles (inferred from source: pkg:src/components/MDateRangePickerModal.vue:66-76).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MDateRangePickerModal.vue; site: https://m3ui.dev/components/inputs/mdaterangepickermodal.
- Used by example apps: `travel` (https://m3ui.dev/examples).
