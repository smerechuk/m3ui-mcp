---
id: mail
title: "Mail"
uses: [MRichTextEditor, MNavigationDrawer, MPullToRefresh, MMultiAutocomplete, MSplitButton, MDatePicker, MTimePicker, MLightbox, MKbd, useToast]
components: [MAvatar, MButton, MCheckbox, MChip, MDatePicker, MDialog, MEmptyState, MFab, MIcon, MIconButton, MKbd, MLightbox, MMenu, MMenuDivider, MMenuItem, MMultiAutocomplete, MNavigationDrawer, MPullToRefresh, MRelativeTime, MRichTextEditor, MSearchField, MSplitButton, MSwipeToDismiss, MTimePicker, MTooltip]
composables: [useTheme, useToast, useWindowSizeClass]
patterns: [list-then-conversation, adaptive-drawer, bulk-actions-with-undo, swipe-actions, long-press-select, pull-to-refresh, folders-as-views, keyboard-shortcuts]
packioRelevance: high
source:
  path: "src/examples/mail"
  github: "https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/mail"
  site: "https://m3ui.dev/examples/mail"
keywords: [mail, email client, adaptive drawer, swipe to dismiss, undo toast, bulk actions, pull to refresh, poczta, akcje zbiorcze, cofnij, przesunięcie, lista i szczegóły]
sources:
  - "docs@51b7fdc:src/examples/mail/README.md"
  - "docs@51b7fdc:src/examples/registry.ts:57-65"
verified:
  by: "A5"
  at: "2026-11-26"
  method: demo-read
---

# Mail

## Summary

An email client built only from M3UI parts: folders, labels and search, conversations with attachments, bulk actions with undo, snooze, swipe to archive and pull to refresh on phones, a rich-text composer with scheduled send, and Gmail-style keyboard shortcuts. (source: docs@51b7fdc:src/examples/mail/README.md:6-25; docs@51b7fdc:src/examples/mail/README.md:26-46; docs@51b7fdc:src/examples/registry.ts:57-65)

## What it shows

- An adaptive layout: from 840px there is a top bar, an inline drawer that collapses to a rail and one-line rows with hover actions; below that the drawer is modal. A conversation opens in place of the list, which stays mounted so scroll and selection survive. (source: docs@51b7fdc:src/examples/mail/README.md:26-46)
- Folders as views over one list of threads: Starred, Snoozed and Sent are filters, Inbox, Archive, Spam and Trash are where a thread lives; search covers every folder except Spam and Trash. (source: docs@51b7fdc:src/examples/mail/README.md:26-46)
- Every action (archive, delete, snooze, spam, move) works on the open conversation or on a selection and has an Undo in its toast; acting on the open conversation returns to the list. (source: docs@51b7fdc:src/examples/mail/README.md:26-46)
- Touch behavior: swipe a row right to archive or left to delete (`MSwipeToDismiss`), long-press to start selecting, pull the list down to refresh (`MPullToRefresh`). (source: docs@51b7fdc:src/examples/mail/README.md:26-46)

## Patterns worth reusing

- Treat navigation entries as filters over one dataset when the record state does not change between them. (source: docs@51b7fdc:src/examples/mail/README.md:26-46)
- Undo through a toast instead of a confirmation dialog for reversible bulk actions. (source: docs@51b7fdc:src/examples/mail/README.md:26-46)
- Drafts that save while typing and survive closing the composer. (source: docs@51b7fdc:src/examples/mail/README.md:26-46)

## Relevance for Packio

High for lists of orders and collections. It combines what a phone picker or a manager needs: a list and a detail that become one pane on a phone, bulk selection with long press, swipe actions, pull to refresh and undo toasts. Swipe to dismiss on warehouse screens needs care against accidental actions with gloves or while carrying items.

## Links

- Source: https://github.com/SrWither/m3ui-vue-docs/tree/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/mail (docs@51b7fdc, no license: read it there or with get_demo_source, do not copy it into this repository)
- Live: https://m3ui.dev/examples/mail
- Docs README: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/examples/mail/README.md
