---
id: material-web-dialog
kind: spec
group: material-web
title: "Dialog: md-dialog"
titlePl: "Okno dialogowe"
summary: "Modal dialog on a native <dialog>: 280–560dp wide, extra-large corners, headline/content/actions slots, scrim at 32%, built-in focus trap, Escape and scrim click cancel, alert type, form method=dialog and returnValue; M3UI MDialog has Escape stack and scroll lock but no focus trap."
mdElements: [md-dialog]
mdStatus: stable
m3ui: [MDialog, MConfirmDialog]
m3: { component: "Dialogs", url: "https://m3.material.io/components/dialogs", expressive: false }
keywords: [dialog, modal, alertdialog, scrim, focus trap, escape, returnvalue, form method dialog, confirm, okno dialogowe, modalne, potwierdzenie, pułapka fokusu, zasłona]
sources:
  - "material-web@875a8b6:docs/components/dialog.md:20-150"
  - "material-web@875a8b6:dialog/internal/dialog.ts:176-252"
  - "material-web@875a8b6:dialog/internal/dialog.ts:279-330"
  - "material-web@875a8b6:dialog/internal/dialog.ts:348-425"
  - "material-web@875a8b6:dialog/internal/dialog.ts:513-540"
  - "material-web@875a8b6:dialog/internal/_dialog.scss:39-42"
  - "material-web@875a8b6:dialog/internal/_dialog.scss:78"
  - "material-web@875a8b6:dialog/internal/_dialog.scss:218"
  - "material-web@875a8b6:tokens/versions/v0_192/_md-comp-dialog.scss"
  - "https://m3.material.io/components/dialogs"
  - "pkg:dist/api.json"
  - "pkg:src/components/MDialog.vue:36-63"
  - "pkg:src/components/MDialog.vue:104-109"
  - "pkg:src/components/MDialog.vue:142-160"
  - "pkg:src/composables/_useEscapeStack.ts"
  - "pkg:src/composables/_useScrollLock.ts"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

`md-dialog` wraps a native `<dialog>` opened with `showModal()`, adds M3 styling, enter and exit animations, a scrim and
a focus trap, and exposes the native `returnValue` / `form method="dialog"` contract. M3UI's `MDialog` is a Vue
Teleport modal with its own Escape stack and scroll lock; the two differ mostly in focus handling and how the result of
the dialog is reported.

## Material Web spec

- **Size.** The host is `min-width: 280px`, `max-width: min(560px, 100% - 48px)`, `min-height: 140px`,
  `max-height: min(560px, 100% - 48px)` (source: material-web@875a8b6:dialog/internal/_dialog.scss:39-42). Size and
  position are controlled with `width`, `height` and `margin` on the element.
- **Shape and surface.** `container-shape` = `corner-extra-large` (28dp), `container-color` =
  `surface-container-high`, elevation `level3`, scrim = `scrim` colour at 32% opacity
  (source: material-web@875a8b6:tokens/versions/v0_192/_md-comp-dialog.scss and
  material-web@875a8b6:dialog/internal/_dialog.scss:78).
- **Sections.** Optional `icon` slot (24dp, colour `secondary`, headline centred when present), `headline` slot
  (headline-small, `on-surface`, padding `24px 24px 0`), `content` slot (body-medium, `on-surface-variant`, padding 24),
  `actions` slot (label-large, `primary`, `gap: 8px`, right-aligned, padding `16px 24px 24px`)
  (source: material-web@875a8b6:dialog/internal/_dialog.scss:218). Headline and actions get a divider only while the
  content is scrolled away from that edge (IntersectionObserver on top and bottom anchors).
- **Opening.** `open` attribute or `show()` / `close(returnValue)`; both return a Promise resolved after the animation.
  Events: `open`, `opened`, `close`, `closed` (cancelable `open`/`close`), `cancel` (scrim click or Escape)
  (source: material-web@875a8b6:docs/components/dialog.md:60-150). `quick` skips animations.
- **Result.** A `<form method="dialog">` inside the dialog closes it with the submitter's `value` as `returnValue`
  (source: material-web@875a8b6:dialog/internal/dialog.ts:372).
