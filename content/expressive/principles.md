---
id: principles
group: expressive
title: "M3 Expressive: what it is and how to apply it"
titlePl: "M3 Expressive: czym jest i jak go stosować"
summary: "M3 Expressive is Material 3 plus more emphasis (size, shape, color, type, spring motion) used on purpose to guide attention; keep familiar patterns, spend expression on one or two key moments, and check usability before keeping it."
summaryPl: "M3 Expressive to Material 3 z większym naciskiem (rozmiar, kształt, kolor, typografia, ruch sprężynowy) użytym celowo, by prowadzić uwagę; zachowaj znane wzorce, wydawaj ekspresję na jeden–dwa kluczowe momenty i sprawdzaj użyteczność, zanim ją zostawisz."
keywords: [expressive, m3 expressive, material expressive, research, hero moment, emotion, attention, usability, ekspresja, ekspresywny, badania, kluczowy moment, uwaga, użyteczność]
principles:
  - id: expression-serves-usability
    statement: "Expression exists to help people find and understand what matters; judge every expressive choice by whether the key action is found faster and the task stays clear."
    statementPl: "Ekspresja ma pomagać znajdować i rozumieć to, co ważne; każdy wybór oceniaj tym, czy kluczową akcję znajduje się szybciej, a zadanie pozostaje jasne."
    url: "https://design.google/library/expressive-material-design-google-research"
    mechanisms:
      - kind: prop
        ref: "MButton.size"
        note: "Make the one key action larger (md, lg) than its neighbours; this is the cheapest expressive tactic in M3UI."
      - kind: component
        ref: "MFab"
        note: "One dominant primary action per screen; size small, regular, medium, large."
    gap: null
  - id: research-evidence
    statement: "Google's research (46 studies, 18,000+ participants) found people spot key UI up to four times faster with expressive designs and older adults keep up with younger ones; but changes that broke familiar patterns hurt usability."
    statementPl: "Badania Google (46 badań, ponad 18 000 uczestników) wykazały, że ludzie znajdują kluczowe elementy interfejsu nawet czterokrotnie szybciej w projektach ekspresywnych, a starsi dorównują młodszym; lecz zmiany łamiące znane wzorce pogarszały użyteczność."
    url: "https://design.google/library/expressive-material-design-google-research"
    mechanisms:
      - kind: component
        ref: "MButton"
        note: "Prominent, labelled buttons (the email Send example) beat icon-only controls."
    gap: null
  - id: keep-familiar-patterns
    statement: "Keep established patterns (vertical lists, labelled actions, standard navigation) and layer expression on top, especially in sensitive or high-stakes flows."
    statementPl: "Zachowaj ustalone wzorce (pionowe listy, opisane akcje, standardową nawigację) i nakładaj na nie ekspresję, szczególnie w delikatnych lub ważnych przepływach."
    url: "https://design.google/library/expressive-material-design-google-research"
    mechanisms:
      - kind: component
        ref: "MList"
        note: "Standard list rows stay the base for item lists; do not replace them with decorative shapes."
      - kind: component
        ref: "MNavigationSuite"
        note: "Standard adaptive navigation."
    gap: null
  - id: tactics-toolbox
    statement: "Use a small toolbox: a variety of shapes, color for hierarchy, size, containment, emphasized typography and spring motion; combine only a few at a time."
    statementPl: "Używaj małego zestawu narzędzi: różnorodnych kształtów, koloru dla hierarchii, rozmiaru, wydzielania kontenerem, typografii emphasized i ruchu sprężynowego; łącz tylko kilka naraz."
    url: "https://m3.material.io/foundations/usability/overview"
    mechanisms:
      - kind: token
        ref: "text-headline-small-emphasized"
        note: "Typography tactic: 15 emphasized styles."
      - kind: prop
        ref: "MButton.shape"
        note: "Shape tactic: rounded versus squared."
      - kind: component
        ref: "MShape"
        note: "35 abstract shapes with spring morph."
      - kind: composable
        ref: "motionSprings"
        note: "Motion tactic: spatial and effects springs."
    gap: null
  - id: hero-moments
    statement: "Reserve full expression for one or two hero moments, tied to key or emotional interactions; too many make the product overwhelming."
    statementPl: "Pełną ekspresję zarezerwuj na jeden–dwa kluczowe momenty, związane z ważnymi lub emocjonalnymi interakcjami; zbyt wiele przytłacza produkt."
    url: "https://m3.material.io/blog/building-with-m3-expressive"
    mechanisms:
      - kind: composable
        ref: "useConfetti"
        note: "Celebration effect; no-op under reduced motion; also useFireworks, useReactions."
      - kind: component
        ref: "MLoadingIndicator"
        note: "A morphing indicator for waits."
      - kind: directive
        ref: "vSparkle"
        note: "Accent effect, checks reduced motion."
    gap: null
  - id: motion-scheme-choice
    statement: "Pick the Expressive or the Standard motion scheme once for the product at theme level."
    statementPl: "Schemat ruchu Expressive albo Standard wybierz raz dla produktu na poziomie motywu."
    url: "https://m3.material.io/blog/m3-expressive-motion-theming"
    mechanisms:
      - kind: composable
        ref: "motionSprings"
        note: "Both schemes exist as constants, but M3UI has no theme-level switch: components hard-code their spring."
    gap: "gaps.md#app-motion-scheme"
  - id: expressive-needs-compose-api
    statement: "Shape morph and the shape library are platform APIs; M3 itself says there is no official web implementation."
    statementPl: "Morfing kształtów i biblioteka kształtów to API platformowe; sam M3 mówi, że nie ma oficjalnej implementacji dla sieci."
    url: "https://m3.material.io/styles/shape/shape-morph"
    mechanisms:
      - kind: component
        ref: "MShape"
        note: "M3UI's own port, built on the shape-morph package."
    gap: null
