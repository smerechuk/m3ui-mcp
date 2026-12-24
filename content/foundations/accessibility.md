---
id: accessibility
group: foundations
title: "Accessibility: targets, contrast, focus, names, reduced motion"
summary: "M3 asks for 48dp touch targets, 4.5:1 text contrast, visible focus, labelled icons and calm motion; M3UI covers contrast through roles and levels, focus, modal focus traps and labels in components, and gives MButton and MIconButton a 48px tap target on touch screens; button groups, checkboxes and custom controls still need your own hit area."
keywords: [accessibility, a11y, touch target, 48dp, contrast, focus, aria, screen reader, keyboard, reduced motion]
principles:
  - id: touch-target-48
    statement: "Make every touch target at least 48x48dp, even when the visible control is smaller; larger when users are in a hurry or wear gloves."
    url: "https://m3.material.io/foundations/designing/structure"
    mechanisms:
      - kind: prop
        ref: "MButton.size"
        note: "xs 32px, sm 40px, md 56px, lg 96px, xl 136px; since 1.11.0 xs and sm get an invisible 48px tap target on touch screens (pointer: coarse), nothing changes with a mouse."
      - kind: prop
        ref: "MIconButton.size"
        note: "Same 48px tap target on touch screens; a number sets a custom pixel size."
      - kind: prop
        ref: "MButtonGroup.size"
        note: "M3 wants 48px per button in a group; heights here are xs 32, sm 40, md 56, lg 64, xl 80."
    gap: "gaps.md#touch-target-48"
  - id: text-contrast
    statement: "Text needs 4.5:1 against its background (3:1 for large text and graphics); disabled states are exempt."
    url: "https://m3.material.io/foundations/designing/color-contrast"
    mechanisms:
      - kind: token
        ref: "text-on-surface-variant"
        note: "Role pairs bg-X with text-on-X are generated to meet contrast; free hex colors lose that guarantee."
      - kind: option
        ref: "createM3UI.contrast"
        note: "standard, medium, high or system (follows prefers-contrast: more); see dark-mode-and-contrast."
    gap: null
  - id: focus-visible-and-order
    statement: "Keyboard users see where focus is and move through controls in a logical order; every action is reachable without a pointer."
    url: "https://m3.material.io/components/app-bars/accessibility"
    mechanisms:
      - kind: directive
        ref: "vFocusRing"
        note: "Add to custom interactive elements."
      - kind: component
        ref: "MMenu"
        note: "Arrow-key navigation is built in (MMenu and MContextMenu share one internal handler); nothing to wire up."
    gap: null
  - id: name-every-control
    statement: "Every control has an accessible name: visible text, an aria-label, or a content description for icons; announce changes politely."
    url: "https://m3.material.io/blog/material-3-compose-1-1"
    mechanisms:
      - kind: prop
        ref: "MIconButton.label"
        note: "aria-label of the button."
      - kind: prop
        ref: "MIcon.label"
        note: "Decorative by default (aria-hidden); with label it is role=img."
      - kind: composable
        ref: "useLocale"
        note: "Built-in aria strings (close, loading, sheet expand, pagination range...) come from the locale; translate them (see i18n)."
    gap: null
  - id: modal-focus-and-escape
    statement: "A modal moves focus into itself, keeps it there, closes on Escape and returns focus to the trigger."
    url: "https://m3.material.io/components/dialogs/accessibility"
    mechanisms:
      - kind: component
        ref: "MDialog"
        note: "role=dialog, aria-modal, labelled by its title, Escape (top dialog only), scroll lock, scrim; focus moves in on open, Tab stays inside and focus returns to the opener on close. The same holds for MBottomSheet, MSideSheet, the modal MNavigationDrawer and MNavigationRail, MCommandPalette and MSpotlightSearch."
      - kind: component
        ref: "MContainerTransform"
        note: "Does focus its panel and return focus afterwards."
    gap: null
  - id: reduce-motion
    statement: "When the user asks for reduced motion, replace movement with simple fades or no animation and stop decorative effects."
    url: "https://m3.material.io/styles/motion/transitions/applying-transitions"
    mechanisms:
      - kind: composable
        ref: "useScrollReveal"
        note: "No-op under prefers-reduced-motion; same for vReveal."
      - kind: composable
        ref: "useConfetti"
        note: "Returns a no-op under reduced motion; also fireConfetti, useFireworks, useReactions, vSparkle."
      - kind: component
        ref: "MAnimatedNumber"
        note: "Snaps instead of ticking."
      - kind: option
        ref: "createM3UI.reducedMotion"
        note: "'always' turns the library's animations down independently of the OS (Nuxt: reducedMotion)."
    gap: "gaps.md#reduced-motion-springs"
  - id: dont-rely-on-color-alone
    statement: "Never convey state by color alone; add an icon, text or shape change."
    url: "https://m3.material.io/foundations/designing/color-contrast"
    mechanisms:
      - kind: component
        ref: "MChip"
        note: "A selected filter chip slides in a check mark (type='filter'), not only a tint."
      - kind: component
        ref: "MAlert"
        note: "Each severity has its own icon (info, check_circle, warning...) besides the color."
    gap: null
