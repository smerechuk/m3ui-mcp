---
name: MAnimatedNumber
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.1.3"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MAnimatedNumber }
related: [MCountdown, MRelativeTime, MStatCard, MSparkline, motionSprings]
keywords: [animated number, odometer, counter, rolling digits, currency, duration, time, intl, spring]
sources:
  - "pkg:src/components/MAnimatedNumber.vue:1-333"
  - "pkg:src/__tests__/MAnimatedNumber.test.ts:16-128"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:src/composables/motion.ts:14-31"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@ed784d6:CHANGELOG.md:585"
  - "lib@ed784d6:CHANGELOG.md:590"
  - "lib@ed784d6:CHANGELOG.md:603"
  - "docs@a6729cf:src/pages/components/data-display/MAnimatedNumber.vue"
  - "docs@a6729cf:src/examples/registry.ts"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MAnimatedNumber` renders a number, time or duration whose digits roll vertically on a spring when the value changes, like an odometer (source: pkg:src/components/MAnimatedNumber.vue:2-7). Each digit animates in its own column (rolling forward when increasing and backward when decreasing), while newly appearing or disappearing digits animate their column width (source: pkg:src/components/MAnimatedNumber.vue:205-228; pkg:src/components/MAnimatedNumber.vue:312-320). Not an M3 spec component (source: pkg:src/components/MAnimatedNumber.vue:7).

## Usage

### When to use

- Live counters, totals, KPI figures, timer readouts or progress quantities that update frequently and benefit from smooth digit transitions (source: pkg:src/components/MAnimatedNumber.vue:15-35; docs@a6729cf:src/pages/components/data-display/MAnimatedNumber.vue).
- Currency, percentage, unit or compact-notation numbers formatted via `Intl.NumberFormat` in the app's locale (source: pkg:src/components/MAnimatedNumber.vue:22-31; pkg:src/__tests__/MAnimatedNumber.test.ts:68-81).
- Elapsed or remaining durations in seconds formatted as `m:ss` or `h:mm:ss` (`type="duration"`), or live clock/date displays (`type="datetime"` or `Date` value) (source: pkg:src/components/MAnimatedNumber.vue:47-67; pkg:src/__tests__/MAnimatedNumber.test.ts:105-127).

### When not to use

- Countdown to a target date or timestamp with unit labels and `finished` events: use `MCountdown`.
- Human-readable relative timestamps ("5 minutes ago"): use `MRelativeTime`.
- Full metric card layout with title, icon and trend percentage: use `MStatCard`.
- Static text values or identifiers (SKU codes, order numbers): plain text avoids unnecessary DOM columns and `Intl` overhead.

## Anatomy and variants

- Root element: inline `<span class="m3-animated-number">` containing a visually hidden `.m3-anum-sr` span with the full formatted string and an `aria-hidden="true"` `<TransitionGroup>` of `.m3-anum-cell` spans (source: pkg:src/components/MAnimatedNumber.vue:246-256).
- Three formatting modes via `type` (source: pkg:src/components/MAnimatedNumber.vue:21; pkg:src/components/MAnimatedNumber.vue:42):
  - `number` (default when `value` is a `number`): formats via `Intl.NumberFormat(lang, format)` (source: pkg:src/components/MAnimatedNumber.vue:69-81).
  - `datetime` (default when `value` is a `Date`): formats via `Intl.DateTimeFormat(lang, format ?? { timeStyle: 'medium' })` (source: pkg:src/components/MAnimatedNumber.vue:65-67).
  - `duration`: formats `Math.floor(Math.abs(total))` seconds as `m:ss`, prepending `h:` only when hours are non-zero and `-` when negative (source: pkg:src/components/MAnimatedNumber.vue:47-61; pkg:src/__tests__/MAnimatedNumber.test.ts:105-111).

## Behavior

- Digit columns and roll direction: numeric integer digits are keyed from the right (`i0`, `i1`, ...) and fraction digits from the left (`f1`, ...) so unchanged digits stay still while changed columns roll (source: pkg:src/components/MAnimatedNumber.vue:104-115). Direction is tracked from `numeric` changes (`+1` when increasing, `-1` when decreasing), rolling through `9 -> 0` upward or `0 -> 9` downward (source: pkg:src/components/MAnimatedNumber.vue:203-222; pkg:src/__tests__/MAnimatedNumber.test.ts:37-46).
- Time digits: tens of `minute` and `second` roll on a 0–5 strip (`base: 6`, 12 items), while `hour` columns always take the shortest path around the cycle (e.g., `12 -> 1` moves the ones digit 1 step backward rather than 9 steps forward) (source: pkg:src/components/MAnimatedNumber.vue:88-91; pkg:src/components/MAnimatedNumber.vue:125-127; pkg:src/__tests__/MAnimatedNumber.test.ts:113-127).
- New columns appearing after mount roll in from `0` and animate `width` and `opacity` via `<TransitionGroup>` over 300ms / 200ms (source: pkg:src/components/MAnimatedNumber.vue:160-162; pkg:src/components/MAnimatedNumber.vue:312-320).
- Currency disambiguation: when `format` has `style: 'currency'` and omits `Intl.NumberFormatOptions.currencyDisplay`, plain `$` or currency-code output is re-formatted with `currencyDisplay: 'narrowSymbol'` and prefixed with its country code (e.g. `AR$`, `MX$`, `US$`, `CL$`, `NT$` for `TWD`). Passing an explicit `currencyDisplay: 'symbol'` or `'code'` option uses `Intl` verbatim (source: pkg:src/components/MAnimatedNumber.vue:71-80; pkg:src/__tests__/MAnimatedNumber.test.ts:83-103).
- Spring physics: driven in a `window.requestAnimationFrame` loop with 4ms substeps using `props.spring ?? motionSprings[getMotionScheme()].slowSpatial` (the app's motion scheme since 1.11.0, Standard unless set); stops when `|pos - target| < 0.002` and `|vel| < 0.01` (source: pkg:src/components/MAnimatedNumber.vue:179-201). While `|pos - target| > 0.15`, `data-rolling` is toggled on the column to fade top and bottom edges and promote `will-change: transform` (source: pkg:src/components/MAnimatedNumber.vue:147-151; pkg:src/components/MAnimatedNumber.vue:296-303).
- `animate: false` or `prefers-reduced-motion: reduce` skips the rAF loop and jumps directly to the new digit positions; CSS enter/leave transitions are also disabled under `prefers-reduced-motion: reduce` (source: pkg:src/components/MAnimatedNumber.vue:213-227; pkg:src/components/MAnimatedNumber.vue:321-326).

## Styling

- Root `.m3-animated-number` defaults (`display: inline-flex`, `font-variant-numeric: tabular-nums`, `white-space: nowrap`) are placed in `@layer base`, so Tailwind/utility classes passed to the component override display, typography and color directly (source: pkg:src/components/MAnimatedNumber.vue:260-268).
- Each digit cell is sized `height: 1lh; width: 1ch` with `overflow: hidden`, so rolling alignment depends on `lh` and `ch` units matching the font metrics on the root element (source: pkg:src/components/MAnimatedNumber.vue:284-287; pkg:src/components/MAnimatedNumber.vue:309-311).

## Accessibility

- Screen readers receive only the single formatted string inside `.m3-anum-sr` (`clip-path: inset(50%)`), while the rolling digit strips are wrapped in `aria-hidden="true"` so assistive technology never reads all 20 digits in a strip (source: pkg:src/components/MAnimatedNumber.vue:247-248; pkg:src/components/MAnimatedNumber.vue:269-276; pkg:src/__tests__/MAnimatedNumber.test.ts:17-22).
- The component sets no `aria-live` region on its own; add `aria-live="polite"` on an outer wrapper when announcements on change are desired without overwhelming screen readers on 1-second ticks (inferred from source: pkg:src/components/MAnimatedNumber.vue:246-256).

## SSR / Nuxt

- Renders the exact initial digit transforms on the server via initial inline styles (`translateY(-<digit>lh)`) and avoids DOM/browser APIs until mount (reduced motion is checked with `shouldReduceMotion()`, which is `false` on the server, only inside post-watch updates) (source: pkg:src/components/MAnimatedNumber.vue:139; pkg:src/components/MAnimatedNumber.vue:156-167; pkg:src/__tests__/ssr.test.ts:65-77).
- Auto-imported in Nuxt as `<MAnimatedNumber>` (source: nuxt:dist/module.mjs:58-62).
- `format` is passed to `Intl.NumberFormat` / `Intl.DateTimeFormat` with the active locale during render. In `datetime` mode (and any clock-like value) the text depends on the host time zone, so a server in another zone mismatches the browser; the Node ICU data must also match the locale you ask for (source: pkg:src/components/MAnimatedNumber.vue:63-81).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAnimatedNumber, MButton } from '@m3ui-vue/m3ui-vue'

const count = ref(124)
</script>

<template>
  <div class="flex items-center gap-4">
    <MAnimatedNumber :value="count" class="text-display-small text-on-surface" />
    <MButton variant="tonal" @click="count += 15">+15</MButton>
  </div>
</template>
```

