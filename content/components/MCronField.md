---
name: MCronField
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.6.1"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MCronField }
related: [MTextField, MTimePicker, MNumberField, MChip, MForm, parseCron, isValidCron, describeCron, nextCronRuns]
keywords: [cron, cron expression, schedule, recurring, scheduler, cron builder, wyrażenie cron, harmonogram, cykliczny, planowanie zadań, cron editor]
sources:
  - "pkg:src/components/MCronField.vue:1-104"
  - "pkg:src/components/MCronField.vue:106-199"
  - "pkg:src/components/MCronField.vue:201-301"
  - "pkg:src/composables/cron.ts:1-179"
  - "pkg:src/__tests__/MCronField.test.ts:30-100"
  - "pkg:src/__tests__/cron.test.ts:9-68"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:140"
  - "docs@a6d865f:src/pages/components/inputs/MCronField.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MCronField` is a cron expression editor for scheduling forms: common schedule presets as filter chips (every N minutes,
hourly, daily, weekly, monthly) with their controls, plus a text field for anything else. A sentence describes what the
expression means ("At 09:00, Monday to Friday") and the next scheduled runs are listed. Only valid expressions reach
`v-model` (source: pkg:src/components/MCronField.vue:2-10).

The parsing helpers are exported on their own: `parseCron`, `isValidCron`, `describeCron(expression, locale)` and
`nextCronRuns(expression, count, from)` (source: pkg:src/composables/cron.ts:62-123; pkg:src/composables/cron.ts:144-179).

## Usage

### When to use

- Job scheduling forms (CI pipelines, notifications, data exports) where users set a recurring schedule.
- Settings pages where the user picks how often something runs.

### When not to use

- Simple "every N hours" preference: a `MSelect` or `MSlider` is less intimidating.
- When you display cron but don't let the user edit it: use `describeCron` only.

## Anatomy and variants

- Root: `<div class="m3-cron-field flex flex-col gap-3">`; `class` and attributes fall through to it. It has no fixed width:
  the parts stack in a column (source: pkg:src/components/MCronField.vue:202).
- With `builder` (default true): a `role="group"` row of `MChip type="filter"` (Every N minutes, Hourly, Daily, Weekly,
  Monthly, Custom), then the controls of the picked schedule in a wrapping row (`MNumberField`s and an `MTimePicker`,
  each `w-44`), and for Weekly a row of weekday chips, Monday first (source: pkg:src/components/MCronField.vue:181-190;
  pkg:src/components/MCronField.vue:203-268).
- Always: the expression `MTextField` (class `m3-cron-field__input`, mono font on its `<input>`), the sentence with a
  `schedule` icon (`aria-live="polite"`, first letter upper-cased) and, when `nextRuns` > 0 and the expression is valid,
  the list of next runs (source: pkg:src/components/MCronField.vue:270-292; pkg:src/components/MCronField.vue:296-301).
- `builder` false leaves the text field, the sentence and the runs (source: pkg:src/components/MCronField.vue:203; pkg:src/__tests__/MCronField.test.ts:94-100).

## Behavior

- **`modelValue`** (required `string`): the expression (`0 9 * * 1-5`) or a macro (@daily). The five fields are minute,
  hour, day of month, month, day of week. Supported syntax: `*`, numbers, ranges `a-b`, steps `*/n` and `a-b/n`, lists,
  month and weekday names, 7 as Sunday, the macros @yearly, @annually, @monthly, @weekly, @daily, @midnight,
  @hourly, and crontab's rule that when both day fields are restricted a day matching either runs (source: pkg:src/composables/cron.ts:2-6;
  pkg:src/composables/cron.ts:22-24; pkg:src/composables/cron.ts:82-89).
- **Only valid text is emitted.** The text field keeps what is typed; `update:modelValue` fires only when the text parses
  (trimmed), and the field shows the locale's "Invalid cron expression" error meanwhile. An external `modelValue` that
  is not valid is ignored, so setting the model to `''` does not clear the text (source: pkg:src/components/MCronField.vue:87-96).
- **Presets**: the active chip is derived from the expression (`minutes`, `hourly`, `daily`, `weekly`, `monthly`), anything
  else (a restricted month, ranges in the minute or hour field, an empty text) is `custom`. Picking a chip rewrites the
  expression with the current minute, hour, day or weekdays (defaults 09:00, every 15 minutes, Monday to Friday, day 1);
  picking Custom keeps the expression (source: pkg:src/components/MCronField.vue:108-146).
- **Weekly** weekday chips keep at least one day: unticking the last one does nothing, and consecutive days are written as
  a range (`1-5`) when there are three or more (source: pkg:src/components/MCronField.vue:163-179; pkg:src/__tests__/MCronField.test.ts:69-80).
- **Controls**: "every N" accepts 1 to 59, minute 0 to 59, day 1 to 31; the time picker uses a one-minute step
  (source: pkg:src/components/MCronField.vue:148-161; pkg:src/components/MCronField.vue:218-252).
