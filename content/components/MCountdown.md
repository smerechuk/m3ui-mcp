---
name: MCountdown
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.1"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MCountdown }
related: [MAnimatedNumber, MRelativeTime, MOrderTicket, MProgressBar]
keywords: [countdown, timer, deadline, days hours minutes seconds, remaining time, rolling digits, odliczanie, minutnik, czas do końca, termin, zegar]
sources:
  - "pkg:src/components/MCountdown.vue:1-200"
  - "pkg:src/__tests__/MCountdown.test.ts:16-75"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md:215"
  - "docs@b784151:src/pages/components/data-display/MCountdown.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MCountdown` counts down to a target `Date`, timestamp or date string using `MAnimatedNumber` rolling digits, rendered either in `boxes` or `inline` (source: pkg:src/components/MCountdown.vue:18-26; pkg:src/components/MCountdown.vue:168-190). Unit labels are localized via `Intl.NumberFormat`, omitted units fold into the next larger shown unit, and all units share a single second-aligned timer (source: pkg:src/components/MCountdown.vue:78-146). Not an M3 spec component (inferred from source: pkg:src/components/MCountdown.vue:18-20).

## Usage

### When to use

- Dispatch cutoffs, flash-sale deadlines, scheduled maintenance windows or SLA targets counting down to zero (docs@b784151:src/pages/components/data-display/MCountdown.vue).
- Compact inline timers inside toolbars or list subtitles (`variant="inline"`, `size="sm"`), or hero countdown blocks (`variant="boxes"`, `size="lg"`) (source: pkg:src/components/MCountdown.vue:37-40).
- Custom layouts or completion states via `#default` (receiving `CountdownParts`) and `#finished` (source: pkg:src/components/MCountdown.vue:22-23; pkg:src/components/MCountdown.vue:170-171).

### When not to use

- Elapsed time counting up since an order arrived: use `MOrderTicket` (built-in aging timer) or `MAnimatedNumber` with `MAnimatedNumber.type="duration"`.
- Relative time ("in 2 hours", "5 minutes ago") where exact seconds are unnecessary: use `MRelativeTime`.
- Animating a generic numeric quantity or duration in seconds: use `MAnimatedNumber`.

## Anatomy and variants

- Root element: `<div class="m3-countdown" role="timer" :aria-label="accessibleText" :data-variant="variant">` (source: pkg:src/components/MCountdown.vue:169).
- `variant`:
  - `boxes` (default): each visible unit sits in a rounded container (`rounded-md bg-surface-container-high px-3 py-2 text-on-surface`) with a long plural-aware label underneath when `labels` is true (source: pkg:src/components/MCountdown.vue:172-182).
  - `inline`: single baseline row with narrow unit suffixes (`3d 04h 12m`), or colon-separated numbers when `labels` is `false` (source: pkg:src/components/MCountdown.vue:183-189).
- `size`: maps to M3 display/title typescale classes — `sm` (`text-title-large`), `md` (`text-display-small`, default), `lg` (`text-display-medium`) (source: pkg:src/components/MCountdown.vue:161-163).
- `units`: subset of `['days', 'hours', 'minutes', 'seconds']`; regardless of array order, units are always displayed largest-first (`days`, `hours`, `minutes`, `seconds`) (source: pkg:src/components/MCountdown.vue:73-76).

## Behavior

- Rounding and unit folding: remaining milliseconds are rounded up to the smallest shown unit (`Math.ceil(total / step) * step`), so `0.4s` reads `1s` and `0` appears only once the deadline is reached (source: pkg:src/components/MCountdown.vue:78-89). Any unit omitted from `units` folds into the next larger unit shown (e.g. excluding `days` turns 2 days 3 hours into `51` hours) (source: pkg:src/components/MCountdown.vue:84-87; pkg:src/__tests__/MCountdown.test.ts:23-28).
- `hideEmpty`: strips leading zero units while always preserving the smallest unit in `units`, so a finished countdown still displays `0` instead of becoming empty (source: pkg:src/components/MCountdown.vue:91-96; pkg:src/__tests__/MCountdown.test.ts:55-59).
- Digit padding: the first visible unit is unpadded (`minimumIntegerDigits: 1`), while subsequent units are two-digit zero-padded (`minimumIntegerDigits: 2`) without grouping separators (source: pkg:src/components/MCountdown.vue:124).
- Timer lifecycle and events: a single `window.setTimeout` aligns each wake-up to the next whole-second boundary (`total % 1000 || 1000`) (source: pkg:src/components/MCountdown.vue:129-136). Each tick emits `tick` with `CountdownParts`; `finished` is emitted once when `total` reaches `0` during active ticking, and is **not** emitted on mount if `to` is already in the past (source: pkg:src/components/MCountdown.vue:138-158; pkg:src/__tests__/MCountdown.test.ts:30-53). Updating `to` to a future timestamp resets `done` and restarts ticking (source: pkg:src/components/MCountdown.vue:148-152; pkg:src/__tests__/MCountdown.test.ts:48-53).
- `animate`: passed straight through to internal `MAnimatedNumber` instances (`false` or system reduced motion snaps digits immediately) (source: pkg:src/components/MCountdown.vue:45-46; pkg:src/components/MCountdown.vue:178).
- Exposed `parts`: reactive `CountdownParts` object (`days`, `hours`, `minutes`, `seconds`, `total`, `finished`) accessible via template ref (source: pkg:src/components/MCountdown.vue:5-13; pkg:src/components/MCountdown.vue:165).

