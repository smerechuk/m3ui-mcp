---
name: MCronField
category: undocumented
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.6.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCronField }
related: [MTextField, MForm]
keywords: [cron, cron expression, schedule, recurring, scheduler, cron builder, wyrażenie cron, harmonogram, cykliczny, planowanie zadań, cron editor]
sources:
  - "pkg:dist/api.json"
verified:
  by: "B8"
  at: "2026-11-29"
  method: "inferred"
---

## Summary

`MCronField` is a cron expression editor for scheduling forms: common schedule presets as chips (every N minutes, hourly, daily, weekly, monthly) with their controls, plus a raw text field for anything else. A human-readable sentence describes what the expression means ("At 09:00, Monday to Friday") and the next scheduled runs are listed. Only valid expressions reach `v-model` (source: pkg:dist/api.json).

Covered helpers (importable alongside): `parseCron`, `isValidCron`, `describeCron(expr, locale)`, `nextCronRuns(expr, n)`.

## Usage

### When to use

- Job scheduling forms (CI pipelines, notifications, data exports) where users set a recurring schedule.
- Settings pages where the user picks how often something runs.

### When not to use

- Simple "every N hours" preference: a `MSelect` or `MSlider` is less intimidating.
- When you display cron but don't let the user edit it: use `describeCron` only.

## Behavior
**`modelValue`** (required `string`): the cron expression (`'0 9 * * 1-5'`) or a macro (`'@daily'`). Only valid expressions are emitted.

**`builder`** (`boolean`, default `true`): show the preset schedule chips and controls. Set to `false` for a text-only field.

**`nextRuns`** (`number`, default `3`): how many upcoming run times to list under the field. `0` hides the list.

**`label`** (`string`): field label. Defaults to the locale's "Cron expression".

Supports `MForm` integration via `name`, `rules`, `validateOn`, `validateDebounce`, `required`.

Exposed: `validate()`, `resetValidation()`.

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCronField } from '@m3ui-vue/m3ui-vue'

const schedule = ref('0 9 * * 1-5')
</script>

<template>
  <MCronField v-model="schedule" label="Run schedule" :nextRuns="5" />
  <p>Expression: {{ schedule }}</p>
</template>
```


### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
const cron = ref('0 9 * * 1-5')
</script>
<template>
  <MCronField v-model="cron" label="Schedule" />
  <p>Expression: {{ cron }}</p>
</template>
```


### With validation in a form

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCronField, MForm, MButton, required } from '@m3ui-vue/m3ui-vue'

const cron = ref('')
</script>
<template>
  <MForm @submit="console.log(cron)">
    <MCronField v-model="cron" name="schedule" label="Run schedule" :rules="[required()]" />
    <MButton type="submit">Save</MButton>
  </MForm>
</template>
```

## Pitfalls
- Use `parseCron`, `isValidCron`, `describeCron` and `nextCronRuns` on the server or for display-only use cases (they are pure functions, no component needed).
- The human-readable description is in the app's current locale (uses `useLocale()`).
- Supports the standard 5-field cron and common macros (`'\1'`, `'\1'`, `'\1'`, `'\1'`, `'\1'`).

## Demo

Component added in a recent release; demo page not yet available on m3ui.dev.
