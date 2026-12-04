---
id: login-password-toggle
title: "Login form: e-mail and password with a show/hide toggle, remember me, server error"
devices: [phone, tablet, desktop]
components: [MForm, MTextField, MIconButton, MCheckbox, MButton, MPasswordMeter]
composables: []
guidelines: [accessibility, interaction-states]
keywords: [login, sign in, log in, password, show password, hide password, password visibility, remember me, forgot password, auth form, password strength]
sources:
  - "pkg:src/components/MTextField.vue:2-14"
  - "pkg:src/components/MTextField.vue:38-39"
  - "pkg:src/components/MTextField.vue:273"
  - "pkg:src/components/MTextField.vue:293-294"
  - "pkg:src/components/MIconButton.vue:4-6"
  - "pkg:src/components/MIconButton.vue:17-18"
  - "pkg:src/components/MIconButton.vue:256-257"
  - "pkg:src/components/MForm.vue:2-37"
  - "pkg:src/components/MButton.vue:207-218"
  - "pkg:src/components/MPasswordMeter.vue:2-6"
  - "pkg:src/components/MPasswordMeter.vue:50-61"
verified:
  by: "R3"
  at: "2026-12-04"
  method: source-read
---

## When

Use it for the sign-in screen of an app: an e-mail (or login) and a password, an eye button that shows the password as plain text, "remember me", a link to password reset, and one clear message when the server rejects the login.

For registration with rules on every field see the `form-validation` recipe; a strength bar (`MPasswordMeter`) belongs there, not on the login screen.

## Components

- `MForm`: renders `<form novalidate>`, checks the fields' `rules` on submit, focuses the first invalid field, emits `submit` with the values by field `name`, and shows server errors from its `errors` prop on the named field (source: pkg:src/components/MForm.vue:2-37).
- `MTextField` with `type` bound to `'password'` or `'text'`; `type` goes straight to the `<input>` (source: pkg:src/components/MTextField.vue:38-39; pkg:src/components/MTextField.vue:273). The `#trailing` slot holds the eye button and replaces the clear button (source: pkg:src/components/MTextField.vue:2-14; pkg:src/components/MTextField.vue:293-294).
- `MIconButton` with `v-model:checked` becomes a toggle with `aria-pressed`; `label` is its accessible name (`aria-label`) and `checkedIcon` the icon while pressed (source: pkg:src/components/MIconButton.vue:4-6; pkg:src/components/MIconButton.vue:17-18; pkg:src/components/MIconButton.vue:256-257).
- `MCheckbox` for "Zapamiętaj mnie", `MButton type="submit"` with `loading`, which also disables it while the request runs (source: pkg:src/components/MButton.vue:207-218).
- The rules `required()` and `email()` come from the package; import them in Nuxt too (functions are not auto-imported).

## M3 guideline

One column, the fields in the order people expect, one filled button as the main action and the secondary actions as text buttons or links. An error says what to do next and stays next to the field it concerns; a failed login does not say which of the two fields was wrong.

## Code

### Sign in with show/hide password

