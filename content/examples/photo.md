---
id: photo
title: "Photo editor"
uses: [MMenu, MContextMenu, MToolbar, MSlider, MTabs, MDragDropList, MSplitButton, MSegmentedButton, MColorPickerModal, MEmojiSelector, MFileUpload, MHotkeys, MKbd]
components: [MBottomSheet, MButton, MChip, MColorPickerModal, MConfirmDialog, MContextMenu, MDialog, MDragDropList, MEmojiSelector, MFileUpload, MHotkeys, MIcon, MIconButton, MKbd, MList, MListItem, MMenu, MMenuDivider, MMenuItem, MSegmentedButton, MSelect, MSlider, MSplitButton, MTabs, MTextField, MToggleButton, MToolbar, MTooltip]
composables: [useTheme, useToast, useWindowSizeClass]
patterns: [menu-bar, shared-menu-definition, keep-open-menu-items, hotkeys-single-list, undo-history, toolbar]
relevance: low
source:
  path: "src/examples/photo"
  github: "https://github.com/m3ui-vue/m3ui-vue-docs/tree/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/examples/photo"
  site: "https://m3ui.dev/examples/photo"
keywords: [photo editor, menu bar, context menu, hotkeys, undo history, toolbar, layers]
sources:
  - "docs@e5c48b9:src/examples/photo/README.md"
  - "docs@e5c48b9:src/examples/registry.ts:120-128"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Photo editor

## Summary

A photo editor with a menu bar, right-click menus and toolbars: light and color adjustments with a histogram, filters, crop and straighten, layers you paint, write and stick on, an undo history and export, with phone-first modes on small screens. (source: docs@e5c48b9:src/examples/photo/README.md:9-30; docs@e5c48b9:src/examples/photo/README.md:31-44; docs@e5c48b9:src/examples/registry.ts:120-128)

## What it shows

- One `MenuSection` definition fills the desktop menu bar and the phone menu; layer actions appear in the Layer menu, each layer's overflow menu and its right-click menu from the same component. (source: docs@e5c48b9:src/examples/photo/README.md:31-44)
- Blend modes and filters use `keep-open` menu items so several can be tried without reopening the menu. (source: docs@e5c48b9:src/examples/photo/README.md:31-44)
- Shortcuts as one list handed both to `MHotkeys` and to the shortcuts dialog (opened with ?). (source: docs@e5c48b9:src/examples/photo/README.md:31-44)
- Rendering and history: the photo is processed once per look change and cached, paint layers are copy-on-write so an undo snapshot can keep the old canvas, and sliders and typing add one history step once the value settles. (source: docs@e5c48b9:src/examples/photo/README.md:31-44)

## Patterns worth reusing

- Define actions once and render them as menu bar, overflow menu and context menu. (source: docs@e5c48b9:src/examples/photo/README.md:31-44)
- Settle continuous inputs (sliders, typing) into a single undo step. (source: docs@e5c48b9:src/examples/photo/README.md:31-44)

## Use cases

Low. The single list of shortcuts shared by `MHotkeys` and a help dialog is useful if the manager interface gets keyboard shortcuts; the editor itself is not relevant.

## Links

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/tree/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/examples/photo (docs@5c4de07, no license: read it there, do not copy it into this repository)
- Live: https://m3ui.dev/examples/photo
- Docs README: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/examples/photo/README.md
