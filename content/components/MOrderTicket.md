---
name: MOrderTicket
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MOrderTicket }
related: [MTicket, MReceipt, MCountdown, MChip, MButton]
keywords: [order ticket, kitchen ticket, kds, comanda, queue card, checklist, timer, sla, zlecenie, bilet zamówienia, kompletacja, licznik czasu, lista pozycji]
sources:
  - "pkg:src/components/MOrderTicket.vue:1-217"
  - "pkg:src/__tests__/MOrderTicket.test.ts:13-68"
  - "pkg:src/__tests__/ssr.test.ts:30"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:232"
  - "docs@a6d865f:src/pages/components/data-display/MOrderTicket.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MOrderTicket` renders an interactive fulfillment/kitchen ticket card showing a prominent order `number`, destination `title`, an aging elapsed timer (`warnAfter` / `lateAfter` header color transitions), itemized lines with quantities, modifiers (`+` / `−`) and notes, and optional `#actions` (source: pkg:src/components/MOrderTicket.vue:38-48; pkg:src/components/MOrderTicket.vue:136-204). Tapping any line toggles it in `v-model:done` and emits `complete` when the last pending line is checked; all mounted `MOrderTicket` instances share a single module-level 1-second clock (source: pkg:src/components/MOrderTicket.vue:17-33; pkg:src/components/MOrderTicket.vue:124-129). Not an M3 spec component.

## Usage

### When to use

- Order-fulfillment boards, packing queue cards, KDS screens or batch-picking stations where operators need live SLA age cues and one-tap line completion (source: pkg:src/components/MOrderTicket.vue:38-41; docs@a6d865f:src/pages/components/data-display/MOrderTicket.vue).
- Read-only historical tickets with frozen elapsed duration (`finishedAt` + `readonly`) (source: pkg:src/components/MOrderTicket.vue:62-75; pkg:src/__tests__/MOrderTicket.test.ts:38-42).

### When not to use

- Counting down to a future deadline: use `MCountdown`.
- Customer-facing sales receipts with monetary math and `print()`: use `MReceipt`.
- Tear-off boarding passes or static route manifests: use `MTicket`.

## Anatomy and variants

- Header: order `#<number>`, optional `icon` + `title`, `#header` slot underneath, and right-aligned elapsed timer (`schedule` icon while active, `check_circle` when `finishedAt` is set) (source: pkg:src/components/MOrderTicket.vue:138-159).
- Aging states (`data-level` attribute on header):
  - `normal`: `bg-surface-container-highest text-on-surface` (also forced whenever `finishedAt` is provided) (source: pkg:src/components/MOrderTicket.vue:113-119; pkg:src/components/MOrderTicket.vue:141-145).
  - `warn`: `bg-tertiary-container text-on-tertiary-container` once `elapsed / 60 >= warnAfter` (default `10` min) (source: pkg:src/components/MOrderTicket.vue:79; pkg:src/components/MOrderTicket.vue:117; pkg:src/components/MOrderTicket.vue:142).
  - `late`: `bg-error-container text-on-error-container` once `elapsed / 60 >= lateAfter` (default `20` min) (source: pkg:src/components/MOrderTicket.vue:80; pkg:src/components/MOrderTicket.vue:116; pkg:src/components/MOrderTicket.vue:143).
- Lines (`items: OrderItem[]`): `<ul role="list">` of full-width `<button type="button">` rows showing `<quantity>×`, `name` (struck through and `opacity-50` when done), colored `modifiers`, optional `note`, and a trailing check icon when done; customizable via `#item` (`{ item, done }`) (source: pkg:src/components/MOrderTicket.vue:161-193).
- Order-level `note` banner and bottom `#actions` slot (`{ allDone, elapsed }`) (source: pkg:src/components/MOrderTicket.vue:195-202).

## Behavior

