# Gaps and limitations of `@m3ui-vue/m3ui-vue` 1.13.1

What `@m3ui-vue/m3ui-vue` 1.13.1 (and `@m3ui-vue/nuxt` 0.8.2) does not provide directly, or implements differently from common Vue 3 / Nuxt and Material Design 3 expectations — with verified workarounds. Gaps are derived from the package source code. Limitations that later releases removed are listed at the end, under [Resolved in 1.13.1](#resolved-1-13-1), [Resolved in 1.11.1](#resolved-1-11-1) and [Resolved in 1.11.0](#resolved-1-11-0), so older links still land somewhere.

## Most important practical limitations

1. [Touch targets and sizes](#touch-targets): text fields are fixed at 56 px, and checkboxes, radios, switches, chips and button groups get no 48 px tap target (only `MButton` and `MIconButton` do).
2. [Icon font](#icon-font): Material Symbols loads from Google Fonts by default; offline or strict CSP requires self-hosting (`material-symbols`).
3. [Tables without cell renderers](#table-controlled-state): `MDataTable` state is controllable since 1.11.0, but cells are customised only through `cell-<key>` slots.
4. [No info color role](#info-color): `warning` and `success` are roles since 1.11.0; `info` is not, and components use `primary` or `secondary` for it.
5. [Values that differ between server and first client render](#ssr-first-render-values): a few composables still read the browser during setup.

<a id="touch-targets"></a>
## Touch targets and control sizes

Button sizes are `xs` 32 px, `sm` 40 px, `md` 56 px, `lg` 96 px and `xl` 136 px (same for `MIconButton`). Since 1.11.0 `MButton` and `MIconButton` add an invisible 48x48 px tap target on coarse pointers, so `xs` and `sm` are fine on a phone. Text fields are fixed at 56 px (`h-14`) with no compact size for dense filter bars. `MSelect`, `MCheckbox`, `MSwitch` and `MRadioGroup` have no `size` prop, and the checkbox and radio state layer is 40 px with no larger tap target. (source: pkg:src/components/MButton.vue:43-46; pkg:src/components/MButton.vue:111-117; pkg:src/components/MTextField.vue:147; pkg:src/components/MCheckbox.vue:129; pkg:src/components/MRadio.vue:94)

Workaround: put a checkbox or radio in a full-width row (its label is part of the target), or wrap small custom controls in a 48 px box (`min-h-12 min-w-12`).

<a id="icon-font"></a>
## Icon font and CSP

Material Symbols is a font: the library ships the CSS rule but not the font file. By default it loads from Google Fonts; offline mode or a CSP that blocks `fonts.gstatic.com` requires self-hosting the `material-symbols` package and `@import 'material-symbols/outlined.css'`. An unknown icon name renders as plain text. (source: pkg:README.md:35-60)

Workaround: self-host the font (`material-symbols` package or a font module), ideally with trimmed axes (`wght`, `FILL`) for a smaller bundle.

<a id="table-controlled-state"></a>
## Tables without cell renderers

Since 1.11.0 `MDataTable` can be fully controlled: `v-model:sort`, `v-model:expanded` and `v-model:hidden-columns`, a `rowKey` that may be a function, `rowClass` and `caption`; a column's `hidden` is only its starting state and the column menu can show it again. `TableColumn` is exported next to `DataTableColumn`. What is still missing is a render function on the column: cells are customised with `cell-<key>` slots only. (source: pkg:src/components/MDataTable.vue:64-80; pkg:src/components/MDataTable.vue:179-185; pkg:src/index.ts:374; pkg:src/index.ts:395)

Workaround: use the `cell-<key>` slots; for many columns with the same rendering, loop over the column keys with a dynamic slot name (`<template v-for="c in columns" #[`cell-${c.key}`]="{ row }">`).

<a id="info-color"></a>
## No info color role

The theme has `success` and `warning` roles since 1.11.0 (with containers, light and dark, harmonized with a seed), but no `info` role. `MAlert` and `MResult` of type `info` use `primary-container`; `MChip` and `MStatCard` have no `info` value (an `info` string is read as a custom colour or ignored). (source: pkg:src/styles/theme.css:58-68; pkg:src/components/MAlert.vue:34-39; pkg:src/components/MResult.vue:28-36; pkg:src/components/MChip.vue:20)

Workaround: use `primary` or `secondary` for informational states, as the library does; see `foundations/color`.

<a id="scoped-theme"></a>
## Theme scoped to part of the app

M3UI defines one global CSS token set (plus `MScheme` for subtree colors). Dense admin-panel variants are most easily done with a utility class on the container that overrides size/radius variables, or with thin component wrappers in the application.

<a id="resizable-sidebar"></a>
## Resizable side panel

`MAppLayout` and `MNavigationDrawer` support a collapsed state (`collapsed`, `width`) but not mouse-drag resizing of the sidebar. Free drag-to-split is provided by `MSplitter` for two adjacent panels. Since 1.10.0 `MListDetail` and `MSupportingPane` can also be resized with a drag handle (`resizable`, settling to `anchors`), but that resizes their list or supporting pane, not an app-level sidebar. (source: pkg:src/components/MAppLayout.vue:1-30; pkg:src/components/MListDetail.vue:39-44)

<a id="app-config-icons"></a>
## Global icon and loading-indicator configuration

There is no global icon-name mapping object like `app.config.ts`: theming relies on CSS variables and `useColorPalette()`, and the loading indicator is `MSpinner` or `MLoadingIndicator`. (inferred from source: pkg:src/plugin.ts:150-172)

<a id="locale-presets"></a>
## Switching the language at run time in Nuxt

Since 1.11.0 the presets use plural forms, and the Nuxt module accepts every preset code. Switching the language while the app runs works in plain Vue (pass a ref to `createM3UI({ locale })`) and in Nuxt only through `locale: 'auto'` with `@nuxtjs/i18n`; a fixed module `locale` is serialized at build time. (source: pkg:src/locales/index.ts:9; nuxt:dist/module.d.mts:14-23; nuxt:dist/runtime/plugin.js:35-40)

## Minor differences

- `MTextField` accepts `string | number` as `modelValue` but always emits strings (`type="number"` still gives a string); for numbers use `MNumberField` (`number | null`), for dates and times `MDatePicker` / `MTimePicker`. (source: pkg:src/components/MTextField.vue:33; pkg:src/components/MTextField.vue:96)
- `MTabs` has an underline; for segmented tab-like controls use `MSegmentedButton` or filter chips.
- `MTooltip` in the `rich` variant supports rich content with `MKbd`; on touch it opens on long-press (or is not required at all when labels are explicit).
- `MChart` is built on `chart.js` and `vue-chartjs`.

# Gaps against M3 and M3 Expressive guidelines

The following entries are flagged by the guideline cards in `foundations/` and `expressive/` (the `gap` field). They cover mechanisms the library does not implement, or implements only partially, in version 1.13.0.

<a id="reduced-motion-springs"></a>
## Reduced motion (prefers-reduced-motion)

Since 1.11.0 the library's own animations ask `shouldReduceMotion()`, which follows the device setting or `createM3UI({ reducedMotion: 'always' })` (Nuxt: `reducedMotion: 'always'`, which sets `data-m3-motion="reduce"` on `<html>` from the server render on). Two things stay with you: the public `useSpring` and `MTransition` do not check it themselves, and your own Tailwind `motion-reduce:` variants react only to the device setting, not to `'always'` (only `motion-safe:` classes are switched off by the attribute). (source: pkg:src/composables/motion.ts:54-58; pkg:src/composables/_springAnimation.ts:73-74; pkg:src/styles/theme.css:519-526)

Workaround: in custom animations call `shouldReduceMotion()` when the animation starts, and prefer `motion-safe:` over `motion-reduce:`.

<a id="focus-ring-variants"></a>
## Focus indicator

The `v-focus-ring` directive draws a 3 px outline in `secondary` color on keyboard focus, with options `inset`, `within`, `color` and `disabled`. Since 1.11.0 the components' own focus rings are `secondary` too, but about 80 component files still draw them with their own `focus-visible` rules, so width and offset may differ. Workaround: apply `v-focus-ring` on custom interactive elements, and unify the color with `--m3-focus-ring-color`. (source: pkg:src/styles/theme.css:479-487; lib@9f843a3:CHANGELOG.md:77)

<a id="touch-target-48"></a>
## 48 px touch target

M3 requires a minimum touch target of 48 px. Since 1.11.0 `MButton` and `MIconButton` meet it on touch screens with an invisible target; checkboxes, radios, switches, chips, `MButtonGroup` segments and custom controls do not. See [Touch targets and sizes](#touch-targets). (source: pkg:src/components/MButton.vue:111-117; pkg:src/components/MIconButton.vue:188-191)

<a id="state-layer-opacity-drift"></a>
## State layer opacity consistency

The `v-state-layer` directive applies the standard M3 opacities (hover 8%, focus 10%, press 10%, drag 16%). 1.11.0 moved several more hovers to 8%, but individual components still use other modifiers (`/4`, `/12`, `/20`). Use `v-state-layer` on custom interactive elements. (source: pkg:src/styles/theme.css:460-475; lib@9f843a3:CHANGELOG.md:77)

<a id="static-color-harmonization"></a>
## Status colors with ready-made palettes

With a seed (`generateScheme`, `useColorPalette` seed) `success` and `warning` are harmonized with the palette since 1.11.0. The ready-made palettes in `palettes.css` do not set them, so a ready-made palette keeps the fixed green and amber from `theme.css`. (source: pkg:src/composables/dynamicColor.ts:80-97; pkg:src/styles/theme.css:58-68)

<a id="ssr-first-render-values"></a>
## Values that differ between server and first client render

Each is a hydration or flash risk in Nuxt, none is fixed by the module:

- `useThemeTokens()` returns empty strings on the server but reads `getComputedStyle` in the browser during setup, so anything rendered from it into HTML mismatches on hydration; use it only in client-only output. (source: pkg:src/composables/useThemeTokens.ts:59-64)
- `useWindowSizeClass()` renders `compact` on the server when nothing tells the window size: no viewport cookie, no client hints and no user agent to guess from. The Nuxt module guesses from the kind of device on a first visit. (source: pkg:src/composables/useWindowSizeClass.ts:53-59; pkg:src/composables/viewportHints.ts:59-71)
- `locale: 'ar'` does not set the page direction; without the module's `dir: 'rtl'` the server renders left to right. (source: pkg:src/locales/ar.ts:4-6; pkg:src/plugin.ts:100-106)
- The Nuxt module's `themeScript` receives no `seed`: a seed-generated palette appears only after the app loads on a first visit. (source: nuxt:dist/runtime/plugin.js:41-49)
- `MLink` decides whether a link is external from the current host, which the server does not know: there every absolute `http(s)` URL counts as external, so an absolute link to your own site renders with a new tab and icon on the server and without them in the browser. Use relative URLs (or `to`) for your own pages, or set `external` explicitly. (inferred from source: pkg:src/components/MLink.vue:62-69)

<a id="resolved-1-13-1"></a>
# Resolved in 1.13.1

<a id="untranslated-strings"></a>
- **Built-in text outside the locale**: `MStepper`'s optional-step word (was Spanish "Opcional"), `MCodeEditor`'s plain-text label (was "Texto"), `MVirtualTable`'s footer (was Spanish "filas" / "mostrando"), `MShader`'s unsupported message, `MBar`'s window buttons, `MBreadcrumbs`' and `MSignaturePad`'s accessible names, `MMarkdown`'s code copy button, the PDF note marker, `MFlow`'s role description and `MPdfSigner`'s signing date now follow the app's locale; `MCopyButton` and `MExportButton` take their default labels from it (`copy`, `copied`, `export`). New keys: `optional`, `copy`, `copied`, `export`, `breadcrumb`, `signaturePad`, `plainText`, `shaderUnsupported`, `showingRange`, `flowRoleDescription`. A plural's `#` is grouped as the language writes numbers ("12.000 archivos"). (source: pkg:src/components/MStepper.vue:95; pkg:src/components/MVirtualTable.vue:164-166; pkg:src/components/MCopyButton.vue:72; pkg:src/composables/useLocale.ts:1951-1958; lib@9f843a3:CHANGELOG.md:11-17)
<a id="scheme-overlays"></a>
- **Overlays inside `MScheme`**: dialogs, menus, tooltips, sheets, select dropdowns, pickers and `v-tooltip` opened inside an `MScheme` keep its colors instead of the app's palette, and a light/dark switch transitions the subtree too. (source: pkg:src/components/_MPortal.vue:1-34; pkg:src/composables/_themeTransition.ts:33-35; lib@9f843a3:CHANGELOG.md:15-16)

<a id="resolved-1-11-1"></a>
# Resolved in 1.11.1

<a id="count-labels"></a>
- **Count labels**: `MDataTable`'s selected-count pill and record counter, `MTable`'s selected-count pill and `MJsonViewer`'s collapsed nodes no longer append an English `s`. `selectedCount`, `recordCount`, `jsonElements` and `jsonFields` are templates with `{count}` and plural forms in every preset (`deLocale`: "25 Datensätze"). A bare word passed to `selected-text`, `records-text` or `labels` is shown after the number unchanged, so pass a template there. (source: pkg:src/composables/_countLabel.ts:8-10; pkg:src/components/MDataTable.vue:479; pkg:src/components/MDataTable.vue:636; pkg:src/locales/de.ts:22-23; lib@9f843a3:CHANGELOG.md:46)

<a id="resolved-1-11-0"></a>
# Resolved in 1.11.0

These limitations of 1.10.2 are gone; the anchors stay so older links resolve.

<a id="input-attributes"></a>
- **Text field attributes**: attributes on `MTextField`, `MNumberField`, `MSelect`, `MAutocomplete`, `MMultiSelect`, `MMultiAutocomplete`, `MTagInput`, `MMaskField`, `MPhoneInput`, `MCheckbox`, `MRadio` and `MSwitch` reach the native control (`inputmode`, `enterkeyhint`, `maxlength`, `pattern`, `aria-*`, `id`, native listeners); `class`, `style` and `data-*` stay on the outer box. `MTextField` has a `placeholder` prop; `MNumberField` writes `name` and takes its stepper labels from the locale. (source: pkg:src/composables/_splitAttrs.ts:3-11; lib@9f843a3:CHANGELOG.md:70)
<a id="warning-color"></a>
<a id="warning-color-role"></a>
- **Warning color role**: `warning`, `on-warning`, `warning-container`, `on-warning-container`, used by `MAlert`, `MResult`, `MSnackbar`/`useToast`, `MChip`, `MStatCard` and `MKanban`; custom colours in `MChip` and `MButton` accept any CSS colour. See `foundations/color`. (source: pkg:src/styles/theme.css:65-68; lib@9f843a3:CHANGELOG.md:71)
<a id="menu-expressive-hydration"></a>
- **MMenu expressive groups and hydration**: fixed in `MMenu`, `MContextMenu` and `MMenuItem`. (source: lib@9f843a3:CHANGELOG.md:85)
<a id="avatar-image"></a>
- **Avatar with a photo**: `MAvatar` has `src`, `alt`, `icon` and a default slot; a broken photo falls back to the icon or initials. (source: pkg:src/components/MAvatar.vue:3-23)
<a id="pagination-pages"></a>
- **Pagination with page numbers**: `MPagination variant="pages"` with `siblings`, `showFirstLast` and `showRange`. (source: pkg:src/components/MPagination.vue:21-28)
<a id="toast-details"></a>
- **Toast title and body, limit**: `useToast` options `description` and the `max` ref. (source: pkg:src/composables/useToast.ts:31-32; pkg:src/composables/useToast.ts:49-57)
<a id="overlay-programmatic"></a>
- **Programmatically opened dialogs**: `useConfirm()` (Nuxt: `useM3Confirm()`) returns `confirm(options): Promise<boolean>` with a host it mounts itself. (source: pkg:src/composables/useConfirm.ts:1-116)
<a id="shortcuts-sequences"></a>
- **Key sequences**: `MHotkeys` bindings accept sequences separated by spaces (`g n`). (source: pkg:src/components/MHotkeys.vue:4-10)
<a id="choice-cards"></a>
- **Descriptions on choice controls**: `MCheckbox`, `MSwitch` and `MRadio` have `description`, and `MRadioGroup` options take one. (source: pkg:src/components/MCheckbox.vue:31-32; pkg:src/components/MRadioGroup.vue:17)
<a id="link-component"></a>
- **Link component**: `MLink`. (source: pkg:src/components/MLink.vue:1-10)
<a id="color-mode-resolved"></a>
- **Resolved color mode**: `useTheme()` returns `isDark`. (source: pkg:src/composables/useTheme.ts:30)
<a id="app-motion-scheme"></a>
- **Application-wide motion scheme**: `createM3UI({ motionScheme: 'expressive' })` (Nuxt: `motionScheme`), read with `getMotionScheme()`. (source: pkg:src/plugin.ts:113-118; pkg:src/composables/motion.ts:39-43)
<a id="brand-typeface-token"></a>
- **Brand typeface**: `--font-brand` for display and headline styles. (source: pkg:src/styles/theme.css:21; pkg:src/styles/theme.css:406)
<a id="mtext-emphasized-variant"></a>
- **Emphasized variants in MText**: `variant` accepts the 15 `-emphasized` twins. (source: pkg:src/components/MText.vue:16-21)
<a id="dialog-focus-management"></a>
- **Focus management in modals**: `MDialog`, `MBottomSheet`, `MSideSheet`, the modal `MNavigationDrawer` and `MNavigationRail`, `MCommandPalette` and `MSpotlightSearch` move focus in, keep Tab inside and return it. (source: pkg:src/composables/_useFocusTrap.ts:3-12; lib@9f843a3:CHANGELOG.md:80)
<a id="icon-button-width"></a>
- **Icon button width**: `MIconButton width="narrow" | "default" | "wide"`. (source: pkg:src/components/MIconButton.vue:114-124)
<a id="locale-pl-and-plurals"></a>
- **Pluralisation**: plural forms in the presets and `formatMessage` with ICU-style plural blocks resolved by `Intl.PluralRules`. (source: pkg:src/locales/de.ts:22-23; pkg:src/composables/useLocale.ts:1895-1920)
<a id="micon-axes"></a>
- **Icon font axes**: `MIcon` props `weight`, `grade` and `opticalSize`. (source: pkg:src/components/MIcon.vue:25-41)
- **First-render values**: `useDevice().isMobile` is right from the first render, and `useToast().show()` / `useNotification().show()` do nothing on the server. (source: pkg:src/composables/useDevice.ts:14-45; pkg:src/composables/useToast.ts:63-66; pkg:src/composables/useNotification.ts:60)
