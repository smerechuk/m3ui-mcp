---
name: MDatePickerModal
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Date pickers"
  url: "https://m3.material.io/components/date-pickers/overview"
  expressive: false
since: "0.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDatePickerModal }
related: [MDatePicker, MDateRangePickerModal, MTimePickerModal, MDialog]
keywords: [date picker modal, modal calendar, dialog date picker, date input mode, data]
sources:
  - "pkg:src/components/MDatePickerModal.vue:18-42"
  - "pkg:src/components/MDatePickerModal.vue:56-165"
  - "pkg:src/components/MDatePickerModal.vue:168-272"
  - "pkg:src/components/MDialog.vue:56-72"
  - "pkg:src/composables/_useCalendarMonth.ts:24-103"
  - "pkg:src/composables/useLocale.ts:698-711"
  - "pkg:src/__tests__/pickerModals.test.ts:20-112"
  - "pkg:src/__tests__/calendarMonth.test.ts:49-117"
  - "pkg:src/__tests__/ssr.test.ts:54-82"
  - "pkg:dist/api.json"
  - "lib@ed784d6:CHANGELOG.md:276"
  - "lib@ed784d6:CHANGELOG.md:641-642"
  - "lib@ed784d6:CHANGELOG.md:1364"
  - "docs@a6729cf:src/pages/components/inputs/MDatePickerModal.vue"
  - "https://m3.material.io/components/date-pickers/overview"
  - "pkg:src/components/_MYearGrid.vue:43-53"
  - "https://nuxt.com/docs/4.x/api/components/teleports"
  - "pkg:src/composables/_useFocusTrap.ts"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A centered modal date picker built on `MDialog` (`bare`), combining a calendar month/year grid with a locale-ordered keyboard text-input mode and explicit Cancel/OK confirmation (source: pkg:src/components/MDatePickerModal.vue:1-8; pkg:src/components/MDatePickerModal.vue:168-272).

## Usage

### When to use

- Picking a date from an action button, list row, or phone screen where a centered dialog is clearer than a field dropdown (source: pkg:src/components/MDatePickerModal.vue:1-4; pkg:src/components/MDatePickerModal.vue:169).
- Workflows that allow users to either tap a day on the calendar or type a numeric date (`DD/MM/YYYY` or `MM/DD/YYYY` depending on locale) (source: pkg:src/components/MDatePickerModal.vue:108-148; pkg:src/__tests__/pickerModals.test.ts:71-112).

### When not to use

- Inline form fields where the selected date should sit inside an outlined input box with a clear button: use `MDatePicker`.
- Picking a start and end date together: use `MDateRangePickerModal` or `MDateRangePicker`.
- M3 guidance: https://m3.material.io/components/date-pickers/overview

## Anatomy and variants

- Built on `MDialog` (`MDialog.bare`, max width 360px), inheriting scrim dismissal, Escape-stack handling, and body scroll lock (source: pkg:src/components/MDatePickerModal.vue:168-169; pkg:src/__tests__/pickerModals.test.ts:20-66).
- Header: `title` (or `selectDate`), formatted header date (`weekday: 'short', month: 'short', day: 'numeric'`, or `'—'` when unset), and a toggle `MIconButton` switching between `calendar` (`edit` icon) and `input` (`calendar_today` icon) modes (source: pkg:src/components/MDatePickerModal.vue:101-105; pkg:src/components/MDatePickerModal.vue:171-185).
- Calendar mode: month/year title button + previous/next month arrows (hidden when the 3-column year grid is open) and a Monday-first 6-week day grid (source: pkg:src/components/MDatePickerModal.vue:190-250; pkg:src/composables/_useCalendarMonth.ts:50-90).
- Input mode: `<input type="text">` with max length 14, labeled with `dateInputLabel` and the locale's pattern (`DD/MM/YYYY`, `MM/DD/YYYY`, etc.) (source: pkg:src/components/MDatePickerModal.vue:110-120; pkg:src/components/MDatePickerModal.vue:253-264).
- Footer: `Cancel` and `OK` text `MButton`s; `OK` stays disabled while `selected` is `null` (source: pkg:src/components/MDatePickerModal.vue:267-270).

