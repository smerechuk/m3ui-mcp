---
name: MPhoneInput
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.2"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MPhoneInput }
related: [MTextField, MMaskField, MCreditCardInput, MSelect, MForm, formatPhone, isValidPhone, parsePhone]
keywords: [phone input, phone number, telephone, country code, calling code, e164, flag, country selector, international, sms]
sources:
  - "pkg:src/components/MPhoneInput.vue:1-139"
  - "pkg:src/components/MPhoneInput.vue:169-238"
  - "pkg:src/components/MPhoneInput.vue:253-372"
  - "pkg:src/components/MPhoneInput.vue:385-528"
  - "pkg:src/composables/phoneNumber.ts:1-137"
  - "pkg:src/data/phone-countries.ts:23"
  - "pkg:src/__tests__/MPhoneInput.test.ts:9-97"
  - "pkg:dist/api.json"
  - "lib@ed784d6:CHANGELOG.md:279"
  - "docs@a6729cf:src/pages/components/inputs/MPhoneInput.vue"
  - "https://nuxt.com/docs/4.x/api/components/teleports"
  - "pkg:src/composables/useLocale.ts:1005-1006"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A phone number field with a country selector (flag, calling code, searchable list of countries named by `Intl`). The
number is formatted with the country's mask while typed and bound as E.164 (`+48123456789`) or `null`, ready for an API
or an SMS provider. A full international number typed or pasted switches the country. It takes part in `MForm`
validation like the other fields.

## Usage

### When to use

- Collecting a contact phone number that must be stored in one canonical, international form (source: pkg:src/components/MPhoneInput.vue:2-8).
- Any screen where the country can vary: the selector, the pinned countries (`preferred`) and the allowed countries
  (`countries`) shape the list (source: pkg:src/components/MPhoneInput.vue:50-57).

### When not to use

- A national number in a fixed shape with no country: `MMaskField` with a custom pattern.
- A display of a stored number: use the exported helpers `formatPhone`, `isValidPhone`, `parsePhone`, `phoneCountries`
  and `flagEmoji` (source: lib@ed784d6:CHANGELOG.md:279; pkg:src/composables/phoneNumber.ts:121-137).
- Not libphonenumber: masks exist for the most used countries and the rest follow plain E.164 length rules, so it cannot
  tell mobile from landline or reject unassigned prefixes (source: pkg:src/composables/phoneNumber.ts:3-8).

## Anatomy and variants

- Root: `<div class="m3-phone-input flex flex-col gap-1">`. Since 1.11.0 `class`, `style` and `data-*` go on it and every
  other attribute (`id`, `aria-*`, `autocomplete`, native listeners) on the number `<input>` (source: pkg:src/components/MPhoneInput.vue:42; pkg:src/components/MPhoneInput.vue:386; pkg:src/components/MPhoneInput.vue:446).
- Inside it, a `h-14` field row (`filled`: rounded top corners, bottom border; `outlined`: `mt-2` and a full border)
  holds a floating `<label>` (`truncate`, always floated because the calling code is always visible), the country
  button (`m3-phone-country`: flag, `+code`, arrow) and an `<input type="tel" class="min-w-0 flex-1">`. A `hint` or an
  error `<p>` sits below (source: pkg:src/components/MPhoneInput.vue:387-464).
- The label of the outlined variant is cut out of the border with a `--field-bg` background (`fieldBg` overrides the
  auto-detected colour) and limited to `max-w-[calc(100%-1.5rem)]` (source: pkg:src/components/MPhoneInput.vue:409-417).
- The country list is a menu surface (`surface-container`, elevation 2, `rounded-xs`, up to `min(360px, 100vh-16px)`
  high, at least 280px wide, `fixed z-500`) teleported to `body`, with a search field, optional pinned countries followed
  by a separator, and every country with flag, truncated name and code (source: pkg:src/components/MPhoneInput.vue:293-303;
  pkg:src/components/MPhoneInput.vue:467-527).
- `flags` false hides the flag emoji. The `#flag` slot (receives `iso2`) replaces them and is rendered both on the button
  and in every list row, so use a small inline element; useful on Windows, which has no flag emoji
  (source: pkg:src/components/MPhoneInput.vue:12-13; pkg:src/components/MPhoneInput.vue:436-438; pkg:src/components/MPhoneInput.vue:515-517).
