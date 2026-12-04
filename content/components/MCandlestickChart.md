---
name: MCandlestickChart
category: advanced
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCandlestickChart }
related: [MOrderBook, MChart, MSparkline, MVitalsChart, useLocale]
keywords: [candlestick, ohlc, stock chart, trading chart, price chart, svg chart, volume, moving average, wykres świecowy, świecowy, wykres giełdowy, świeczki, giełda, kursy, wolumen, średnia krocząca]
sources:
  - "pkg:src/components/MCandlestickChart.vue"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/__tests__/MCandlestickChart.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/components/advanced/MCandlestickChart.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MCandlestickChart` draws an interactive OHLC candlestick chart in plain SVG with no external chart library, including optional volume bars, simple moving averages, a last-price line, a live-updating OHLC legend, pan/zoom gestures, and a keyboard-navigable crosshair (source: pkg:src/components/MCandlestickChart.vue:16-24; lib@63e26b0:CHANGELOG.md:241).

## Usage

### When to use

- Financial OHLC price series (stocks, crypto, commodities, FX rates) where panning through history, zooming, and inspecting individual candle O/H/L/C values are needed (source: pkg:src/components/MCandlestickChart.vue:16-20).
- Live-streaming price feeds: appending new `Candle` items keeps the viewport pinned to the latest candle automatically while the right edge is in view (source: pkg:src/components/MCandlestickChart.vue:106-110; pkg:src/__tests__/MCandlestickChart.test.ts:60-65).

### When not to use

- Line, bar, pie, doughnut, or radar charts: use `MChart`.
- Order book bids/asks depth: use `MOrderBook`.
- Simple numeric sparklines without axes or OHLC bars: use `MSparkline`.

## Anatomy and variants

- Root element: focusable `<div>` containing the main `<svg>` (gridlines, inner clipped `<svg>` for candles/volume/moving averages/crosshair, right price axis `64px` wide, bottom time axis `24px` tall) and an overlaid `pointer-events-none` legend bar at top-left (source: pkg:src/components/MCandlestickChart.vue:67-68; pkg:src/components/MCandlestickChart.vue:389-470).
- `data` (required): array of `Candle` objects (`{ time, open, high, low, close, volume? }`), ordered oldest first (source: pkg:src/components/MCandlestickChart.vue:3-11; pkg:src/components/MCandlestickChart.vue:33).
- `height`: numeric height in px (default `320`) (source: pkg:src/components/MCandlestickChart.vue:35; pkg:src/components/MCandlestickChart.vue:54).
- `volume`: boolean (default `true`); draws volume bars in the lower 20% of the plot when any candle provides `volume` (source: pkg:src/components/MCandlestickChart.vue:37; pkg:src/components/MCandlestickChart.vue:55; pkg:src/components/MCandlestickChart.vue:87-89).
- `movingAverages`: array of period lengths (default `[]`), e.g. `[20, 50]`, drawn with `tertiary`, `primary`, and `secondary` tokens in order (source: pkg:src/components/MCandlestickChart.vue:39; pkg:src/components/MCandlestickChart.vue:56; pkg:src/components/MCandlestickChart.vue:70; pkg:src/components/MCandlestickChart.vue:174-186).
- `visible`: initial number of candle slots shown (default `60`, minimum `5`) (source: pkg:src/components/MCandlestickChart.vue:41; pkg:src/components/MCandlestickChart.vue:57; pkg:src/components/MCandlestickChart.vue:93-96).
- `upColor` / `downColor`: CSS colors for bullish (`close >= open`) and bearish candles, defaulting to `'var(--color-success)'` and `'var(--color-error)'` (source: pkg:src/components/MCandlestickChart.vue:43-45; pkg:src/components/MCandlestickChart.vue:58-59; pkg:src/components/MCandlestickChart.vue:162-163).
- `decimals` (`2`) and `currency` (optional ISO 4217 code): control `Intl.NumberFormat` formatting for prices on the axis, crosshair badge, and legend (source: pkg:src/components/MCandlestickChart.vue:47-49; pkg:src/components/MCandlestickChart.vue:60; pkg:src/components/MCandlestickChart.vue:204-212).
- `lastPrice`: boolean (default `true`); draws a dashed horizontal line and pill badge at the latest candle's close (source: pkg:src/components/MCandlestickChart.vue:51; pkg:src/components/MCandlestickChart.vue:61; pkg:src/components/MCandlestickChart.vue:417-440).
- `#legend` slot: replaces the O/H/L/C/change/volume text with scoped `{ candle, change, changePercent }`, while keeping MA labels beside it (source: pkg:src/components/MCandlestickChart.vue:22; pkg:src/components/MCandlestickChart.vue:458-468).

## Behavior

