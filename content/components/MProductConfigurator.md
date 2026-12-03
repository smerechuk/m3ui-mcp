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
  - "pkg:src/components/MProductConfigurator.vue:67-231"
  - "pkg:src/components/MProductConfigurator.vue:233-413"
  - "pkg:src/composables/useLocale.ts:531-540"
  - "pkg:src/__tests__/MProductConfigurator.test.ts:17-73"
  - "pkg:src/__tests__/ssr.test.ts:34"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md:228"
  - "docs@b784151:src/pages/components/inputs/MProductConfigurator.vue"
  - "pkg:src/directives/vRipple.ts:31-33"
  - "pkg:src/directives/vTooltip.ts:45-49"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A product variant and add-on configurator supporting `single`, `multiple` (with `min`/`max`), and `quantity` option groups rendered as `list`, `chips`, or `swatches`, with dynamic cross-option `isAvailable` checks, live `unitPrice` and `total` calculation, a quantity stepper, and a validated add action (source: pkg:src/components/MProductConfigurator.vue:1-54; pkg:src/components/MProductConfigurator.vue:105-231).

## Usage

### When to use

- Configuring an item with multiple attribute groups (size, color, packaging, extras, combo parts) where selections affect `unitPrice` and certain combinations can be out of stock (`isAvailable`) (source: pkg:src/components/MProductConfigurator.vue:43-46; pkg:src/components/MProductConfigurator.vue:196-209).
- Enforcing per-group rules (`required`, `min`, `max`) with automatic rule badges and disabling the submit button until every group is satisfied (source: pkg:src/components/MProductConfigurator.vue:180-194; pkg:src/components/MProductConfigurator.vue:375-379).

### When not to use

- Choosing a single option from a long searchable list: use `MSelect` or `MAutocomplete`.
- Displaying a read-only itemized bill after selection: use `MReceipt` or `MOrderTicket`.

## Anatomy and variants

- Optional `#header` slot above the `groups` list (source: pkg:src/components/MProductConfigurator.vue:235).
- Each `ProductOptionGroup` renders a heading (`h3`) — appending `: <selectedLabel>` when `display` is `'swatches'` or `'chips'` on a `single` group — and a rule pill (`data-rule`) showing `Required` / `Optional` / `Choose up to {n}` / `Choose at least {n}` / `Choose {n}`, colored `bg-error-container` when required and unsatisfied (source: pkg:src/components/MProductConfigurator.vue:180-192; pkg:src/components/MProductConfigurator.vue:245-258).
- Three `display` modes per group:
  - `list` (default): `MRadio` rows (`single`), `MCheckbox` rows (`multiple`), or `-`/`+` `MIconButton` rows (`quantity`), customizable via the `#option` slot (`{ group, option, selected, available }`) (source: pkg:src/components/MProductConfigurator.vue:301-366).
  - `chips`: rounded-sm toggle buttons with a leading check icon when selected and price deltas (source: pkg:src/components/MProductConfigurator.vue:280-299).
  - `swatches`: `44×44` circular color (`option.color`) or image (`option.image`) buttons with `v-ripple`, an outline ring when selected, and a diagonal strike-through when unavailable (source: pkg:src/components/MProductConfigurator.vue:261-277; pkg:src/components/MProductConfigurator.vue:385-404).
- Footer row (shown when `quantity !== null`, `actionLabel` is set, or `#action` slot is used): rounded quantity stepper (`1` to `maxQuantity`, default `99`) and primary `MButton` showing `<actionLabel> · <total>` (or custom `#action` receiving `{ valid, total, quantity, add }`) (source: pkg:src/components/MProductConfigurator.vue:369-380).

## Behavior

- **Selection model**: `modelValue` (`ProductSelection`) maps `group.key` to `string | undefined` (`single`), `string[]` (`multiple`), or `Record<string, number>` (`quantity`). Clicking the already-selected option in an optional `single` group clears it to `undefined`; in a `multiple` group with `max: 1`, picking another option replaces the selection directly instead of blocking (source: pkg:src/components/MProductConfigurator.vue:145-162).
- **Availability**: `available(g, o)` is `false` if `o.disabled` is true or `isAvailable(g, o, selection)` returns `false`; unavailable options cannot be picked and show crossed-out text or a diagonal stripe (source: pkg:src/components/MProductConfigurator.vue:135-138; pkg:src/components/MProductConfigurator.vue:296; pkg:src/components/MProductConfigurator.vue:358; pkg:src/__tests__/MProductConfigurator.test.ts:51-60).
- **Live pricing and validation**: `unitPrice` sums `basePrice` plus selected `option.price` values (multiplied by option count for `quantity` groups), `total` multiplies `unitPrice` by `quantity ?? 1` (both rounded to 2 decimal places), and `valid` checks that every group satisfies `rule(g).ok` (source: pkg:src/components/MProductConfigurator.vue:179-209; pkg:src/__tests__/MProductConfigurator.test.ts:18-49).
- **Events and exposed state**: emits `update:modelValue`, `update:quantity`, and `add` (`{ selection, quantity, unitPrice, total }`), and exposes `{ valid, unitPrice, total }` on the component instance (source: pkg:src/components/MProductConfigurator.vue:99-103; pkg:src/components/MProductConfigurator.vue:221-230).

## Styling

- Uses global (unscoped) `.m3-product-configurator`, `.m3-pc-swatch`, and `.m3-pc-chip` classes with M3 CSS variables (`--color-primary`, `--color-secondary`, `--color-on-surface`) and Tailwind tokens (`secondary-container`, `error-container`, `surface-container-high`, `outline-variant`) (source: pkg:src/components/MProductConfigurator.vue:234-289; pkg:src/components/MProductConfigurator.vue:384-412).
- Root `<div>` receives fallthrough `class` and attributes (inferred from source: pkg:src/components/MProductConfigurator.vue:234).