- Poland uses the mask `### ### ###` (9 digits) (source: pkg:src/data/phone-countries.ts:23).

## Behavior

- **Value**: `update:modelValue` carries E.164 (`+` calling code and the national digits) or `null` when empty
  (source: pkg:src/components/MPhoneInput.vue:126; pkg:src/composables/phoneNumber.ts:116-119; pkg:src/__tests__/MPhoneInput.test.ts:38-44).
- **Typing**: input is reduced to digits, a leading trunk zero is dropped (except for Italy, the Vatican and San Marino),
  the total is capped at 15 digits including the calling code, and the text is reformatted with the caret kept after the
  same digit (source: pkg:src/components/MPhoneInput.vue:161-200; pkg:src/composables/phoneNumber.ts:42-50).
- **International input**: text starting with `+` or `00` is parsed and the country changes to the one that owns the
  calling code; for shared codes (+1) the current country wins if it has that code. Unparseable text empties the
  number (source: pkg:src/components/MPhoneInput.vue:169-183; pkg:src/composables/phoneNumber.ts:52-68; pkg:src/__tests__/MPhoneInput.test.ts:52-57).
- **Backspace after a separator** deletes the digit before it instead of a separator the mask would restore
  (source: pkg:src/components/MPhoneInput.vue:202-213; pkg:src/__tests__/MPhoneInput.test.ts:59-67).
- **Initial country**, in order: `country`, the country of the bound number, `defaultCountry`, the region of the app
  locale (the `locale` prop, else the locale given to `createM3UI`, default `en`, which resolves to US), else US.
  `navigator.language` is read only when that locale has no usable region. The browser language is therefore NOT used by
  default: with the default `en` locale every visitor starts on US unless you pass `country`/`defaultCountry`. When
  `country` is not set the field emits `update:country` during setup with the chosen country (source: pkg:src/components/MPhoneInput.vue:111-123;
  pkg:src/components/MPhoneInput.vue:140-141; pkg:src/composables/useLocale.ts:1005-1006).
- **Changing the country** keeps the typed digits (re-normalised for the new country) and emits the new E.164. A `country`
  prop change is followed through `watch` (source: pkg:src/components/MPhoneInput.vue:129; pkg:src/components/MPhoneInput.vue:143-149).
- **External model changes** re-parse the number and may switch the country and emit `update:country`
  (source: pkg:src/components/MPhoneInput.vue:130-138).
- **Validity**: a number is valid when its digit count fits one of its country's masks (and starts with the mask's
  leading digits, if any); a country without masks needs at least 4 national digits, and the calling code plus the
  digits at most 15 (the file comment says "4 to 14", which only holds for one-digit calling codes)
  (source: pkg:src/composables/phoneNumber.ts:70-73; pkg:src/composables/phoneNumber.ts:109-114). `update:valid` fires whenever
  validity changes, including once at setup (`immediate`), so an empty field starts as `false` (source: pkg:src/components/MPhoneInput.vue:139).
- **Validation and form**: the built-in "Incomplete phone number" check (locale key `phoneInvalid`, or `errorLabel`) is one
  more rule appended after your `rules`; it applies with `validate` (default true) only when there are digits.
  `validateOn` (default: on leaving the field), `validateDebounce`, `name` and `disabled` work as in `MTextField` and
  inside an `MForm`; rules run on the E.164 value (source: pkg:src/components/MPhoneInput.vue:65-71; pkg:src/components/MPhoneInput.vue:215-237).
- **`required`** always draws the red asterisk, but it only blocks anything inside an `MForm` or when `rules` is set
  (source: pkg:src/components/MPhoneInput.vue:222-223; pkg:src/components/MPhoneInput.vue:420).
- **Country list**: opens from the button (`openList` focuses the search box); the search matches the translated name
  (accent-insensitive), the ISO code or the calling code; ArrowUp / ArrowDown move, Enter chooses, Tab closes without
  moving focus back, Escape closes and refocuses the button (source: pkg:src/components/MPhoneInput.vue:253-286;
  pkg:src/components/MPhoneInput.vue:305-348).
- **`countries`** only filters the list; it does not stop `country`, `defaultCountry` or a pasted international number
  from selecting a country outside it (source: pkg:src/components/MPhoneInput.vue:269-275; pkg:src/components/MPhoneInput.vue:122-123).
