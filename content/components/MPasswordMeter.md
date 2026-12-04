---
name: MPasswordMeter
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.6.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MPasswordMeter }
related: [MTextField, MProgressBar, MPinInput]
keywords: [password strength, password meter, strength bar, score, validation, sign up, register, siła hasła, miernik hasła, pasek siły, hasło, rejestracja, walidacja, bezpieczeństwo]
sources:
  - "pkg:src/components/MPasswordMeter.vue:1-63"
  - "pkg:src/__tests__/MPasswordMeter.test.ts:6-43"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:1093"
  - "docs@a6d865f:src/pages/components/inputs/MPasswordMeter.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A five-segment bar and a label that rate a password from length and character variety (0 to 4) and emit the score, so you can
gate a submit button on it. It displays and scores; it does not hold the password or validate it.

## Usage

### When to use

- Under a new-password field on a sign-up or password-change form, as feedback while typing.
- To gate a button with the emitted `score` (a minimum of 2 or 3).

### When not to use

- As the only password policy. The score is a heuristic, not a security check (see Pitfalls); enforce the real rules on the server.
- A generic bar for any value: `MProgressBar`.
- Entering the password itself: `MTextField` with a password type.

## Anatomy and variants

- Five 4px-high rounded segments; `score + 1` of them are filled for a non-empty password, so one segment is the minimum visible state
  (source: pkg:src/components/MPasswordMeter.vue:37-39; pkg:src/components/MPasswordMeter.vue:53-60).
- Fill color by score: error (0 and 1), tertiary (2), primary (3), success (4) (source: pkg:src/components/MPasswordMeter.vue:41-45).
- A label under the bar for a non-empty password, taken from `labels[score]`; an empty password shows no segments and no label
  (source: pkg:src/components/MPasswordMeter.vue:46; pkg:src/components/MPasswordMeter.vue:61; pkg:src/__tests__/MPasswordMeter.test.ts:6-10).
- The only props are `value` (the password to score, not a v-model), `labels` (five strings, weakest first) and `minLength` (default 8)
  (source: pkg:dist/api.json).

## Behavior

- **Scoring**: one point each for length of at least `minLength`, length of at least `minLength + 4`, both lowercase and uppercase letters, a digit, and a character outside
  `a-zA-Z0-9`; capped at 4 (source: pkg:src/components/MPasswordMeter.vue:27-35; pkg:src/__tests__/MPasswordMeter.test.ts:11-20; pkg:src/__tests__/MPasswordMeter.test.ts:36-42).
- **Event**: `@score` emits the score whenever `value` or the score changes, `-1` for an empty value, and also once immediately when the component is created
  (source: pkg:src/components/MPasswordMeter.vue:48; pkg:src/__tests__/MPasswordMeter.test.ts:21-28).
- **Labels**: `labels` is indexed by score; fewer than five labels leaves the label empty for missing indexes (source: pkg:src/components/MPasswordMeter.vue:46; pkg:src/__tests__/MPasswordMeter.test.ts:29-35).
- The component is purely visual and has no interaction, focus or keyboard behavior (source: pkg:src/components/MPasswordMeter.vue:51-62).

## Styling

- Uses the role tokens `error`, `tertiary`, `primary`, `success` and `surface-container-highest` for the empty segments; retheme through the palette, not with classes
  (source: pkg:src/components/MPasswordMeter.vue:41-45; pkg:src/components/MPasswordMeter.vue:58).
- Width is fluid (`flex-1` segments inside a column); constrain it with the parent, normally the same width as the password field (source: pkg:src/components/MPasswordMeter.vue:52-60).
- Label text is `text-body-small` in the color of the current level (source: pkg:src/components/MPasswordMeter.vue:61).

## Accessibility

- The bar and label have no role, no `aria-live` and no `aria-valuenow`; a screen reader user is not told when the strength changes
  (inferred from source: pkg:src/components/MPasswordMeter.vue:51-62). Announce it yourself, for example by echoing the label into a polite live region or into the
  field's `aria-describedby` text.
- The level is carried by color and by the label text, so it is not color-only (source: pkg:src/components/MPasswordMeter.vue:61).
- It uses no `M3Locale` keys; pass Polish text in `labels` (source: pkg:src/components/MPasswordMeter.vue:20).

## SSR / Nuxt

- Pure function of the props; the immediate `@score` emit happens during setup, also on the server, where a parent listener runs once (inferred from source: pkg:src/components/MPasswordMeter.vue:48).
- Do not bind the password in a way that sends it through the server render; it is only a prop here.
- Nuxt: auto-registered as `<MPasswordMeter>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPasswordMeter, MTextField } from '@m3ui-vue/m3ui-vue'

const password = ref('')
</script>

<template>
  <div class="flex max-w-sm flex-col gap-2">
    <MTextField v-model="password" type="password" label="Hasło" />
    <MPasswordMeter :value="password" />
  </div>
</template>
```