```vue
<script setup lang="ts">
import { reactive, ref } from 'vue'
import { MButton, MCheckbox, MForm, MIconButton, MTextField, email, required } from '@m3ui-vue/m3ui-vue'

const values = reactive({ email: '', password: '', remember: true })
const showPassword = ref(false)
const signingIn = ref(false)
// Server errors by field name: MForm shows them on the field and hides each one when that field is edited
const serverErrors = ref<Record<string, string>>({})

// Replace with your API call; it throws when the credentials are wrong
async function signIn(data: typeof values): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 800))
  if (data.password !== 'demo1234') throw new Error('invalid')
}

async function onSubmit(submitted: typeof values) {
  signingIn.value = true
  serverErrors.value = {}
  try {
    await signIn(submitted)
    // navigate to the app here
  }
  catch {
    // Do not say which field was wrong: that tells an attacker which e-mails have accounts
    serverErrors.value = { password: 'Nieprawidłowy e-mail lub hasło' }
    values.password = ''
  }
  finally {
    signingIn.value = false
  }
}
</script>

<template>
  <main class="flex min-h-dvh items-center justify-center bg-surface p-4">
    <MForm class="flex w-full max-w-sm flex-col gap-4" :errors="serverErrors" @submit="onSubmit">
      <h1 class="text-headline-small text-on-surface">Zaloguj się</h1>

      <MTextField
        v-model="values.email"
        name="email"
        label="E-mail"
        type="email"
        autocomplete="username"
        required
        :rules="[required('Wpisz adres e-mail'), email('Wpisz poprawny adres e-mail')]"
      />

      <MTextField
        v-model="values.password"
        name="password"
        label="Hasło"
        :type="showPassword ? 'text' : 'password'"
        autocomplete="current-password"
        required
        :rules="[required('Wpisz hasło')]"
      >
        <template #trailing>
          <MIconButton
            v-model:checked="showPassword"
            icon="visibility"
            checked-icon="visibility_off"
            :label="showPassword ? 'Ukryj hasło' : 'Pokaż hasło'"
          />
        </template>
      </MTextField>

      <div class="flex flex-wrap items-center justify-between gap-2">
        <MCheckbox v-model="values.remember" name="remember" label="Zapamiętaj mnie" />
        <a href="/reset-hasla" class="text-label-large text-primary hover:underline">Nie pamiętasz hasła?</a>
      </div>

      <MButton type="submit" :loading="signingIn" class="w-full">Zaloguj się</MButton>
    </MForm>
  </main>
</template>
```

### Password strength on a registration form

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPasswordMeter, MTextField, minLength } from '@m3ui-vue/m3ui-vue'

const password = ref('')
const score = ref(-1)
</script>

<template>
  <div class="flex flex-col gap-2">
    <MTextField
      v-model="password"
      name="password"
      label="Nowe hasło"
      type="password"
      autocomplete="new-password"
      hint="Co najmniej 10 znaków"
      :rules="[minLength(10, 'Hasło musi mieć co najmniej 10 znaków')]"
    />
    <MPasswordMeter
      :value="password"
      :min-length="10"
      :labels="['Bardzo słabe', 'Słabe', 'Średnie', 'Dobre', 'Silne']"
      @score="score = $event"
    />
    <p class="sr-only" aria-live="polite">{{ score >= 3 ? 'Hasło jest wystarczająco silne' : '' }}</p>
  </div>
</template>
```

## Phone

The form is one column of at most `max-w-sm`, centred; on a phone it fills the width with 16 px margins. `type="email"` gives the e-mail keyboard. The eye button is 40 px, inside the field's 56 px height, so it is easy to hit with a thumb.

## Wide window

Keep the form narrow even on a large screen: a 1200 px wide password field looks broken. Put a picture or the product name in a second column if the page feels empty, never a second form.

## Pitfalls

- `autocomplete="username"` on the login field and `current-password` on the password let password managers fill both; a new password takes `new-password`. Without them the browser may offer nothing.
- The eye button must keep its accessible name in step with its state ("Pokaż hasło" / "Ukryj hasło") or use one constant name ("Pokaż hasło") with `aria-pressed`, which `v-model:checked` adds; an icon alone is not a name (source: pkg:src/components/MIconButton.vue:256-257).
- The `#trailing` slot replaces the clear button: with the eye button there is no `clearable` on the password field (source: pkg:src/components/MTextField.vue:2-14).
- After a failed login clear the password, not the e-mail, and keep the error on the password field. The error comes back from `MForm` until the person edits that field.
- `MPasswordMeter` labels are English by default ("Very weak" … "Strong"); pass `labels` in Polish. It is five bars and a text with no live region, so announce a change yourself if it matters (source: pkg:src/components/MPasswordMeter.vue:2-6; pkg:src/components/MPasswordMeter.vue:50-61).
- Never put the password in a URL, a log or local storage; "remember me" means a longer server session, not a stored password.