## Accessibility

- Each group `<section>` has `role="group"` and `aria-labelledby` pointing to its `<h3>` title; `list` items use `<ul role="list">` and `<label>` wrappers around `MRadio` / `MCheckbox` (source: pkg:src/components/MProductConfigurator.vue:237-247; pkg:src/components/MProductConfigurator.vue:302-341).
- Swatches and chips expose `aria-pressed`, and swatches set a descriptive `aria-label` (option label + signed price) and show the label in a `v-tooltip` (not a native `title`); a swatch has no visible text, so the group heading appends `: <selected label>` only for `single` groups (source: pkg:src/components/MProductConfigurator.vue:247; pkg:src/components/MProductConfigurator.vue:270-273; pkg:src/components/MProductConfigurator.vue:290).
- Quantity stepper buttons (`configDecrease`, `configIncrease`) and the product quantity container (`role="group"`, `configQuantity`) use localized `aria-label` strings (source: pkg:src/components/MProductConfigurator.vue:322-332; pkg:src/components/MProductConfigurator.vue:370-373; pkg:src/composables/useLocale.ts:538-540).

## SSR / Nuxt

- Auto-imported as `<MProductConfigurator>` in Nuxt. Passes SSR tests in Node when given `groups` (source: pkg:src/__tests__/ssr.test.ts:34; pkg:src/__tests__/ssr.test.ts:65-77).
- **Hydration**: checked, no risk. The markup depends only on the props (`groups`, `modelValue`, `quantity`, `basePrice`, `currency`), `Intl.NumberFormat(locale.lang)` and `useLocale`; nothing reads `Date`, `Math.random`, `window` or `navigator`. `v-ripple` and `v-tooltip` have no server-side props and their DOM work (creating the ripple layer and the tooltip `div`) happens in the browser only (source: pkg:src/components/MProductConfigurator.vue:105-231; pkg:src/directives/vTooltip.ts:45-49; pkg:src/directives/vRipple.ts:31-33).
- Group headings get the ids `m3pc-<group.key>` (not `useId`), so two configurators on one page with the same group keys produce duplicate ids and the `aria-labelledby` of the second points at the first heading (source: pkg:src/components/MProductConfigurator.vue:242-246).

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
const quantity = ref(1)
</script>

<template>
  <MProductConfigurator v-model="selection" v-model:quantity="quantity" :groups="groups" :base-price="49" currency="PLN" action-label="Dodaj" />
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

- `isAvailable` disables picking an option, but does not automatically deselect an already-chosen option when another group changes, nor does `valid` reject an already-selected unavailable option; clear invalid combinations in a `watch` on `modelValue` when `isAvailable` depends on other groups (inferred from source: pkg:src/components/MProductConfigurator.vue:135-194).
- `display: 'chips'` and `display: 'swatches'` do not render `-` buttons for `type: 'quantity'` groups (clicking a chip or swatch increments by 1 with no decrement UI); keep `display: 'list'` (the default) for `quantity` groups (inferred from source: pkg:src/components/MProductConfigurator.vue:261-336).
- `#option` slot replaces only the label/description inside `display: 'list'`; it is not rendered for `display: 'chips'` or `display: 'swatches'` (source: pkg:src/components/MProductConfigurator.vue:261-361).
- Pass `:quantity="null"` to hide the product-level quantity stepper (`quantity` defaults to `1`); `add` then emits `quantity: 1` (source: pkg:src/components/MProductConfigurator.vue:75-76; pkg:src/components/MProductConfigurator.vue:208; pkg:src/components/MProductConfigurator.vue:370).

- The component is fully controlled: without `v-model` on `modelValue` a click emits `update:modelValue` and nothing changes on screen, and without `v-model:quantity` the quantity stepper emits `update:quantity` but keeps showing `1` (it renders `props.quantity`). Bind both, or pass `:quantity="null"` to drop the stepper (source: pkg:src/components/MProductConfigurator.vue:105; pkg:src/components/MProductConfigurator.vue:131-133; pkg:src/components/MProductConfigurator.vue:208; pkg:src/components/MProductConfigurator.vue:216-219).
- `required` applies only to `single` groups; a `multiple` or `quantity` group is made mandatory with `min` (for example `min: 1`). `min` and `max` are ignored by `single` groups (source: pkg:src/components/MProductConfigurator.vue:180-191).
- A `multiple` group with `max: 1` behaves like a radio group that can be cleared: picking another option replaces the choice, and clicking the chosen one removes it (source: pkg:src/components/MProductConfigurator.vue:154-158).
- An option with `price` adds it once per selected option, or per unit in a `quantity` group; `basePrice` and option prices are plain numbers rounded to two decimals, so use whole minor units yourself if you need exact money maths (source: pkg:src/components/MProductConfigurator.vue:196-209).
- Swatch buttons are fixed `h-11 w-11` circles and chips `h-10 min-w-12` with `px-4`; long chip labels do not truncate and make the chip wider, wrapping in the `flex-wrap` row (source: pkg:src/components/MProductConfigurator.vue:261-267; pkg:src/components/MProductConfigurator.vue:280-286).
- The rule pill (`data-rule`) is a plain `<span>` outside the `h3` and is not linked to the group by ARIA, so "Required" or "Choose 2" is not announced with the group name (source: pkg:src/components/MProductConfigurator.vue:245-257).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/inputs/MProductConfigurator.vue; site: https://m3ui.dev/components/inputs/mproductconfigurator.
