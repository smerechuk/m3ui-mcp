---
id: casino
title: "Casino"
uses: [MPlayingCard, MBetChip, MRoulette, MRouletteTable, MSlotMachine, MDice, MCoinFlip, MScratchCard, MSpinWheel, MScheme, MAnimatedNumber, useConfetti]
components: [MAnimatedNumber, MBetChip, MButton, MCoinFlip, MDice, MIcon, MIconButton, MNavigationRail, MPlayingCard, MRoulette, MRouletteTable, MScheme, MScratchCard, MSegmentedButton, MShape, MShortNavigationBar, MSlotMachine, MSpinWheel, MTooltip]
composables: [useConfetti, useToast, useTheme, useWindowSizeClass, settleRoulette, rouletteColor]
patterns: [server-drawn-results, visible-odds, scheme-seed-wrapper, rail-or-bottom-bar, payout-from-result]
relevance: low
source:
  path: "src/examples/casino"
  github: "https://github.com/m3ui-vue/m3ui-vue-docs/tree/a6729cff7fbc593f6aa7b004e353adb0e874ac86/src/examples/casino"
  site: "https://m3ui.dev/examples/casino"
keywords: [casino, games, roulette, blackjack, slot machine, dice, coin flip, scratch card, prize wheel, playing cards, chips, kasyno, ruletka, gry, koło fortuny]
sources:
  - "docs@a6729cf:src/examples/casino/README.md"
  - "docs@a6729cf:src/examples/registry.ts:228-236"
verified:
  by: "update-1.13.0"
  at: "2026-12-05"
  method: demo-read
---

# Casino

## Summary

A play-chip casino, Fortuna, built around the games family of 1.12.0: blackjack on a felt table, European roulette with every bet on the layout, a slot machine whose paytable shows the real odds, dice, a coin toss, scratch tickets and a daily bonus wheel. Nothing is money and every result is drawn in the browser; the README points out that a real-money game draws on the server and passes the result in. (source: docs@a6729cf:src/examples/casino/README.md:1-7; docs@a6729cf:src/examples/registry.ts:228-236)

## What it shows

- A frame of `MNavigationRail` on wide screens and `MShortNavigationBar` on phones, the whole app inside `MScheme` with an emerald seed, so every color role (and the felt, mixed from `--color-primary`) follows light and dark. (source: docs@a6729cf:src/examples/casino/README.md:13-14; docs@a6729cf:src/examples/casino/README.md:38-39)
- The balance on `MAnimatedNumber` in the top bar and a chip rack of `MBetChip` values as a radio group. (source: docs@a6729cf:src/examples/casino/README.md:18-19)
- `MRoulette` with `MRouletteTable`, paid with `settleRoulette()`; `MSlotMachine` with weighted symbols; two `MDice`, `MCoinFlip` and `MScratchCard`; a bonus `MSpinWheel` with `sizeByWeight`. (source: docs@a6729cf:src/examples/casino/README.md:21-25; docs@a6729cf:src/examples/casino/README.md:33-34)
- Blackjack with `MPlayingCard`: cards enter through a `TransitionGroup` and the hole card turns over by switching `faceDown`. (source: docs@a6729cf:src/examples/casino/README.md:35-37)

## Patterns worth reusing

- The component animates and reports the result (`spin()`, `roll()`, `flip()` resolve with it); the app pays from that result with its own rules. Where a result matters, draw it on the server and pass it in (`spin(17)`, `roll([3, 4])`). (source: docs@a6729cf:src/examples/casino/README.md:6-7; docs@a6729cf:src/examples/casino/README.md:30-32)
- Show the odds: wheel slices sized by weight, and a paytable whose chances are computed from the symbol weights. (source: docs@a6729cf:src/examples/casino/README.md:33-34)
- Game rules in a plain TypeScript module with no Vue (`blackjack.ts`), the screen state in one composable. (source: docs@a6729cf:src/examples/casino/README.md:15-16; docs@a6729cf:src/examples/casino/README.md:35-37)

## Use cases

Low. Useful as a reference for a prize wheel or a scratch card in a loyalty or promotion screen (a reward drawn by the server and only animated on the client), and for `MScheme` as a way to give one area its own color seed. The casino itself is not relevant to business apps.

## Links

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/tree/a6729cff7fbc593f6aa7b004e353adb0e874ac86/src/examples/casino (docs@a6729cf, no license: read it there, do not copy it into this repository)
- Live: https://m3ui.dev/examples/casino
- Docs README: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6729cff7fbc593f6aa7b004e353adb0e874ac86/src/examples/casino/README.md