tokens: []
sources:
  - "https://m3.material.io/foundations/designing/structure"
  - "https://m3.material.io/foundations/designing/color-contrast"
  - "https://m3.material.io/components/app-bars/accessibility"
  - "https://m3.material.io/components/button-groups/accessibility"
  - "https://m3.material.io/components/dialogs/accessibility"
  - "https://m3.material.io/blog/material-3-compose-1-1"
  - "https://m3.material.io/styles/motion/transitions/applying-transitions"
  - "pkg:src/components/MButton.vue:218-222"
  - "pkg:src/components/MButtonGroup.vue:220-224"
  - "pkg:src/components/MTopAppBar.vue:508-518"
  - "pkg:src/components/MCheckbox.vue:74-82"
  - "pkg:src/components/MDialog.vue:172-194"
  - "pkg:src/components/MDialog.vue:263-265"
  - "pkg:src/components/MMenu.vue"
  - "pkg:src/components/MAlert.vue:36-46"
  - "pkg:src/components/MChip.vue:42"
  - "pkg:src/composables/_useEscapeStack.ts:1-51"
  - "pkg:src/components/MContainerTransform.vue:184-203"
  - "pkg:src/composables/useConfetti.ts:119"
  - "pkg:src/composables/useScrollReveal.ts:51"
  - "pkg:src/components/MAnimatedNumber.vue:137-211"
  - "pkg:src/composables/useLocale.ts:878-893"
  - "pkg:src/__tests__/MDialog.test.ts"
  - "pkg:src/components/MIcon.vue"
  - "pkg:src/components/MTransition.vue"
  - "pkg:src/components/MIconButton.vue:229-232"
  - "pkg:src/composables/_useFocusTrap.ts"
  - "lib@cdd6293:CHANGELOG.md"
verified:
  by: "A3"
  at: "2026-11-26"
  method: source-read
---

## Summary

