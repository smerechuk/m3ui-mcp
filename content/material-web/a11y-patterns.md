---
id: material-web-a11y-patterns
kind: spec
group: material-web
title: "Accessibility patterns in Material Web and how M3UI compares"
summary: "Focus ring, roving tabindex, list and menu keyboard navigation, tabs and chip-set arrows, dialog focus trap and Escape, tooltip and select behaviour in Material Web, each compared with M3UI (src/composables, directives and components): what M3UI does, what it leaves to you."
keywords: [accessibility, a11y, aria, focus ring, focus-visible, roving tabindex, focus trap, escape stack, scroll lock, typeahead, tablist, listbox, dialog, keyboard]
sources:
  - "material-web@875a8b6:focus/internal/focus-ring.ts:66-92"
  - "material-web@875a8b6:list/internal/list-controller.ts:78-200"
  - "material-web@875a8b6:list/internal/list.ts:37-60"
  - "material-web@875a8b6:menu/internal/menu.ts:273-322"
  - "material-web@875a8b6:menu/internal/menu.ts:545-625"
  - "material-web@875a8b6:menu/internal/submenu/sub-menu.ts:340-410"
  - "material-web@875a8b6:menu/internal/controllers/typeaheadController.ts:77-240"
  - "material-web@875a8b6:tabs/internal/tabs.ts:225-300"
  - "material-web@875a8b6:chips/internal/chip-set.ts:30-90"
  - "material-web@875a8b6:dialog/internal/dialog.ts:176-252"
  - "material-web@875a8b6:dialog/internal/dialog.ts:279-330"
  - "material-web@875a8b6:dialog/internal/dialog.ts:405-425"
  - "material-web@875a8b6:dialog/internal/dialog.ts:513-560"
  - "material-web@875a8b6:select/internal/select.ts:390-410"
  - "material-web@875a8b6:select/internal/select.ts:515-570"
  - "material-web@875a8b6:internal/aria/delegate.ts"
  - "pkg:src/directives/vFocusRing.ts"
  - "pkg:src/composables/_useEscapeStack.ts"
  - "pkg:src/composables/_useScrollLock.ts"
  - "pkg:src/composables/_useMenuNav.ts"
  - "pkg:src/composables/_tooltipTrigger.ts"
  - "pkg:src/components/MDialog.vue:110-178"
  - "pkg:src/components/MMenu.vue:295-389"
  - "pkg:src/components/MList.vue:64-236"
  - "pkg:src/components/MSelect.vue:155-182"
  - "pkg:src/components/MLightbox.vue:692-707"
  - "pkg:src/composables/_useFocusTrap.ts"
verified: { by: "material-web", at: "2026-11-26", method: "source-read" }
---

## Summary

Material Web is the most complete public reference for M3 interaction accessibility: every interactive component has a
tested keyboard model and native roles. M3UI implements the visuals and the common modal behaviours (Escape, scroll
lock, outside click) and, in places, only a subset of the rest. This page lists the patterns, how Material Web does each,
and what M3UI does, based on source. Where M3UI has no handling, add it in the app; do not assume it exists.

The internal composables named below (`_useEscapeStack`, `_useScrollLock`, `_useMenuNav`, `_tooltipTrigger`) are
**not exported** from `@m3ui-vue/m3ui-vue`; they show how components behave, they cannot be imported.

## 1. Focus ring (keyboard-only indicator)

| | Material Web | M3UI |
|---|---|---|
| Mechanism | `md-focus-ring` element; shown on `focusin` when the control matches `:focus-visible`; hidden on `focusout` and `pointerdown` | `v-focus-ring` directive sets `data-m3-focus-ring`; a CSS rule draws the outline on `:focus-visible` |
| Look | 3dp `secondary`, 2dp outward, animated through 8dp | 3dp `secondary`, 2dp offset (`inset` = −3dp), static |
| Descendants | attach to another control | `within` shows it when a child has keyboard focus |
| Components | built into each | mixed: `v-focus-ring`, or component-specific `ring-2 ring-secondary` classes |

