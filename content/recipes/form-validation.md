---
id: form-validation
title: "Form with validation and field errors"
titlePl: "Formularz z walidacją i błędami pól"
devices: [phone, tablet, desktop]
components: [MTextField, MSelect, MCheckbox, MButton, MAlert]
composables: [useToast, useWindowSizeClass]
guidelines: [accessibility, interaction-states]
keywords: [form, validation, error, field error, required, submit, zod, input, formularz, walidacja, błąd pola, wymagane, wysyłanie, logowanie, rejestracja]
sources:
  - "https://m3.material.io/components/text-fields/overview"
  - "https://m3.material.io/foundations/usability/overview"
  - "pkg:src/components/MTextField.vue:36-56"
  - "pkg:src/components/MTextField.vue:191-210"
  - "pkg:src/components/MForm.vue:2-37"
  - "pkg:src/components/MTextField.vue:288-289"
  - "pkg:src/components/MSelect.vue:259-264"
  - "pkg:src/components/MButton.vue:194-197"
  - "pkg:src/components/MAlert.vue:58-70"
  - "pkg:src/components/MCheckbox.vue:29-37"
  - "pkg:src/components/MSwitch.vue:262-263"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## When

Use it for every screen that collects typed input and can reject it: login, registration, company data, a quantity or a note in a work dialog. Each field carries its own `error` flag and `errorLabel` text. Since 1.7.0 `MForm` is the built-in way: fields take `rules` (`required()`, `email()`, `minLength()`, your own functions or a Standard Schema such as a Zod schema), `MForm` validates them all on submit, focuses the first invalid field, emits `submit` with the values by field `name` (or `invalid` with the messages) and takes server errors through its `errors` prop. The first example below does the same by hand with a plain `validate()` function, which stays useful when the rules depend on state outside the form; the `MForm` example follows it.

Do not use it for a single search box or a one-field filter (no submit, no errors): a bare `MTextField` or `MSearchField` is enough.

## Components

- `MTextField`: `label`, `type`, `name`, `required`, `hint`, `error` (red state; a string is also the message), `errorLabel` (the message, shown only while `error` is true), `rules`, `validateOn`, `autocomplete`. It emits `blur` and `focus`, and exposes `focus()`, `inputEl`, `validate()` and `resetValidation()` (source: pkg:src/components/MTextField.vue:36-56; pkg:src/components/MTextField.vue:87; pkg:src/components/MTextField.vue:191-210).
- `MSelect`: same `error`/`errorLabel`/`hint`/`required`/`rules` props; it sets `aria-invalid` and `aria-describedby` on its combobox and renders the message in a `role="alert"` paragraph. It exposes only `validate()` and `resetValidation()`, no `focus()` (source: pkg:src/components/MSelect.vue:46-53; pkg:src/components/MSelect.vue:259-264; pkg:src/components/MSelect.vue:297-305; pkg:src/components/MSelect.vue:346). `mode="modal"` opens the options as a dialog, which suits a phone.
- `MCheckbox`, `MSwitch`, `MRadioGroup`: have `error`, `errorLabel` and `rules` (since the validation work of 1.7.0), `aria-invalid`/`aria-describedby` and their own `role="alert"` message next to the label, so a separate paragraph is not needed. A required `MCheckbox` or `MSwitch` must be ticked or on, inside an `MForm` or with `rules` (source: pkg:src/components/MCheckbox.vue:29-37; pkg:src/components/MCheckbox.vue:136-137; pkg:src/components/MCheckbox.vue:193; pkg:src/components/MSwitch.vue:32-40; pkg:src/components/MSwitch.vue:262-263; pkg:src/components/MSwitch.vue:311).
- `MButton`: `type="submit"` plus `loading`; while `loading` the native button is disabled, so a double tap cannot submit twice (source: pkg:src/components/MButton.vue:194-197).
- `MAlert`: the error summary. It renders no `role="alert"` itself, so the wrapper adds it (inferred from source: pkg:src/components/MAlert.vue:58-70).
- `useToast`: confirmation of the saved form (Nuxt name `useM3Toast`).

## M3 guideline

