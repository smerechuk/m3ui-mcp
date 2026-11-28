---
name: MPosKeypad
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MPosKeypad }
related: [MPinInput, MNumberField, MTextField, MButton]
keywords: [keypad, numpad, number pad, pos, point of sale, quantity, amount, pin, cash register, touch keypad, kiosk, klawiatura numeryczna, ilość, kwota, kasa, ekran dotykowy, kod pin, wprowadzanie liczby]
sources:
  - "pkg:src/components/MPosKeypad.vue:1-406"
  - "pkg:src/__tests__/MPosKeypad.test.ts:23-116"
  - "pkg:src/composables/useLocale.ts:490-493"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:88"
  - "docs@51b7fdc:src/pages/components/inputs/MPosKeypad.vue"
verified: { by: "c02-inputs-controls", at: "2026-11-26", method: "test-read" }
---

## Summary

A large touch keypad for amounts, quantities and PINs: it shows the value formatted (optionally as money), supports
cash-register entry, quick-amount chips and a due/change line, and takes the physical keyboard too. The value is a plain
decimal string.

## Usage

### When to use

- Entering a quantity or an amount on a touch device without opening the system keyboard (a handheld, a kiosk, a tablet at a packing station).
- Cash-style entry against an amount due, with the change shown (`due`).
- A short PIN pad (`mode="pin"`) that auto-submits at a given length.

### When not to use

- Text or mixed input: `MTextField`. Numbers typed with the system keyboard: `MNumberField` (stepper and validation).
- One-time codes sent to the user, with paste and autofill: `MPinInput`.
- Ranges or approximate values: `MSlider`.
- M3 has no keypad component; this is a library component (`m3: null`).

## Anatomy and variants

- **Modes** (`mode`): `amount` (default; decimals, money formatting), `integer` (whole numbers, no decimals) and `pin` (digits shown as dots,
  leading zeros kept) (source: pkg:src/components/MPosKeypad.vue:89; pkg:src/components/MPosKeypad.vue:318-325).
- **Keys**: a 3x4 grid `1`-`9`, then `.` (amount with decimals), `00` (cash-register entry) or `C` (clear, integer and pin), then `0` and a delete key
  (source: pkg:src/components/MPosKeypad.vue:100-106; pkg:src/components/MPosKeypad.vue:349-375).
- **Entry** (`entry`): `free` (default, with a decimal point) or `shift` (cash register: digits push in from the right, `1`,`2`,`5` gives 1.25, a `00` key replaces the point)
  (source: pkg:src/components/MPosKeypad.vue:90; pkg:src/components/MPosKeypad.vue:119-133; pkg:src/__tests__/MPosKeypad.test.ts:30-39).
- **Display**: the formatted value (`text-display-medium`) or, in pin mode, dots; the `#display` slot replaces it. `hideDisplay` removes the whole display region, so it also drops
  the `#display` slot and the due/change line (source: pkg:src/components/MPosKeypad.vue:316-335).
- **Currency**: `currency` is an ISO 4217 code and formats the display and the chips as money in the app locale (source: pkg:src/components/MPosKeypad.vue:170-192; pkg:src/__tests__/MPosKeypad.test.ts:40-44).
- **Quick amounts**: `quickAmounts` shows chips above the keys; `quickMode` is `set` (default, replaces the value) or `add` (adds to it, chips show `+`)
  (source: pkg:src/components/MPosKeypad.vue:225-231; pkg:src/components/MPosKeypad.vue:337-347; pkg:src/__tests__/MPosKeypad.test.ts:72-80).
- **Due and change**: with `due` it shows "Remaining: x" or "Change: x" under the value (not in pin mode)
  (source: pkg:src/components/MPosKeypad.vue:204-211; pkg:src/__tests__/MPosKeypad.test.ts:55-61).
- **Action button**: `actionLabel` (and optional `actionIcon`) shows a full-width `MButton`; the `#action` slot replaces it
  (source: pkg:src/components/MPosKeypad.vue:377-386).

## Behavior

- **v-model** is a string: `"12.50"` for amounts and the digits themselves for a PIN; it is `""` when empty. `update:modelValue` fires on every accepted key
  (source: pkg:src/components/MPosKeypad.vue:157-166).
- **Free entry rules**: no leading zeros (`0` then `1` gives `1`), one decimal point, at most `decimals` fractional digits, `.` on an empty value gives `0.`
  (source: pkg:src/components/MPosKeypad.vue:125-155; pkg:src/__tests__/MPosKeypad.test.ts:24-29).
- **Limits**: a key that would push the value over `max`, or the digit count over `maxLength`, is ignored (the `@key` event still fires); delete and clear always work
  (source: pkg:src/components/MPosKeypad.vue:112-116; pkg:src/components/MPosKeypad.vue:157-166; pkg:src/__tests__/MPosKeypad.test.ts:45-54).