Rule: never show the ring for mouse or touch focus; never remove it without an equal indicator. Details in
`components/focus-ring.md`. A custom clickable `div` needs `tabindex="0"`, a role, a key handler and `v-focus-ring`.

## 2. Roving tabindex (one Tab stop, arrows inside)

Material Web composites keep exactly one `tabindex=0` item and the rest at `-1`; arrows move the stop, Tab leaves the
group.

- **List** (`ListController`): ArrowDown/ArrowRight next, ArrowUp/ArrowLeft previous (swapped in RTL), Home first, End
  last, wrap by default; disabled and `text` items are skipped (source:
  material-web@875a8b6:list/internal/list-controller.ts:160-200).
- **Tabs**: ArrowLeft/Right with wrap, Home/End; focus moves first, selection follows on Enter/Space or
  immediately with `auto-activate`; blur returns the stop to the selected tab
  (source: material-web@875a8b6:tabs/internal/tabs.ts:229-300).
- **Chip set**: ArrowLeft/Right, Home/End; chips with a trailing action are navigated action by action (source: material-web@875a8b6:chips/internal/chip-set.ts:30-90).
- **Radio group**: native `input type=radio` semantics (arrows move and select inside a `name` group).

M3UI:

- `MList` with `selectable` is a real listbox with one Tab stop and ArrowUp/Down, Home, End (no wrap)
  (source: pkg:src/components/MList.vue:64-236). Other lists have no roving.
- `MTabs`, `MSegmentedButton` and `MButtonGroup` render ordinary buttons (the last two inside `role="group"`, with
  `aria-pressed`): **every** control is a Tab stop and arrow keys do nothing (inferred from source: no arrow handlers
  in these templates).
- `MRadioGroup`: see `components/radio.md`.

## 3. Menu and list navigation

Material Web menus combine the list controller with:

- `role="menu"`, items `menuitem` / `option`; closed menu `aria-hidden`;
- **typeahead** (buffer 200ms, Space is part of a query once typing began, Enter/Escape never), matching the item text or
  `typeahead-text`;
- focus **returned** to the previously focused element on close (`skip-restore-focus` opts out), and menu closes when
  focus leaves (`stay-open-on-focusout` opts out);
- sub-menus: ArrowRight opens (Left in RTL), ArrowLeft or Escape closes one level; hover opens after 400ms
  (source: material-web@875a8b6:menu/internal/menu.ts:273-322, material-web@875a8b6:menu/internal/menu.ts:545-625 and
  material-web@875a8b6:menu/internal/submenu/sub-menu.ts:340-410).

M3UI's `MMenu` (source: pkg:src/components/MMenu.vue:295-389):

- focuses the first item on open; **document-level** ArrowUp/ArrowDown move focus with wrap; outside `mousedown` and any
  scroll outside the menu close it; Escape closes through the stack (a pushed submenu first steps back);
- no `role="menu"`, no typeahead, no Home/End, no focus return to the trigger, no arrow-key submenu opening (inferred
  from source);
- `submenuMode="push"` uses a shared-axis slide and swipe-back on touch (`_useMenuNav`), height following the level on a
  spring.

To add: `aria-haspopup` and `aria-expanded` on the trigger, focus back to the trigger on close.

## 4. Dialog: modal semantics, focus trap, Escape

Material Web: native `<dialog>` + `showModal()` makes the rest of the page inert; first focusable child (or
`[autofocus]`) gets focus; **two sentinel elements** wrap the content and redirect Tab/Shift+Tab to the last or first
focusable child, including when focus comes from outside the window; `aria-labelledby` the headline, `type="alert"` →
`role="alertdialog"`; Escape and scrim click dispatch a cancelable `cancel`; focus returns to the opener (native)
(source: material-web@875a8b6:dialog/internal/dialog.ts:176-252; material-web@875a8b6:dialog/internal/dialog.ts:279-330; material-web@875a8b6:dialog/internal/dialog.ts:405-425; material-web@875a8b6:dialog/internal/dialog.ts:513-560).

M3UI `MDialog`:

