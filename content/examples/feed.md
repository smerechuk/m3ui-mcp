---
id: feed
title: "Plaza"
uses: [MInfiniteScroll, MPullToRefresh, MMasonry, MNavigationSuite, MCircleProgressBar, MProgressBar, MToggleButton, MSkeleton, MLightbox, MEmojiButton, MTabs, useToast]
components: [MAvatar, MButton, MChip, MCircleProgressBar, MDialog, MEmojiButton, MEmptyState, MFab, MIcon, MIconButton, MInfiniteScroll, MLightbox, MMasonry, MMenu, MMenuDivider, MMenuItem, MNavigationSuite, MOverlay, MProgressBar, MPullToRefresh, MRelativeTime, MSearchField, MSkeleton, MTabs, MTextField, MToggleButton, MTooltip]
composables: [useAutoGrow, useTheme, useToast, useWindowSizeClass]
patterns: [infinite-scroll, pull-to-refresh, new-items-pill, keep-alive-scroll, adaptive-navigation, masonry-grid, character-ring]
relevance: medium
source:
  path: "src/examples/feed"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/examples/feed"
  site: "https://m3ui.dev/examples/feed"
keywords: [feed, timeline, infinite scroll, pull to refresh, masonry, stories, plaza, strumień, przewijanie nieskończone, odświeżanie przeciągnięciem, nowe wpisy]
sources:
  - "docs@b784151:src/examples/feed/README.md"
  - "docs@b784151:src/examples/registry.ts:75-83"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Plaza

## Summary

Plaza, a social feed: a timeline that refreshes when you pull and loads more when you reach the end, stories, posts with photos and polls, likes with a double tap, an endless photo wall, profiles, notifications and a composer with a character ring. (source: docs@b784151:src/examples/feed/README.md:6-32; docs@b784151:src/examples/feed/README.md:33-44; docs@b784151:src/examples/registry.ts:75-83)

## What it shows

- An endless timeline: `MInfiniteScroll` asks for the next numbered posts whenever it reaches the end, `MPullToRefresh` fetches one and reveals all waiting posts. (source: docs@b784151:src/examples/feed/README.md:33-44)
- New posts that arrive in the background wait behind a "new posts" pill instead of moving the list under the reader. (source: docs@b784151:src/examples/feed/README.md:33-44)
- `MNavigationSuite` choosing a bottom bar, a rail or, on large screens, an expanded rail with the compose FAB; a centered feed column with a side panel on large screens; the home view kept alive with `KeepAlive` so it keeps its scroll while you visit other pages. (source: docs@b784151:src/examples/feed/README.md:33-44)
- Smaller pieces: a composer in `MDialog` with an `MCircleProgressBar` character ring and `MEmojiButton`, `MToggleButton` for follow, `MMasonry` for the photo wall, `MSkeleton` while loading, `MTabs` for For you and Following. (source: docs@b784151:src/examples/feed/README.md:6-32; docs@b784151:src/examples/feed/README.md:33-44)

## Patterns worth reusing

- A "new items" pill for live data that updates while the user is reading, with pull to refresh as the explicit way to apply it. (source: docs@b784151:src/examples/feed/README.md:33-44)
- Keep a long list mounted (`KeepAlive`) when the user navigates to a detail and back, so scroll position survives. (source: docs@b784151:src/examples/feed/README.md:33-44)

## Use cases

Real-time activity feeds and order or notification streams where background updates arrive while a user is reading: a "new items" pill paired with `MPullToRefresh` keeps scroll position stable. `MInfiniteScroll` and `KeepAlive` across list-to-detail navigation fit long mobile lists.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/examples/feed (docs@b784151, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/feed
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/examples/feed/README.md
