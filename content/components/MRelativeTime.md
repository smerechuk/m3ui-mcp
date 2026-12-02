---
name: MRelativeTime
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.6.0"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MRelativeTime }
related: [MCountdown, MAnimatedNumber, MOrderTicket]
keywords: [relative time, time ago, timestamp, time element, intl, auto refresh, czas względny, temu, znacznik czasu, data]
sources:
  - "pkg:src/components/MRelativeTime.vue:1-74"
  - "pkg:src/__tests__/MRelativeTime.test.ts:5-43"
  - "pkg:src/__tests__/ssr.test.ts:46"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md:893"
  - "lib@5999b7c:CHANGELOG.md:1089-1090"
  - "docs@b784151:src/pages/components/data-display/MRelativeTime.vue"
  - "docs@b784151:src/examples/registry.ts"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MRelativeTime` formats a timestamp (`Date`, epoch milliseconds or ISO string) as auto-updating human-readable relative text ("5 minutes ago", "in 2 hours", "now") inside a semantic `<time>` element with the full localized date in `title` (source: pkg:src/components/MRelativeTime.vue:2-6; pkg:src/components/MRelativeTime.vue:72-74). It uses `Intl.RelativeTimeFormat` with `numeric: 'auto'` and automatically adapts its refresh interval to the age of the timestamp (source: pkg:src/components/MRelativeTime.vue:26-67). Not an M3 spec component.

## Usage

### When to use

- Activity feeds, order/shipment audit logs, message timestamps and "last synced" indicators where human-friendly recency matters more than exact seconds (docs@b784151:src/pages/components/data-display/MRelativeTime.vue; docs@b784151:src/examples/registry.ts:36).
- Past or future timestamps that should update passively without occupying multiple digits or boxes (source: pkg:src/components/MRelativeTime.vue:28-52; pkg:src/__tests__/MRelativeTime.test.ts:6-21).

### When not to use

- Active countdowns with days/hours/minutes/seconds or a `finished` event: use `MCountdown`.
- Live rolling numeric counters or `h:mm:ss` timers: use `MAnimatedNumber`.
- Exact timestamps that must be immediately visible without hovering (invoices, printed labels, receipts): render a formatted date directly or use `MReceipt` / `MCertificate`.

## Anatomy and variants

- Single `<time>` root element with `datetime` set to the ISO string and `title` set to the absolute localized timestamp (source: pkg:src/components/MRelativeTime.vue:72-74).
- No visual variants, slots or events; all styling and attributes fall through directly to the `<time>` element (source: pkg:src/components/MRelativeTime.vue:10-18; pkg:dist/api.json).

## Behavior

- Locale resolution: uses `props.locale ?? appLocale.lang` from `useLocale()`, falling back to the app's configured M3UI locale automatically (source: pkg:src/components/MRelativeTime.vue:20-21; lib@5999b7c:CHANGELOG.md:1090).
- Magnitude divisions and adaptive refresh cadence (`DIVISIONS`):
  - `< 60` seconds: formats in `seconds`, refreshes every `1_000` ms (`1` s) (source: pkg:src/components/MRelativeTime.vue:29).
  - `< 60` minutes: formats in `minutes`, refreshes every `30_000` ms (`30` s) (source: pkg:src/components/MRelativeTime.vue:30).
  - `< 24` hours: formats in `hours`, refreshes every `60_000` ms (`1` min) (source: pkg:src/components/MRelativeTime.vue:31).
  - `< 7` days, `< 4.34524` weeks, `< 12` months: formats in `days` / `weeks` / `months`, refreshes every `3_600_000` ms (`1` h) (source: pkg:src/components/MRelativeTime.vue:32-34).
  - `years`: formats in `years` and stops scheduling timers (`tick: 0`) (source: pkg:src/components/MRelativeTime.vue:35; pkg:src/components/MRelativeTime.vue:45-47).
- `Intl.RelativeTimeFormat` is instantiated with `{ numeric: 'auto' }`, so `0` seconds renders `"now"` (in English) and `±1` day can render `"yesterday"` / `"tomorrow"` depending on locale (source: pkg:src/components/MRelativeTime.vue:58; pkg:src/__tests__/MRelativeTime.test.ts:18-21).
- `title` uses `date.toLocaleString(resolvedLocale)` for hover inspection (source: pkg:src/components/MRelativeTime.vue:69; pkg:src/components/MRelativeTime.vue:73).
- Timer cleanup runs on unmount via `clearTimeout` (source: pkg:src/components/MRelativeTime.vue:55).

## Styling

- Unstyled inline `<time>` element; apply M3 typescale and color utilities (`text-body-small text-on-surface-variant`, `tabular-nums`, etc.) directly to `<MRelativeTime>` (inferred from source: pkg:src/components/MRelativeTime.vue:72-74).

## Accessibility

- Uses semantic `<time datetime="...">` with an ISO-8601 timestamp for assistive technology and machine parsing, plus a native `title` attribute showing the absolute date/time on pointer hover (source: pkg:src/components/MRelativeTime.vue:73; pkg:src/__tests__/MRelativeTime.test.ts:23-29).
- Note that `title` is not reliably surfaced to keyboard-only or touch users; wrap in `MTooltip` or render the exact timestamp alongside it when the absolute time is critical (inferred from source: pkg:src/components/MRelativeTime.vue:73).

## SSR / Nuxt

- Tested in SSR (`ssr.test.ts` renders `{ value: new Date(0) }`) (source: pkg:src/__tests__/ssr.test.ts:46; pkg:src/__tests__/ssr.test.ts:65-77).
- Caveat: the immediate `date` watcher schedules a timer during initial setup (even on the server), so timestamps less than 1 year away create a `window.setTimeout` during SSR while unmount cleanup does not run on the server (inferred from source: pkg:src/components/MRelativeTime.vue:40-55).
- Auto-imported in Nuxt as `<MRelativeTime>` (source: nuxt:dist/module.mjs:56-60).
- **Hydration mismatch.** The visible text is computed from `Date.now()` and `Intl.RelativeTimeFormat` during setup on both sides, so the server HTML and the first client render are made at different instants ("5 seconds ago" vs "7 seconds ago"; a minute boundary changes the text), and the `title` attribute is `toLocaleString` in the server's time zone, which differs from the browser's. Vue reports a hydration mismatch for fixed, recent timestamps; wrap the component in `<ClientOnly>` when the value is within about a day of now (source: pkg:src/components/MRelativeTime.vue:23-24; pkg:src/components/MRelativeTime.vue:57-69; pkg:src/components/MRelativeTime.vue:73).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MRelativeTime } from '@m3ui-vue/m3ui-vue'

const createdAt = new Date(Date.now() - 5 * 60_000)
</script>

<template>
  <MRelativeTime :value="createdAt" />
</template>
```