- **Initial focus.** The native dialog focuses the first focusable child; an element with `autofocus` overrides this
  (source: material-web@875a8b6:dialog/internal/dialog.ts:199-208).

## Keyboard and ARIA

- **Labelling.** The `<dialog>` is `aria-labelledby` the headline when one exists; otherwise set `aria-label` on
  `md-dialog`. `type="alert"` adds `role="alertdialog"` for messages that require an answer
  (source: material-web@875a8b6:dialog/internal/dialog.ts:279-330).
- **Escape** dispatches a cancelable `cancel`, then closes with animation. A Chrome 120 workaround re-dispatches
  `cancel` when the browser only fires `close` (source: material-web@875a8b6:dialog/internal/dialog.ts:411).
- **Scrim click** also cancels and closes (native dialogs do not); clicks inside the container are ignored
  (source: material-web@875a8b6:dialog/internal/dialog.ts:348).
- **Focus trap.** Two hidden sentinel `div`s (`tabindex=0`, `aria-hidden`) wrap the content and move focus to the first
  or last real focusable child so Tab and Shift+Tab cycle inside; `no-focus-trap` removes them and lets focus leave
  to the browser UI (source: material-web@875a8b6:dialog/internal/dialog.ts:513-540). Content outside is inert
  because the dialog is modal (`showModal()`).

## M3UI counterpart

- `MDialog`: `v-model`, `title`, `maxWidth` (default `max-w-[560px]`), `maxHeight` (default `max-h-[90vh]`),
  `persistent`, `fullscreen`, `closable`, `closeLabel`, `bare`; slots `default`, `icon`, `title`, `actions`
  (source: pkg:dist/api.json). Root is `<Teleport to="body">`; the surface has `role="dialog"`, `aria-modal="true"`,
  `aria-labelledby` the title (or `aria-label` when `bare`)
  (source: pkg:src/components/MDialog.vue:142-160).
- `MConfirmDialog`: `v-model`, `title`, `message`, `confirmLabel`, `cancelLabel`, `danger`, `loading`; emits `confirm`
  (source: pkg:dist/api.json). This is the M3UI shape of `type="alert"`.
- Escape goes through a shared stack so only the top surface closes; a `persistent` dialog on top swallows Escape
  (source: pkg:src/composables/_useEscapeStack.ts). Scroll lock is counted across stacked modals
  (source: pkg:src/composables/_useScrollLock.ts). Both are internal (not exported).
- A divider above the actions shows only while content has more to scroll (source: pkg:src/components/MDialog.vue:104-109).

## Differences

| Topic | Material Web | M3UI |
|---|---|---|
| Implementation | native `<dialog>` + `showModal()` | Teleport + `role="dialog"` `aria-modal` |
| Focus trap | built in (sentinels), `no-focus-trap` | **none in the component** (no focus handling found in `MDialog.vue`, inferred from source); the page behind stays tabbable |
| Initial focus | first focusable, or `[autofocus]` | none set by the component |
| Return focus on close | native `<dialog>` restores it | not handled by the component (inferred from source) |
| Alert variant | `type="alert"` → `role="alertdialog"` | `MConfirmDialog` (still `role="dialog"`) |
| Result | `returnValue` from `form method=dialog` buttons | `v-model` + your own button handlers; `confirm` event on `MConfirmDialog` |
| Scrim click | cancels (cancelable `cancel`) | closes unless `persistent` |
| Dismiss button | none | top-right close icon button unless `persistent` or `closable=false` |
| Width | 280–560dp | `max-w-[560px]` default, no minimum |
| Surface | `surface-container-high`, level3, 28dp | M3UI dialog surface and shadow tokens (see `tokens.md`) |
| Animations | `quick` to disable | built-in transition; no `quick` |
| Scroll lock | none (modal dialog blocks interaction) | counted `body` overflow lock |

## Practical notes

Confirmation dialogs in the warehouse flows ("Zakończyć zbieranie?") should use `MConfirmDialog` with `danger` for
destructive actions. Because `MDialog` does not trap focus, move focus to the primary control yourself on open
(the component never calls `focus()`, inferred from source) and keep the scanner input out of the page behind it; see
`a11y-patterns.md` for the trap pattern. Never rely on a native `<dialog>` result code: read the answer from the
button handlers.
