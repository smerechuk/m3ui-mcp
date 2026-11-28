---
id: when-not-to
group: expressive
title: "When expression hurts: keep it calm"
titlePl: "Kiedy ekspresja szkodzi: zachowaj spokój"
summary: "Skip or dial down Expressive for dense data work, sensitive or high-stakes flows, familiar controls, repeated high-frequency tasks, low-end devices and users who prefer calm; use Standard springs, baseline type, small buttons and plain lists, which M3UI supports by default."
summaryPl: "Pomiń lub osłab Expressive w gęstej pracy z danymi, delikatnych i ważnych przepływach, przy znanych kontrolkach, częstych zadaniach, słabych urządzeniach i dla użytkowników preferujących spokój; użyj sprężyn Standard, kroju bazowego, małych przycisków i zwykłych list, co M3UI wspiera domyślnie."
keywords: [when not to, restraint, calm, dense, tables, admin, overuse, usability, performance, banking, sensitive, kiedy nie, umiar, spokój, gęste dane, tabele, panel kierownika, nadużycie, wydajność]
principles:
  - id: dont-break-patterns
    statement: "Do not replace familiar patterns (vertical lists, labelled actions, standard navigation) with novel ones for the sake of style."
    statementPl: "Nie zastępuj znanych wzorców (pionowe listy, opisane akcje, standardowa nawigacja) nowymi dla samego stylu."
    url: "https://design.google/library/expressive-material-design-google-research"
    mechanisms:
      - kind: component
        ref: "MList"
        note: "Standard rows, dividers, segmented option."
      - kind: component
        ref: "MDataTable"
        note: "Dense tabular data stays a table."
      - kind: prop
        ref: "MButton.variant"
        note: "Keep labelled buttons; icon-only controls only with a clear symbol."
    gap: null
  - id: sensitive-flows-stay-plain
    statement: "In sensitive or high-stakes flows (money, destructive actions, legal text) keep the interface conventional and unambiguous."
    statementPl: "W delikatnych lub ważnych przepływach (pieniądze, akcje destrukcyjne, tekst prawny) utrzymaj interfejs konwencjonalny i jednoznaczny."
    url: "https://design.google/library/expressive-material-design-google-research"
    mechanisms:
      - kind: component
        ref: "MConfirmDialog"
        note: "Plain dialog with clear confirm and cancel."
      - kind: prop
        ref: "MButton.color"
        note: "'error' for destructive actions, in a lower-emphasis variant than the safe choice."
    gap: null
  - id: one-emphasis-at-a-time
    statement: "If everything is emphasized nothing is; combine only a few tactics on a screen and keep most elements at baseline."
    statementPl: "Gdy wszystko jest wyróżnione, nic nie jest; łącz na ekranie tylko kilka taktyk, a większość elementów zostaw na poziomie bazowym."
    url: "https://m3.material.io/foundations/usability/overview"
    mechanisms:
      - kind: token
        ref: "text-body-medium"
        note: "Baseline text is the default; emphasized variants are the exception."
      - kind: prop
        ref: "MButton.size"
        note: "Default sm; larger tiers only for the one key control."
    gap: null
  - id: calm-motion-for-utility
    statement: "Use the Standard motion scheme (minimal bounce) for utility work; reserve bouncy Expressive motion for lively moments."
    statementPl: "Do pracy użytkowej używaj schematu ruchu Standard (minimalne odbicie); bouncy Expressive zachowaj na żywsze momenty."
    url: "https://m3.material.io/styles/motion/overview/how-it-works"
    mechanisms:
      - kind: composable
        ref: "motionSprings"
        note: "motionSprings.standard.* for your own animations; library components already default to it."
    gap: "gaps.md#app-motion-scheme"
  - id: respect-preferences
    statement: "Some users prefer calmer designs or reduced motion; honour system settings and never make a task depend on an animation."
    statementPl: "Część użytkowników woli spokojniejszy wygląd lub ograniczony ruch; respektuj ustawienia systemu i nigdy nie uzależniaj zadania od animacji."
    url: "https://design.google/library/expressive-material-design-google-research"
    mechanisms:
      - kind: composable
        ref: "useScrollReveal"
        note: "Does nothing under reduced motion."
      - kind: composable
        ref: "useColorPalette"
        note: "Contrast level selectable by the user (setContrast)."
    gap: "gaps.md#reduced-motion-springs"
  - id: performance-budget
    statement: "Decoration must not cost responsiveness; avoid many animated elements on weak hardware."
    statementPl: "Dekoracja nie może kosztować responsywności; unikaj wielu animowanych elementów na słabym sprzęcie."
    url: "https://m3.material.io/foundations/usability/overview"
    mechanisms:
      - kind: component
        ref: "MVirtualTable"
        note: "Virtualised rows for long data; pair with static rows, not animated ones."
      - kind: prop
        ref: "MShape.animate"
        note: "Set false to snap."
    gap: null
  - id: dont-shrink-essentials
    statement: "Do not make essential actions small or subtle to fit a decorative layout; small shapes make actions look less important."
    statementPl: "Nie zmniejszaj i nie wyciszaj istotnych akcji, by zmieścić dekoracyjny układ; małe kształty sprawiają, że akcje wyglądają na mniej ważne."
    url: "https://m3.material.io/blog/building-with-m3-expressive"
    mechanisms:
      - kind: prop
        ref: "MButton.size"
        note: "Do not use xs for the primary action on touch."
    gap: null
