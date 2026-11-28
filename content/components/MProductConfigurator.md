---
name: MProductConfigurator
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MProductConfigurator }
related: [MRadio, MCheckbox, MIconButton, MButton, MChip]
keywords: [product configurator, variants, options, swatches, chips, quantity, pricing, availability, konfigurator produktu, warianty, opcje, cena, dostępność]
sources:
  - "pkg:src/components/MProductConfigurator.vue:1-40"
  - "pkg:src/components/MProductConfigurator.vue:66-230"
  - "pkg:src/components/MProductConfigurator.vue:232-412"
  - "pkg:src/composables/useLocale.ts:505-514"
  - "pkg:src/__tests__/MProductConfigurator.test.ts:17-73"
  - "pkg:src/__tests__/ssr.test.ts:34"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:90"
  - "docs@51b7fdc:src/pages/components/inputs/MProductConfigurator.vue"
verified: { by: "B1", at: "2026-11-27", method: "source-read" }
---

## Summary

A product variant and add-on configurator supporting `single`, `multiple` (with `min`/`max`), and `quantity` option groups rendered as `list`, `chips`, or `swatches`, with dynamic cross-option `isAvailable` checks, live `unitPrice` and `total` calculation, a quantity stepper, and a validated add action (source: pkg:src/components/MProductConfigurator.vue:1-54; pkg:src/components/MProductConfigurator.vue:104-230).

## Usage

### When to use

- Configuring an item with multiple attribute groups (size, color, packaging, extras, combo parts) where selections affect `unitPrice` and certain combinations can be out of stock (`isAvailable`) (source: pkg:src/components/MProductConfigurator.vue:43-46; pkg:src/components/MProductConfigurator.vue:195-208).
- Enforcing per-group rules (`required`, `min`, `max`) with automatic rule badges and disabling the submit button until every group is satisfied (source: pkg:src/components/MProductConfigurator.vue:179-193; pkg:src/components/MProductConfigurator.vue:374-378).

### When not to use

- Choosing a single option from a long searchable list: use `MSelect` or `MAutocomplete`.
- Displaying a read-only itemized bill after selection: use `MReceipt` or `MOrderTicket`.

## Anatomy and variants

- Optional `#header` slot above the `groups` list (source: pkg:src/components/MProductConfigurator.vue:234).
- Each `ProductOptionGroup` renders a heading (`h3`) — appending `: <selectedLabel>` when `display` is `'swatches'` or `'chips'` on a `single` group — and a rule pill (`data-rule`) showing `Required` / `Optional` / `Choose up to {n}` / `Choose at least {n}` / `Choose {n}`, colored `bg-error-container` when required and unsatisfied (source: pkg:src/components/MProductConfigurator.vue:179-191; pkg:src/components/MProductConfigurator.vue:244-257).
- Three `display` modes per group:
  - `list` (default): `MRadio` rows (`single`), `MCheckbox` rows (`multiple`), or `-`/`+` `MIconButton` rows (`quantity`), customizable via the `#option` slot (`{ group, option, selected, available }`) (source: pkg:src/components/MProductConfigurator.vue:300-365).
  - `chips`: rounded-sm toggle buttons with a leading check icon when selected and price deltas (source: pkg:src/components/MProductConfigurator.vue:279-298).
  - `swatches`: `44×44` circular color (`option.color`) or image (`option.image`) buttons with `v-ripple`, an outline ring when selected, and a diagonal strike-through when unavailable (source: pkg:src/components/MProductConfigurator.vue:260-276; pkg:src/components/MProductConfigurator.vue:384-403).
- Footer row (shown when `quantity !== null`, `actionLabel` is set, or `#action` slot is used): rounded quantity stepper (`1` to `maxQuantity`, default `99`) and primary `MButton` showing `<actionLabel> · <total>` (or custom `#action` receiving `{ valid, total, quantity, add }`) (source: pkg:src/components/MProductConfigurator.vue:368-379).

## Behavior