## Styling

- `.m3-countdown` sets `display: inline-block` in `@layer base`, allowing layout utilities (`flex`, `w-full`, etc.) on the root element to override it (source: pkg:src/components/MCountdown.vue:194-199).
- Unit boxes and text use M3 semantic tokens (`bg-surface-container-high`, `text-on-surface`, `text-on-surface-variant`), so they adapt automatically to theme palettes and dark mode (source: pkg:src/components/MCountdown.vue:175-187).

## Accessibility

- Root has `role="timer"` and an `aria-label` built from `Intl.NumberFormat(..., { style: 'unit', unitDisplay: 'long' })` across all `units` (e.g. `"1 día, 2 horas"`), while the visual rolling digits and unit labels have `aria-hidden="true"` (source: pkg:src/components/MCountdown.vue:111-121; pkg:src/components/MCountdown.vue:169; pkg:src/components/MCountdown.vue:172; pkg:src/components/MCountdown.vue:183; pkg:src/__tests__/MCountdown.test.ts:61-66).
- Note that `aria-label` updates every second while ticking, whereas `role="timer"` does not imply live announcements across all screen readers unless combined with explicit announcements when approaching zero (inferred from source: pkg:src/components/MCountdown.vue:169).

## SSR / Nuxt

- Safe in SSR: computes initial `parts` against `Date.now()` on the server and starts its timer only on client mount (source: pkg:src/components/MCountdown.vue:70; pkg:src/components/MCountdown.vue:154-159; pkg:src/__tests__/ssr.test.ts:65-77).
- Auto-imported in Nuxt as `<MCountdown>` (source: nuxt:dist/module.mjs:56-60).
- **Hydration mismatch.** `now` starts as `Date.now()` in setup, so the digits and the root `aria-label` rendered on the server are those of the render instant; the client's first render reads a later `Date.now()` and usually shows different seconds. `onMounted` only refreshes `now` after hydration, and the `tick` / `finished` events never fire on the server. Use `<ClientOnly>` (with the same size placeholder) when the seconds are shown (source: pkg:src/components/MCountdown.vue:70-71; pkg:src/components/MCountdown.vue:154-158; pkg:src/components/MCountdown.vue:169).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MCountdown } from '@m3ui-vue/m3ui-vue'

const target = new Date(Date.now() + 3_600_000 * 4)
</script>

<template>
  <MCountdown :to="target" />
</template>
```

### Typical: inline variant, folded hours and finished slot

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCountdown } from '@m3ui-vue/m3ui-vue'

const deadline = ref(Date.now() + 90_000)
const isDone = ref(false)
</script>

<template>
  <MCountdown
    :to="deadline"
    variant="inline"
    size="sm"
    :units="['hours', 'minutes', 'seconds']"
    hide-empty
    @finished="isDone = true"
  >
    <template #finished>
      <span class="text-label-large text-error">Deadline reached</span>
    </template>
  </MCountdown>
</template>
```

### Advanced: custom default slot and courier cutoff

```vue
<!-- nuxt -->
<script setup lang="ts">
const courierPickup = new Date(Date.now() + 2 * 3_600_000 + 18 * 60_000)
const urgent = ref(false)
</script>

<template>
  <div class="flex items-center gap-3 rounded-lg border border-outline-variant bg-surface-container-low px-4 py-3">
    <span class="text-label-large text-on-surface-variant">Odjazd kuriera za:</span>
    <MCountdown
      :to="courierPickup"
      :units="['hours', 'minutes', 'seconds']"
      @tick="(p) => (urgent = p.total > 0 && p.total < 900_000)"
    >
      <template #default="{ hours, minutes, seconds, finished }">
        <span
          class="font-mono text-title-medium tabular-nums"
          :class="urgent ? 'text-error' : 'text-on-surface'"
        >
          {{ finished ? 'Kurier powinien już odebrać paczki' : `${hours}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s` }}
        </span>
      </template>
    </MCountdown>
  </div>
</template>
```

## Pitfalls

- `finished` is **not** emitted on mount if `to` is already in the past; use `#finished` or inspect `parts.finished` if initial state matters (source: pkg:src/components/MCountdown.vue:141-158; pkg:src/__tests__/MCountdown.test.ts:41-46).
- Invalid `to` strings produce `NaN`, which `MCountdown` treats as `total = 0` (`finished: true`) without throwing (source: pkg:src/components/MCountdown.vue:71).
- Even when `units` excludes `seconds` (e.g. `['days', 'hours', 'minutes']`), the internal timer still ticks once per second (`total % 1000 || 1000`) and emits `tick` every second (source: pkg:src/components/MCountdown.vue:134-146).
- In `boxes` variant with `hideEmpty: false`, if the target is rendered on SSR slightly before client hydration crosses a second boundary, the displayed second can jump on hydration (inferred from source: pkg:src/components/MCountdown.vue:70; pkg:src/components/MCountdown.vue:154-156).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/data-display/MCountdown.vue and https://m3ui.dev/components/data-display/mcountdown
