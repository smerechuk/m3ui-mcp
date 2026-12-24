---
id: otp-verification
title: "One-time code (SMS / e-mail) with a resend countdown"
devices: [phone, tablet, desktop]
components: [MPinInput, MCountdown, MButton]
composables: []
guidelines: [accessibility]
keywords: [otp, sms code, verification code, one time code, two factor, 2fa, pin, resend code, countdown, timer, verify phone, activation code]
sources:
  - "pkg:src/components/MPinInput.vue:1-11"
  - "pkg:src/components/MPinInput.vue:107"
  - "pkg:src/components/MPinInput.vue:131"
  - "pkg:src/components/MPinInput.vue:144-150"
  - "pkg:src/components/MPinInput.vue:249"
  - "pkg:src/components/MPinInput.vue:252"
  - "pkg:src/components/MCountdown.vue:16-26"
  - "pkg:src/components/MCountdown.vue:143"
  - "pkg:src/components/MCountdown.vue:148-152"
  - "pkg:src/components/MCountdown.vue:169-171"
  - "https://m3.material.io/components/text-fields/guidelines"
verified:
  by: "R3"
  at: "2026-12-04"
  method: source-read
---

## When

Use it for a screen that asks for a short code sent by SMS or e-mail: phone verification, a second login step, an activation key. The code is typed into one box per character, submitted as soon as the last box is filled, and a new code can be requested only after a countdown.

Do not use it for a password (use `MTextField` with `type="password"`) or for a long key that people paste rather than type.

## Components

- `MPinInput`: one box per character, `v-model` with the code as a string, `length` (default 6), `type="numeric"` (default) or `"alphanumeric"`, `error` (a message or `true`), `hint`, `label`, `autoFocus`, `disabled`. It emits `complete` once with the full code when every box is filled: the place to submit (source: pkg:src/components/MPinInput.vue:1-11; pkg:src/components/MPinInput.vue:144-150). The boxes use `autocomplete="one-time-code"`, so phones offer the code from the SMS above the keyboard (source: pkg:src/components/MPinInput.vue:249).
- `MCountdown`: counts down to a moment (`to`: a `Date`, a timestamp or a date string) and emits `finished` once when it reaches zero. `units: ['seconds']` shows only seconds (a minute folds into 60 s); the default slot replaces its rendering and receives `{ minutes, seconds, total, finished }`, so the text is yours (source: pkg:src/components/MCountdown.vue:16-26; pkg:src/components/MCountdown.vue:143; pkg:src/components/MCountdown.vue:169-171).
- `MButton` for "Confirm" and the text button "Resend code".

## M3 guideline

A code field is a text field split into boxes: it keeps a label, supporting text under it and an error message that replaces the supporting text (source: https://m3.material.io/components/text-fields/guidelines). Do not clear the code silently: say what went wrong, clear the boxes and put focus back in the first one so the user can type again at once.

## Code

### Code from SMS, auto-submit, resend after 60 s

```vue
<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import { MButton, MCountdown, MPinInput } from '@m3ui-vue/m3ui-vue'

const RESEND_MS = 60_000

const code = ref('')
const error = ref<string | false>(false)
const checking = ref(false)
const done = ref(false)
const resendAt = ref(Date.now() + RESEND_MS)
const canResend = ref(false)
const pinBox = useTemplateRef<HTMLDivElement>('pinBox')

// A skipped box is stored as "\0" inside the value: such a code is not complete yet
const complete = computed(() => code.value.length === 6 && !code.value.includes('\0'))

// Your API call; here: 123456 is the right code
async function checkCode(value: string): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 500))
  return value === '123456'
}

function focusFirstBox() {
  // MPinInput does not move focus back by itself when its value is cleared
  nextTick(() => pinBox.value?.querySelector('input')?.focus())
}

async function verify(value = code.value) {
  if (checking.value || value.length !== 6 || value.includes('\0')) return
  checking.value = true
  error.value = false
  const ok = await checkCode(value)
  checking.value = false
  if (ok) {
    done.value = true
    return
  }
  error.value = 'Wrong code. Check the text message and enter it again.'
  code.value = ''
  focusFirstBox()
}

function resend() {
  // Your API call that sends a new code
  code.value = ''
  error.value = false
  canResend.value = false
  resendAt.value = Date.now() + RESEND_MS
  focusFirstBox()
}
</script>

<template>
  <main class="mx-auto flex max-w-md flex-col gap-6 p-4">
    <div class="flex flex-col gap-2">
      <h1 class="text-headline-small text-on-surface">Enter the code from the text message</h1>
      <p class="text-body-large text-on-surface-variant">We sent a 6-digit code to +1 202 *** 0100.</p>
    </div>

    <p v-if="done" role="status" class="rounded-md bg-primary-container p-4 text-body-large text-on-primary-container">
      The number is verified.
    </p>

    <template v-else>
      <div ref="pinBox" class="flex justify-center">
        <MPinInput
          v-model="code"
          label="Verification code"
          :error="error"
          hint="The code is valid for 10 minutes"
          :disabled="checking"
          auto-focus
          @complete="verify"
        />
      </div>

      <MButton :loading="checking" :disabled="!complete" class="w-full" @click="verify()">Confirm</MButton>

      <div class="flex justify-center">
        <MButton v-if="canResend" variant="text" icon="refresh" @click="resend">Resend code</MButton>
        <MCountdown v-else :to="resendAt" :units="['seconds']" @finished="canResend = true">
          <template #default="{ seconds }">
            <span class="text-body-medium text-on-surface-variant">You can send a new code in {{ seconds }} s</span>
          </template>
        </MCountdown>
      </div>
    </template>
  </main>
</template>
```

## Phone

Keep the boxes, the button and the resend line in the upper half of the screen: the keyboard covers the lower half. `type="numeric"` opens the numeric keyboard and `autocomplete="one-time-code"` lets iOS and Android offer the code from the SMS, so most users never type it (source: pkg:src/components/MPinInput.vue:249). Auto-submit on `complete` saves a tap; keep the "Confirm" button anyway, for a code pasted with a gap or a failed request.

## Wide window

Center a narrow column (`max-w-md`); the boxes do not grow with the window. On a login page the code step replaces the password step in the same card, with a "Back" text button to change the phone number.

## Pitfalls

- A skipped box (the user clicks past an empty one) is stored as `"\0"` inside the value, so `code.length === 6` is not enough: check for `"\0"` too, as `complete` does above. `complete` fires only for a code with no gaps (source: pkg:src/components/MPinInput.vue:131; pkg:src/components/MPinInput.vue:144-150).
- Clearing `v-model` clears the boxes but does not move focus: focus the first `<input>` yourself after a wrong code or a resend. The component's own focus helper is used only by form validation (source: pkg:src/components/MPinInput.vue:107).
- `MCountdown` counts to a moment, not a duration: set `to` to `Date.now() + 60_000` when the code is sent. Changing `to` restarts it, and `finished` is not emitted on mount when `to` is already in the past, so start with `canResend = false` only when the moment is in the future (source: pkg:src/components/MCountdown.vue:143; pkg:src/components/MCountdown.vue:148-152).
- `MCountdown` renders `role="timer"` with the time as its accessible name; screen readers do not announce each second, which is what you want. Announce the end yourself if it matters (the resend button appears in its place here) (source: pkg:src/components/MCountdown.vue:169).
- The boxes are named "Digit N of M" in English whatever the app's language (source: pkg:src/components/MPinInput.vue:252).
- Do not verify the code in the browser: the right code above is a stand-in for your API call. Limit attempts on the server.