- **Events**: `update:modelValue`, `update:country`, `update:valid` and `blur` (focus left the field and its open list)
  (source: pkg:src/components/MPhoneInput.vue:92-97; pkg:src/components/MPhoneInput.vue:369-372).
- **Exposed**: `focus()`, `validate()`, `resetValidation()` and `valid` (source: pkg:src/components/MPhoneInput.vue:374-382).
- Country names come from `Intl.DisplayNames` in the `locale` prop or the app locale (source: pkg:src/components/MPhoneInput.vue:100; pkg:src/components/MPhoneInput.vue:253-267).

## Styling

- Same field chrome as `MTextField` (filled or outlined, `fieldBg` for the label cut-out), with the country button
  inside the field on the left (`ms-1`, `shrink-0`) (source: pkg:src/components/MPhoneInput.vue:387-427).
- The input has a real placeholder, by default an example number in the country's first mask (digits 1 to 9); set
  `placeholder` to override (source: pkg:src/components/MPhoneInput.vue:152-156; pkg:src/components/MPhoneInput.vue:453).
- Error state colours the border, label and caret with `error`; disabled uses `on-surface` at 38% (source: pkg:src/components/MPhoneInput.vue:391-408; pkg:src/components/MPhoneInput.vue:457).
- The list is `z-500` and follows scroll and resize while open, and closes when the field scrolls out of sight
  (source: pkg:src/components/MPhoneInput.vue:355-356; pkg:src/components/MPhoneInput.vue:477).

## Accessibility

- The country button is named "Country: <name> +<code>" (locale key `phoneCountry`) with `aria-haspopup="listbox"`,
  `aria-expanded` and `aria-controls`; the search box is a combobox named by `phoneSearchCountry` with
  `aria-activedescendant`; the list is a `listbox` of options with `aria-selected` (source: pkg:src/components/MPhoneInput.vue:424-435;
  pkg:src/components/MPhoneInput.vue:483-505).
- The input is a telephone-type input with `inputmode` tel, `autocomplete` tel, `aria-invalid` in the error state and
  `aria-describedby` pointing at the hint or the error text. The error `<p>` has `role="alert"` (source: pkg:src/components/MPhoneInput.vue:443-464).
- Flags are `aria-hidden`; the name and code carry the meaning (source: pkg:src/components/MPhoneInput.vue:437; pkg:src/components/MPhoneInput.vue:516).
- The list joins the Escape stack, so Escape closes only the list and returns focus to the button
  (source: pkg:src/components/MPhoneInput.vue:316-320; pkg:src/components/MPhoneInput.vue:348).

## SSR / Nuxt

Safe for SSR and hydration. Setup reads `navigator` only behind a `typeof navigator !== 'undefined'` guard and only as a
fallback after the app locale, which always resolves (default `en` gives US), so server and browser pick the same
country unless the locale itself is not a valid region-bearing tag. `Intl.DisplayNames` and `Intl.Locale` get the same
inputs on both sides. The country list (v-if="open" inside `Teleport to="body"`) and its document listeners exist only
after the user opens it, and `useFollowAnchor` attaches its `window` listeners only while open
(source: pkg:src/components/MPhoneInput.vue:111-123; pkg:src/components/MPhoneInput.vue:356-363; pkg:src/components/MPhoneInput.vue:467-475;
pkg:src/composables/_useFollowAnchor.ts:81-107). Because the browser language is not used, a Nuxt app that wants the visitor's
country must pass `country` or `defaultCountry` itself (for example from a request header). Auto-imported as `<MPhoneInput>`.

- **Nuxt and `Teleport to="body"`**: Nuxt documents SSR support for teleports to the #teleports target only, and expects `<ClientOnly>` for other targets such as `body` (source: https://nuxt.com/docs/4.x/api/components/teleports). While the teleported part is closed (v-if) there is nothing to hydrate, but if a hydration warning ever names the teleport (for example after opening it before hydration finishes), wrap the component in `<ClientOnly>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPhoneInput } from '@m3ui-vue/m3ui-vue'

const phone = ref<string | null>(null)
</script>

<template>
  <MPhoneInput v-model="phone" label="Telefon" country="PL" />
