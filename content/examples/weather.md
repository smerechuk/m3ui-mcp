---
id: weather
title: "Weather"
uses: [MScheme, MShape, MGauge, MWeatherStrip, MCircleProgressBar, MAnimatedNumber, MSparkline, MPullToRefresh, MBottomSheet, MButtonGroup, useToast]
components: [MAnimatedNumber, MBottomSheet, MButton, MButtonGroup, MCircleProgressBar, MGauge, MIcon, MIconButton, MPullToRefresh, MScheme, MShape, MSparkline, MTooltip, MWeatherStrip]
composables: [useToast]
patterns: [the-sky-is-the-theme, shapes-that-mean-something, gauges-fill-their-tiles, ten-days-on-one-scale, cities-in-their-own-colors]
relevance: medium
source:
  path: "src/examples/weather"
  github: "https://github.com/m3ui-vue/m3ui-vue-docs/tree/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/examples/weather"
  site: "https://m3ui.dev/examples/weather"
keywords: [weather, example app, scheme, shape, gauge, weather strip, circle progress bar, animated number, sparkline, pull to refresh]
sources:
  - "docs@e5c48b9:src/examples/weather/README.md"
  - "docs@e5c48b9:src/examples/registry.ts:49-55"
verified:
  by: "draft-cards"
  at: "2026-12-24"
  method: demo-read
---

# Weather

## Summary

Nimbus, a weather app where the weather is the theme: the whole app re-colors itself from the sky (golden sun, slate rain, violet storms, deep blue nights), the hero shape morphs with it, and scrubbing the hours re-themes it hour by hour. Gauges for UV, wind, pressure and air, a sun path, ten days of ranges, pull to refresh, cities each in their own colors. (source: docs@e5c48b9:src/examples/registry.ts:49-55)

## What it shows

- **The sky is the theme.** `MScheme` builds a full M3 scheme (light and dark) from one seed color, and every condition has its own: golden sun, slate rain, violet storms, deep blue clear nights. Change the city or tap an hour in the strip, and the app re-colors itself for that weather. (source: docs@e5c48b9:src/examples/weather/README.md:21-23)
- **Shapes that mean something.** The hero's `MShape` morphs between the condition's shapes (a very sunny burst, a puffy cloud, a burst for storms, a flower for snow), turning slowly when it's sunny or stormy. (source: docs@e5c48b9:src/examples/weather/README.md:24-25)
- **Gauges fill their tiles.** The UV index, wind, pressure, air quality and feels-like tiles are `MGauge`s (semicircle with colored ranges, a compass with a needle, an arc, a bar, a thermometer) with `size="fill"`, so they follow the tile's width, and `hide-label`, so their name is read out without being shown twice. (source: docs@e5c48b9:src/examples/weather/README.md:26-28)
- **Ten days on one scale.** `MWeatherStrip`'s daily list puts every day's range bar on the week's lowest and highest, so the days compare at a glance; today's bar has a dot for now. The same component draws the hourly strip, `selectable` so tapping an hour scrubs the app to it, and converts °C to °F with `display-unit`. (source: docs@e5c48b9:src/examples/weather/README.md:29-31)
- **Cities in their own colors.** The cities sheet wraps each city's card in its own `MScheme`. (source: docs@e5c48b9:src/examples/weather/README.md:32-32)

## Links

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/tree/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/examples/weather
- Live: https://m3ui.dev/examples/weather