- Shared clock: a single module-level `setInterval(..., 1000)` starts on the first mounted ticket (`subscribe`) and clears on the last unmount (`unsubscribe`), keeping dozens of board tickets synchronized with one timer (source: pkg:src/components/MOrderTicket.vue:17-33; pkg:src/components/MOrderTicket.vue:90-93).
- Elapsed formatting: clamps `elapsed` to `>= 0` seconds and formats as `m:ss` under 1 hour or `h:mm:ss` at 1 hour and above (source: pkg:src/components/MOrderTicket.vue:100-111).
- Line toggling and completion: clicking a line emits `update:done` with the updated ID array; if the clicked item was not already done and every item is now done, `complete` is emitted immediately after `update:done` (source: pkg:src/components/MOrderTicket.vue:124-129; pkg:src/__tests__/MOrderTicket.test.ts:44-53).
- Modifiers: plain strings render with `kind: 'info'` (`text-on-surface-variant`); object modifiers with `kind: 'add'` prepend `'+ '` in `text-primary`, and `kind: 'remove'` prepend `'− '` in `text-error` (source: pkg:src/components/MOrderTicket.vue:5; pkg:src/components/MOrderTicket.vue:131-133; pkg:src/components/MOrderTicket.vue:175-184).
- `readonly`: disables row buttons (`disabled` attribute), changes cursor to default, and ignores clicks (source: pkg:src/components/MOrderTicket.vue:125; pkg:src/components/MOrderTicket.vue:166-168; pkg:src/__tests__/MOrderTicket.test.ts:55-59).

## Styling

- Card surface uses `bg-surface-container-low text-on-surface rounded-lg shadow-elevation-1` (source: pkg:src/components/MOrderTicket.vue:137).
- Hovering an enabled line tints with `8%` `on-surface` (`color-mix`), and keyboard focus-visible draws an inset 3px `secondary` outline (`outline-offset: -3px`) (source: pkg:src/components/MOrderTicket.vue:207-213).

## Accessibility

- Timer badge has `role="timer"` and an `aria-label` set to the elapsed text (source: pkg:src/components/MOrderTicket.vue:155).
- Each order line is a native `<button type="button">` with `aria-pressed` reflecting done state and `disabled` when `readonly` is true (source: pkg:src/components/MOrderTicket.vue:163-170; pkg:src/__tests__/MOrderTicket.test.ts:44-47).
- Note that `role="timer"` receives `aria-label` as `"9:00"` rather than a unit phrase; add context if screen-reader users inspect timers directly (inferred from source: pkg:src/components/MOrderTicket.vue:155).

## SSR / Nuxt

- Renders cleanly on SSR (`ssr.test.ts` renders `{ number: 1, createdAt: 0, items: [{ id: 1, name: 'Pizza' }] }`); the shared `window.setInterval` starts only on client mount when `typeof window !== 'undefined'` (source: pkg:src/components/MOrderTicket.vue:22-27; pkg:src/components/MOrderTicket.vue:90-93; pkg:src/__tests__/ssr.test.ts:30; pkg:src/__tests__/ssr.test.ts:65-77).
- Auto-imported in Nuxt as `<MOrderTicket>` (source: nuxt:dist/module.mjs:56-60).
- **Hydration mismatch.** The elapsed time (`m:ss` in the header, and the warn / late colour level) is derived from a module-level clock that setup refreshes with `Date.now()` when no ticket is mounted yet; the interval starts only in `onMounted`. The server HTML and the first client render are made at different seconds, so the timer text differs on hydration unless `finishedAt` is set (it freezes the value). The clock ref is module state shared by every ticket and every request on a server (source: pkg:src/components/MOrderTicket.vue:17-33; pkg:src/components/MOrderTicket.vue:90-93; pkg:src/components/MOrderTicket.vue:99-119).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MOrderTicket } from '@m3ui-vue/m3ui-vue'

const items = [
  { id: 1, name: 'Karton 30x20x15', quantity: 2 },
  { id: 2, name: 'Folia bąbelkowa', quantity: 1, note: 'Owinąć podwójnie' },
]
</script>

