---
id: motion
group: foundations
title: "Motion: easing, duration and transitions"
titlePl: "Ruch: krzywe, czasy i przejścia"
summary: "M3 motion is spring-based (motion schemes) with easing and duration tokens as the CSS fallback, and four transition patterns (container transform, shared axis, fade through, fade); M3UI ships --ease-*/--duration-* tokens, motion constants in JS, useSpring, MTransition and MContainerTransform."
summaryPl: "Ruch M3 opiera się na sprężynach (schematy ruchu), a tokeny krzywych i czasów są rezerwą dla CSS; są cztery wzorce przejść (container transform, shared axis, fade through, fade). M3UI ma tokeny --ease-*/--duration-*, stałe ruchu w JS, useSpring, MTransition i MContainerTransform."
keywords: [motion, animation, easing, duration, transition, shared axis, fade through, container transform, reduced motion, ruch, animacja, przejście, krzywa, czas trwania, ograniczenie ruchu]
principles:
  - id: motion-schemes
    statement: "Pick one motion scheme for the product (expressive with bounce, or standard and calmer) and apply it through tokens, so the whole app can switch schemes without retuning each animation."
    statementPl: "Wybierz jeden schemat ruchu dla produktu (expressive ze sprężystością albo spokojniejszy standard) i stosuj go przez tokeny, aby cała aplikacja mogła zmienić schemat bez strojenia każdej animacji."
    url: "https://m3.material.io/styles/motion/overview/how-it-works"
    mechanisms:
      - kind: composable
        ref: "motionSprings"
        note: "motionSprings.standard.* and motionSprings.expressive.* (fast/default/slow × spatial/effects) as { dampingRatio, stiffness }."
    gap: "gaps.md#app-motion-scheme"
  - id: easing-duration-pairs
    statement: "When a curve is needed instead of a spring, pair easing and duration by what the element does: emphasized 500ms on screen, emphasized-decelerate 400ms entering, emphasized-accelerate 200ms leaving; standard 300/250/200ms for small utility motion."
    statementPl: "Gdy zamiast sprężyny potrzebna jest krzywa, łącz krzywą i czas według ruchu elementu: emphasized 500 ms na ekranie, emphasized-decelerate 400 ms przy wejściu, emphasized-accelerate 200 ms przy wyjściu; standard 300/250/200 ms dla drobnego ruchu użytkowego."
    url: "https://m3.material.io/styles/motion/easing-and-duration/applying-easing-and-duration"
    mechanisms:
      - kind: token
        ref: "ease-emphasized-decelerate"
        note: "Tailwind ease-* from --ease-emphasized, -emphasized-decelerate, -emphasized-accelerate, standard (+ decelerate/accelerate), legacy."
      - kind: css-var
        ref: "--duration-medium-4"
        note: "--duration-short-1 (50ms) … --duration-extra-long-4 (1000ms); use duration-(--duration-medium-4) or var() in CSS."
      - kind: composable
        ref: "motionEasings"
        note: "Same curves as [x1, y1, x2, y2] for JS; cubicBezier(...motionEasings.emphasized) turns one into a function."
      - kind: composable
        ref: "motionDurations"
        note: "Durations in ms (short1 … extraLong4)."
    gap: null
  - id: enter-exit-asymmetry
    statement: "Elements entering decelerate to rest; elements leaving for good accelerate out and take less time than entering."
    statementPl: "Elementy wchodzące zwalniają do spoczynku; elementy znikające na stałe przyspieszają przy wyjściu i trwają krócej niż wejście."
    url: "https://m3.material.io/styles/motion/easing-and-duration/applying-easing-and-duration"
    mechanisms:
      - kind: token
        ref: "ease-emphasized-accelerate"
        note: "For exits; combine with duration-(--duration-short-4)."
    gap: null
  - id: transition-patterns
    statement: "Choose the transition by the relationship between views: container transform when an element expands into its detail, shared axis for forward/back or sibling steps, fade through for unrelated destinations, fade for elements entering or leaving within the screen."
    statementPl: "Przejście wybieraj według relacji widoków: container transform, gdy element rozwija się w szczegóły; shared axis dla przód/wstecz i kroków; fade through dla niepowiązanych miejsc; fade dla elementów pojawiających się i znikających na ekranie."
    url: "https://m3.material.io/styles/motion/transitions/applying-transitions"
    mechanisms:
      - kind: component
        ref: "MTransition"
        note: "type shared-axis (with reverse for back) or fade-through; a port of Compose MaterialTransitions."
      - kind: component
        ref: "MContainerTransform"
        note: "An element grows into its expanded view (fullscreen, dialog or custom) and shrinks back."
      - kind: composable
        ref: "useContainerTransform"
        note: "One controller for many source elements (a grid of cards) and one expanded view."
    gap: null
  - id: container-transform-sparingly
    statement: "Container transform is the most dramatic pattern: reserve it for hero moments and shallow hierarchies, not deep utility navigation."
    statementPl: "Container transform to najbardziej dramatyczny wzorzec: zostaw go dla kluczowych momentów i płytkich hierarchii, nie dla głębokiej nawigacji użytkowej."
    url: "https://m3.material.io/styles/motion/transitions/applying-transitions"
    mechanisms:
      - kind: prop
        ref: "MContainerTransform.mode"
        note: "dialog mode on wide screens keeps the page context; fullscreen on phones."
    gap: null
  - id: motion-with-purpose
    statement: "Motion should guide attention and explain change; use it sparingly because it can distract."
    statementPl: "Ruch ma prowadzić uwagę i tłumaczyć zmianę; stosuj go oszczędnie, bo może rozpraszać."
    url: "https://m3.material.io/foundations/usability/overview"
    mechanisms:
      - kind: directive
        ref: "vReveal"
        note: "Scroll-in reveal on M3 springs; off with reduced motion. Use for content that arrives, not for every row."
    gap: null
  - id: respect-reduced-motion
    statement: "Honor the user's reduced-motion setting: use subtle fades instead of sliding or scaling, and turn off decorative effects such as parallax and shape morphing."
    statementPl: "Respektuj ustawienie ograniczenia ruchu: zamiast przesuwania i skalowania używaj subtelnego zanikania, a efekty ozdobne, jak paralaksa i morfing kształtów, wyłączaj."
    url: "https://m3.material.io/styles/motion/transitions/applying-transitions"
    mechanisms:
      - kind: composable
        ref: "useScrollReveal"
        note: "Does nothing under prefers-reduced-motion (elements are simply there)."
      - kind: component
        ref: "MLoadingIndicator"
        note: "Slows its morph and stops rotation under reduced motion."
    gap: "gaps.md#reduced-motion-springs"
