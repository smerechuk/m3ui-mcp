---
id: files
title: "Files"
uses: [MPdfViewer, MVideoPlayer, MAudioPlayer, usePdf, MNavigationDrawer, MBreadcrumbs, MSegmentedButton, MContextMenu, MLightbox, MSideSheet, MChip, useToast]
components: [MAudioPlayer, MBreadcrumbs, MButton, MChip, MContextMenu, MDialog, MDivider, MEmptyState, MIcon, MIconButton, MLightbox, MMenu, MMenuDivider, MMenuItem, MNavigationDrawer, MPdfViewer, MProgressBar, MSearchField, MSegmentedButton, MSideSheet, MTextField, MTooltip, MVideoPlayer]
composables: [usePdf, useTheme, useToast, useWindowSizeClass]
patterns: [navigation-drawer-adaptive, multi-select, context-menu, undo-after-delete, pdf-viewer-annotations, drop-to-upload, breadcrumbs]
packioRelevance: medium
source:
  path: "src/examples/files"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/files"
  site: "https://m3ui.dev/examples/files"
keywords: [files, drive, pdf viewer, file browser, breadcrumbs, multi select, upload, pliki, dysk, przeglądarka plików, zaznaczanie, wgrywanie]
sources:
  - "docs@51b7fdc:src/examples/files/README.md"
  - "docs@51b7fdc:src/examples/registry.ts:138-146"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Files

## Summary

A cloud drive where every file opens for real: PDFs you search, zoom and annotate, videos and music that play, photos in a lightbox. It covers folders, recent, starred and trash with undo, grid or list view, multi-select, context menus and drag-and-drop uploads. (source: docs@51b7fdc:src/examples/files/README.md:6-26; docs@51b7fdc:src/examples/files/README.md:27-38; docs@51b7fdc:src/examples/registry.ts:138-146)

## What it shows

- `MPdfViewer` with `annotate`: highlights, notes and drawings flow through `v-model:annotations` and are listed in a details panel; `usePdf` renders a PDF's first page as a thumbnail. (source: docs@51b7fdc:src/examples/files/README.md:6-26; docs@51b7fdc:src/examples/files/README.md:27-38)
- `MVideoPlayer` and `MAudioPlayer` stepping through the other files of their kind in the folder. (source: docs@51b7fdc:src/examples/files/README.md:27-38)
- Selection rules: click selects, Ctrl/Cmd adds, Shift takes a range, Ctrl+A selects all, double click or Enter opens; on phones a tap opens and a long press selects. (source: docs@51b7fdc:src/examples/files/README.md:27-38)
- Layout: `MNavigationDrawer` inline on wide screens and modal on phones, details panel in an `MSideSheet` on phones, `MBreadcrumbs` or the selection's actions in the toolbar, one shared menu definition for the row menu and the right-click menu. (source: docs@51b7fdc:src/examples/files/README.md:6-26)

## Patterns worth reusing

- One selection model with desktop modifiers and a long-press equivalent on touch. (source: docs@51b7fdc:src/examples/files/README.md:27-38)
- Deleting moves to trash with an undo toast rather than a confirmation dialog. (source: docs@51b7fdc:src/examples/files/README.md:6-26; docs@51b7fdc:src/examples/files/README.md:27-38)
- Build item actions once and render them in the overflow menu and the context menu. (source: docs@51b7fdc:src/examples/files/README.md:6-26)

## Relevance for Packio

Medium. The media viewers need optional peers (`pdfjs-dist` for `MPdfViewer` and `usePdf`) that Packio does not use today; shipping labels are printed through Base. The selection model and the undo-instead-of-confirm pattern apply to multi-select lists of orders or locations.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/files (docs@51b7fdc, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/files
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/files/README.md