### Typical: Polish labels and a gated button

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MPasswordMeter, MTextField } from '@m3ui-vue/m3ui-vue'

const password = ref('')
const score = ref(-1)
const labels = ['Bardzo słabe', 'Słabe', 'Średnie', 'Dobre', 'Silne']
const canSubmit = computed(() => score.value >= 3)
</script>

<template>
  <form class="flex max-w-sm flex-col gap-3" @submit.prevent>
    <MTextField v-model="password" type="password" label="Nowe hasło" />
    <MPasswordMeter :value="password" :labels="labels" :min-length="10" @score="score = $event" />
    <MButton type="submit" :disabled="!canSubmit">Zmień hasło</MButton>
  </form>
</template>
```

### Advanced: announce the level and combine with your own rules

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MPasswordMeter, MTextField } from '@m3ui-vue/m3ui-vue'

const password = ref('')
const confirm = ref('')
const score = ref(-1)
const labels = ['Bardzo słabe', 'Słabe', 'Średnie', 'Dobre', 'Silne']

const spoken = computed(() => (score.value < 0 ? '' : `Siła hasła: ${labels[score.value]}`))
const matches = computed(() => password.value.length > 0 && password.value === confirm.value)
const valid = computed(() => score.value >= 3 && matches.value && password.value.length >= 12)
</script>

<template>
  <div class="flex max-w-sm flex-col gap-3">
    <MTextField v-model="password" type="password" label="Hasło" />
    <MPasswordMeter :value="password" :labels="labels" :min-length="12" @score="score = $event" />
    <p class="sr-only" aria-live="polite">{{ spoken }}</p>
    <MTextField v-model="confirm" type="password" label="Powtórz hasło" />
    <p v-if="confirm && !matches" class="text-body-small text-error">Hasła nie są takie same</p>
    <p class="text-body-small text-on-surface-variant">{{ valid ? 'Gotowe' : 'Hasło musi mieć 12 znaków i być co najmniej dobre' }}</p>
  </div>
</template>
```

### Nuxt: Account form

```vue
<!-- nuxt -->
<script setup lang="ts">
const password = defineModel<string>({ default: '' })
const emit = defineEmits<{ strength: [score: number] }>()
const labels = ['Bardzo słabe', 'Słabe', 'Średnie', 'Dobre', 'Silne']
</script>

<template>
  <div class="flex flex-col gap-2">
    <MTextField v-model="password" type="password" label="Hasło" />
    <MPasswordMeter :value="password" :labels="labels" @score="emit('strength', $event)" />
  </div>
</template>
```

## Pitfalls

- It is a heuristic: a 9-character `Haslo123!` scores 4 ("Strong") although it is a very common pattern. There is no dictionary, entropy or breach check
  (source: pkg:src/components/MPasswordMeter.vue:27-35). Always enforce the policy on the server.
- Characters outside ASCII letters and digits count as the special-character point, including Polish letters such as ł or ż; a lowercase word with diacritics earns that point
  (inferred from source: pkg:src/components/MPasswordMeter.vue:33).
- The bar never shows zero segments for a non-empty value; the weakest password still fills one (source: pkg:src/components/MPasswordMeter.vue:39).
- `@score` also fires on creation (with `-1` for an empty value); initialize your ref to `-1` to avoid a flash of "enabled" logic
  (source: pkg:src/components/MPasswordMeter.vue:48).
- The meter has no two-way binding: pass the password with `value`, not `modelValue` (source: pkg:dist/api.json).
- `labels` must have five entries; a shorter array leaves higher levels without a label (source: pkg:src/components/MPasswordMeter.vue:46).
- Not announced to assistive technology (see Accessibility).

- The root is `<div class="flex flex-col gap-1">`, so `class` and attributes fall through to it; the bar has no fixed width and takes the width of its container (source: pkg:src/components/MPasswordMeter.vue:52-60).
- `value` is required and must be a string: `undefined` or `null` throws on `value.length`, so bind `password ?? ''` (source: pkg:src/components/MPasswordMeter.vue:13; pkg:src/components/MPasswordMeter.vue:37).
- Hydration is safe: the markup is a pure function of `value`, `labels` and `minLength` (source: pkg:src/components/MPasswordMeter.vue:37-46).
- A `minLength` of 8 awards the "long" points at 8 and 12 characters; a larger value (for example 12) moves them to 12 and 16, so lowering it makes weak passwords score higher (source: pkg:src/components/MPasswordMeter.vue:29-30).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mpasswordmeter
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MPasswordMeter.vue
- No example app in the docs registry uses it.