## Behavior

- **Draft state and confirmation**: opening (`show` changing to `true`) copies `modelValue` into internal `selected`, resets the mode to calendar, closes the year picker, and formats the text-input value (source: pkg:src/components/MDatePickerModal.vue:61-69). Clicking a day updates only `selected`; `update:modelValue` is emitted only when `OK` is clicked (source: pkg:src/components/MDatePickerModal.vue:95-98; pkg:src/components/MDatePickerModal.vue:153-159).
- **Locale-aware text input**: the parser derives day/month/year order and separator from `Intl.DateTimeFormat` for the resolved locale (e.g., `DD/MM/YYYY` in `es`, `MM/DD/YYYY` in `en-US`) (source: pkg:src/components/MDatePickerModal.vue:110-126; pkg:src/__tests__/pickerModals.test.ts:71-112). Input parsing accepts any non-digit separator and 1- or 2-digit days/months, validates calendar validity (rejecting `31/02/2026`), and ignores values outside `min`/`max` (source: pkg:src/components/MDatePickerModal.vue:128-148).
- **Dismissal**: clicking Cancel, clicking the scrim, or pressing `Escape` emits `update:show` with `false` without emitting `update:modelValue`; when nested inside another `MDialog`, closing preserves the parent dialog's scroll lock (source: pkg:src/components/MDatePickerModal.vue:151-164; pkg:src/__tests__/pickerModals.test.ts:37-65).

## Styling

- Uses `surface-container-high` dialog surface from `MDialog` (max width 360px), `outline-variant` divider, `primary` for selected day and focus ring, and `on-surface/25` for disabled days (source: pkg:src/components/MDatePickerModal.vue:169; pkg:src/components/MDatePickerModal.vue:187; pkg:src/components/MDatePickerModal.vue:223-260).
- Accepts fallthrough attributes on the underlying `MDialog` (which forwards attrs to the dialog surface), while `title`, `locale`, `min`, `max`, and `yearRange` control the content (inferred from source: pkg:src/components/MDatePickerModal.vue:169; pkg:src/components/MDialog.vue:75-76).

## Accessibility

- Exposes `role="dialog"`, `aria-modal="true"`, and `aria-label` from `title || locale.selectDate` via `MDialog` (source: pkg:src/components/MDatePickerModal.vue:169; pkg:src/__tests__/pickerModals.test.ts:27-35).
- The input-mode toggle `MIconButton` uses `locale.dateToggleInput` / `locale.dateToggleCalendar`, and the month/year switcher and year grid (`role="radiogroup"`) support full arrow-key navigation (source: pkg:src/components/MDatePickerModal.vue:179-248; pkg:src/__tests__/calendarMonth.test.ts:81-117).
- In input mode, the `<label>` is not linked to the `<input>` via `for`/`id` (source: pkg:src/components/MDatePickerModal.vue:254-263).
- The day cells are plain `<button>`s whose only name is the day number: no `aria-label` with the full date, no `aria-pressed`/`aria-selected`, no arrow-key navigation between days (Tab visits each enabled day); only the year grid has arrow-key navigation (source: pkg:src/components/MDatePickerModal.vue:217-237; pkg:src/components/_MYearGrid.vue:43-53).
- Focus comes from `MDialog` since 1.11.0: on open it moves to the first control in the dialog (the close button is skipped), Tab stays inside, and focus returns to the opener on close; opening the year grid focuses a year (source: pkg:src/components/MDialog.vue:116-126; pkg:src/composables/_useFocusTrap.ts:3-12; pkg:src/components/_MYearGrid.vue:33-41).

## SSR / Nuxt