M3's accessibility baseline: 48dp touch targets (source: https://m3.material.io/foundations/designing/structure), text
contrast 4.5:1 and 3:1 for large text (source: https://m3.material.io/foundations/designing/color-contrast), focus
rings, labelled icons, reduced motion. M3UI gets contrast right by construction (generated role pairs and three
contrast levels), labels, escape handling and (since 1.11.0) modal focus traps inside components, and a 48px tap
target for small `MButton` and `MIconButton` on touch screens. Button groups, checkboxes and custom controls still need their own hit area.

## Principles

### touch-target-48

`MButton` is 32/40/56/96/136px high by tier (source: pkg:src/components/MButton.vue:218-222). Since 1.11.0 `MButton` and `MIconButton` add an
invisible `::after` box of at least 48x48px on coarse pointers, so `xs` and `sm` are 48px targets on a phone while the drawn button keeps its size (source: pkg:src/components/MButton.vue:177-183; pkg:src/components/MIconButton.vue:229-232; lib@cdd6293:CHANGELOG.md:704).
`MCheckbox` keeps a 40px state layer around an 18px box (source: pkg:src/components/MCheckbox.vue:74-82), which is below
48. Button groups: M3 asks 48x48 per button (source: https://m3.material.io/components/button-groups/accessibility);
`MButtonGroup` heights are 32/40/56/64/80 (source: pkg:src/components/MButtonGroup.vue:220-224).

### text-contrast

Contrast ratio targets (source: https://m3.material.io/foundations/designing/color-contrast). See color and
dark-mode-and-contrast for the mechanisms.

### focus-visible-and-order

Focus ring directive: see interaction-states. Arrow-key handling of menus is internal (source:
pkg:src/components/MMenu.vue); verify custom compositions by tabbing through them.

### name-every-control

`MIcon` is `aria-hidden` unless `label` is set (source: pkg:src/components/MIcon.vue:59). Strings read by screen
readers inside components come from `M3Locale` (source: pkg:src/composables/useLocale.ts:878-893); an untranslated
locale reads English labels.

### modal-focus-and-escape

`MDialog` has `role="dialog"`, `aria-modal="true"` and `aria-labelledby` pointing at the title when there is one (source: pkg:src/components/MDialog.vue:263-265),
scroll lock and an Escape stack where only the top surface closes (source: pkg:src/components/MDialog.vue:190-191;
pkg:src/composables/_useEscapeStack.ts:1-51). Since 1.11.0 the modal surfaces share one focus trap: focus moves to an
`autofocus` element or the first control on open, Tab stays inside the top-most surface, and focus goes back to the
opener on close (source: pkg:src/composables/_useFocusTrap.ts:3-12; pkg:src/components/MDialog.vue:195-205).
`MContainerTransform` does focus and return focus on its own (source: pkg:src/components/MContainerTransform.vue:184-203).
The page behind is not made `inert`; screen readers rely on `aria-modal`.

### reduce-motion

Honoured by `useScrollReveal`, confetti and friends, `MAnimatedNumber`, `MTabs`, sheets, menus and
`MContainerTransform` (source: pkg:src/composables/useScrollReveal.ts:51; pkg:src/composables/useConfetti.ts:119;
pkg:src/components/MAnimatedNumber.vue:211; pkg:src/components/MTabs.vue:175). `MTransition` and the public `useSpring`
do not check it themselves (inferred from source: pkg:src/components/MTransition.vue).

### dont-rely-on-color-alone

Use the icon or text slots of `MChip`, `MAlert` and list items; M3 contrast guidance is about luminance, not hue
(source: https://m3.material.io/foundations/designing/color-contrast).

## In M3UI

- Pass `label` to every `MIconButton`; pass `label` to `MIcon` only when the icon stands alone.
- Provide a `locale` for the app language (see i18n) so built-in aria strings are not English.
- Keep text on `on-*` roles; test medium and high contrast with `useColorPalette().setContrast('high')`.

## Application guide

- **Warehouse phone**: primary actions (scan, confirm, next item) use `MButton size="md"` or larger, full width, thumb
  zone at the bottom; small `MButton`/`MIconButton` already get a 48px tap target on touch, other small controls (checkboxes, chips, custom icons) need a 48px box around them.
- Scanner flows: give the input that receives scans `autofocus` inside the dialog; the focus trap moves focus there on
  open, so the keyboard wedge does not type into the page behind.
- Feedback for scan success or error: color plus icon plus text (and vibration if available), never color only; glare
  makes color alone unreliable.
- **Admin**: keyboard operation of tables and filters matters more than on the phone; verify Tab order and Escape in
  stacked dialogs.

## Pitfalls

- The 48px tap target is invisible and may overlap a neighbour: keep at least 8px between small buttons on touch screens, or the taps land on the wrong one (inferred from source: pkg:src/components/MButton.vue:177-183).
- `MDialog` without a title (and without a title slot) has no `aria-labelledby`; pass `title`.
- Do not disable `v-focus-ring` to "clean up" the UI; keyboard users lose orientation.
- Reduced motion on a warehouse tablet is rare, but cheap to honour: never gate a workflow on an animation ending.
