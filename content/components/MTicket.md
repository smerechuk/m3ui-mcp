---
name: MTicket
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTicket }
related: [MOrderTicket, MReceipt, MCertificate, MQRCode, MBarcode, MCard]
keywords: [ticket, boarding pass, stub, perforated, route, voucher, event pass, bilet, karta pokładowa, kupon, oderwany odcinek, etykieta]
sources:
  - "pkg:src/components/MTicket.vue:1-209"
  - "pkg:src/__tests__/MTicket.test.ts:5-38"
  - "pkg:src/__tests__/ssr.test.ts:71-84"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:238"
  - "docs@a6d865f:src/pages/components/data-display/MTicket.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MTicket` renders a card-like ticket with a colored header band, an optional `from` -> `to` route header, a responsive key/value `fields` grid, and an optional tear-off `#stub` separated by a dashed perforation line and semicircular radial-gradient cut-out notches (source: pkg:src/components/MTicket.vue:23-30; pkg:src/components/MTicket.vue:81-209). It supports both `horizontal` (side stub) and `vertical` (bottom stub) orientations (source: pkg:src/components/MTicket.vue:54-56; pkg:src/__tests__/MTicket.test.ts:30-37). Not an M3 spec component.

## Usage

### When to use

- Boarding passes, courier/dispatch route cards, event passes, vouchers or warehouse transfer manifests with a scannable `MQRCode` or `MBarcode` in `#stub` (source: pkg:src/components/MTicket.vue:23-29; docs@a6d865f:src/pages/components/data-display/MTicket.vue).
- Transfer tickets showing origin (`from`) and destination (`to`) hub codes alongside structured `fields` (dock, carrier, weight, gate) (source: pkg:src/components/MTicket.vue:3-18; pkg:src/components/MTicket.vue:99-123).

### When not to use

- Interactive picking or kitchen queue tickets with timers and checkable lines: use `MOrderTicket`.
- Thermal-paper itemized sales receipts with monetary totals and `print()`: use `MReceipt`.
- Formal A4 certificates: use `MCertificate`.

## Anatomy and variants

- Root `<div class="m3-ticket">` with `data-orientation` (`"horizontal"` or `"vertical"`), divided into `.m3-ticket__main` and optional `.m3-ticket__stub` (rendered only when `#stub` is provided) (source: pkg:src/components/MTicket.vue:81-135; pkg:src/__tests__/MTicket.test.ts:23-28).
- Header band (customizable via `#header`): `icon` (`MIcon` size `24`), `title`, `subtitle` (source: pkg:src/components/MTicket.vue:88-96).
- Route (`from` / `to` `TicketStop`): displays large `code`, optional `name` and `time`, joined by a dotted divider with a `transport` `MIcon` (rotated `90deg` when `transport === 'flight'`) (source: pkg:src/components/MTicket.vue:99-115).
- `fields` (`TicketField[]`): rendered as a `<dl>` grid (`grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))]`); items with `strong: true` use `text-title-large font-medium text-primary` (source: pkg:src/components/MTicket.vue:117-122; pkg:src/__tests__/MTicket.test.ts:6-21).
- `orientation`: `'horizontal'` (default, stub width controlled by `stubSize`, default `'10rem'`) or `'vertical'` (stub stacked underneath) (source: pkg:src/components/MTicket.vue:54-57; pkg:src/components/MTicket.vue:147-187).
- `notch`: radius of the semicircular cut-outs in pixels (`12` by default) (source: pkg:src/components/MTicket.vue:58-59; pkg:src/components/MTicket.vue:84).

## Behavior

- Purely presentational: `MTicket` emits no events and maintains no internal state (source: pkg:src/components/MTicket.vue:1-78; pkg:dist/api.json).
- Perforated notch masking: when `#stub` is present, CSS `:has(.m3-ticket__stub)` applies matching `radial-gradient` masks to the adjoining corners of `.m3-ticket__main` and `.m3-ticket__stub` so the notches align regardless of content height, and a `repeating-linear-gradient` draws the dashed tear line (source: pkg:src/components/MTicket.vue:146-208).
- When `#stub` is absent, `.m3-ticket:not(:has(.m3-ticket__stub)) .m3-ticket__main` restores all four rounded corners (source: pkg:src/components/MTicket.vue:188-190).

## Styling

- `color` accepts M3 roles (`primary`, `secondary`, `tertiary`, `error`, `success`), setting matching `var(--color-on-<role>)` text, or any CSS color string with white (#fff) text (source: pkg:src/components/MTicket.vue:34; pkg:src/components/MTicket.vue:71-75; pkg:src/__tests__/MTicket.test.ts:30-37).
- Outer `.m3-ticket` uses CSS `filter: drop-shadow(...)` rather than `box-shadow` so the shadow follows the cut-out notches accurately (source: pkg:src/components/MTicket.vue:139-141).
- Surface uses `bg-surface-container-lowest` and `text-on-surface`, while strong fields and the route icon default to `text-primary` (source: pkg:src/components/MTicket.vue:87; pkg:src/components/MTicket.vue:107; pkg:src/components/MTicket.vue:120).

## Accessibility

- Uses `<dl>`, `<dt>`, `<dd>` for `fields` and marks the decorative route divider and perforation strip with `aria-hidden="true"` (source: pkg:src/components/MTicket.vue:105; pkg:src/components/MTicket.vue:117-122; pkg:src/components/MTicket.vue:132).
- `title`, `subtitle`, `from.name` and field values use `truncate`; ensure critical long identifiers aren't silently clipped on narrow viewports (source: pkg:src/components/MTicket.vue:92-93; pkg:src/components/MTicket.vue:119-120).

## SSR / Nuxt

- Renders cleanly on SSR without DOM APIs (`ssr.test.ts` passes) (source: pkg:src/__tests__/ssr.test.ts:71-84).
- Auto-imported in Nuxt as `<MTicket>` (source: nuxt:dist/module.mjs:56-60).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MTicket } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MTicket
    title="Warehouse Pass"
    subtitle="Dock 4 · Express"
    :fields="[
      { label: 'Carrier', value: 'DPD' },
      { label: 'Gate', value: 'B4', strong: true },
    ]"
  />