tokens: []
sources:
  - "https://design.google/library/expressive-material-design-google-research"
  - "https://m3.material.io/foundations/usability/overview"
  - "https://m3.material.io/blog/building-with-m3-expressive"
  - "https://m3.material.io/styles/motion/overview/how-it-works"
  - "pkg:src/composables/motion.ts:14-31"
  - "pkg:src/composables/useScrollReveal.ts:51"
  - "pkg:src/composables/useColorPalette.ts:296-301"
  - "pkg:src/components/MShape.vue:30-31"
  - "pkg:dist/api.json"
  - "packio:CLAUDE.md"
verified:
  by: "A3"
  at: "2026-11-26"
  method: m3-docs
---

## Summary

Google's own research found that expressive changes which broke familiar patterns reduced usability and that some people
preferred calmer designs; its advice is to put function and accessibility first and to test (source:
https://design.google/library/expressive-material-design-google-research). Expression is optional: M3UI's defaults
are the calm choice (Standard springs, `sm` buttons, baseline type, standard lists).

## Principles

### dont-break-patterns

The failing examples in the study: a playlist without a vertical list, an email app without action labels (source:
https://design.google/library/expressive-material-design-google-research).

### sensitive-flows-stay-plain

The study names sensitive contexts such as banking as places to keep patterns established (source: https://design.google/library/expressive-material-design-google-research).

### one-emphasis-at-a-time

M3: "not all design tactics need to be combined at the same time" (source:
https://m3.material.io/foundations/usability/overview).

### calm-motion-for-utility

Standard is "utilitarian movement", Expressive "more bouncy" (source:
https://m3.material.io/styles/shape/shape-morph); component defaults are Standard (source:
pkg:src/composables/_useSpring.ts:10-17).

### respect-preferences

(source: pkg:src/composables/useScrollReveal.ts:51; pkg:src/composables/useColorPalette.ts:296-301).

### performance-budget

Inferred from source: `MShape` and `MLoadingIndicator` animate SVG paths per frame in JS (pkg:src/components/MShape.vue:72-94;
pkg:src/components/MLoadingIndicator.vue:150-175), which is cheap for one or two instances and not for dozens.

### dont-shrink-essentials

(source: https://m3.material.io/blog/building-with-m3-expressive).

## In M3UI

Calm defaults: `MButton` (`sm`, `filled`/`text`), `MList`, `MDataTable`, `MCard variant="outlined"`, `MTopAppBar variant="small"`,
`text-body-*` and `text-title-*` baseline tokens, no `v-reveal` in tables, standard navigation via `MNavigationSuite`.

## In Packio

- **Admin panel (manager)**: treat as a calm tool for long sessions on dense data: tables, filters, status chips. No
  decorative shapes, no bounce, no `lg`/`xl` buttons; one `filled` action per page and Base status names shown unchanged.
- **Warehouse phone**: expression only for the primary action and the "done" moment. Never animate between scans; no
  confetti on every pick, at most on order completion, and not at all if the user prefers reduced motion.
- **Destructive or financial actions**: plain `MConfirmDialog`.
- Packio's "clean UI" rule (no repetition, no empty columns, no noise) already points the same way: when in doubt,
  leave the expressive option out.

## Pitfalls

- Treating "Expressive" as a visual upgrade for the whole app rather than a tool for key moments.
- Using `lg`/`xl` buttons in dense layouts because they exist.
- Adding `v-reveal` or `MContainerTransform` to deep admin navigation.
- Judging expression by a screenshot: test with a user doing the task with gloves, glare and a scanner in hand.