tokens:
  - token: emphasized
    group: easing
    use: "Default for transitions that begin and end on screen (CSS stand-in: same as standard)"
    usePl: "Domyślna dla przejść zaczynających i kończących się na ekranie (w CSS równa standard)"
  - token: emphasized-decelerate
    group: easing
    use: "Elements entering the screen"
    usePl: "Elementy wchodzące na ekran"
  - token: emphasized-accelerate
    group: easing
    use: "Elements leaving the screen for good"
    usePl: "Elementy opuszczające ekran na stałe"
  - token: standard
    group: easing
    use: "Small utility transitions (hover, toggles)"
    usePl: "Drobne przejścia użytkowe (najechanie, przełączniki)"
  - token: standard-decelerate
    group: easing
    use: "Small elements entering"
    usePl: "Małe elementy wchodzące"
  - token: standard-accelerate
    group: easing
    use: "Small elements leaving"
    usePl: "Małe elementy wychodzące"
  - token: short-2
    group: duration
    use: "100ms: state layer, ripple fade, tiny feedback"
    usePl: "100 ms: warstwa stanu, zanik ripple, drobna informacja zwrotna"
  - token: short-4
    group: duration
    use: "200ms: exits, small components"
    usePl: "200 ms: wyjścia, małe komponenty"
  - token: medium-1
    group: duration
    use: "250ms: standard enter of a small element"
    usePl: "250 ms: standardowe wejście małego elementu"
  - token: medium-2
    group: duration
    use: "300ms: standard on-screen change"
    usePl: "300 ms: standardowa zmiana na ekranie"
  - token: medium-4
    group: duration
    use: "400ms: emphasized enter (sheets, dialogs)"
    usePl: "400 ms: wyraźne wejście (arkusze, dialogi)"
  - token: long-2
    group: duration
    use: "500ms: emphasized on-screen transition, container transform"
    usePl: "500 ms: wyraźne przejście na ekranie, container transform"
  - token: short-1
    group: duration
    use: "50ms: fastest utility feedback (short = small, utility-focused motion)"
    usePl: "50 ms: najszybsza drobna informacja zwrotna (short = mały, użytkowy ruch)"
  - token: short-3
    group: duration
    use: "150ms: small utility motion such as a selection control or icon change"
    usePl: "150 ms: drobny użytkowy ruch, np. kontrolka wyboru lub zmiana ikony"
  - token: medium-3
    group: duration
    use: "350ms: element that moves or grows across part of the screen (medium)"
    usePl: "350 ms: element przesuwający się lub rosnący na części ekranu (medium)"
  - token: long-1
    group: duration
    use: "450ms: large, expressive transition (long)"
    usePl: "450 ms: duże, wyraziste przejście (long)"
  - token: long-3
    group: duration
    use: "550ms: large, expressive transition (long)"
    usePl: "550 ms: duże, wyraziste przejście (long)"
  - token: long-4
    group: duration
    use: "600ms: longest of the long transitions"
    usePl: "600 ms: najdłuższe z długich przejść"
  - token: extra-long-1
    group: duration
    use: "700ms: slow ambient or background motion (extra-long)"
    usePl: "700 ms: powolny ruch tła lub otoczenia (extra-long)"
  - token: extra-long-2
    group: duration
    use: "800ms: slow ambient or background motion"
    usePl: "800 ms: powolny ruch tła lub otoczenia"
  - token: extra-long-3
    group: duration
    use: "900ms: slow ambient or background motion"
    usePl: "900 ms: powolny ruch tła lub otoczenia"
  - token: extra-long-4
    group: duration
    use: "1000ms: slowest ambient motion"
    usePl: "1000 ms: najwolniejszy ruch otoczenia"
