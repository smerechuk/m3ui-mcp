---
id: flick
title: "Flick"
uses: [MShader, MNavigationDrawer, MShortNavigationBar, MSearchBar, MSeekBar, MSlider, MMenu, MButtonGroup, MCarousel, MSwipeToDismiss, MAspectRatio, MBottomSheet, MQRCode, usePageProgress]
components: [MAspectRatio, MAvatar, MBottomSheet, MButton, MButtonGroup, MCarousel, MCheckbox, MChip, MCopyButton, MDialog, MEmptyState, MIcon, MIconButton, MList, MListItem, MLoadingIndicator, MMenu, MMenuItem, MNavigationDrawer, MQRCode, MSearchBar, MSeekBar, MShader, MShortNavigationBar, MSkeleton, MSlider, MSwipeToDismiss, MSwitch, MTabs, MTextField, MTooltip]
composables: [usePageProgress, useTheme, useToast, useWindowSizeClass]
patterns: [navigation-drawer-states, media-controls, mini-player, page-progress, skeleton-loading, vertical-carousel, swipe-to-dismiss]
packioRelevance: low
source:
  path: "src/examples/flick"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/flick"
  site: "https://m3ui.dev/examples/flick"
keywords: [flick, video, player, shader, shorts, mini player, navigation drawer, odtwarzacz, wideo, miniodtwarzacz, szkielet ładowania]
sources:
  - "docs@51b7fdc:src/examples/flick/README.md"
  - "docs@51b7fdc:src/examples/registry.ts:111-119"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Flick

## Summary

A video site whose videos play for real, each one a live fragment shader: a home grid with topics and Shorts, a player with seek previews, speed, quality, theater and full screen, comments, a mini player you swipe away, vertical Shorts, channels, search and playlists. (source: docs@51b7fdc:src/examples/flick/README.md:6-29; docs@51b7fdc:src/examples/flick/README.md:30-57; docs@51b7fdc:src/examples/registry.ts:111-119)

## What it shows

- `MShader` playing a scene driven by a `uTime` uniform tied to the player's position, so pausing, seeking and speed change the picture, and quality sets its `pixelRatio`. (source: docs@51b7fdc:src/examples/flick/README.md:30-57)
- A shared off-screen WebGL context draws all thumbnails and seek previews, because a browser allows only about 16 live contexts; only the player, mini player, current Short and hovered card run live. (source: docs@51b7fdc:src/examples/flick/README.md:30-57)
- Navigation like a video site: an inline `MNavigationDrawer` full from 1200px and icon-only below, switched by a menu button, modal on a video page; `MShortNavigationBar` on phones; vertical full-screen `MCarousel` for Shorts. (source: docs@51b7fdc:src/examples/flick/README.md:30-57)
- Page loads faked with `usePageProgress()` and `MSkeleton`; a `MSwipeToDismiss` mini player; share links with the video and time in the URL. (source: docs@51b7fdc:src/examples/flick/README.md:30-57)

## Patterns worth reusing

- Controls that hide after a moment of playing, with different gestures for mouse and touch (click, double click, tap, double tap to skip). (source: docs@51b7fdc:src/examples/flick/README.md:30-57)
- Use `usePageProgress()` with skeletons for route changes that feel instant but should show progress. (source: docs@51b7fdc:src/examples/flick/README.md:30-57)

## Relevance for Packio

Low. The page progress plus skeleton combination and the drawer that is inline, collapsed or modal depending on window and page apply to the manager interface; the video machinery does not.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/flick (docs@51b7fdc, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/flick
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/flick/README.md
