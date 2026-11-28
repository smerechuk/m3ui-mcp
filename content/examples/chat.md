---
id: chat
title: "Chat"
uses: [MListDetail, MChatBubble, MEmojiSelector, MLightbox, MMenu, MRelativeTime, MChip, useToast]
components: [MAvatar, MChatBubble, MChip, MEmojiSelector, MIcon, MIconButton, MLightbox, MListDetail, MMenu, MMenuDivider, MMenuItem, MRelativeTime, MSearchField, MShape, MTooltip]
composables: [useAutoGrow, useTheme, useToast]
patterns: [list-detail, adaptive-layout, message-bubbles, auto-grow-field, typing-indicator]
packioRelevance: medium
source:
  path: "src/examples/chat"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/chat"
  site: "https://m3ui.dev/examples/chat"
keywords: [chat, messaging, list detail, conversation, bubble, czat, wiadomości, lista i szczegóły, rozmowa, dymek]
sources:
  - "docs@51b7fdc:src/examples/chat/README.md"
  - "docs@51b7fdc:src/examples/registry.ts:30-38"
  - "nuxt:README.md:156-158"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Chat

## Summary

A messaging app built only from M3UI parts. `MListDetail` shows the chat list and the open conversation side by side from 840px, and one at a time below that, with messages drawn as `MChatBubble` runs. (source: docs@51b7fdc:src/examples/chat/README.md:20-30; docs@51b7fdc:src/examples/registry.ts:30-38)

## What it shows

- `MListDetail` as the whole layout: on a phone the list fills the screen and a conversation slides over it (back keeps the list's scroll); from 840px both panes show. (source: docs@51b7fdc:src/examples/chat/README.md:20-30)
- Message runs: only the first bubble of a run has the tail (and the avatar and name in groups); photos and voice notes go into the bubble's default slot while text uses its `text` prop. (source: docs@51b7fdc:src/examples/chat/README.md:20-30)
- A delivery lifecycle (sent, delivered, read) and a `typing` indicator on the bubble (`text` or `audio`), driving the header status and the list preview from the same state. (source: docs@51b7fdc:src/examples/chat/README.md:20-30)
- A composer with an auto-growing field, an emoji selector, photos from the device (object URLs, never uploaded) and a voice note recorder; photos of a chat open in `MLightbox`. (source: docs@51b7fdc:src/examples/chat/README.md:6-19; docs@51b7fdc:src/examples/chat/README.md:20-30)

## Patterns worth reusing

- Single shared state composable that feeds both panes, so the list preview, unread counts and the header status never disagree. (source: docs@51b7fdc:src/examples/chat/README.md:6-19; docs@51b7fdc:src/examples/chat/README.md:20-30)
- Use `MListDetail` instead of writing breakpoints yourself; with the Nuxt module's cookies option it also renders for the user's window size on the server. (source: docs@51b7fdc:src/examples/chat/README.md:20-30; nuxt:README.md:156-158)
- Auto-growing multi-line input through `useAutoGrow` for notes or comments. (source: docs@51b7fdc:src/examples/chat/README.md:6-19)

## Relevance for Packio

Medium. The list-detail split is the natural shape for an order list with an order detail on a tablet, and one pane at a time on a phone. The status progression with a visible "in progress" state is a model for pick and pack states. Messaging itself is not relevant.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/chat (docs@51b7fdc, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/chat
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/chat/README.md