sources:
  - "https://m3.material.io/styles/motion/overview/how-it-works"
  - "https://m3.material.io/styles/motion/overview/specs"
  - "https://m3.material.io/styles/motion/easing-and-duration/applying-easing-and-duration"
  - "https://m3.material.io/styles/motion/easing-and-duration/tokens-specs"
  - "https://m3.material.io/styles/motion/transitions/applying-transitions"
  - "https://m3.material.io/foundations/usability/overview"
  - "https://m3.material.io/styles/motion/transitions/applying-transitions"
  - "pkg:src/styles/theme.css:119-146"
  - "pkg:src/composables/motion.ts:1-73"
  - "pkg:src/__tests__/motion.test.ts"
  - "pkg:src/components/MTransition.vue:16"
  - "pkg:src/components/MContainerTransform.vue:33"
  - "pkg:src/composables/useScrollReveal.ts:51-127"
  - "pkg:src/components/MLoadingIndicator.vue:156-180"
  - "pkg:src/__tests__/MTransition.test.ts"
  - "pkg:src/composables/_useSpring.ts:10-78"
  - "pkg:src/components/MWindow.vue:743"
  - "pkg:src/components/MShape.vue:59-89"
verified:
  by: "A3"
  at: "2026-11-26"
  method: source-read
---

## Summary