tokens: []
sources:
  - "https://design.google/library/expressive-material-design-google-research"
  - "https://m3.material.io/blog/building-with-m3-expressive"
  - "https://m3.material.io/foundations/usability/overview"
  - "https://m3.material.io/foundations/usability/applying-m-3-expressive"
  - "https://m3.material.io/blog/m3-expressive-motion-theming"
  - "https://m3.material.io/styles/shape/shape-morph"
  - "pkg:src/components/MButton.vue:128-143"
  - "pkg:src/components/MFab.vue:38-41"
  - "pkg:src/components/MShape.vue:1-70"
  - "pkg:src/composables/motion.ts:9-31"
  - "pkg:src/directives/vSparkle.ts:96"
  - "pkg:src/composables/useConfetti.ts:118"
  - "pkg:README.md:156"
  - "pkg:README.md:278"
  - "pkg:src/composables/_useSpring.ts"
verified:
  by: "A3"
  at: "2026-11-26"
  method: m3-docs
---

## Summary

M3 Expressive (2025) extends Material 3 with more room for emphasis: a bigger shape library with morphing, spring-based
motion, emphasized type, new and updated components, and guidance on using them to steer attention (source:
https://m3.material.io/blog/building-with-m3-expressive). Google reports eye-tracking across 10 apps where key elements
were found up to four times faster, and that older adults' fixation times matched younger users' in expressive
designs; it also reports that changes breaking familiar patterns, such as removing action labels, reduced usability,
and that a share of users preferred calmer designs (source: https://design.google/library/expressive-material-design-google-research).
Function and accessibility come first; test that the design did not go too far.

## Principles

### expression-serves-usability

Start with hierarchy (colour, size, spacing, placement, containment), then add emphasis for celebration or progress
(source: https://m3.material.io/foundations/usability/overview). M3UI's levers are listed in emphasis-and-hierarchy.

### research-evidence

Figures are Google's, from the linked study; treat them as direction, not as guaranteed metrics for operational or admin tools.

### keep-familiar-patterns

Two of the study's failures were a playlist without a standard vertical list and an email app without action labels
(source: https://design.google/library/expressive-material-design-google-research).

### tactics-toolbox

M3 lists tactics such as variety of shapes, colour for hierarchy and emphasized typography (source:
https://m3.material.io/blog/building-with-m3-expressive). Smaller shapes can make essential actions look less
important (same source).

### hero-moments

Hero moments combine several tactics, are brief and surprising, and number one or two per product (source:
https://m3.material.io/blog/building-with-m3-expressive).

### motion-scheme-choice

M3 recommends one scheme chosen at theme level (source: https://m3.material.io/blog/m3-expressive-motion-theming). M3UI
components use fixed specs: mostly the Standard scheme (source: pkg:src/composables/_useSpring.ts:10-17), with Expressive
values in `MToolbar`, `MShape` and `MLoadingIndicator` (source: pkg:src/components/MToolbar.vue:129;
pkg:src/components/MShape.vue:58-66; pkg:src/components/MLoadingIndicator.vue:93-100).

### expressive-needs-compose-api

M3's shape-morph page says that on web it is not currently available (source:
https://m3.material.io/styles/shape/shape-morph); M3UI ships `MShape` (source: pkg:README.md:278).

## In M3UI

Expressive pieces already present: five button sizes and toggle buttons, button groups, split button, FAB menu, toolbars,
loading indicator, wavy progress, 35 shapes, short navigation bar, flexible app bars (see expressive-components); plus
the emphasized type tokens (see typography).

## Application guide

- **Focused mobile workflows**: expression helps here with one large primary action per screen, large emphasized type for
  the key value in progress, and one clear completion moment per finished task—without slowing down repetitive flows.
- **Admin and back-office panels**: calm and standard; keep tables, filters and labelled actions as they are. Use emphasis
  only for the one primary action and for status. See when-not-to.
- Clarity comes first: keep the UI clean, avoid repeating information, and preserve domain labels and external identifiers as provided.

## Pitfalls

- Applying every tactic to every screen is the failure mode the research warns about.
- "Expressive" components in M3UI do not imply the Expressive motion scheme (most springs are Standard).
- Do not treat the Google study's numbers as universal guarantees; validate expressive choices in your own UI.