</template>
```

### Typical: horizontal route ticket with QR stub

```vue
<script setup lang="ts">
import { MTicket } from '@m3ui-vue/m3ui-vue'
import { MQRCode } from '@m3ui-vue/m3ui-vue/qrcode'
</script>

<template>
  <MTicket
    title="Międzymagazynowy transfer"
    subtitle="Kurs poranny"
    icon="local_shipping"
    color="tertiary"
    transport="local_shipping"
    :from="{ code: 'WAW', name: 'Warszawa Hub', time: '06:30' }"
    :to="{ code: 'KRK', name: 'Kraków Południe', time: '10:45' }"
    :fields="[
      { label: 'Palety', value: 12 },
      { label: 'Rampa', value: 'R-03', strong: true },
      { label: 'Waga', value: '1 840 kg' },
    ]"
    class="max-w-2xl"
  >
    <template #stub>
      <MQRCode value="TRF-2026-8841" :size="96" label="Kod transferu TRF-2026-8841" />
      <span class="font-mono text-label-small text-on-surface-variant">TRF-2026-8841</span>
    </template>
  </MTicket>
</template>
```

### Advanced: vertical mobile parcel voucher (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  shipmentCode: string
  courier: string
  destinationCode: string
}>()
</script>

<template>
  <MTicket
    :title="props.courier"
    subtitle="Przesyłka wychodząca"
    icon="package_2"
    orientation="vertical"
    :notch="10"
    :from="{ code: 'MAG-1', name: 'Pakowanie' }"
    :to="{ code: props.destinationCode, name: 'Odbiór' }"
    transport="arrow_forward"
    :fields="[
      { label: 'Koszyk', value: 'K-14' },
      { label: 'Priorytet', value: 'Next Day', strong: true },
    ]"
    class="max-w-xs"
  >
    <template #header>
      <div class="flex w-full items-center justify-between gap-2">
        <span class="text-title-medium font-medium">{{ props.courier }}</span>
        <MChip tone="neutral">{{ props.shipmentCode }}</MChip>
      </div>
    </template>
    <template #stub>
      <MBarcode :value="props.shipmentCode" :height="44" :width="1.5" label="Kod kreskowy przesyłki" />
    </template>
  </MTicket>
</template>
```

## Pitfalls

- `color="warning"` (or `info`, or any other role-like word) is not a role: it is used as a CSS colour string, which is invalid, so the band gets no background but still gets white text (a fixed hex ffffff) on the near-white `bg-surface-container-lowest` card and the title becomes unreadable. The role list is exactly `primary`, `secondary`, `tertiary`, `error`, `success`. For a themed warning band pass `color="var(--color-warning)"` after defining that role yourself (see the `color` foundation card); the text is then white, so check its contrast in both themes (source: pkg:src/components/MTicket.vue:34; pkg:src/components/MTicket.vue:71-75).
- The horizontal layout does not collapse on narrow screens: `flex-row` with a fixed `10rem` stub leaves a 360 px phone about 200 px for the main part (the `truncate` fields and route names clip). Pick `orientation="vertical"` for phones (the prop is not responsive; deciding it from `matchMedia` during setup causes a hydration mismatch, so set it after mount) (source: pkg:src/components/MTicket.vue:83; pkg:src/components/MTicket.vue:130; pkg:src/components/MTicket.vue:150-152).
- `stubSize` applies only in `orientation="horizontal"` (in `vertical` orientation the stub always spans full width) (source: pkg:src/components/MTicket.vue:56-57; pkg:src/components/MTicket.vue:150-152).
- Passing a light custom CSS `color` (other than the five M3 roles) pairs it with hardcoded white (#fff) band text, which can cause low contrast; customize `#header` when using light custom backgrounds (source: pkg:src/components/MTicket.vue:71-75).
- `filter: drop-shadow(...)` creates a stacking context and can appear slightly clipped if an ancestor has `overflow: hidden` with zero padding (inferred from source: pkg:src/components/MTicket.vue:139-141).
- The dashed divider and notches rely on CSS `:has(.m3-ticket__stub)` and `mask`; if you render an empty `<template #stub />` wrapper, the stub box and notches still render (source: pkg:src/components/MTicket.vue:128-134; pkg:src/components/MTicket.vue:160).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MTicket.vue and https://m3ui.dev/components/data-display/mticket
