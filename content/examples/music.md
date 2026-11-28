---
id: music
title: "Music"
uses: [MShortNavigationBar, MSeekBar, MSlider, MDragDropList, MBottomSheet, MContextMenu, MMenu, MList, MChip, MDialog, MEmptyState, useToast]
components: [MBottomSheet, MButton, MChip, MContextMenu, MDialog, MDragDropList, MEmptyState, MIcon, MIconButton, MList, MListItem, MMenu, MMenuDivider, MMenuItem, MOverlay, MSearchField, MSeekBar, MShortNavigationBar, MSlider, MTextField, MTooltip]
composables: [useTheme, useToast, useWindowSizeClass]
patterns: [adaptive-shell, mini-player, bottom-sheet-queue, drag-reorder, context-menu, seek-bar]
packioRelevance: low
source:
  path: "src/examples/music"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/music"
  site: "https://m3ui.dev/examples/music"
keywords: [music, player, queue, playlist, bottom sheet, drag and drop, seek bar, muzyka, odtwarzacz, kolejka, zmiana kolejności, arkusz dolny]
sources:
  - "docs@51b7fdc:src/examples/music/README.md"
  - "docs@51b7fdc:src/examples/registry.ts:48-56"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Music

## Summary

A music streaming app whose songs actually play, generated live with the Web Audio API: home shelves, search, albums, artists, a library and playlists, a queue you reorder by dragging, and a full-screen player with a visualizer. (source: docs@51b7fdc:src/examples/music/README.md:6-32; docs@51b7fdc:src/examples/music/README.md:33-48; docs@51b7fdc:src/examples/registry.ts:48-56)

## What it shows

- Deterministic generated songs: genre, tempo, key and a seed define chords, bass, drums and melody, notes are queued slightly ahead on the audio clock and the position is read from that clock. (source: docs@51b7fdc:src/examples/music/README.md:33-48)
- Adaptive layout: from 840px a sidebar, the page, an optional queue column and a player bar; below that `MShortNavigationBar` tabs with a mini player above them and the queue in an `MBottomSheet`. (source: docs@51b7fdc:src/examples/music/README.md:33-48)
- Queue reordering with `MDragDropList`, including by keyboard; playing from a context (album, playlist, artist, search) with "add to queue" items first. (source: docs@51b7fdc:src/examples/music/README.md:33-48)
- Playlists with create, rename and delete with undo; keyboard: Space plays or pauses unless you are typing or on a control, Escape closes the full player. (source: docs@51b7fdc:src/examples/music/README.md:33-48)

## Patterns worth reusing

- Show the same content as a column on wide windows and as a bottom sheet on phones. (source: docs@51b7fdc:src/examples/music/README.md:33-48)
- A global shortcut that ignores events coming from text fields and controls. (source: docs@51b7fdc:src/examples/music/README.md:33-48)

## Relevance for Packio

Low. `MDragDropList` is the relevant part, for example for ordering a pick route or priorities, and the queue-as-bottom-sheet is a phone pattern for a "next items" list.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/music (docs@51b7fdc, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/music
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/music/README.md
