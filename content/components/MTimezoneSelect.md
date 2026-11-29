---
name: MTimezoneSelect
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.6.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTimezoneSelect }
related: [MCountrySelect, MDatePicker, MAutocomplete]
keywords: [timezone, time zone, IANA, UTC, offset, picker, select, strefa czasowa, wybór strefy, UTC offset, czas lokalny]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "api.json"
---

## Summary

`MTimezoneSelect` is a searchable time zone picker: every IANA time zone the browser knows (`Intl.supportedValuesOf('timeZone')`), labelled with its current UTC offset and city name ("UTC−03:00 · Buenos Aires"), sorted by offset. The `v-model` is the IANA name (`'Europe/Warsaw'`). `detect` auto-fills the user's own zone. Built on `MAutocomplete` (source: pkg:dist/api.json).

## Usage

### When to use

- Scheduling or calendar apps where the user sets their time zone.
- User profile / settings forms with timezone preference.
- Any form that sends timestamps and needs the user's intended zone.

### When not to use

- When you only need a UTC offset (not a full IANA name): a plain `MSelect` with a fixed offset list may suffice.

## Props and API

**`modelValue`** (`string | null`): the IANA time zone name, or `null`.

**`detect`** (`boolean`, default `false`): when `true` and the v-model is empty, auto-fills the user's own detected zone on mount.

**`only`** (`string[]`): restrict to only these IANA names.

**`mode`** (`'docked' | 'modal'`): docked dropdown or full dialog.

Supports `MForm` integration via `name`, `rules`, `validateOn`, `validateDebounce`, `required`.

Offsets shown are today's — they move with daylight saving time.

## Examples

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTimezoneSelect } from '@m3ui-vue/m3ui-vue'

const tz = ref<string | null>(null)
</script>

<template>
  <MTimezoneSelect
    v-model="tz"
    label="Time zone"
    :detect="true"
    variant="outlined"
  />
</template>
```

## Notes

- The displayed label ("UTC+01:00 · Warsaw") reflects the offset at the current moment, so DST transitions are shown correctly.
- Store the IANA name, not the displayed offset — offsets change twice a year.
- Pairs with `MCountrySelect` and date/time pickers in international scheduling forms.

## Demo

Component added in a recent release; demo page not yet available on m3ui.dev.
