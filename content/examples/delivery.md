---
id: delivery
title: "Delivery"
uses: [MMapRoute, MMap, MTrackingTimeline, MListDetail, MChatBubble, MBottomSheet, MRating, MProgressBar, MConfirmDialog, MShape, useConfetti, useToast]
components: [MAvatar, MBadge, MBottomSheet, MButton, MChatBubble, MChip, MConfirmDialog, MDialog, MDivider, MEmptyState, MIcon, MIconButton, MListDetail, MListItem, MMap, MMapRoute, MProgressBar, MRating, MSegmentedButton, MShape, MTextField, MTooltip, MTrackingTimeline]
composables: [useConfetti, useTheme, useToast]
patterns: [real-streets-no-routing-service, one-number-drives-the-ride, the-arrival-time, faster-than-real-time, basemap, layout]
relevance: medium
source:
  path: "src/examples/delivery"
  github: "https://github.com/m3ui-vue/m3ui-vue-docs/tree/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/examples/delivery"
  site: "https://m3ui.dev/examples/delivery"
keywords: [delivery, example app, map route, map, tracking timeline, list detail, chat bubble, bottom sheet, rating, progress bar]
sources:
  - "docs@e5c48b9:src/examples/delivery/README.md"
  - "docs@e5c48b9:src/examples/registry.ts:166-172"
verified:
  by: "draft-cards"
  at: "2026-12-24"
  method: demo-read
---

# Delivery

## Summary

Morsel, a food-delivery tracker: orders on their way with live progress, a courier riding real streets on the map, the stages and arrival time as the kitchen cooks and the ride goes on, chat and call the courier, then rate the food and leave a tip. Phone first, side by side on wide screens. (source: docs@e5c48b9:src/examples/registry.ts:166-172)

## What it shows

- **Real streets, no routing service.** `routes.json` holds what the public OSRM demo server (router.project-osrm.org, car profile) returned for four routes in Buenos Aires, fetched once with `curl` while building the example. `MMapRoute` gets the geometry through `path`, so the app makes no routing requests at run time. In your app, pass `provider: osrmRouteProvider({ url })` pointed at your own server, or your backend's geometry. (source: docs@e5c48b9:src/examples/delivery/README.md:30-34)
- **One number drives the ride.** The courier's `progress` (0–1 of the route) feeds `MMapRoute` (the vehicle moves along the road, the travelled part turns solid) and `MTrackingTimeline`'s `stepProgress` (the "On the way" leg fills). `MMapRoute`'s `arrive` event marks the order delivered. (source: docs@e5c48b9:src/examples/delivery/README.md:35-37)
- **The arrival time** comes from what's left: the kitchen's time plus OSRM's duration for the rest of the route, longer while the courier is stuck in traffic (the longer rides have a slow stretch, which shows as the timeline's `delayed` status). (source: docs@e5c48b9:src/examples/delivery/README.md:38-40)
- **Faster than real time.** Everything runs on one tick a second, multiplied by the demo speed (10× by default) at the bottom of the orders list. Order a past order again to watch a whole delivery from the start. (source: docs@e5c48b9:src/examples/delivery/README.md:41-42)
- **Basemap.** OpenFreeMap's Positron and Dark styles (free, no key), swapped with the app's theme; the route, stops and vehicle take the theme's colors by themselves. (source: docs@e5c48b9:src/examples/delivery/README.md:43-44)
- **Layout.** On phones the map sits over a panel that scrolls; when the order's pane is wide (a container query, so it also works beside the list) the map and the panel sit side by side. (source: docs@e5c48b9:src/examples/delivery/README.md:45-46)

## Links

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/tree/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/examples/delivery
- Live: https://m3ui.dev/examples/delivery
