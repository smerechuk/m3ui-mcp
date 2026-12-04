---
id: accessibility
group: foundations
title: "Accessibility: targets, contrast, focus, names, reduced motion"
titlePl: "Dostępność: cele dotyku, kontrast, fokus, nazwy, ograniczony ruch"
summary: "M3 asks for 48dp touch targets, 4.5:1 text contrast, visible focus, labelled icons and calm motion; M3UI covers contrast through roles and levels, focus and labels in components, but not 48dp expansion or dialog focus management, which you must add."
summaryPl: "M3 wymaga celów dotyku 48dp, kontrastu tekstu 4,5:1, widocznego fokusa, opisanych ikon i spokojnego ruchu; M3UI zapewnia kontrast przez role i poziomy, fokus i etykiety w komponentach, ale nie rozszerza celów do 48dp ani nie zarządza fokusem w dialogach, to musisz dodać sam."
keywords: [accessibility, a11y, touch target, 48dp, contrast, focus, aria, screen reader, keyboard, reduced motion, rozmiar dotyku, bezpieczne odstępy, dostępność, cel dotyku, kontrast, fokus, czytnik ekranu, klawiatura, ograniczenie ruchu, etykieta]
principles:
  - id: touch-target-48
    statement: "Make every touch target at least 48x48dp, even when the visible control is smaller; larger when users are in a hurry or wear gloves."
    statementPl: "Każdy cel dotyku ma mieć co najmniej 48x48dp, nawet gdy widoczny element jest mniejszy; większy, gdy użytkownicy się spieszą lub mają rękawice."
    url: "https://m3.material.io/foundations/designing/structure"
    mechanisms:
      - kind: prop
        ref: "MButton.size"
        note: "xs 32px, sm 40px, md 56px, lg 96px, xl 136px; xs and sm are below 48 and have no invisible padding, so use md for primary touch actions."
      - kind: prop
        ref: "MIconButton.size"
        note: "Same tiers; a number sets a custom pixel size."
      - kind: prop
        ref: "MButtonGroup.size"
        note: "M3 wants 48px per button in a group; heights here are xs 32, sm 40, md 56, lg 64, xl 80."
    gap: "gaps.md#touch-target-48"
  - id: text-contrast
    statement: "Text needs 4.5:1 against its background (3:1 for large text and graphics); disabled states are exempt."
    statementPl: "Tekst wymaga kontrastu 4,5:1 względem tła (3:1 dla dużego tekstu i grafik); stany wyłączone są zwolnione."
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
    statementPl: "Użytkownik klawiatury widzi, gdzie jest fokus, i porusza się po kontrolkach w logicznej kolejności; każda akcja jest dostępna bez wskaźnika."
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
    statementPl: "Każda kontrolka ma nazwę dostępną: widoczny tekst, aria-label lub opis zawartości dla ikon; zmiany ogłaszaj uprzejmie."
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
    statementPl: "Okno modalne przenosi fokus do siebie, zatrzymuje go w środku, zamyka się klawiszem Escape i zwraca fokus do wyzwalacza."
    url: "https://m3.material.io/components/dialogs/accessibility"
    mechanisms:
      - kind: component
        ref: "MDialog"
        note: "role=dialog, aria-modal, labelled by its title, Escape (top dialog only), scroll lock, scrim. It does not move or trap focus and does not restore it."
      - kind: component
        ref: "MContainerTransform"
        note: "Does focus its panel and return focus afterwards."
    gap: "gaps.md#dialog-focus-management"
  - id: reduce-motion
    statement: "When the user asks for reduced motion, replace movement with simple fades or no animation and stop decorative effects."
    statementPl: "Gdy użytkownik prosi o ograniczenie ruchu, zamień przesuwanie na proste zanikanie lub brak animacji i zatrzymaj efekty ozdobne."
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
    gap: "gaps.md#reduced-motion-springs"
  - id: dont-rely-on-color-alone
    statement: "Never convey state by color alone; add an icon, text or shape change."
    statementPl: "Nie przekazuj stanu samym kolorem; dodaj ikonę, tekst lub zmianę kształtu."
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
  - "pkg:src/components/MButton.vue:139-143"
  - "pkg:src/components/MButtonGroup.vue:90-94"
  - "pkg:src/components/MTopAppBar.vue:250-255"
  - "pkg:src/components/MCheckbox.vue:53-61"
  - "pkg:src/components/MDialog.vue:100-110"
  - "pkg:src/components/MDialog.vue:156-158"
  - "pkg:src/components/MMenu.vue"
  - "pkg:src/components/MAlert.vue:36-46"
  - "pkg:src/components/MChip.vue:41"
  - "pkg:src/composables/_useEscapeStack.ts:1-35"
  - "pkg:src/components/MContainerTransform.vue:182-201"
  - "pkg:src/composables/useConfetti.ts:118"
  - "pkg:src/composables/useScrollReveal.ts:51"
  - "pkg:src/components/MAnimatedNumber.vue:139-213"
  - "pkg:src/composables/useLocale.ts:651-666"
  - "pkg:src/__tests__/MDialog.test.ts"
  - "pkg:src/components/MIcon.vue"
  - "pkg:src/components/MTransition.vue"