### Typical: explicit locale and M3 typography

```vue
<script setup lang="ts">
import { MRelativeTime } from '@m3ui-vue/m3ui-vue'

const syncedAt = Date.now() - 45_000
const expectedDelivery = new Date(Date.now() + 2 * 3_600_000)
</script>

<template>
  <div class="flex flex-col gap-1 text-body-medium text-on-surface-variant">
    <span>Zsynchronizowano: <MRelativeTime :value="syncedAt" locale="pl" class="text-on-surface" /></span>
    <span>Planowana dostawa: <MRelativeTime :value="expectedDelivery" locale="pl" class="text-primary" /></span>
  </div>
</template>
```

### Advanced: order sync status in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{
  lastSyncIso: string
  orders: { id: string; number: string; updatedAt: number }[]
}>()
</script>

<template>
  <div class="flex flex-col gap-2">
    <p class="text-label-medium text-on-surface-variant">
      Ostatnia synchronizacja:
      <MRelativeTime :value="props.lastSyncIso" locale="pl" class="font-medium text-on-surface" />
    </p>
    <ul class="flex flex-col gap-1">
      <li v-for="order in props.orders" :key="order.id" class="flex justify-between text-body-small">
        <span class="text-on-surface">{{ order.number }}</span>
        <MRelativeTime :value="order.updatedAt" locale="pl" class="text-on-surface-variant" />
      </li>
    </ul>
  </div>
</template>
```

## Pitfalls

- Passing an invalid date string or `NaN` causes `date.value.toISOString()` in the template to throw a `RangeError` (`Invalid time value`); validate external timestamps before passing them to `value` (inferred from source: pkg:src/components/MRelativeTime.vue:23; pkg:src/components/MRelativeTime.vue:73).
- `watch(date, ...)` schedules a `setTimeout` immediately on setup (`immediate: true`), which can leave an uncleaned timer during Node SSR for recent timestamps, and causes server vs. client text differences if a boundary is crossed during hydration (inferred from source: pkg:src/components/MRelativeTime.vue:54-55).
- There is no prop to disable `numeric: 'auto'`; values around 0 seconds render `"now"` rather than `"0 seconds ago"` (source: pkg:src/components/MRelativeTime.vue:58; pkg:src/__tests__/MRelativeTime.test.ts:18-21).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/data-display/MRelativeTime.vue and https://m3ui.dev/components/data-display/mrelativetime
- Used by example apps: chat, feed, mail (https://m3ui.dev/examples).