</template>
```

### Typical: v-model, country binding and validity, outlined

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPhoneInput } from '@m3ui-vue/m3ui-vue'

const phone = ref<string | null>(null)
const country = ref('PL')
const valid = ref(false)
</script>

<template>
  <MPhoneInput
    v-model="phone"
    v-model:country="country"
    label="Telefon kontaktowy"
    variant="outlined"
    required
    hint="Numer zapisujemy w formacie międzynarodowym"
    @update:valid="valid = $event"
  />
  <p class="text-body-small text-on-surface-variant">{{ phone ?? 'brak numeru' }} · {{ valid ? 'poprawny' : 'niepełny' }}</p>
</template>
```

### Advanced: limited countries, pinned countries and a custom flag

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPhoneInput } from '@m3ui-vue/m3ui-vue'

const phone = ref<string | null>(null)
const countries = ['PL', 'DE', 'CZ', 'SK', 'LT']
</script>

<template>
  <MPhoneInput
    v-model="phone"
    label="Telefon"
    default-country="PL"
    :countries="countries"
    :preferred="['PL']"
  >
    <template #flag="{ iso2 }">
      <span class="text-label-small font-medium">{{ iso2 }}</span>
    </template>
  </MPhoneInput>
</template>
```

### Scenario: contact phone for a carrier

```vue
<!-- nuxt -->
<script setup lang="ts">
const phone = defineModel<string | null>({ default: null })
const emit = defineEmits<{ valid: [ok: boolean] }>()
</script>

<template>
  <MPhoneInput
    v-model="phone"
    label="Telefon kontaktowy"
    variant="outlined"
    default-country="PL"
    :preferred="['PL']"
    @update:valid="emit('valid', $event)"
  />
</template>
```

## Pitfalls

- The browser language does not choose the country. With the default `en` app locale the field starts on US for every
  visitor; pass `country` or `defaultCountry` (or set the app locale to a regional tag such as `pl-PL`)
  (source: pkg:src/components/MPhoneInput.vue:111-123; pkg:src/composables/useLocale.ts:1005-1006).
- The bound value is E.164 with the country code, not what is shown: show it with `formatPhone` (it takes `prefer` for
  shared codes) (source: pkg:src/composables/phoneNumber.ts:121-126).
- `update:valid` is `false` for an empty field, so an optional phone must not be treated as a failure when empty; check
  the model for `null` first (source: pkg:src/composables/phoneNumber.ts:110-111; pkg:src/components/MPhoneInput.vue:139).
- Listen to validity with `@update:valid`. `valid` is an exposed member, not a declared prop, so a two-way binding on
  it would also pass a stray `valid` attribute to the root element (inferred from source: pkg:src/components/MPhoneInput.vue:44-90;
  pkg:src/components/MPhoneInput.vue:374-382).
- The component emits `update:country` and `update:valid` during setup; a parent that reacts to them (a dirty flag, a
  request) must ignore the first call (source: pkg:src/components/MPhoneInput.vue:139-141).
- Setting `country` to an unknown ISO code is ignored on later changes; at the start the field shows US data for it
  (source: pkg:src/components/MPhoneInput.vue:124; pkg:src/components/MPhoneInput.vue:143-145).
- A national number typed without `+` or `00` is read as belonging to the selected country: leading zeros are removed
  and only digits are kept, so pasting "0048 ..." is international but "048 ..." is not (source: pkg:src/components/MPhoneInput.vue:169-187;
  pkg:src/composables/phoneNumber.ts:45-50).
- A number longer than the country's masks is accepted up to 15 digits and shown after the longest mask, but it is
  reported as invalid (source: pkg:src/composables/phoneNumber.ts:91-114).
- `required` alone, outside an `MForm` and without `rules`, only adds the asterisk; nothing blocks an empty value
  (source: pkg:src/components/MPhoneInput.vue:222-223).
- `validate` false removes the built-in "incomplete" error but not the `update:valid` event
  (source: pkg:src/components/MPhoneInput.vue:139; pkg:src/components/MPhoneInput.vue:216).
- The `#flag` slot renders on the button and in each list row; a heavy component there is repeated for every country
  (source: pkg:src/components/MPhoneInput.vue:436-438; pkg:src/components/MPhoneInput.vue:515-517).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mphoneinput
- GitHub: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/inputs/MPhoneInput.vue
- Used by example apps: none in the registry.