### Typical: currency, percent and duration formats

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAnimatedNumber, MButton } from '@m3ui-vue/m3ui-vue'

const revenue = ref(12450.5)
const fillRate = ref(0.942)
const elapsedSeconds = ref(3725)

function refresh() {
  revenue.value += 340.25
  fillRate.value = Math.min(1, fillRate.value + 0.015)
  elapsedSeconds.value += 45
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <MAnimatedNumber
      :value="revenue"
      locale="pl-PL"
      :format="{ style: 'currency', currency: 'PLN' }"
      class="text-headline-medium text-primary"
    />
    <MAnimatedNumber
      :value="fillRate"
      locale="en-US"
      :format="{ style: 'percent', maximumFractionDigits: 1 }"
      class="text-title-large text-on-surface"
    />
    <MAnimatedNumber :value="elapsedSeconds" type="duration" class="text-title-large text-on-surface-variant" />
    <MButton variant="outlined" @click="refresh">Update values</MButton>
  </div>
</template>
```

### Advanced: custom spring and live datetime clock

```vue
<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { MAnimatedNumber, motionSprings } from '@m3ui-vue/m3ui-vue'

const now = ref(new Date())
let timer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  timer = setInterval(() => {
    now.value = new Date()
  }, 1000)
})

onUnmounted(() => clearInterval(timer))
</script>

