---
id: motion
group: foundations
title: "Motion: easing, duration and transitions"
summary: "M3 motion is spring-based (motion schemes) with easing and duration tokens as the CSS fallback, and four transition patterns (container transform, shared axis, fade through, fade); M3UI ships --ease-*/--duration-* tokens, motion constants in JS, useSpring, MTransition and MContainerTransform."
keywords: [motion, animation, easing, duration, transition, shared axis, fade through, container transform, reduced motion]
principles:
  - id: motion-schemes
    statement: "Pick one motion scheme for the product (expressive with bounce, or standard and calmer) and apply it through tokens, so the whole app can switch schemes without retuning each animation."
    url: "https://m3.material.io/styles/motion/overview/how-it-works"
    mechanisms:
      - kind: composable
        ref: "motionSprings"
        note: "motionSprings.standard.* and motionSprings.expressive.* (fast/default/slow × spatial/effects) as { dampingRatio, stiffness }."
      - kind: option
        ref: "createM3UI.motionScheme"
        note: "The app's scheme since 1.11.0 (Nuxt: motionScheme); read it with getMotionScheme()."
    gap: null
  - id: easing-duration-pairs
    statement: "When a curve is needed instead of a spring, pair easing and duration by what the element does: emphasized 500ms on screen, emphasized-decelerate 400ms entering, emphasized-accelerate 200ms leaving; standard 300/250/200ms for small utility motion."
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
    url: "https://m3.material.io/styles/motion/easing-and-duration/applying-easing-and-duration"
    mechanisms:
      - kind: token
        ref: "ease-emphasized-accelerate"
        note: "For exits; combine with duration-(--duration-short-4)."
    gap: null
  - id: transition-patterns
    statement: "Choose the transition by the relationship between views: container transform when an element expands into its detail, shared axis for forward/back or sibling steps, fade through for unrelated destinations, fade for elements entering or leaving within the screen."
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
    url: "https://m3.material.io/styles/motion/transitions/applying-transitions"
    mechanisms:
      - kind: prop
        ref: "MContainerTransform.mode"
        note: "dialog mode on wide screens keeps the page context; fullscreen on phones."
    gap: null
  - id: motion-with-purpose
    statement: "Motion should guide attention and explain change; use it sparingly because it can distract."
    url: "https://m3.material.io/foundations/usability/overview"
    mechanisms:
      - kind: directive
        ref: "vReveal"
        note: "Scroll-in reveal on M3 springs; off with reduced motion. Use for content that arrives, not for every row."
    gap: null
  - id: respect-reduced-motion
    statement: "Honor the user's reduced-motion setting: use subtle fades instead of sliding or scaling, and turn off decorative effects such as parallax and shape morphing."
    url: "https://m3.material.io/styles/motion/transitions/applying-transitions"
    mechanisms:
      - kind: composable
        ref: "useScrollReveal"
        note: "Does nothing under prefers-reduced-motion (elements are simply there)."
      - kind: component
        ref: "MLoadingIndicator"
        note: "Slows its morph and stops rotation under reduced motion."
      - kind: option
        ref: "createM3UI.reducedMotion"
        note: "'always' cuts the library's animations down whatever the device says (Nuxt: reducedMotion), since 1.11.0."
      - kind: composable
        ref: "shouldReduceMotion"
        note: "The check the library uses (device setting or 'always'); call it when your own animation starts."
    gap: "gaps.md#reduced-motion-springs"
tokens:
  - token: emphasized
    group: easing
    use: "Default for transitions that begin and end on screen (CSS stand-in: same as standard)"
  - token: emphasized-decelerate
    group: easing
    use: "Elements entering the screen"
  - token: emphasized-accelerate
    group: easing
    use: "Elements leaving the screen for good"
  - token: standard
    group: easing
    use: "Small utility transitions (hover, toggles)"
  - token: standard-decelerate
    group: easing
    use: "Small elements entering"
  - token: standard-accelerate
    group: easing
    use: "Small elements leaving"
  - token: short-2
    group: duration
    use: "100ms: state layer, ripple fade, tiny feedback"
  - token: short-4
    group: duration
    use: "200ms: exits, small components"
  - token: medium-1
    group: duration
    use: "250ms: standard enter of a small element"
  - token: medium-2
    group: duration
    use: "300ms: standard on-screen change"
  - token: medium-4
    group: duration
    use: "400ms: emphasized enter (sheets, dialogs)"
  - token: long-2
    group: duration
    use: "500ms: emphasized on-screen transition, container transform"
  - token: short-1
    group: duration
    use: "50ms: fastest utility feedback (short = small, utility-focused motion)"
  - token: short-3
    group: duration
    use: "150ms: small utility motion such as a selection control or icon change"
  - token: medium-3
    group: duration
    use: "350ms: element that moves or grows across part of the screen (medium)"
  - token: long-1
    group: duration
    use: "450ms: large, expressive transition (long)"
  - token: long-3
    group: duration
    use: "550ms: large, expressive transition (long)"
  - token: long-4
    group: duration
    use: "600ms: longest of the long transitions"
  - token: extra-long-1
    group: duration
    use: "700ms: slow ambient or background motion (extra-long)"
  - token: extra-long-2
    group: duration
    use: "800ms: slow ambient or background motion"
  - token: extra-long-3
    group: duration
    use: "900ms: slow ambient or background motion"
  - token: extra-long-4
    group: duration
    use: "1000ms: slowest ambient motion"