- **Selection model**: `modelValue` (`ProductSelection`) maps `group.key` to `string | undefined` (`single`), `string[]` (`multiple`), or `Record<string, number>` (`quantity`). Clicking the already-selected option in an optional `single` group clears it to `undefined`; in a `multiple` group with `max: 1`, picking another option replaces the selection directly instead of blocking (source: pkg:src/components/MProductConfigurator.vue:144-161).
- **Availability**: `available(g, o)` is `false` if `o.disabled` is true or `isAvailable(g, o, selection)` returns `false`; unavailable options cannot be picked and show crossed-out text or a diagonal stripe (source: pkg:src/components/MProductConfigurator.vue:134-137; pkg:src/components/MProductConfigurator.vue:295; pkg:src/components/MProductConfigurator.vue:357; pkg:src/__tests__/MProductConfigurator.test.ts:51-60).
- **Live pricing and validation**: `unitPrice` sums `basePrice` plus selected `option.price` values (multiplied by option count for `quantity` groups), `total` multiplies `unitPrice` by `quantity ?? 1` (both rounded to 2 decimal places), and `valid` checks that every group satisfies `rule(g).ok` (source: pkg:src/components/MProductConfigurator.vue:178-208; pkg:src/__tests__/MProductConfigurator.test.ts:18-49).
- **Events and exposed state**: emits `update:modelValue`, `update:quantity`, and `add` (`{ selection, quantity, unitPrice, total }`), and exposes `{ valid, unitPrice, total }` on the component instance (source: pkg:src/components/MProductConfigurator.vue:98-102; pkg:src/components/MProductConfigurator.vue:220-229).

## Styling

- Uses global (unscoped) `.m3-product-configurator`, `.m3-pc-swatch`, and `.m3-pc-chip` classes with M3 CSS variables (`--color-primary`, `--color-secondary`, `--color-on-surface`) and Tailwind tokens (`secondary-container`, `error-container`, `surface-container-high`, `outline-variant`) (source: pkg:src/components/MProductConfigurator.vue:233-288; pkg:src/components/MProductConfigurator.vue:383-411).
- Root `<div>` receives fallthrough `class` and attributes (inferred from source: pkg:src/components/MProductConfigurator.vue:233).

## Accessibility

- Each group `<section>` has `role="group"` and `aria-labelledby` pointing to its `<h3>` title; `list` items use `<ul role="list">` and `<label>` wrappers around `MRadio` / `MCheckbox` (source: pkg:src/components/MProductConfigurator.vue:236-246; pkg:src/components/MProductConfigurator.vue:301-340).
- Swatches and chips expose `aria-pressed`, and swatches set descriptive `aria-label` (option label + signed price) and `title` (source: pkg:src/components/MProductConfigurator.vue:269-272; pkg:src/components/MProductConfigurator.vue:289).
- Quantity stepper buttons (`configDecrease`, `configIncrease`) and the product quantity container (`role="group"`, `configQuantity`) use localized `aria-label` strings (source: pkg:src/components/MProductConfigurator.vue:321-331; pkg:src/components/MProductConfigurator.vue:369-372; pkg:src/composables/useLocale.ts:512-514).

## SSR / Nuxt

- Auto-imported as `<MProductConfigurator>` in Nuxt. Passes SSR tests in Node when given `groups` (source: pkg:src/__tests__/ssr.test.ts:34; pkg:src/__tests__/ssr.test.ts:65-77).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MProductConfigurator } from '@m3ui-vue/m3ui-vue'

const groups = [
  {
    key: 'size',
    label: 'Rozmiar',
    required: true,
    display: 'chips' as const,
    options: [
      { value: 's', label: 'S' },
      { value: 'm', label: 'M' },
      { value: 'l', label: 'L', price: 10 },
    ],
  },
]
const selection = ref<Record<string, string | string[] | Record<string, number> | undefined>>({})
</script>

<template>
  <MProductConfigurator v-model="selection" :groups="groups" :base-price="49" currency="PLN" action-label="Dodaj" />
</template>
```

### Typical: swatches, multi-select extras, and stock availability

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MProductConfigurator } from '@m3ui-vue/m3ui-vue'

type Selection = Record<string, string | string[] | Record<string, number> | undefined>

const groups = [
  {
    key: 'color',
    label: 'Kolor',
    required: true,
    display: 'swatches' as const,
    options: [
      { value: 'black', label: 'Czarny', color: '#212121' },
      { value: 'blue', label: 'Granatowy', color: '#1e3a8a' },
    ],
  },
  {
    key: 'size',
    label: 'Rozmiar',
    required: true,
    display: 'chips' as const,
    options: [
      { value: 'm', label: 'M' },
      { value: 'l', label: 'L' },
      { value: 'xl', label: 'XL', price: 15 },
    ],
  },
  {
    key: 'addons',
    label: 'Usługi dodatkowe',
    type: 'multiple' as const,
    max: 2,
    options: [
      { value: 'pack', label: 'Pakowanie prezentowe', price: 12, description: 'Pudełko zbiorcze z etykietą' },
      { value: 'insert', label: 'Wkładka ochronna', price: 5 },
    ],
  },
]

const selection = ref<Selection>({ color: 'black', size: 'm' })
const quantity = ref(1)

function isAvailable(group: { key: string }, option: { value: string }, sel: Selection) {
  return !(group.key === 'size' && option.value === 'xl' && sel.color === 'blue')
}
</script>

<template>
  <MProductConfigurator
    v-model="selection"
    v-model:quantity="quantity"
    :groups="groups"
    :base-price="89"
    currency="PLN"
    :is-available="isAvailable"
    action-label="Dodaj do zamówienia"
    class="max-w-md"
  />
</template>
```

