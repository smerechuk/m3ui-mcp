---
name: MTimezoneSelect
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.6.1"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MTimezoneSelect }
related: [MCountrySelect, MDatePicker, MAutocomplete]
keywords: [timezone, time zone, iana, utc, offset, picker, select, strefa czasowa, wybór strefy, utc offset, czas lokalny]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MTimezoneSelect.vue:58-106"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "inferred"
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

## Behavior
**`modelValue`** (`string | null`): the IANA time zone name, or `null`.

**`detect`** (`boolean`, default `false`): when `true` and the v-model is empty, auto-fills the user's own detected zone on mount.

**`only`** (`string[]`): restrict to only these IANA names.

**`mode`** (`'docked' | 'modal'`): docked dropdown or full dialog.

Supports `MForm` integration via `name`, `rules`, `validateOn`, `validateDebounce`, `required`.

Offsets shown are today's — they move with daylight saving time.

## SSR / Nuxt

- `options` is a `computed` that calls `new Date()` and `Intl.supportedValuesOf('timeZone')` during render, and the closed field shows the selected zone's label ("UTC+01:00 · Warsaw") in the server HTML. Server and browser can differ in time zone data (zone names, offsets near a DST change), so the label can mismatch on hydration; use `<ClientOnly>` if you see it. `detect` runs in `onMounted` only, so the server HTML never contains a detected zone (source: pkg:src/components/MTimezoneSelect.vue:58-106).
- It is a thin wrapper over `MAutocomplete` (with the `schedule` leading icon): layout, keyboard and docked/modal behavior are those of `MAutocomplete`; `blur` has no payload; `required`, `rules`, `validateOn`, `name`, `error`, `errorLabel` are forwarded (source: pkg:src/components/MTimezoneSelect.vue:109-129).

## Examples

### Example 1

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

### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
const tz = ref('Europe/Warsaw')
</script>
<template>
  <MTimezoneSelect v-model="tz" label="Timezone" />
</template>
```

### With UTC offset display

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTimezoneSelect, MForm, MButton, required } from '@m3ui-vue/m3ui-vue'

const timezone = ref('UTC')
</script>
<template>
  <MForm @submit="console.log(timezone)">
    <MTimezoneSelect v-model="timezone" name="timezone" label="Your timezone" />
    <MButton type="submit">Save preferences</MButton>
  </MForm>
</template>
```

## Pitfalls
- The displayed label ("UTC+01:00 · Warsaw") reflects the offset at the current moment, so DST transitions are shown correctly.
- Store the IANA name, not the displayed offset — offsets change twice a year.
- Pairs with `MCountrySelect` and date/time pickers in international scheduling forms.

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MTimezoneSelect.vue and https://m3ui.dev/components/inputs/mtimezoneselect