sources:
  - "https://m3.material.io/styles/motion/overview/how-it-works"
  - "https://m3.material.io/styles/motion/overview/specs"
  - "https://m3.material.io/styles/motion/easing-and-duration/applying-easing-and-duration"
  - "https://m3.material.io/styles/motion/easing-and-duration/tokens-specs"
  - "https://m3.material.io/styles/motion/transitions/applying-transitions"
  - "https://m3.material.io/foundations/usability/overview"
  - "https://m3.material.io/styles/motion/transitions/applying-transitions"
  - "pkg:src/styles/theme.css:129-156"
  - "pkg:src/composables/motion.ts:1-100"
  - "pkg:src/__tests__/motion.test.ts"
  - "pkg:src/components/MTransition.vue:16"
  - "pkg:src/components/MContainerTransform.vue:33"
  - "pkg:src/composables/useScrollReveal.ts:51-127"
  - "pkg:src/components/MLoadingIndicator.vue:157-181"
  - "pkg:src/__tests__/MTransition.test.ts"
  - "pkg:src/composables/_useSpring.ts:10-84"
  - "pkg:src/components/MWindow.vue:744"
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
`--ease-*` / `--duration-*` (source: pkg:src/styles/theme.css:129-156), the same values in JS (`motionEasings`,
`motionDurations`, `cubicBezier`) and spring specs (`motionSprings`, `useSpring`) (source: pkg:src/composables/motion.ts:1-100).
Spring details are in the springs guideline.

## Principles

### motion-schemes

The scheme is chosen at product level and tokens refer to it, so swapping schemes needs no retuning
(source: https://m3.material.io/styles/motion/overview/how-it-works). M3UI exposes both schemes as constants and, since
1.11.0, an app-level switch: `createM3UI({ motionScheme })` (Nuxt: `motionScheme`), read with `getMotionScheme()`; the
library's springs follow it, except components that are Expressive by design (source: pkg:src/plugin.ts:113-118;
pkg:src/composables/_useSpring.ts:10-23; pkg:src/composables/motion.ts:39-48).

### easing-duration-pairs

Suggested defaults: emphasized 500ms (on screen), emphasized decelerate 400ms (enter), emphasized accelerate 200ms
(exit), standard 300/250/200ms (source:
https://m3.material.io/styles/motion/easing-and-duration/applying-easing-and-duration). On the web the full
emphasized curve is a path that CSS cannot express; M3 suggests standard as the CSS fallback
(source: https://m3.material.io/styles/motion/easing-and-duration/tokens-specs), and M3UI's `--ease-emphasized`
indeed equals `--ease-standard`, `cubic-bezier(0.2, 0, 0, 1)` (source: pkg:src/styles/theme.css:132-135).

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
morphs slower on an ease instead of a spring and stops rotating (source: pkg:src/components/MLoadingIndicator.vue:157-181). Since 1.11.0 every
built-in check goes through `shouldReduceMotion()`, which also honours `createM3UI({ reducedMotion: 'always' })` (Nuxt:
`reducedMotion: 'always'`, set as `data-m3-motion="reduce"` on `<html>` from the server render on) (source:
pkg:src/composables/motion.ts:50-58; pkg:src/plugin.ts:119-123). The public `useSpring` does not check the setting itself
(inferred from source: pkg:src/composables/_useSpring.ts:27-84).

## In M3UI

- CSS: `transition duration-(--duration-medium-2) ease-emphasized-decelerate`, or `var(--duration-medium-2)`.
- JS tweens: `cubicBezier(...motionEasings.emphasizedDecelerate)` with `motionDurations.medium4`.
- Springs: `useSpring(target, apply, motionSprings.expressive.defaultSpatial)` (see springs).
- View transitions: `<MTransition type="shared-axis" :reverse="goingBack">`; route changes between unrelated tabs:
  `type="fade-through"`.
- `MWindow` and context menus use emphasized-decelerate open / accelerate close internally
  (source: pkg:src/components/MWindow.vue:744).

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
- `MTransition` and `useSpring` do not check reduced motion in their own source; gate decorative motion yourself
  with `shouldReduceMotion()`, which also covers an in-app `reducedMotion: 'always'` (inferred from source:
  pkg:src/components/MTransition.vue; pkg:src/composables/motion.ts:50-58).