Show an error as close to the field as possible, say what is wrong and how to fix it, and do not rely on color alone: the red label and border are paired with text (source: https://m3.material.io/components/text-fields/overview; https://m3.material.io/foundations/usability/overview). M3UI covers the pairing with `error` plus `errorLabel`. Since 1.7.0 the fields announce their own message: the input gets `aria-invalid` and `aria-describedby`, and the message paragraph is `role="alert"` (source: pkg:src/components/MTextField.vue:242-243; pkg:src/components/MTextField.vue:288). The summary with `role="alert"` in the recipe is therefore an addition for long forms (one place listing every problem), not the only announcement; on a short form drop it so the screen reader does not read each error twice. Required fields carry a trailing asterisk added by `required` (source: pkg:src/components/MTextField.vue:271).

## Code

### Registration form: validate on blur and on submit (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
interface Values { name: string, email: string, role: string | null, accept: boolean }
type Field = keyof Values

const values = reactive<Values>({ name: '', email: '', role: null, accept: false })
const touched = reactive<Record<Field, boolean>>({ name: false, email: false, role: false, accept: false })
const serverErrors = ref<Partial<Record<Field, string>>>({})
const submitted = ref(false)
const saving = ref(false)
const toast = useM3Toast()

const roles = [
  { label: 'Magazynier', value: 'picker' },
  { label: 'Kierownik', value: 'manager' }
]

// Single rules function: returns the first message per field (replace with a Zod schema + safeParse if you prefer).
function validate(v: Values): Partial<Record<Field, string>> {
  const out: Partial<Record<Field, string>> = {}
  if (v.name.trim().length < 2) out.name = 'Wpisz imię i nazwisko (min. 2 znaki)'
  if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) out.email = 'Wpisz poprawny adres e-mail'
  if (!v.role) out.role = 'Wybierz rolę'
  if (!v.accept) out.accept = 'Zaakceptuj regulamin, aby kontynuować'
  return out
}

const errors = computed(() => ({ ...validate(values), ...serverErrors.value }))
// An error is shown after blur or after the first submit; editing the field clears the server error.
function shown(field: Field): string | undefined {
  return touched[field] || submitted.value ? errors.value[field] : undefined
}
watch(values, () => { serverErrors.value = {} })

const summary = computed(() => (submitted.value ? Object.values(errors.value) : []))
const nameField = useTemplateRef<{ focus: () => void }>('nameField')
const emailField = useTemplateRef<{ focus: () => void }>('emailField')