M3's motion system is physics-based: **motion schemes** (expressive, standard) of springs, split into **spatial**
(position, size, shape) and **effects** (color, opacity), each fast/default/slow (source:
https://m3.material.io/styles/motion/overview/how-it-works). Easing and duration tokens remain for CSS and simple
tweens (source: https://m3.material.io/styles/motion/easing-and-duration/tokens-specs). M3UI has both: CSS
`--ease-*` / `--duration-*` (source: pkg:src/styles/theme.css:119-146), the same values in JS (`motionEasings`,
`motionDurations`, `cubicBezier`) and spring specs (`motionSprings`, `useSpring`) (source: pkg:src/composables/motion.ts:1-73).
Spring details are in the springs guideline.

## Principles

### motion-schemes

The scheme is chosen at product level and tokens refer to it, so swapping schemes needs no retuning
(source: https://m3.material.io/styles/motion/overview/how-it-works). M3UI exposes both schemes as constants but has
no app-level "current scheme" switch; components hard-code the spec they port (inferred from source:
pkg:src/composables/_useSpring.ts:10-17).

### easing-duration-pairs

Suggested defaults: emphasized 500ms (on screen), emphasized decelerate 400ms (enter), emphasized accelerate 200ms
(exit), standard 300/250/200ms (source:
https://m3.material.io/styles/motion/easing-and-duration/applying-easing-and-duration). On the web the full
emphasized curve is a path that CSS cannot express; M3 suggests standard as the CSS fallback
(source: https://m3.material.io/styles/motion/easing-and-duration/tokens-specs), and M3UI's `--ease-emphasized`
indeed equals `--ease-standard`, `cubic-bezier(0.2, 0, 0, 1)` (source: pkg:src/styles/theme.css:122-125).

### enter-exit-asymmetry

Entering: decelerate to rest; exiting for good: accelerate away, shorter
(source: https://m3.material.io/styles/motion/easing-and-duration/applying-easing-and-duration).

### transition-patterns

Container transform, shared axis, fade through and fade (source:
https://m3.material.io/styles/motion/transitions/applying-transitions). `MTransition` implements shared-axis and
fade-through (source: pkg:src/components/MTransition.vue:16; pkg:src/__tests__/MTransition.test.ts);
`MContainerTransform` + `useContainerTransform` the container transform (source:
pkg:src/components/MContainerTransform.vue:33). Plain fade is a Vue `<Transition>` with the tokens.

### container-transform-sparingly

Reserve it for hero moments and shallow hierarchies; deep hierarchies make it excessive
(source: https://m3.material.io/styles/motion/transitions/applying-transitions).

### motion-with-purpose

Motion emphasizes key moments but can distract (source: https://m3.material.io/foundations/usability/overview).

### respect-reduced-motion

With reduced motion on, transitions should become subtle fades and decorative effects (parallax, shape morphing)
should stop (source: https://m3.material.io/styles/motion/transitions/applying-transitions).
`useScrollReveal`/`v-reveal` turn off (source: pkg:src/composables/useScrollReveal.ts:51-127); `MLoadingIndicator`
morphs slower on an ease instead of a spring and stops rotating (source: pkg:src/components/MLoadingIndicator.vue:156-180). The public `useSpring` does not check the
setting itself (inferred from source: pkg:src/composables/_useSpring.ts:21-78).

## In M3UI

- CSS: `transition duration-(--duration-medium-2) ease-emphasized-decelerate`, or `var(--duration-medium-2)`.
- JS tweens: `cubicBezier(...motionEasings.emphasizedDecelerate)` with `motionDurations.medium4`.
- Springs: `useSpring(target, apply, motionSprings.expressive.defaultSpatial)` (see springs).
- View transitions: `<MTransition type="shared-axis" :reverse="goingBack">`; route changes between unrelated tabs:
  `type="fade-through"`.
- `MWindow` and context menus use emphasized-decelerate open / accelerate close internally
  (source: pkg:src/components/MWindow.vue:743).

## Application guide

- **Warehouse phone**: the scan → result feedback must be instant: color and icon change on fast effects (no
  bounce), the counter (`MAnimatedNumber`) may tick, but never delay the next scan for an animation. Moving from the
  picking list to product detail and back: `MTransition type="shared-axis"` with `reverse` on back; switching bottom
  navigation tabs (Praca, Zamówienia, Skaner…): `fade-through`.
- `MContainerTransform` from a product card into its detail is acceptable on the phone (shallow: list → one item), but
  not for the admin's deep table navigation.
- **Admin panel**: keep motion standard and short (200-300ms): menus, side sheets, row expansion; no reveal-on-scroll
  in tables.
- Low-end Android scanners and Zebra terminals: prefer CSS transitions on `transform`/`opacity` over JS-driven layout
  animation for long lists.

## Pitfalls

- `ease-emphasized` in CSS is the standard curve, not Compose's two-segment emphasized path.
- Animating `width`/`height`/`top` on long lists janks on cheap devices; animate `transform`.
- Do not chain multiple attention-grabbing motions on one screen (reveal + sparkle + confetti).
- `MTransition` and spring morphs do not check `prefers-reduced-motion` in their own source; gate decorative motion
  yourself (inferred from source: pkg:src/components/MTransition.vue; pkg:src/components/MShape.vue).
