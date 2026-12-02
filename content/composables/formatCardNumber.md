---
name: formatCardNumber
kind: function
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.4.0"
related: [detectCardBrand, luhnCheck, isValidCardNumber, isValidExpiry, MCreditCardInput, MTextField]
keywords: [format card number, card number mask, spaces, grouping, 4242 4242, input mask, credit card, display card, formatowanie numeru karty, maska karty, grupowanie cyfr, spacje, numer karty, wyświetlanie karty]
sources:
  - "pkg:src/composables/cardBrand.ts"
  - "pkg:src/components/MCreditCardInput.vue"
  - "pkg:src/__tests__/MCreditCardInput.test.ts"
  - "pkg:src/index.ts"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/components/inputs/MCreditCardInput.vue"
verified: { by: "v03-domain-helpers", at: "2026-11-28", method: "test-read" }
---

## Summary

`formatCardNumber(number)` keeps the digits of a string and inserts spaces where the detected network prints them: `"4242424242424242"` becomes `"4242 4242 4242 4242"`, an Amex number `"3782 822463 10005"` (source: pkg:src/composables/cardBrand.ts:73-83; pkg:src/__tests__/MCreditCardInput.test.ts:28-31).

## Usage

- Use it to display a stored (digits-only) number or to format a text field as the user types; `MCreditCardInput` keeps digits only in its value and shows them through this function (source: pkg:src/__tests__/MCreditCardInput.test.ts:47-54; pkg:src/components/MCreditCardInput.vue:81).
- It does not shorten the number: cap the length yourself with the network's `lengths` from `detectCardBrand` (source: pkg:src/composables/cardBrand.ts:74-82; pkg:src/components/MCreditCardInput.vue:140).
- The library has no masking helper: to show only the last digits, split the formatted result into groups, as in the advanced example (inferred from source: pkg:src/composables/cardBrand.ts:74-83).

## Returns

`string`: the digits with a single space after each position in the network's `gaps` (source: pkg:src/composables/cardBrand.ts:75-82).

## Lifecycle and SSR

Pure and synchronous; no browser APIs. Not auto-imported in Nuxt: import it from `@m3ui-vue/m3ui-vue` (source: pkg:src/index.ts:200; nuxt:dist/module.mjs:65-69).

## Behavior

- Non-digits are removed first, so already formatted input is reformatted, not doubled (source: pkg:src/composables/cardBrand.ts:75).
- The grouping follows `detectCardBrand(digits).gaps`: 4-4-4-4 for most networks; for Amex and Diners a space after the 4th and the 10th digit (4-6-5 for a 15-digit Amex) (source: pkg:src/composables/cardBrand.ts:35-36; pkg:src/composables/cardBrand.ts:76-80).
- It formats partial numbers too (`'4242'` stays `'4242'`, `'4242424242'` becomes `'4242 4242 42'`), but the grouping can change when a longer prefix changes the detected network (inferred from source: pkg:src/composables/cardBrand.ts:76-80).
- Empty or digit-less input gives `''` (source: pkg:src/composables/cardBrand.ts:75-82).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { formatCardNumber } from '@m3ui-vue/m3ui-vue'

const shown = formatCardNumber('4242424242424242')   // '4242 4242 4242 4242'
</script>

<template>
  <code>{{ shown }}</code>
</template>
```

### Typical: format while typing, keep digits in the model

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
import { MTextField, detectCardBrand, formatCardNumber } from '@m3ui-vue/m3ui-vue'

const digits = ref('')   // what you store and send
const shown = computed(() => formatCardNumber(digits.value))

function update(value: string | number) {
  const clean = String(value).replace(/\D/g, '')
  digits.value = clean.slice(0, Math.max(...detectCardBrand(clean).lengths))
}
</script>

<template>
  <MTextField :model-value="shown" label="Numer karty" autocomplete="cc-number" @update:model-value="update" />
</template>
```

### Advanced: the same grouping, rendered group by group

```vue
<script setup lang="ts">
import { computed } from 'vue'
import { detectCardBrand, formatCardNumber } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ number: string }>()

// formatCardNumber returns one string; splitting it on spaces gives the groups to style or to hide
const groups = computed(() => formatCardNumber(props.number).split(' ').filter(Boolean))
const brand = computed(() => detectCardBrand(props.number).name)
</script>

<template>
  <div class="flex items-center gap-2 tabular-nums" :aria-label="`Karta ${brand}`">
    <span v-for="(g, i) in groups" :key="i" :class="i < groups.length - 1 ? 'opacity-40' : ''">
      {{ i < groups.length - 1 ? '•'.repeat(g.length) : g }}
    </span>
  </div>
</template>
```

## Pitfalls

- The caret jumps when you rewrite an input's value on every keystroke; `MCreditCardInput` restores it with its own logic. For a hand-made field format on blur, or accept the jump (inferred from source: pkg:src/components/MCreditCardInput.vue:140-142).
- Gaps depend on the network, which depends on the prefix: the first digits of a number the library cannot place are grouped 4-4-4-4 (source: pkg:src/composables/cardBrand.ts:43).
- Do not store the formatted string: keep digits only (what `MCreditCardInput` does) and format for display (source: pkg:src/__tests__/MCreditCardInput.test.ts:47-54).
- Not auto-imported in Nuxt (source: nuxt:dist/module.mjs:65-69).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/inputs/MCreditCardInput.vue (the component the helper belongs to). Exported since 1.4.0 (source: lib@5999b7c:CHANGELOG.md:235).
