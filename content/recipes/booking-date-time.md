---
id: booking-date-time
title: "Booking: service, a date field with a calendar, free time slots, contact details"
devices: [phone, tablet, desktop]
components: [MSegmentedButton, MDatePicker, MDatePickerModal, MChip, MTextField, MButton, MForm]
composables: []
guidelines: [accessibility, interaction-states]
keywords: [booking, reservation, appointment, schedule a visit, date picker field, date field, time slot, available hours, calendar trigger, book a table, pick a date]
sources:
  - "pkg:src/components/MDatePicker.vue:2-6"
  - "pkg:src/components/MDatePicker.vue:29-32"
  - "pkg:src/components/MDatePicker.vue:59-63"
  - "pkg:src/components/MDatePickerModal.vue:2-7"
  - "pkg:src/components/MDatePickerModal.vue:21-22"
  - "pkg:src/composables/_useCalendarMonth.ts:44-48"
  - "pkg:src/components/MChip.vue:124"
  - "pkg:src/components/MChip.vue:210"
  - "pkg:src/components/MForm.vue:2-37"
verified:
  by: "R3"
  at: "2026-12-04"
  method: source-read
---

## When

Use it to book a visit, a service or a table: the person picks what, then a day in a calendar that opens from a field, then one of the free hours of that day, and leaves a name and a phone number. One screen, top to bottom, with a summary right above the button.

For nights in a hotel or a rental with prices per day use `MAvailabilityCalendar` (a range with unavailable days); for a resource plan with many people use `MScheduler`.

## Components

- `MSegmentedButton` (`options` of `{ value, label, icon? }`, `v-model`): the service, two to five options.
- `MDatePicker`: a field that opens a calendar below it. `v-model` is a `YYYY-MM-DD` string or `null`, `min` / `max` limit the days, `locale` sets month and day names, and it takes `required` and `rules` like the other fields (source: pkg:src/components/MDatePicker.vue:2-6; pkg:src/components/MDatePicker.vue:29-32; pkg:src/components/MDatePicker.vue:59-63).
- `MDatePickerModal` (`v-model`, `v-model:show`): the same calendar in a centred dialog with a typed-date mode, opened by any trigger of yours (source: pkg:src/components/MDatePickerModal.vue:2-7; pkg:src/components/MDatePickerModal.vue:21-22).
- `MChip type="filter"`: the free hours as one choice; each chip has `aria-pressed` (source: pkg:src/components/MChip.vue:124; pkg:src/components/MChip.vue:210).
- `MForm`, `MTextField` and `MButton` for the contact details and the submit (source: pkg:src/components/MForm.vue:2-37).

## M3 guideline

Ask in the order of the decision: what, when, who. Show only what can be chosen (no taken hours to click on), keep the choice visible after it is made, and repeat it in words before the final action so the person checks it once.

## Code

### Visit booking with a date field and free hours