### Advanced: per-option quantities, custom header/action slots, and exposed totals

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MCard, MProductConfigurator } from '@m3ui-vue/m3ui-vue'

type Selection = Record<string, string | string[] | Record<string, number> | undefined>

const configurator = ref<InstanceType<typeof MProductConfigurator> | null>(null)
const selection = ref<Selection>({ box: 'standard', inserts: { foam: 2 } })
const quantity = ref(2)

const groups = [
  {
    key: 'box',
    label: 'Typ kartonu',
    required: true,
    options: [
      { value: 'standard', label: 'Karton 3-warstwowy', description: 'Do 10 kg' },
      { value: 'heavy', label: 'Karton 5-warstwowy', price: 8, description: 'Do 25 kg' },
    ],
  },
  {
    key: 'inserts',
    label: 'Wypełniacze',
    type: 'quantity' as const,
    min: 1,
    max: 4,
    options: [
      { value: 'foam', label: 'Narożnik piankowy', price: 2.5 },
      { value: 'divider', label: 'Przekładka tekturowa', price: 1.5 },
    ],
  },
]

function onAdd(payload: { selection: Selection; quantity: number; unitPrice: number; total: number }) {
  console.log('Dodano zestaw:', payload)
}
</script>

<template>
  <MCard variant="outlined" class="max-w-md p-5">
    <MProductConfigurator
      ref="configurator"
      v-model="selection"
      v-model:quantity="quantity"
      :groups="groups"
      :base-price="24"
      currency="PLN"
      @add="onAdd"
    >
      <template #header>
        <p class="text-title-large font-medium">Zestaw wysyłkowy</p>
      </template>
      <template #action="{ valid, total, add }">
        <MButton class="flex-1" :disabled="!valid" @click="add">
          Zapisz zestaw ({{ total.toFixed(2) }} PLN)
        </MButton>
      </template>
    </MProductConfigurator>
  </MCard>
</template>
```

### Scenario: picking packing-station kit options in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const groups = [
  {
    key: 'tape',
    label: 'Taśma pakowa',
    required: true,
    display: 'chips' as const,
    options: [
      { value: 'acrylic', label: 'Akrylowa' },
      { value: 'paper', label: 'Papierowa', price: 4 },
    ],
  },
]
const selection = ref<Record<string, string | string[] | Record<string, number> | undefined>>({
  tape: 'acrylic',
})
</script>

<template>
  <MProductConfigurator
    v-model="selection"
    :groups="groups"
    :base-price="15"
    :quantity="null"
    currency="PLN"
    action-label="Zatwierdź kompletację"
    class="max-w-sm"
  />
</template>
```

## Pitfalls

- `isAvailable` disables picking an option, but does not automatically deselect an already-chosen option when another group changes, nor does `valid` reject an already-selected unavailable option; clear invalid combinations in a `watch` on `modelValue` when `isAvailable` depends on other groups (inferred from source: pkg:src/components/MProductConfigurator.vue:134-193).
- `display: 'chips'` and `display: 'swatches'` do not render `-` buttons for `type: 'quantity'` groups (clicking a chip or swatch increments by 1 with no decrement UI); keep `display: 'list'` (the default) for `quantity` groups (inferred from source: pkg:src/components/MProductConfigurator.vue:260-335).
- `#option` slot replaces only the label/description inside `display: 'list'`; it is not rendered for `display: 'chips'` or `display: 'swatches'` (source: pkg:src/components/MProductConfigurator.vue:260-360).
- Pass `:quantity="null"` to hide the product-level quantity stepper (`quantity` defaults to `1`); `add` then emits `quantity: 1` (source: pkg:src/components/MProductConfigurator.vue:74-75; pkg:src/components/MProductConfigurator.vue:207; pkg:src/components/MProductConfigurator.vue:369).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MProductConfigurator.vue; site: https://m3ui.dev/components/inputs/mproductconfigurator.