<template>
  <MAnimatedNumber
    :value="now"
    type="datetime"
    locale="en-GB"
    :format="{ hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }"
    :spring="motionSprings.expressive.defaultSpatial"
    class="text-display-medium text-on-surface"
  />
</template>
```

### Scenario: live picking progress counter (Nuxt)

```vue
<!-- nuxt -->
<script setup lang="ts">
const pickedLines = ref(18)
const totalLines = 42
</script>

<template>
  <div class="flex items-baseline gap-2">
    <span class="text-title-medium text-on-surface">
      <MAnimatedNumber :value="pickedLines" /> / {{ totalLines }}
    </span>
    <span class="text-body-medium text-on-surface-variant">zebranych pozycji</span>
  </div>
</template>
```

## Pitfalls

- `format` is ignored when `type="duration"`; duration always renders `[h:]mm:ss` with plain ASCII colons (source: pkg:src/components/MAnimatedNumber.vue:47-64).
- Passing a `Date` with `type="duration"` converts the `Date` to epoch milliseconds via `getTime()` instead of seconds, producing a huge hour count (inferred from source: pkg:src/components/MAnimatedNumber.vue:43; pkg:src/components/MAnimatedNumber.vue:49-50).
- Dollar-sign currencies without an explicit `Intl.NumberFormatOptions.currencyDisplay` in `format` are rewritten to `AR$`, `MX$`, `US$`, etc.; pass `currencyDisplay: 'symbol'` inside `format` if you want `Intl`'s plain `$` (source: pkg:src/components/MAnimatedNumber.vue:71-80; pkg:src/components/MAnimatedNumber.vue:26-27).
- `lh` units and `line-height: normal` or custom non-tabular fonts can misalign digit strips if overridden awkwardly; keep standard M3 typescale classes (`text-headline-*`, `text-display-*`) on the root (inferred from source: pkg:src/components/MAnimatedNumber.vue:284-311).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MAnimatedNumber.vue and https://m3ui.dev/components/data-display/manimatednumber
- Used by example apps: maxflow, recipes (https://m3ui.dev/examples).