- Candles and volume bars are batched into four SVG `<path>` elements (up, down, volume-up, and volume-down) and Y-axis domain auto-scales with 8% padding to the currently visible window (source: pkg:src/components/MCandlestickChart.vue:126-171).
- Hovering with a mouse or tapping on touch updates the crosshair and emits `hover` with the hovered `Candle` (or `null` when leaving/pressing `Escape`); when no candle is hovered, the legend displays the latest candle (source: pkg:src/components/MCandlestickChart.vue:249-276; pkg:src/components/MCandlestickChart.vue:303-321; pkg:src/components/MCandlestickChart.vue:400).
- Panning and zooming: drag horizontally (3px threshold on touch), scroll horizontally on a trackpad, or use `Ctrl`/`Meta` + wheel or two-finger pinch to zoom anchored at the pointer position (source: pkg:src/components/MCandlestickChart.vue:288-349; pkg:src/__tests__/MCandlestickChart.test.ts:49-58).
- Appending new candles to `data` advances the visible window automatically if the last candle was in view (`right >= before - 0.5`), otherwise leaves the scrolled history position undisturbed (source: pkg:src/components/MCandlestickChart.vue:107-110; pkg:src/__tests__/MCandlestickChart.test.ts:60-65).
- Calling exposed `reset()` restores the visible count to `visible` and jumps back to the latest candles (source: pkg:src/components/MCandlestickChart.vue:378-385).
- Legend labels (`chartOpen`, `chartHigh`, `chartLow`, `chartClose`, `chartVolume`) and date/number formatting read `useLocale()` (source: pkg:src/components/MCandlestickChart.vue:26-28; pkg:src/components/MCandlestickChart.vue:206; pkg:src/components/MCandlestickChart.vue:224; pkg:src/components/MCandlestickChart.vue:460-465; pkg:src/composables/useLocale.ts:1131-1135).

## Styling

- Root element uses `touch-pan-y select-none text-on-surface` and reserves `24px` at the top of the plot for the `#legend` overlay (source: pkg:src/components/MCandlestickChart.vue:138-139; pkg:src/components/MCandlestickChart.vue:391).
- Axis lines and gridlines use `text-outline-variant`; axis labels use `fill-on-surface-variant`; crosshair badges use `fill-inverse-surface` and `fill-inverse-on-surface` (source: pkg:src/components/MCandlestickChart.vue:405-453).
- Customize candle colors via `upColor` and `downColor` props rather than CSS selectors; moving average colors cycle through `var(--color-tertiary)`, `var(--color-primary)`, and `var(--color-secondary)` (source: pkg:src/components/MCandlestickChart.vue:58-59; pkg:src/components/MCandlestickChart.vue:70).

## Accessibility

- Root `<div>` sets `tabindex="0"`, `role="img"`, and a live `aria-label` announcing the active candle's timestamp and O/H/L/C values; internal `<svg>` is `aria-hidden="true"` (source: pkg:src/components/MCandlestickChart.vue:372-376; pkg:src/components/MCandlestickChart.vue:393-403).
- Keyboard controls: `ArrowLeft`/`ArrowRight` step the crosshair candle by candle and auto-pan to keep it visible; `+`/`=` and `-` zoom in and out; `Home` and `End` jump to the oldest and newest candles; `Escape` clears the crosshair (source: pkg:src/components/MCandlestickChart.vue:351-367; pkg:src/__tests__/MCandlestickChart.test.ts:39-47).
- Focus ring uses `.m3-candles:focus-visible` with a `3px solid var(--color-secondary)` outline (source: pkg:src/components/MCandlestickChart.vue:474-478).

## SSR / Nuxt

- Safe for SSR: renders full SVG markup using an initial `width` of `600`, then measures the element's client width and attaches `ResizeObserver` and the wheel listener on mount (source: pkg:src/components/MCandlestickChart.vue:73-83; pkg:src/components/MCandlestickChart.vue:369; pkg:src/__tests__/ssr.test.ts:35; pkg:src/__tests__/ssr.test.ts:65-77).
- Nuxt: auto-imported as `<MCandlestickChart>` with no optional peer dependencies (source: nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MCandlestickChart } from '@m3ui-vue/m3ui-vue'

const candles = [
  { time: '2026-11-20', open: 102.4, high: 105.1, low: 101.8, close: 104.6 },
  { time: '2026-11-21', open: 104.6, high: 106.0, low: 103.2, close: 103.9 },
  { time: '2026-11-22', open: 103.9, high: 107.5, low: 103.5, close: 107.1 },
]
</script>

<template>
  <MCandlestickChart :data="candles" />
</template>
```

### Typical: moving averages, volume, currency, and reset button

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MCandlestickChart } from '@m3ui-vue/m3ui-vue'

type CandleItem = InstanceType<typeof MCandlestickChart>['$props']['data'][number]

const chartRef = ref<InstanceType<typeof MCandlestickChart> | null>(null)
const hovered = ref<CandleItem | null>(null)

const candles: CandleItem[] = Array.from({ length: 80 }, (_, i) => {
  const open = 150 + Math.sin(i / 6) * 8 + i * 0.15
  const close = open + (i % 3 === 0 ? -1.8 : 2.1)
  return {
    time: Date.UTC(2026, 8, 1 + i),
    open,
    high: Math.max(open, close) + 1.4,
    low: Math.min(open, close) - 1.2,
    close,
    volume: 12000 + (i % 7) * 3500,
  }
})
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex items-center justify-between">
      <span class="text-body-medium text-on-surface-variant">
        {{ hovered ? `Selected close: $${hovered.close.toFixed(2)}` : 'Drag to pan, Ctrl + wheel to zoom' }}
      </span>
      <MButton variant="tonal" size="sm" @click="chartRef?.reset()">Reset view</MButton>
    </div>
    <MCandlestickChart
      ref="chartRef"
      :data="candles"
      :moving-averages="[10, 30]"
      :visible="45"
      :height="360"
      currency="USD"
      @hover="hovered = $event"
    />
  </div>
</template>
```