<template>
  <MOrderTicket number="ZAM-42" title="Stanowisko 3" :created-at="Date.now() - 180_000" :items="items" />
</template>
```

### Typical: v-model:done, modifiers, aging thresholds and complete event

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MOrderTicket, MButton } from '@m3ui-vue/m3ui-vue'

const items = [
  {
    id: 'sku-1',
    name: 'Zestaw śrub M6',
    quantity: 3,
    modifiers: [
      { label: 'Etykieta ostrzegawcza', kind: 'add' as const },
      { label: 'Bez faktury papierowej', kind: 'remove' as const },
    ],
  },
  { id: 'sku-2', name: 'Wkrętak krzyżakowy', note: 'Sprawdź partię B' },
]

const done = ref<(string | number)[]>(['sku-1'])
const completed = ref(false)
</script>

<template>
  <MOrderTicket
    v-model:done="done"
    number="A-17"
    title="Kurier InPost"
    icon="local_shipping"
    :created-at="Date.now() - 12 * 60_000"
    :items="items"
    :warn-after="10"
    :late-after="20"
    note="Priorytet przed 15:00"
    class="max-w-sm"
    @complete="completed = true"
  >
    <template #actions="{ allDone, elapsed }">
      <MButton variant="filled" :disabled="!allDone" class="w-full">
        {{ allDone ? `Zamknij (${Math.floor(elapsed / 60)}m)` : 'Zaznacz wszystkie pozycje' }}
      </MButton>
    </template>
  </MOrderTicket>
</template>
```

### Advanced: Packing queue board with frozen completed ticket (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const activeDone = ref<(string | number)[]>([])
const activeItems = [
  { id: 101, name: 'Kubek termiczny 500ml', quantity: 2, modifiers: [{ label: 'Sektor A-04-02', kind: 'info' as const }] },
  { id: 102, name: 'Bidon sportowy', quantity: 1, modifiers: [{ label: 'Sektor B-01-08', kind: 'info' as const }] },
]
const archivedItems = [{ id: 201, name: 'Termos stalowy 1L', quantity: 1 }]
</script>

<template>
  <div class="grid gap-4 md:grid-cols-2">
    <MOrderTicket
      v-model:done="activeDone"
      number="ORD-8841"
      title="Koszyk K-02 · DPD"
      icon="shopping_basket"
      :created-at="Date.now() - 22 * 60_000"
      :items="activeItems"
    >
      <template #header>
        <div class="mt-1 flex gap-1.5">
          <MChip tone="tertiary">Ekspres</MChip>
        </div>
      </template>
    </MOrderTicket>

    <MOrderTicket
      number="ORD-8839"
      title="Spakowane · DHL"
      icon="check_circle"
      :created-at="Date.now() - 600_000"
      :finished-at="Date.now() - 420_000"
      :items="archivedItems"
      :done="[201]"
      readonly
    />
  </div>
</template>
```

## Pitfalls

- When `items` is empty (`[]`), the `actions` slot receives `allDone: false` (`props.items.length > 0 && ...`), so the slot never reports all items complete on an empty order (source: pkg:src/components/MOrderTicket.vue:122).
- `complete` is only triggered by clicking a line in `toggle()`, not when `done` is updated externally from the parent; also note that `done` IDs must be unique across `items` (source: pkg:src/components/MOrderTicket.vue:124-129).
- Setting `finishedAt` freezes the timer and forces `data-level="normal"`, even if `finishedAt - createdAt` exceeded `lateAfter` (source: pkg:src/components/MOrderTicket.vue:113-119; pkg:src/__tests__/MOrderTicket.test.ts:38-42).
- Because `MOrderTicket` has no `v-model:done` default mutation locally, you must bind `v-model:done` (or handle `@update:done`) for clicked lines to visually cross out (source: pkg:src/components/MOrderTicket.vue:121-129).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MOrderTicket.vue and https://m3ui.dev/components/data-display/morderticket
