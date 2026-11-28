---
id: material-web-snackbar
kind: spec
group: material-web
title: "Snackbar: md-gb-snackbar (labs gb, Expressive)"
titlePl: "Snackbar (komunikat)"
summary: "Labs gb snackbar: 48dp min height, 344–672dp wide, inverse-surface, 150ms open and 75ms close, action and close buttons, 5s auto-dismiss paused on hover and focus, Escape dismisses, role=status with aria-live polite; M3UI useToast + MSnackbar have variants and a progress bar but no live region."
mdElements: [md-gb-snackbar]
mdStatus: labs-gb
m3ui: [MSnackbar, useToast]
m3: { component: "Snackbar", url: "https://m3.material.io/components/snackbar", expressive: false }
keywords: [snackbar, toast, notification, aria-live, role status, auto dismiss, action, timeout, labs gb, komunikat, powiadomienie, automatyczne zamknięcie, czytnik ekranu, region live]
sources:
  - "material-web@875a8b6:labs/gb/components/snackbar/snackbar-element.ts:15-300"
  - "material-web@875a8b6:labs/gb/components/snackbar/snackbar-element.ts:376-470"
  - "material-web@875a8b6:labs/gb/components/snackbar/_snackbar-tokens.scss"
  - "material-web@875a8b6:labs/README.md:3-6"
  - "https://m3.material.io/components/snackbar"
  - "pkg:dist/api.json"
  - "pkg:src/composables/useToast.ts:9-95"
  - "pkg:src/components/MSnackbar.vue:41-160"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

A snackbar shows a short message about a process, with an optional action, and disappears by itself. Material Web
ships it only in labs gb; M3UI renders toasts from a `useToast()` composable.

## Material Web spec

- Surface `inverse-surface`, elevation level 3, shape `corner-xs`, min height 48px, width 344px to 672px (source:
  material-web@875a8b6:labs/gb/components/snackbar/_snackbar-tokens.scss).
- Properties: `open`, `timeout-ms` (default 5000), `fixed`, `label-text`, `action-label`, `close-label` (default
  "Close"), `has-close-button`, `quick`. Slots `action` and `dismiss`. Events: `open` (cancelable), `opened`, `close`
  (cancelable, detail has a reason), `closed`. Open animation 150ms, close 75ms (source:
  material-web@875a8b6:labs/gb/components/snackbar/snackbar-element.ts:29-34).
- The auto-dismiss timer pauses while the pointer hovers or focus is inside, and resumes with the remaining time.

## Keyboard and ARIA

The message container has `role="status"`, `aria-live="polite"` and `aria-atomic="true"`, so assistive technology
announces new text; the close button has `aria-label` from `close-label`; **Escape** dismisses an open snackbar
(source: material-web@875a8b6:labs/gb/components/snackbar/snackbar-element.ts:378-383; material-web@875a8b6:labs/gb/components/snackbar/snackbar-element.ts:420-424). Messages that carry
an action need a long enough timeout; WCAG 2.2.1 asks for adjustable time.

## M3UI counterpart

- `useToast()` returns `toasts`, `position` (default `bottom-center`), and `show`, `success`, `error`, `warning`, `info`,
  `loading`, `update`, `dismiss`; options `duration`, `action` (`{ label, onClick }`), `icon`, `color`. Default duration 4000ms (6000ms for
  `error`); `0` keeps it (loading); identical toasts without an action are merged with a counter
  (source: pkg:src/composables/useToast.ts:28-95).
- `MSnackbar` renders the toasts, mounted automatically on first `useToast()`; props `closeAriaLabel`. Variant styles
  (info, success, warning, error), action and close buttons, a progress bar animating the remaining time (source:
  pkg:src/components/MSnackbar.vue:41-160).
- The template has **no** `role`, `aria-live` or `aria-atomic` (searched `aria` and `role`: only style names matched), so
  new toasts are not announced by screen readers (inferred from source). There is no Escape handling and no pause on
  hover or focus in `useToast.ts` (timers only).

## Differences

| Topic | Material Web (labs gb) | M3UI |
|---|---|---|
| Authoring | element, `open` | `useToast().show(...)` anywhere |
| Live region | `role="status"`, `aria-live="polite"` | none found |
| Pause on hover/focus | yes | no |
| Escape | dismisses | no |
| Duration | 5000ms | 4000ms (error 6000ms) |
| Variants | one (inverse surface) | info, success, warning, error, loading, custom `color` |
| Queue | one per element | stack with de-duplication counter |
| Action | `action` slot / label | `action: { label, onClick }` |
| Status | labs | stable |

## Practical notes

Scan feedback ("Zeskanowano", "Błąd skanu") is exactly what a live region is for: because `MSnackbar` is silent for
assistive technology, mirror important results in an `aria-live="polite"` element on the scanner screen. Never hide the only
copy of an error in a 4-second toast.
