---
id: smarthome
title: "Smart home"
uses: [MDeviceTile, MThermostatDial, MWeatherStrip, MHeroStat, MButtonGroup, MStatCard, MSparkline, MMeterGroup, MNavigationSuite, MDialog, MChip, useToast]
components: [MAnimatedNumber, MButton, MButtonGroup, MChip, MDeviceTile, MDialog, MHeroStat, MIcon, MIconButton, MList, MListItem, MMeterGroup, MNavigationSuite, MProgressBar, MSegmentedButton, MShape, MSparkline, MStatCard, MThermostatDial, MTooltip, MWeatherStrip]
composables: [useDevice, useTheme, useToast]
patterns: [one-list-of-devices, levels, the-thermostat, nothing-real]
relevance: medium
source:
  path: "src/examples/smarthome"
  github: "https://github.com/m3ui-vue/m3ui-vue-docs/tree/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/examples/smarthome"
  site: "https://m3ui.dev/examples/smarthome"
keywords: [smarthome, smart home, example app, device tile, thermostat dial, weather strip, hero stat, button group, stat card, sparkline]
sources:
  - "docs@e5c48b9:src/examples/smarthome/README.md"
  - "docs@e5c48b9:src/examples/registry.ts:184-190"
verified:
  by: "draft-cards"
  at: "2026-12-24"
  method: demo-read
---

# Smart home

## Summary

Hearth, a smart-home app: every light, plug, lock and blind as a tile you tap or slide, scenes that set the whole house at once, a thermostat dial per room that the room slowly follows, a porch camera with someone at the door, the weather outside and a live energy meter that jumps when you switch things on. (source: docs@e5c48b9:src/examples/registry.ts:184-190)

## What it shows

- **One list of devices.** Tiles, scenes, the status line and the energy view all read the same `devices` in `useHome.ts`. Switch the dishwasher on and the live draw jumps; pick a scene and its tiles follow (touching a tile afterwards clears the scene). (source: docs@e5c48b9:src/examples/smarthome/README.md:31-33)
- **Levels.** Devices with a level (lights, the speaker, the fan, blinds) use `MDeviceTile`'s large size with `v-model:level`; a light's draw scales with its brightness. (source: docs@e5c48b9:src/examples/smarthome/README.md:34-35)
- **The thermostat.** Each zone's target is `MThermostatDial`'s v-model; the room drifts toward it every couple of seconds (much faster than real life), and the dial's dot for the current temperature follows. (source: docs@e5c48b9:src/examples/smarthome/README.md:36-37)
- **Nothing real.** No devices, no video, no network: the camera is an SVG scene and someone walks up to the door every 45 seconds. (source: docs@e5c48b9:src/examples/smarthome/README.md:38-39)

## Links

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/tree/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/examples/smarthome
- Live: https://m3ui.dev/examples/smarthome