- **`nextRuns`** (default `3`): how many upcoming runs to list under the field; `0` hides the list. Times are in the
  local time zone of the machine running the code (source: pkg:src/components/MCronField.vue:33; pkg:src/components/MCronField.vue:103-104;
  pkg:src/composables/cron.ts:91-123). Impossible expressions (such as 31 February) list nothing after a four-year search
  (source: pkg:src/composables/cron.ts:99-100).
- **Form**: `name`, `rules`, `validateOn`, `validateDebounce` and `required` work as on other fields and see the *last valid*
  expression, not the text being typed; `required` only blocks inside an `MForm` or next to `rules`. The inner fields do
  not register with the form (a null form context is provided to them). Exposed: `validate()` and `resetValidation()`;
  events: `update:modelValue` and `blur` (focus left the whole field) (source: pkg:src/components/MCronField.vue:56-82;
  pkg:src/components/MCronField.vue:193-198).
- **Error text** is the built-in invalid message while the typed text is invalid, otherwise the validation message or `error`
  (source: pkg:src/components/MCronField.vue:91; pkg:src/components/MCronField.vue:275).

## Styling

- `variant` (`filled` or `outlined`) applies to the text field and the number fields, not to the chips or the time picker
  (source: pkg:src/components/MCronField.vue:224; pkg:src/components/MCronField.vue:241; pkg:src/components/MCronField.vue:273).
- The expression uses `var(--font-mono)` on the `<input>` through a scoped deep selector; the label keeps the field font
  (source: pkg:src/components/MCronField.vue:296-301).
- The sentence is `text-body-medium text-on-surface`, the run list `text-body-small text-on-surface-variant`
  (source: pkg:src/components/MCronField.vue:282-289).

## Accessibility

- The chips row is a `role="group"` labelled with `label` (or the locale's "Cron expression"); the sentence is a polite
  live region, so it is announced as the expression changes (source: pkg:src/components/MCronField.vue:204; pkg:src/components/MCronField.vue:282).
- The text field is a normal `MTextField` with its own label, `aria-invalid` and error text (source: pkg:src/components/MCronField.vue:270-280).

## SSR / Nuxt

Not hydration-safe by default. The "next runs" list is computed during render with `nextCronRuns(expression, n)`, which starts
from `new Date()` and formats the times with `Intl.DateTimeFormat` in the runtime's time zone. The server renders the
runs for the moment and zone of the server (often UTC), and the browser computes different ones, so the `<li>` texts
mismatch at hydration (and a prerendered page shows stale runs). Choose one of: `:next-runs="0"`, render the field inside
`<ClientOnly>`, or set the time zone of the server to the users' (source: pkg:src/components/MCronField.vue:103-104;
pkg:src/composables/cron.ts:92-98). The sentence from `describeCron` and the builder controls are deterministic (they
format fixed dates), so they hydrate fine (source: pkg:src/composables/cron.ts:151-153; pkg:src/components/MCronField.vue:191).
Auto-imported as `<MCronField>`.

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
  <ClientOnly>
    <MCronField v-model="cron" label="Schedule" />
  </ClientOnly>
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

- The next-runs list makes SSR output differ from the client (time and time zone): use `:next-runs="0"` or `<ClientOnly>`
  in Nuxt (source: pkg:src/components/MCronField.vue:103-104; pkg:src/composables/cron.ts:92).
- Clearing the text does not clear the model: an empty or invalid text is not emitted, so `v-model` keeps the last valid
  expression, and rules and `required` see that old value. Check the text yourself if "empty" must be possible (source: pkg:src/components/MCronField.vue:93-96).
- A new empty field (`modelValue` of `''`) starts on the Custom chip with no sentence; the first chip click writes an
  expression with default values (source: pkg:src/components/MCronField.vue:111-113; pkg:src/components/MCronField.vue:129-135).
- `disabled` inside a disabled `MForm` disables the chips and the controls (`isDisabled`), but the expression text field and
  the weekday chips read only the component's own `disabled` prop (source: pkg:src/components/MCronField.vue:75; pkg:src/components/MCronField.vue:262;
  pkg:src/components/MCronField.vue:274).
- Cron times are in the local time zone of the process that evaluates them; the field has no time zone prop, so show the
  zone yourself and run the real schedule in the zone your scheduler uses (source: pkg:src/composables/cron.ts:91).
- A macro such as @daily stays as written until a control is used; the preset controls then write the expanded five-field form
  (source: pkg:src/composables/cron.ts:65; pkg:src/components/MCronField.vue:97-100).
- Use `parseCron`, `isValidCron`, `describeCron` and `nextCronRuns` on the server or for display-only use cases (pure
  functions, no component needed) (source: pkg:src/composables/cron.ts:62-80).
- The sentence is in the app's locale (`useLocale().lang`) (source: pkg:src/components/MCronField.vue:84-85; pkg:src/components/MCronField.vue:102).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MCronField.vue and https://m3ui.dev/components/inputs/mcronfield
- Used by example apps: none in the registry.