- **PIN auto-submit**: in `pin` mode with `maxLength`, reaching that length emits `submit` on its own (source: pkg:src/components/MPosKeypad.vue:165; pkg:src/__tests__/MPosKeypad.test.ts:45-54).
- **`@key`** fires on every key press with `'0'`-`'9'`, `'00'`, `'.'`, `'backspace'` or `'clear'`, before limits are applied (source: pkg:src/components/MPosKeypad.vue:157-160).
- **Delete**: a tap removes one digit; holding it for 500 ms clears everything and the following click is swallowed (source: pkg:src/components/MPosKeypad.vue:233-256; pkg:src/__tests__/MPosKeypad.test.ts:81-92).
- **Submit**: the action button or Enter emits `submit` with the value. The button is disabled while the value is empty or below `due`, unless you set `actionDisabled`
  (source: pkg:src/components/MPosKeypad.vue:213-223; pkg:src/__tests__/MPosKeypad.test.ts:62-71).
- **Physical keyboard**: with `keyboard="focus"` (default) the root is focusable (`tabindex` 0) and accepts digits, `.` or `,`, Backspace, Escape and Delete (clear) and Enter (submit);
  `global` listens on the window but never steals keys from inputs, textareas, selects or editable elements; `none` turns it off (source: pkg:src/components/MPosKeypad.vue:262-295; pkg:src/__tests__/MPosKeypad.test.ts:93-116).
- **Haptics**: `haptics` calls the vibration API with 8 ms per key where supported (source: pkg:src/components/MPosKeypad.vue:160).
- **Disabled** ignores keys, chips and the keyboard, and removes the root from the tab order (source: pkg:src/components/MPosKeypad.vue:158; pkg:src/components/MPosKeypad.vue:313).

## Styling

- Keys are 64px high with `surface-container-highest` fill (delete and clear use `secondary-container`), a large corner radius that shrinks on press, and a ripple
  (source: pkg:src/components/MPosKeypad.vue:360-363; pkg:src/components/MPosKeypad.vue:390-405).
- The layout is a flex column with `gap-3`; width follows the parent, so constrain it (for example `max-w-xs`) for a phone-sized pad (source: pkg:src/components/MPosKeypad.vue:312).
- Use the `#display` slot alone for a custom readout (a large quantity with the item name), rather than restyling the default one. Do not add `hideDisplay`: it removes the region the slot
  renders in, so the slot would show nothing; use it only when the value is shown elsewhere (source: pkg:src/components/MPosKeypad.vue:316-331).
- The keypad focus outline (3px `secondary`) is a global rule on `.m3-pos-keypad`; it is unscoped CSS (source: pkg:src/components/MPosKeypad.vue:401-405).

## Accessibility

- The display region is `aria-live="polite"`, so the formatted value and the due/change line are announced as they change (source: pkg:src/components/MPosKeypad.vue:316).
- Keys are native buttons with `tabindex="-1"`: they are not in the Tab order; keyboard users focus the keypad root and type (source: pkg:src/components/MPosKeypad.vue:313; pkg:src/components/MPosKeypad.vue:355).
  Screen reader users who explore by touch can still activate each key.
- Delete and clear have `aria-label` from the locale keys `keypadDelete` ("Delete") and `keypadClear` ("Clear"); the due line uses `keypadRemaining` and `keypadChange`; the money and decimal
  separator follow `lang` of the locale (source: pkg:src/composables/useLocale.ts:490-493; pkg:src/composables/useLocale.ts:1075-1078; pkg:src/components/MPosKeypad.vue:170-192; pkg:src/components/MPosKeypad.vue:357-358).
- Digit keys have no label beyond their text. The root has no role or name; wrap it in a labelled group (`role="group"` with `aria-label`) that says what is being entered
  (inferred from source: pkg:src/components/MPosKeypad.vue:310-315).
- Touch: keys are 64px high, in a grid of three columns (source: pkg:src/components/MPosKeypad.vue:349-360).

## SSR / Nuxt

- Pure render from the props; the global key listener and vibration are only attached on the client (source: pkg:src/components/MPosKeypad.vue:286-299).
- Number formatting uses `Intl` with the locale `lang` (default `en`); set the Polish locale so the display uses `12,50` and the right currency format. Server and client must use the same
  locale to avoid a hydration mismatch (source: pkg:src/components/MPosKeypad.vue:170-192; pkg:src/composables/useLocale.ts:626).
- Nuxt: auto-registered as `<MPosKeypad>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPosKeypad } from '@m3ui-vue/m3ui-vue'

const amount = ref('')
</script>

<template>
  <MPosKeypad v-model="amount" class="max-w-xs" />
</template>
```