```vue
<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { MButton, MChip, MDatePicker, MForm, MSegmentedButton, MTextField, required } from '@m3ui-vue/m3ui-vue'
import type { SegmentedOption } from '@m3ui-vue/m3ui-vue'

type Service = 'consult' | 'install' | 'service'
const services: SegmentedOption<Service>[] = [
  { value: 'consult', label: 'Konsultacja', icon: 'chat' },
  { value: 'install', label: 'Montaż', icon: 'build' },
  { value: 'service', label: 'Serwis', icon: 'handyman' },
]

// YYYY-MM-DD in local time: toISOString() would give yesterday after midnight in Poland
function isoDay(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const today = isoDay(new Date())
const lastDay = isoDay(new Date(Date.now() + 60 * 86400000))

const form = reactive({ service: 'consult' as Service, date: null as string | null, slot: null as string | null, name: '', phone: '' })
const slots = ref<string[]>([])
const loadingSlots = ref(false)
const sending = ref(false)
const done = ref(false)

// Replace with your API: free hours of one day for one service
async function fetchSlots(date: string, service: Service): Promise<string[]> {
  await new Promise((resolve) => setTimeout(resolve, 300))
  const weekend = [0, 6].includes(new Date(`${date}T12:00:00`).getDay())
  return weekend ? [] : service === 'install' ? ['08:00', '12:00'] : ['09:00', '10:30', '12:00', '14:30', '16:00']
}

watch(() => [form.date, form.service] as const, async ([date, service]) => {
  form.slot = null
  slots.value = []
  if (!date) return
  loadingSlots.value = true
  try {
    slots.value = await fetchSlots(date, service)
  } finally {
    loadingSlots.value = false
  }
})

const summary = computed(() => {
  if (!form.date || !form.slot) return ''
  const day = new Date(`${form.date}T12:00:00`).toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' })
  const what = services.find((s) => s.value === form.service)?.label
  return `${what}, ${day}, godz. ${form.slot}`
})

async function onSubmit() {
  if (!form.slot) return
  sending.value = true
  try {
    await new Promise((resolve) => setTimeout(resolve, 600)) // your POST
    done.value = true
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <main class="mx-auto flex max-w-lg flex-col gap-6 bg-surface p-4">
    <h1 class="text-headline-small text-on-surface">Umów wizytę</h1>

    <p v-if="done" role="status" class="rounded-lg bg-success-container p-4 text-body-large text-on-success-container">
      Zarezerwowano: {{ summary }}. Potwierdzenie wyślemy SMS-em.
    </p>

    <MForm v-else class="flex flex-col gap-6" @submit="onSubmit">
      <section class="flex flex-col gap-2">
        <h2 class="text-title-medium text-on-surface">Usługa</h2>
        <MSegmentedButton v-model="form.service" :options="services" name="service" />
      </section>

      <section class="flex flex-col gap-2">
        <h2 class="text-title-medium text-on-surface">Termin</h2>
        <MDatePicker
          v-model="form.date"
          name="date"
          label="Dzień wizyty"
          locale="pl-PL"
          :min="today"
          :max="lastDay"
          hint="Do 60 dni naprzód"
          required
          :rules="[required('Wybierz dzień')]"
        />
        <p v-if="loadingSlots" class="text-body-medium text-on-surface-variant">Sprawdzanie wolnych godzin…</p>
        <p v-else-if="form.date && !slots.length" class="text-body-medium text-on-surface-variant">
          Tego dnia nie ma wolnych godzin. Wybierz inny dzień.
        </p>
        <div v-else-if="slots.length" role="group" aria-label="Wolne godziny" class="flex flex-wrap gap-2">
          <MChip
            v-for="s in slots"
            :key="s"
            type="filter"
            :selected="form.slot === s"
            @update:selected="form.slot = $event ? s : null"
          >
            {{ s }}
          </MChip>
        </div>
      </section>

      <section class="flex flex-col gap-4">
        <h2 class="text-title-medium text-on-surface">Dane kontaktowe</h2>
        <MTextField v-model="form.name" name="name" label="Imię i nazwisko" autocomplete="name" required :rules="[required('Wpisz imię i nazwisko')]" />
        <MTextField v-model="form.phone" name="phone" label="Telefon" type="tel" autocomplete="tel" required :rules="[required('Wpisz numer telefonu')]" />
      </section>

      <p class="text-body-large text-on-surface" aria-live="polite">{{ summary || 'Wybierz dzień i godzinę.' }}</p>
      <MButton type="submit" :disabled="!form.slot" :loading="sending" class="w-full">Zarezerwuj</MButton>
    </MForm>
  </main>
</template>
```

### Your own trigger with the modal calendar

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MDatePickerModal } from '@m3ui-vue/m3ui-vue'

const date = ref<string | null>(null)
const open = ref(false)
const label = computed(() => (date.value
  ? new Date(`${date.value}T12:00:00`).toLocaleDateString('pl-PL', { weekday: 'short', day: 'numeric', month: 'long' })
  : 'Wybierz dzień'))
</script>

<template>
  <MButton variant="outlined" icon="calendar_month" @click="open = true">{{ label }}</MButton>
  <MDatePickerModal v-model="date" v-model:show="open" title="Dzień wizyty" locale="pl-PL" />
</template>
```

## Phone

The dropdown calendar of `MDatePicker` is anchored under the field and fits a phone in portrait; if the field sits low on a short screen, use the modal variant above, which is centred and also offers typing a date. The hours wrap into rows of chips; keep them to one day's worth (up to about twelve). The submit button spans the width at the bottom of the form.

## Wide window

Keep one column (`max-w-lg`): a booking read top to bottom is faster than one spread across a wide page. A second column can show the place (address, map, opening hours) and the summary, which then stays visible while the person scrolls.

## Pitfalls

- `min` and `max` are compared as `YYYY-MM-DD` strings: pass zero-padded local dates. `new Date().toISOString().slice(0, 10)` is the UTC date and is one day off around midnight in Poland (source: pkg:src/composables/_useCalendarMonth.ts:44-48).
- `MDatePicker` can block only a range (`min` / `max`), not single days such as Sundays or full days: show the free hours per day as above and say when a day has none, or use `MAvailabilityCalendar` with `unavailable` for a calendar that greys out days.
- Parse a `YYYY-MM-DD` value as local noon (``new Date(`${date}T12:00:00`)``) before formatting it; `new Date('2026-12-04')` is UTC midnight and shows the previous day west of Greenwich.
- Reset the chosen hour when the day or the service changes, as the `watch` above does, or the summary shows an hour that was never offered for the new day.
- The hours come from the server at the moment of display; another person can book the same hour in the meantime. Check again on submit and show a clear message ("Ta godzina właśnie została zajęta") with the hours reloaded.
- Without `locale` the calendar uses the app locale; in a Polish app set `lang: 'pl'` in the app locale or pass `locale="pl-PL"` as above (source: pkg:src/components/MDatePicker.vue:59-63).