- Auto-imported as `<MDatePickerModal>` in Nuxt. Passes SSR tests both closed and with `show: true` without touching browser globals before mount (source: pkg:src/__tests__/ssr.test.ts:54-82).
- **Hydration risk checked: not a problem while closed.** Setup calls `new Date()` (`viewDate`, `todayIso`) and `Intl.DateTimeFormat`, but `MDialog` renders its content with v-if="modelValue" inside `<Teleport to="body">`, so a closed picker outputs no markup that could differ between server and client (source: pkg:src/components/MDatePickerModal.vue:58; pkg:src/components/MDatePickerModal.vue:93; pkg:src/components/MDialog.vue:158-163). Keep `show` false on the server and set it from a click or `onMounted`.
- If `show` is already `true` during SSR, the calendar (today's circle, the month on view, `Intl` names) is built from the server's clock and is teleported to `body`, which is not part of the app's own markup, so expect a mismatch or a missing dialog; open it after mount instead (source: pkg:src/components/MDialog.vue:157-163).

- **Nuxt and `Teleport to="body"`**: Nuxt documents SSR support for teleports to the #teleports target only, and expects `<ClientOnly>` for other targets such as `body` (source: https://nuxt.com/docs/4.x/api/components/teleports). While the teleported part is closed (v-if) there is nothing to hydrate, but if a hydration warning ever names the teleport (for example after opening it before hydration finishes), wrap the component in `<ClientOnly>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MDatePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const date = ref<string | null>(null)
</script>

<template>
  <MButton @click="show = true">{{ date ?? 'Wybierz datę' }}</MButton>
  <MDatePickerModal v-model="date" v-model:show="show" />
</template>
```

### Typical: bounded range and Polish locale

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MDatePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const deliveryDate = ref<string | null>('2026-11-28')
</script>

<template>
  <MButton variant="tonal" icon="calendar_today" @click="show = true">
    Dostawa: {{ deliveryDate ?? 'brak' }}
  </MButton>
  <MDatePickerModal
    v-model="deliveryDate"
    v-model:show="show"
    title="Planowana data dostawy"
    min="2026-11-27"
    max="2027-03-31"
    locale="pl-PL"
  />
</template>
```

### Advanced: birth date with restricted year range and quick presets

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MChip, MDatePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const birthDate = ref<string | null>(null)
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <MButton variant="outlined" @click="show = true">
      {{ birthDate ? `Urodzony: ${birthDate}` : 'Ustaw datę urodzenia' }}
    </MButton>
    <MChip v-if="birthDate" removable @remove="birthDate = null">
      {{ birthDate }}
    </MChip>
  </div>
  <MDatePickerModal
    v-model="birthDate"
    v-model:show="show"
    title="Data urodzenia"
    min="1940-01-01"
    max="2008-12-31"
    :year-range="[1940, 2008]"
    locale="pl-PL"
  />
</template>
```

### Scenario: rescheduling a dispatch wave in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = ref(false)
const waveDate = ref<string | null>('2026-11-28')
</script>

<template>
  <MButton size="md" icon="event" @click="open = true">
    Zmień datę fali ({{ waveDate }})
  </MButton>
  <MDatePickerModal
    v-model="waveDate"
    v-model:show="open"
    title="Nowa data wydania"
    min="2026-11-27"
    locale="pl-PL"
  />
</template>
```

## Pitfalls

- `modelValue` is a required prop (defaulting to `null`), and there is no clear button inside the modal; once a date is picked, resetting to `null` must be done from outside (source: pkg:src/components/MDatePickerModal.vue:18-42; pkg:src/components/MDatePickerModal.vue:267-270).
- In text-input mode, invalid or out-of-range input is silently ignored with no error feedback; if a date was already selected, clicking `OK` confirms the previous `selected` date instead of warning the user (source: pkg:src/components/MDatePickerModal.vue:141-159).
- Switching from input mode back to calendar mode without blurring or pressing Enter does not apply the typed date — parsing only runs on Enter, blur, or `OK` (source: pkg:src/components/MDatePickerModal.vue:153-155; pkg:src/components/MDatePickerModal.vue:261-262).
- `props.show` initializes the draft state only when `show` transitions to `true` (not `{ immediate: true }`), so mounting with `show="true"` on initial render leaves `selected` as `null` until `show` toggles (inferred from source: pkg:src/components/MDatePickerModal.vue:61-69).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MDatePickerModal.vue; site: https://m3ui.dev/components/inputs/mdatepickermodal.
