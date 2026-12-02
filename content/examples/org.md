---
id: org
title: "Org Chart"
uses: [MFlow, layoutTree, MFlowControls, MFlowMinimap, MAvatar, MChip, MSegmentedButton, MSearchField, MSideSheet, MList, useToast]
components: [MAvatar, MChip, MDivider, MFlow, MFlowControls, MFlowMinimap, MIcon, MIconButton, MList, MListItem, MSearchField, MSegmentedButton, MSideSheet, MTooltip]
composables: [useTheme, useToast, useWindowSizeClass]
patterns: [tree-layout, drag-to-reparent, fold-unfold, search-and-fly-to, undo-toast]
relevance: low
source:
  path: "src/examples/org"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/examples/org"
  site: "https://m3ui.dev/examples/org"
keywords: [org chart, tree layout, hierarchy, drag to reparent, fold, flow, schemat organizacyjny, hierarchia, drzewo, zwijanie, przenoszenie]
sources:
  - "docs@b784151:src/examples/org/README.md"
  - "docs@b784151:src/examples/registry.ts:156-164"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Org Chart

## Summary

An organization chart on `MFlow` with `layout="tree"`: cards spring to new places whenever someone is folded, unfolded or moved, people can be dragged under another manager, and search unfolds the way to a person and flies to them. (source: docs@b784151:src/examples/org/README.md:20-31; docs@b784151:src/examples/registry.ts:156-164)

## What it shows

- The tree is laid out by `MFlow` itself whenever its shape changes, top down or left to right through `direction`; people who appear start at their manager's position and spring out from it. (source: docs@b784151:src/examples/org/README.md:20-31)
- Folding hides everyone below a person (`hidden` nodes) through the button under a card or a double click. (source: docs@b784151:src/examples/org/README.md:20-31)
- Re-parenting by drag: `getIntersectingNodes` finds the card under the dragged one, dropping moves the person with the whole team and a toast offers Undo; moving someone under their own team is refused. (source: docs@b784151:src/examples/org/README.md:20-31)
- Search that unfolds the path to the person, selects them and calls `setCenter` to fly there; edges have no handles and run between card sides. (source: docs@b784151:src/examples/org/README.md:20-31)

## Patterns worth reusing

- Use hidden nodes for folding instead of removing them from the data. (source: docs@b784151:src/examples/org/README.md:20-31)
- Offer an undo toast after a drag-and-drop change that rewrites a relationship. (source: docs@b784151:src/examples/org/README.md:20-31)

## Use cases

Low. A tree fits a location hierarchy (hall, zone, rack, shelf) only if one is ever drawn; the folding and search-to-reveal behavior is the part to remember.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/examples/org (docs@b784151, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/org
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/examples/org/README.md