- `role="dialog"`, `aria-modal="true"`, `aria-labelledby` title; Teleport to `body`
  (source: pkg:src/components/MDialog.vue:159-178).
- `_useScrollLock`: counted `body { overflow: hidden }`, so stacked modals unlock only when the last closes.
- `_useEscapeStack`: one document `keydown` listener, Escape goes to the **top** surface only and is
  `preventDefault`ed; a `persistent` dialog on top takes it and does nothing
  (source: pkg:src/composables/_useEscapeStack.ts). `MSelect` stops Escape propagation while its list is open so the
  dialog around it stays.
- **Focus trap with initial and return focus** since 1.11.0, shared by `MDialog`, `MBottomSheet`, `MSideSheet`, the modal
  `MNavigationDrawer` and `MNavigationRail`, `MCommandPalette` and `MSpotlightSearch`: focus goes to `[autofocus]` or the first control, Tab cycles inside the top-most surface, focus returns to the opener (source: pkg:src/composables/_useFocusTrap.ts:3-12). `MLightbox` has its own `trapFocus` (source: pkg:src/components/MLightbox.vue:692-707).
- `inert` appears on `MToolbar`, `MListDetail` and `MContainerTransform` (for hidden parts), not on the page behind a
  dialog.

What is still the app's job: the page behind is not made `inert` (screen readers rely on `aria-modal`), and an
`autofocus` on the control that should take focus first (a scan field) is how you choose it.

## 5. Select and combobox

Material Web `md-select`: `role="combobox"` field with `aria-expanded`, `aria-controls`, a `role="listbox"` menu with
`role="option"` items; Space/Enter/ArrowDown open, Home/End open on first/last; typeahead on a closed select;
`aria-live="polite"` on the label while typing (source: material-web@875a8b6:select/internal/select.ts:390-410,
:515-570). M3UI `MSelect` has the combobox/listbox attributes (including `aria-activedescendant`) but arrows **change
the value immediately**, no Home/End or typeahead (source: pkg:src/components/MSelect.vue:155-182).

## 6. Tooltips

M3UI's `_tooltipTrigger` (shared by `MTooltip` and `v-tooltip`): hover after `delay` (default 600ms), long press on
touch (500ms) that swallows the click, hide 1500ms after the finger lifts, **keyboard focus only** (`:focus-visible`),
Escape hides (and stops propagation so a dialog stays), scroll hides; a rich tooltip closes 120ms after the pointer
leaves (source: pkg:src/composables/_tooltipTrigger.ts). Material Web stable has no tooltip component. Tooltips must
not be the only carrier of a name: icon buttons need `aria-label`.

## 7. Forms, names and errors

- Material Web form controls are **form associated** (`ElementInternals`): `name`, `value`, validity, `required`,
  form reset and restore. M3UI controls are v-model only.
- `aria-label` and friends are **delegated** from the host to the inner control in Material Web
  (`mixinDelegatesAria`, source: material-web@875a8b6:internal/aria/delegate.ts); in M3UI, attributes usually land on
  the root element, not the inner `<input>` (for example `MSwitch`: see `components/switch.md`).
- Error text: Material Web fields render `role="alert"` (re-announced on change); M3UI `MTextField` renders a plain
  paragraph (see `components/field.md`).
- Progress: `role="progressbar"` with `aria-valuemin/max/now` in both (see `components/progress.md`).

## 8. Screen accessibility checklist

1. Every icon-only control has `aria-label` (M3UI `MIconButton` takes a `label`).
2. Custom interactive elements: role, `tabindex`, Enter/Space handler, `v-focus-ring`, `v-ripple`, `v-state-layer`.
3. Dialogs: M3UI overlays trap and restore focus since 1.11.0; mark the field that should take focus with `autofocus`, and remember the page behind is not `inert`.
4. Menus and selects: a visible trigger name, `aria-haspopup` / `aria-expanded` on the trigger.
5. Tabs: wrap panels in `role="tabpanel"` with a label if screen readers matter.
6. Touch targets 48dp; test 600–1000px windows and keyboard-only use.