### Typical: quantity with a confirm button

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPosKeypad } from '@m3ui-vue/m3ui-vue'

const emit = defineEmits<{ confirm: [quantity: number] }>()

const quantity = ref('')

function confirm(value: string) {
  const parsed = Number(value)
  if (parsed > 0) emit('confirm', parsed)
  quantity.value = ''
}
</script>

<template>
  <div role="group" aria-label="Ilość do wpisania" class="mx-auto max-w-xs">
    <MPosKeypad
      v-model="quantity"
      mode="integer"
      :max-length="4"
      action-label="Zatwierdź"
      haptics
      @submit="confirm"
    />
  </div>
</template>
```

### Advanced: payment against an amount due, quick amounts and a custom display

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPosKeypad } from '@m3ui-vue/m3ui-vue'

const due = 47.5
const tendered = ref('')

function pay(value: string) {
  console.info('przyjęto', value)
}
</script>

<template>
  <MPosKeypad
    v-model="tendered"
    currency="PLN"
    entry="shift"
    :due="due"
    :quick-amounts="[50, 100, 200]"
    quick-mode="set"
    action-label="Przyjmij płatność"
    action-icon="payments"
    keyboard="global"
    class="max-w-sm"
    @submit="pay"
  >
    <template #display="{ formatted, amount }">
      <div class="flex w-full flex-col items-end">
        <span class="text-label-large text-on-surface-variant">Wpłacono</span>
        <span class="text-display-small tabular-nums" :class="amount >= due ? 'text-primary' : 'text-on-surface'">{{ formatted }}</span>
      </div>
    </template>
  </MPosKeypad>
</template>
```

### Scenario: pick quantity on a handheld, Nuxt

Warehouse quantity entry: integer mode, a limit equal to the quantity left to pick, submit on the action button.

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{ remaining: number; itemName: string }>()
const emit = defineEmits<{ confirm: [quantity: number] }>()

const entered = ref('')

function submit(value: string) {
  const quantity = Number(value)
  if (quantity >= 1 && quantity <= props.remaining) emit('confirm', quantity)
}
</script>

<template>
  <section :aria-label="`Ilość: ${props.itemName}`" class="mx-auto flex max-w-xs flex-col gap-2">
    <p class="text-title-medium">{{ props.itemName }}</p>
    <MPosKeypad
      v-model="entered"
      mode="integer"
      :max="props.remaining"
      action-label="Potwierdź"
      haptics
      @submit="submit"
    >
      <template #display="{ formatted }">
        <div class="flex w-full items-baseline justify-end gap-2">
          <span class="text-display-medium tabular-nums">{{ formatted || '0' }}</span>
          <span class="text-body-large text-on-surface-variant">z {{ props.remaining }}</span>
        </div>
      </template>
    </MPosKeypad>
  </section>
</template>
```

## Pitfalls

- Enter and the global keyboard submit even when no action button is shown: the disabled check in `submit` is skipped unless `actionLabel` or `actionDisabled` is set,
  so a due amount not yet covered, or an empty value, can still emit `submit` from the keyboard. Validate in your handler
  (inferred from source: pkg:src/components/MPosKeypad.vue:220-223).
- The model is a string. Convert with `Number(value)` and treat `''` as no value; `"0"` and `"0."` are possible intermediate values (source: pkg:src/components/MPosKeypad.vue:125-155).
- `mode="integer"` ignores `decimals` and `entry`; the bottom-left key becomes `C` (clear) (source: pkg:src/components/MPosKeypad.vue:89-90; pkg:src/components/MPosKeypad.vue:100-104).
- `max` is not applied in pin mode; use `maxLength` instead (source: pkg:src/components/MPosKeypad.vue:112-116).
- In pin mode the model holds the real PIN, only the display hides it; do not log it, and clear it after `submit` (source: pkg:src/components/MPosKeypad.vue:195; pkg:src/components/MPosKeypad.vue:318-325).
- `keyboard="global"` binds a window listener for as long as the keypad is mounted; two global keypads on one page both react to the same keys. Keep one (source: pkg:src/components/MPosKeypad.vue:278-295).
- A quick amount in `set` mode replaces what was typed and is capped to `max`; in `add` mode it adds (source: pkg:src/components/MPosKeypad.vue:225-231).
- The English default strings (`Delete`, `Clear`, `Change`, `Remaining`) and `lang` need a Polish `M3Locale`; otherwise the keypad shows English labels and `12.50` formatting
  (source: pkg:src/composables/useLocale.ts:1075-1078; pkg:src/composables/useLocale.ts:626).
- Unscoped global CSS: the `.m3-pos-key` and `.m3-pos-keypad` rules apply to anything with those classes (source: pkg:src/components/MPosKeypad.vue:390-405).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mposkeypad
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MPosKeypad.vue
- No example app in the docs registry uses it.