verified:
  by: "A3"
  at: "2026-11-26"
  method: source-read
---

## Summary

M3's accessibility baseline: 48dp touch targets (source: https://m3.material.io/foundations/designing/structure), text
contrast 4.5:1 and 3:1 for large text (source: https://m3.material.io/foundations/designing/color-contrast), focus
rings, labelled icons, reduced motion. M3UI gets contrast right by construction (generated role pairs and three
contrast levels), labels and escape handling inside components, but two gaps matter for a warehouse tool: **no 48dp
target expansion** for small buttons and **no focus management in `MDialog`**.

## Principles

### touch-target-48

`MButton` is 32/40/56/96/136px high by tier (source: pkg:src/components/MButton.vue:139-143); `MIconButton` has no
invisible expansion, as the library's own comment says (source: pkg:src/components/MTopAppBar.vue:250-255).
`MCheckbox` keeps a 40px state layer around an 18px box (source: pkg:src/components/MCheckbox.vue:53-61), which is below
48. Button groups: M3 asks 48x48 per button (source: https://m3.material.io/components/button-groups/accessibility);
`MButtonGroup` heights are 32/40/56/64/80 (source: pkg:src/components/MButtonGroup.vue:90-94).

### text-contrast

Contrast ratio targets (source: https://m3.material.io/foundations/designing/color-contrast). See color and
dark-mode-and-contrast for the mechanisms.

### focus-visible-and-order

Focus ring directive: see interaction-states. Arrow-key handling of menus is internal (source:
pkg:src/components/MMenu.vue); verify custom compositions by tabbing through them.

### name-every-control

`MIcon` is `aria-hidden` unless `label` is set (source: pkg:src/components/MIcon.vue:39). Strings read by screen
readers inside components come from `M3Locale` (source: pkg:src/composables/useLocale.ts:651-666); an untranslated
locale reads English labels.

### modal-focus-and-escape

`MDialog` has `role="dialog"`, `aria-modal="true"` and `aria-labelledby` pointing at the title when there is one (source: pkg:src/components/MDialog.vue:156-158),
scroll lock and an Escape stack where only the top surface closes (source: pkg:src/components/MDialog.vue:107-108;
pkg:src/composables/_useEscapeStack.ts:1-35). The file contains no focus call, trap or restore (inferred from source:
pkg:src/components/MDialog.vue, no match for focus); `MContainerTransform` does focus and return focus (source:
pkg:src/components/MContainerTransform.vue:182-201). Check this with a keyboard before shipping a dialog flow.

### reduce-motion

Honoured by `useScrollReveal`, confetti and friends, `MAnimatedNumber`, `MTabs`, sheets, menus and
`MContainerTransform` (source: pkg:src/composables/useScrollReveal.ts:51; pkg:src/composables/useConfetti.ts:118;
pkg:src/components/MAnimatedNumber.vue:213; pkg:src/components/MTabs.vue:117). `MTransition` and the public `useSpring`
do not check it themselves (inferred from source: pkg:src/components/MTransition.vue).

### dont-rely-on-color-alone

Use the icon or text slots of `MChip`, `MAlert` and list items; M3 contrast guidance is about luminance, not hue
(source: https://m3.material.io/foundations/designing/color-contrast).

## In M3UI

- Pass `label` to every `MIconButton`; pass `label` to `MIcon` only when the icon stands alone.
- Provide a Polish `locale` (see i18n) so built-in aria strings are not English.
- Keep text on `on-*` roles; test medium and high contrast with `useColorPalette().setContrast('high')`.

## Application guide

- **Warehouse phone**: primary actions (scan, confirm, next item) use `MButton size="md"` or larger, full width, thumb
  zone at the bottom; secondary controls get at least 48px of hit area (wrap `MIconButton size="sm"` in a 48px box).
- Scanner flows: when a dialog opens, focus the input that receives scans yourself (`MDialog` will not), otherwise the
  keyboard wedge types into the page behind.
- Feedback for scan success or error: color plus icon plus text (and vibration if available), never color only; glare
  makes color alone unreliable.
- **Admin**: keyboard operation of tables and filters matters more than on the phone; verify Tab order and Escape in
  stacked dialogs.

## Pitfalls

- 40px `sm` buttons are fine for mouse in the admin but miss the 48dp guidance on touch.
- `MDialog` without a title (and without a title slot) has no `aria-labelledby`; pass `title`.
- Do not disable `v-focus-ring` to "clean up" the UI; keyboard users lose orientation.
- Reduced motion on a warehouse tablet is rare, but cheap to honour: never gate a workflow on an animation ending.