async function submit() {
  submitted.value = true
  const first = (Object.keys(errors.value) as Field[])[0]
  if (first) {
    // MSelect and MCheckbox do not expose focus(): only text fields receive focus.
    if (first === 'name') nameField.value?.focus()
    if (first === 'email') emailField.value?.focus()
    return
  }
  saving.value = true
  try {
    await $fetch('/api/register', { method: 'POST', body: { ...values } })
    toast.success('Konto zostało utworzone')
  }
  catch (e) {
    // Server responds e.g. { data: { field: 'email', message: '...' } }: the error maps back to the correct field.
    const data = (e as { data?: { field?: Field, message?: string } }).data
    if (data?.field && data.message) serverErrors.value = { [data.field]: data.message }
    else toast.error('Nie udało się zapisać. Spróbuj ponownie.')
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <!-- novalidate: `required` sets the native attribute, so without this the browser shows its own bubble. -->
  <form class="mx-auto flex w-full max-w-md flex-col gap-4 p-4" novalidate @submit.prevent="submit">
    <div v-if="summary.length" role="alert">
      <MAlert type="error" title="Popraw zaznaczone pola">
        <ul class="list-disc pl-5">
          <li v-for="message in summary" :key="message">{{ message }}</li>
        </ul>
      </MAlert>
    </div>

    <MTextField
      ref="nameField"
      v-model="values.name"
      label="Imię i nazwisko"
      autocomplete="name"
      required
      :error="!!shown('name')"
      :error-label="shown('name')"
      @focusout="touched.name = true"
    />
    <MTextField
      ref="emailField"
      v-model="values.email"
      label="Adres e-mail"
      type="email"
      autocomplete="email"
      required
      hint="Na ten adres wyślemy potwierdzenie"
      :error="!!shown('email')"
      :error-label="shown('email')"
      @focusout="touched.email = true"
    />
    <MSelect
      v-model="values.role"
      label="Rola"
      :options="roles"
      mode="modal"
      required
      :error="!!shown('role')"
      :error-label="shown('role')"
      @update:model-value="touched.role = true"
    />

    <div>
      <MCheckbox v-model="values.accept" label="Akceptuję regulamin" @update:model-value="touched.accept = true" />
      <p v-if="shown('accept')" class="px-4 text-body-small text-error">{{ shown('accept') }}</p>
    </div>

    <MButton type="submit" size="md" :loading="saving">Utwórz konto</MButton>
  </form>
</template>
```

### With MForm: rules on the fields, one submit handler (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
import { email, minLength, required } from '@m3ui-vue/m3ui-vue'

const values = reactive({ name: '', email: '', accept: false })
// Server errors by field name; MForm shows them over the rules and hides each one when its field is edited.
const serverErrors = ref<Record<string, string>>({})
const saving = ref(false)
const toast = useM3Toast()

async function onSubmit(submitted: typeof values) {
  saving.value = true
  serverErrors.value = {}
  try {
    await $fetch('/api/register', { method: 'POST', body: submitted })
    toast.success('Konto zostało utworzone')
  }
  catch (e) {
    const data = (e as { data?: { field?: string, message?: string } }).data
    if (data?.field && data.message) serverErrors.value = { [data.field]: data.message }
    else toast.error('Nie udało się zapisać. Spróbuj ponownie.')
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <!-- MForm renders <form novalidate>; the first invalid field takes focus on submit. -->
  <MForm class="mx-auto flex w-full max-w-md flex-col gap-4 p-4" :errors="serverErrors" @submit="onSubmit">
    <MTextField
      v-model="values.name"
      name="name"
      label="Imię i nazwisko"
      autocomplete="name"
      required
      :rules="[minLength(2, 'Wpisz imię i nazwisko (min. 2 znaki)')]"
    />
    <MTextField
      v-model="values.email"
      name="email"
      label="Adres e-mail"
      type="email"
      autocomplete="email"
      required
      :rules="[email('Wpisz poprawny adres e-mail')]"
    />
    <MCheckbox
      v-model="values.accept"
      name="accept"
      label="Akceptuję regulamin"
      required
      :rules="[required('Zaakceptuj regulamin, aby kontynuować')]"
    />
    <MButton type="submit" :loading="saving">Utwórz konto</MButton>
  </MForm>
</template>
```

Fields check their rules when they lose focus (`validateOn` default `blur`) and live after that; `validateOn="submit"` on the form defers everything to the submit. `class` on `MForm` lands on the `<form>`; its content sits in a `display: contents` fieldset that carries `disabled`.
### Plain Vue: the same field wiring with explicit imports

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MTextField, useToast } from '@m3ui-vue/m3ui-vue'

const email = ref('')
const touched = ref(false)
const toast = useToast()
const error = computed(() => (/^\S+@\S+\.\S+$/.test(email.value.trim()) ? '' : 'Wpisz poprawny adres e-mail'))

function submit() {
  touched.value = true
  if (error.value) return
  toast.success('Zapisano')
}
</script>

<template>
  <form class="flex flex-col gap-4 p-4" novalidate @submit.prevent="submit">
    <MTextField
      v-model="email"
      label="Adres e-mail"
      type="email"
      :error="touched && !!error"
      :error-label="error"
      @focusout="touched = true"
    />
    <MButton type="submit">Zapisz</MButton>
  </form>
</template>
```

## Phone

- One column, fields at full width, the submit button last. `size="md"` gives a 56 px button, comfortably above the 44–48 px touch-target minimum (see gaps.md, section "Touch targets and control sizes").
- Use `mode="modal"` on `MSelect` so the options open as a dialog instead of a dropdown under the on-screen keyboard.
- The field height is fixed at 56 px and the `type`/`autocomplete` attributes reach the `<input>`, but `inputmode`, `enterkeyhint`, `maxlength` and `aria-label` do not (see gaps.md, section "Text field attributes do not reach the input"). For a numeric field use `MNumberField`, or set the attribute on `inputEl` after mount.
- Keep the error summary short: three or four lines push the form below the keyboard.

## Wide window

Keep the form in a column no wider than about 28 rem (`max-w-md`) inside a `MCard` or a dialog, and put two short fields in one row with `grid grid-cols-2 gap-4`. Do not stretch a field across a 1200 px window. Tab order follows the DOM, so keep the DOM order equal to the visual order.

## Pitfalls

- `required` sets the native `required` attribute (source: pkg:src/components/MTextField.vue:241). Without `novalidate` on the `<form>` the browser shows its own bubble before your `submit` handler runs.
- `errorLabel` is hidden while `error` is false, and `hint` is hidden while an `errorLabel` shows (source: pkg:src/components/MTextField.vue:288-289): do not put information in the hint that the user needs while fixing the error.
- `MTextField` declares `blur` and `focus` events (with the `FocusEvent`), so `@blur="touched.name = true"` works; the `@focusout` used above is a native listener that falls through to the root `div` and also works. Do not use `@blur` on a component that does not declare it: native `blur` does not bubble (source: pkg:src/components/MTextField.vue:87; pkg:src/components/MTextField.vue:247).
- `MCheckbox`, `MSwitch` and `MRadioGroup` do have `error`/`errorLabel` now (the recipe renders the checkbox message by hand only to keep one validation function). `MSwitch` has no error colours by design: only the message says so (source: pkg:src/components/MSwitch.vue:310-311).
- Fields announce a new message themselves (`role="alert"` on the message), but only while that element is inserted: if the same message text stays and only `error` flips, a screen reader may stay silent. Keep the summary for forms with more than a few fields, and focus the first invalid field on submit.
- `MTextField` always needs a `label` and has no `placeholder` prop (see gaps.md, section "Text field attributes do not reach the input").
- Do not clear `serverErrors` in a `watch` that also runs on first render, or a server error disappears the moment it appears; the example clears it on user edits only because `values` changes only through input.