### Advanced: custom legend slot and live candle stream

```vue
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { MCandlestickChart } from '@m3ui-vue/m3ui-vue'

type CandleItem = InstanceType<typeof MCandlestickChart>['$props']['data'][number]

const candles = ref<CandleItem[]>(
  Array.from({ length: 40 }, (_, i) => {
    const open = 4200 + i * 2
    const close = open + (i % 2 ? 4 : -3)
    return {
      time: Date.UTC(2026, 10, 27, 9, i),
      open,
      high: Math.max(open, close) + 3,
      low: Math.min(open, close) - 2,
      close,
      volume: 50 + i * 3,
    }
  }),
)

let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  timer = setInterval(() => {
    const prev = candles.value[candles.value.length - 1]!
    const open = prev.close
    const close = open + (Math.random() - 0.48) * 12
    candles.value = [
      ...candles.value,
      {
        time: Number(prev.time) + 60_000,
        open,
        high: Math.max(open, close) + 3,
        low: Math.min(open, close) - 3,
        close,
        volume: Math.round(40 + Math.random() * 120),
      },
    ]
  }, 1500)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <MCandlestickChart :data="candles" :height="300" :decimals="1" :moving-averages="[7, 21]">
    <template #legend="{ candle, change, changePercent }">
      <span v-if="candle" class="font-medium">
        Close {{ candle.close.toFixed(1) }}
        ({{ change >= 0 ? '+' : '' }}{{ changePercent.toFixed(2) }}%)
      </span>
    </template>
  </MCandlestickChart>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const candles = [
  { time: Date.UTC(2026, 10, 25), open: 98.5, high: 101.2, low: 97.9, close: 100.4, volume: 8200 },
  { time: Date.UTC(2026, 10, 26), open: 100.4, high: 103.0, low: 99.8, close: 102.6, volume: 9600 },
  { time: Date.UTC(2026, 10, 27), open: 102.6, high: 104.1, low: 101.5, close: 101.9, volume: 7400 },
]
</script>

<template>
  <MCandlestickChart :data="candles" currency="PLN" :volume="true" />
</template>
```

## Pitfalls

- **Time-axis labels depend on the time zone, a hydration risk**: ticks and the crosshair label are formatted with `Intl.DateTimeFormat(locale.lang, ...)` and no `timeZone` option, so the server's zone (often UTC) and the browser's zone produce different text in the SSR `<text>` ticks and Vue logs a text mismatch. Wrap the chart in `<ClientOnly>` (or render it after mount) when `data` has intraday times (source: pkg:src/components/MCandlestickChart.vue:222-230; pkg:src/components/MCandlestickChart.vue:448).
- **Width is measured, not CSS**: the `<svg>` gets a pixel `width` equal to the root's measured width (initial 600, then `clientWidth` and a `ResizeObserver`). In a flex or grid parent give the chart's wrapper `min-w-0` (and a definite width), otherwise the fixed-width svg stops the box from shrinking when the window narrows (inferred from source: pkg:src/components/MCandlestickChart.vue:72-83; pkg:src/components/MCandlestickChart.vue:403).
- `data` must be sorted oldest first; `MCandlestickChart` slices by array index and derives period duration from the first two items (`data[1].time - data[0].time`) (source: pkg:src/components/MCandlestickChart.vue:33; pkg:src/components/MCandlestickChart.vue:121-124; pkg:src/components/MCandlestickChart.vue:218-221).
- `height` is a `number` in pixels (default `320`), unlike `MChart`'s CSS string `height` (source: pkg:src/components/MCandlestickChart.vue:35; pkg:src/components/MCandlestickChart.vue:392).
- `visible` only initializes the window size on setup and inside `reset()`; changing `:visible` dynamically later does not resize the active viewport (inferred from source: pkg:src/components/MCandlestickChart.vue:93; pkg:src/components/MCandlestickChart.vue:381).
- Very long `currency` formatted price labels can clip inside the fixed `64px` price axis (`AXIS_W`) (inferred from source: pkg:src/components/MCandlestickChart.vue:67; pkg:src/components/MCandlestickChart.vue:435-443).
- Before hydration/mount, SSR renders using a `600px` fallback width, which adjusts to the element's client width once mounted (source: pkg:src/components/MCandlestickChart.vue:73; pkg:src/components/MCandlestickChart.vue:77).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/advanced/MCandlestickChart.vue and https://m3ui.dev/components/advanced/mcandlestickchart
