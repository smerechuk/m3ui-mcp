---
id: bank
title: "Bank"
uses: [MHeroStat, MCardWallet, MTransactionList, MBudgetBar, MMeterGroup, MHistogram, MStatCard, MSparkline, MNavigationSuite, MBottomSheet, MDialog, MResult, useConfetti]
components: [MAvatar, MBottomSheet, MBudgetBar, MButton, MCardWallet, MChip, MConfirmDialog, MDialog, MFab, MHeroStat, MHistogram, MIcon, MIconButton, MList, MListItem, MLoadingIndicator, MMeterGroup, MNavigationSuite, MProgressBar, MResult, MSearchField, MSegmentedButton, MShape, MSlider, MSparkline, MStatCard, MTextField, MTooltip, MTransactionList]
composables: [useConfetti, useDevice, useTheme, useToast]
patterns: [one-history-many-views, swipe-actions, hide-balances, nothing-real]
relevance: medium
source:
  path: "src/examples/bank"
  github: "https://github.com/m3ui-vue/m3ui-vue-docs/tree/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/examples/bank"
  site: "https://m3ui.dev/examples/bank"
keywords: [bank, example app, hero stat, card wallet, transaction list, budget bar, meter group, histogram, stat card, sparkline]
sources:
  - "docs@e5c48b9:src/examples/bank/README.md"
  - "docs@e5c48b9:src/examples/registry.ts:175-181"
verified:
  by: "draft-cards"
  at: "2026-12-24"
  method: demo-read
---

# Bank

## Summary

Kestrel, a personal banking app: the total balance as a hero number, accounts and a savings goal, a wallet of cards you swipe and flip (freeze, limits, contactless), three months of activity to search, filter and swipe (split or hide), budgets per category that warn and go hatched past the limit, and money sent in three steps. (source: docs@e5c48b9:src/examples/registry.ts:175-181)

## What it shows

- **One history, many views.** Every number is derived from the same list of movements in `useBank.ts`: hide a movement or move it to another category and the month's budget bars, the meter and the histogram follow. (source: docs@e5c48b9:src/examples/bank/README.md:36-38)
- **Swipe actions.** `MTransactionList`'s `swipe-actions` takes a function, so only expenses can be split; `full-swipe` commits the first action of a side with a long swipe. Hiding offers Undo in the toast. (source: docs@e5c48b9:src/examples/bank/README.md:39-40)
- **Hide balances.** The eye in the top bar swaps every amount for dots through each component's slots (`MHeroStat`'s `#value`, `MBudgetBar`'s `#summary`, `MTransactionList`'s `#trailing`). (source: docs@e5c48b9:src/examples/bank/README.md:41-42)
- **Nothing real.** The bank, merchants and people are made up, and nothing leaves the browser. The history comes from a seeded random generator, so it's the same on every visit. (source: docs@e5c48b9:src/examples/bank/README.md:43-44)

## Links

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/tree/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/examples/bank
- Live: https://m3ui.dev/examples/bank
