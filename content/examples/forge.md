---
id: forge
title: "Forge"
uses: [MTree, MCodeEditor, MMarkdown, MSplitter, MTabs, MTimeline, MTerminal, MJsonViewer, MSpotlightSearch, MMultiSelect, MSplitButton, MCopyButton]
components: [MAvatar, MBreadcrumbs, MButton, MChip, MCodeEditor, MCopyButton, MDialog, MEmptyState, MExpansionPanel, MIcon, MIconButton, MJsonViewer, MMarkdown, MMenu, MMenuItem, MMultiSelect, MRadioGroup, MSearchField, MSegmentedButton, MSkeleton, MSplitButton, MSplitter, MSpotlightSearch, MTabs, MTerminal, MTextField, MTimeline, MTooltip, MTree]
composables: [useTheme, useToast, useWindowSizeClass]
patterns: [tree-and-editor, split-panes, timeline, live-log-terminal, split-button, quick-finder]
packioRelevance: low
source:
  path: "src/examples/forge"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/forge"
  site: "https://m3ui.dev/examples/forge"
keywords: [forge, code hosting, file tree, code editor, terminal, timeline, split button, spotlight, drzewo plików, edytor kodu, dziennik zdarzeń, szybkie wyszukiwanie]
sources:
  - "docs@51b7fdc:src/examples/forge/README.md"
  - "docs@51b7fdc:src/examples/registry.ts:66-74"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Forge

## Summary

A code hosting site that browses the real source of the other examples: a file tree beside the code, rendered READMEs, edits you commit or propose as pull requests with a diff, issues, a merge box and CI runs with live logs in a terminal. (source: docs@51b7fdc:src/examples/forge/README.md:6-33; docs@51b7fdc:src/examples/forge/README.md:34-41; docs@51b7fdc:src/examples/registry.ts:66-74)

## What it shows

- Real files loaded lazily: paths are globbed at build time as raw text, the tree is built from the paths, and each file is fetched when opened while an `MSkeleton` shows. (source: docs@51b7fdc:src/examples/forge/README.md:34-41)
- Editing in `MCodeEditor`, a diff comparing the edit with the original, and a merge control (`MSplitButton`) offering merge commit, squash or rebase. (source: docs@51b7fdc:src/examples/forge/README.md:34-41)
- CI runs that queue, run for a few seconds and finish, with the log streaming into `MTerminal`. (source: docs@51b7fdc:src/examples/forge/README.md:34-41)
- A file finder opened by pressing `t` outside text fields through `MSpotlightSearch`; layout with `MSplitter`, `MTabs` and `MTimeline`. (source: docs@51b7fdc:src/examples/forge/README.md:6-33; docs@51b7fdc:src/examples/forge/README.md:34-41)

## Patterns worth reusing

- A primary action with variants behind a split button (merge strategies, send options). (source: docs@51b7fdc:src/examples/forge/README.md:34-41)
- A global shortcut that opens a quick finder but stays out of text fields. (source: docs@51b7fdc:src/examples/forge/README.md:34-41)

## Relevance for Packio

Low. `MSplitButton` and `MSpotlightSearch` are candidates for secondary actions on an order and for a quick jump to an order or location by number; `MTimeline` suits an order or collection history.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/forge (docs@51b7fdc, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/forge
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/forge/README.md
