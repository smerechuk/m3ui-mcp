# Gaps and limitations of `@m3ui-vue/m3ui-vue` 1.10.2

What `@m3ui-vue/m3ui-vue` 1.10.2 (and `@m3ui-vue/nuxt` 0.7.0) does not provide directly, or implements differently from common Vue 3 / Nuxt and Material Design 3 expectations — with verified workarounds. Gaps are derived from the package source code.

## Most important practical limitations

1. [Text field attributes](#input-attributes): `inputmode`, `enterkeyhint`, `maxlength`, `pattern`, `aria-label` land on the outer `div` instead of the `<input>`.
2. [No warning (or info) color role](#warning-color): the theme has `success` and `error` but no `warning` or `info` role (`MAlert` type `warning` uses `tertiary-container`); a checked recipe for adding one is in `foundations/color`.
3. [MMenu expressive groups and hydration](#menu-expressive-hydration): `variant="expressive"` with `<MMenuDivider gap />` was reported to cause `Hydration node mismatch` in Nuxt.
4. [Table with controlled state](#table-controlled-state): `MDataTable` keeps sorting, column visibility and row expansion state internally — no full `v-model:*`.
5. [Touch targets and sizes](#touch-targets): buttons come in 32, 40, 56 px steps (`sm` = 40 px < 44/48 px).
6. [Icon font](#icon-font): Material Symbols loads from Google Fonts by default; offline or strict CSP requires self-hosting (`material-symbols`).

<a id="input-attributes"></a>
## Text field attributes do not reach the input

`MTextField` consists of an outer `div` (`flex flex-col gap-1`) and an inner `<input>` (or `<textarea>`). The component does not set `inheritAttrs: false`, so every attribute that is not a declared prop (`inputmode`, `enterkeyhint`, `autocapitalize`, `autocorrect`, `spellcheck`, `pattern`, `min`, `max`, `step`, `maxlength`, `minlength`, `readonly`, `aria-label`, `id`, `data-*`) lands on that outer `div`, not on the input. Native DOM listeners (`@keydown`, `@input`, `@change`) fall through to the same `div` and still fire because the events bubble from the input; `@focus` and `@blur` are declared emits (with the `FocusEvent`), so they work as component events. What reaches the `<input>`/`<textarea>` is set by the template itself: the value, `type`, `name`, `autocomplete`, `disabled`, `required`, `rows` (textarea), a generated `id` (the label's `for`), `aria-invalid` and `aria-describedby`. There is no `placeholder` prop: the input carries a fixed `placeholder=" "` for the floating label, and `label` is required. (source: pkg:src/components/MTextField.vue:23-87; pkg:src/components/MTextField.vue:233-268)

Since 1.7.0 the field is form-ready: `rules` (functions or a Standard Schema), `validateOn` (`'blur'` by default, `'input'` or `'submit'`), `validateDebounce`, `name` (the native `name` and the key in `MForm`), `error` as a boolean or a message string, `errorLabel`, and the exposed `validate()` and `resetValidation()`. The state is announced: the input gets `aria-invalid` while an error shows, and `aria-describedby` pointing at the message element when there is a message or a hint; the error text is a `<p role="alert">`, the hint a plain `<p>` (so only errors are announced live). (source: pkg:src/components/MTextField.vue:33-50; pkg:src/components/MTextField.vue:191-206; pkg:src/components/MTextField.vue:288-289; pkg:src/composables/_useFieldValidation.ts:96; pkg:src/composables/_useFieldValidation.ts:163)

`MNumberField` has the same outer/inner layout. Only `min`, `max` and `step` (props) reach its `type="number"` input, together with `required`, `disabled`, the generated `id` and the ARIA pair. Differences from `MTextField`: its `name` prop is only the `MForm` key and is not written to the `<input>`; it emits `blur` without a payload, and only when focus leaves the whole field (including the stepper buttons), and has no `focus` event; the stepper buttons are labelled with the fixed English strings "Decrease" and "Increase" (not taken from the locale). `MSelect` sets `inheritAttrs: false` and puts the attributes on its root `div`, so they do not reach the `role="combobox"` trigger either. (source: pkg:src/components/MNumberField.vue:73-96; pkg:src/components/MNumberField.vue:226-252; pkg:src/components/MSelect.vue:27; pkg:src/components/MSelect.vue:274)

Workaround: the field exposes `inputEl` (the `<input>` or `<textarea>` element), so the missing attributes can be set after mount (`onMounted` + `watch` on `inputEl`) in a thin application wrapper that forwards `inputmode`, `enterkeyhint`, `maxlength` and `aria-label` to `inputEl`; set them with `setAttribute`, since Vue does not manage them. Length limits should also be enforced with a `rule` (`maxLength` is a built-in), because the browser does not enforce a `maxlength` that is not on the input. (inferred from source: pkg:src/components/MTextField.vue:191-193)

<a id="warning-color"></a>
<a id="warning-color-role"></a>
## No warning color role

The theme has the status roles `error` (generated from seeds) and `success` (a fixed green, never regenerated, light and dark in `theme.css`), plus surfaces; `warning` and `info` do not exist. `MAlert` of type `warning` uses the `tertiary-container` role, so it is not amber on most palettes, and its `info` is `primary-container`. `MSnackbar` (and so `useToast`) paints `success` and `warning` with hardcoded hex values, ignoring the theme and the `success` role. (source: pkg:src/styles/theme.css:55-58; pkg:src/composables/dynamicColor.ts:30-47; pkg:src/components/MSnackbar.vue:61-78) `MChip` accepts tones `neutral`, `primary`, `success`, `error`, `tertiary` and `secondary`; a custom color is produced by appending an alpha channel to the string (`tone` + `22`), so it must be a literal CSS color — `var(--x)` breaks the background. `MButton` accepts any CSS color string for `color`, but it only sets four variables on that button instance (`--color-primary` = the color, `--color-on-primary` = `#ffffff`, `--color-primary-container` = the color + `33`, `--color-on-primary-container` = the color), so the string must also be a literal hex color (`rgb(...)`, a named color or `var(--x)` break the `33` alpha suffix) and the on-color is a fixed white. (source: pkg:src/components/MAlert.vue:45-50; pkg:src/components/MSnackbar.vue:70-77; pkg:src/components/MChip.vue:69-75; pkg:src/components/MButton.vue:79-87; pkg:src/styles/theme.css:295-298)

Workaround: define custom tokens `--color-warning`, `--color-on-warning`, `--color-warning-container`, `--color-on-warning-container` in the main CSS file (inside `@theme`, with a `.dark` override block) so that `bg-warning-container` and `text-on-warning-container` utility classes work. Checked with Tailwind 4.3.5; full CSS, contrast ratios and side effects are in `foundations/color`. Side effects: palettes and seeds never change it, components (`MAlert`, `MChip` tones, `MStatCard`, toasts) do not know it, and in Chromium it does not fade during a theme switch (the switch animates a fixed token list). (source: pkg:src/composables/_themeTransition.ts:12-19)

<a id="menu-expressive-hydration"></a>
## MMenu expressive groups and hydration (reported)

`MMenu`, `MContextMenu` and the flyout submenus of `MMenuItem` with `variant="expressive"` and at least one `<MMenuDivider gap />` build the panel differently from every other menu: the default slot is called inside a `computed` (`slots.default({ close })`), split into VNode groups by `splitMenuGroups`, and re-rendered through `<component :is="() => group" />`, so the panel renders VNodes that were created outside its own render. A user running a Nuxt app (SSR, `createSSRApp`) reported `Hydration node mismatch` after the first click on the trigger, also when the menu was inside `<ClientOnly>`. It was not reproduced here (no Nuxt app was run), so the exact cause is unconfirmed; the cached-VNode rendering is the only code path that differs. What the source does show: the panel is `<Teleport to="body">` with `v-if="open"` and `open` starts `false`, and `groups` / `isGrouped` are read only inside that open panel, so on the server and during hydration the grouped path never runs; it first runs on the click that opens the menu. (source: pkg:src/components/MMenu.vue:59-67; pkg:src/components/MMenu.vue:390-399; pkg:src/components/MMenu.vue:436-443; pkg:src/composables/_menuGroups.ts:24-31; pkg:src/components/MContextMenu.vue:55-59; pkg:src/components/MMenuItem.vue:130)

The same function-as-component pattern is also used outside the expressive variant: with `submenuMode="push"` the header and content of the current submenu level are rendered with `<component :is="() => currentNav?.content?.()" />` (and `header`) in both `MMenu` and `MContextMenu`, so it is not specific to `gap` dividers. (source: pkg:src/components/MMenu.vue:430-433; pkg:src/components/MContextMenu.vue:351-354)

The grouped path is taken only when the expressive variant yields two or more groups (`isGrouped`); with no `gap` divider the normal `<slot>` path renders, although the default slot is still called once in the `groups` computed to look for `gap` dividers. A divider is recognised only as a direct `MMenuDivider` VNode with `gap` (fragments and `v-for` output are flattened); a divider inside a component of your own is one opaque VNode and does not split the panel. Workarounds, in order of cost: use `variant="standard"` or an expressive menu without `gap` dividers (a plain `<MMenuDivider />` stays an in-line divider); or build the groups yourself as separate bordered containers; and report it upstream with a reproduction. (source: pkg:src/components/MMenu.vue:67; pkg:src/components/MMenu.vue:443; pkg:src/composables/_menuGroups.ts:4-17)

<a id="table-controlled-state"></a>
## Table without controlled state and without cell renderers

`MTable` and `MDataTable` accept columns `{ key, label, sortable, width, align }` and data as plain objects. Missing: `v-model:sorting` (sorting is internal or server-side via a `fetch` event), `v-model:column-visibility` (the column menu is built in via `columnToggle` with no external persistence), `v-model:expanded` (expansion is internal), row classes, cell render functions (instead of `cell-<key>` slots), a row-id function (only a field-name string `rowKey`), and a table caption. Row selection works via a `v-model` array of rows. (source: pkg:src/components/MDataTable.vue:559; pkg:src/components/MTable.vue:433)

The `TableColumn` type (from `MTable`) is not exported from the main entry point — `DataTableColumn` is. (source: pkg:src/index.ts:351)

Workaround: for tables that require persisting state (cookies/localStorage/URL) use `MDataTable` in `serverSide` mode with a `@fetch` handler and controlled column visibility (`hidden` on the column definition), or use `MVirtualTable` / a custom table based on `MTable`.

<a id="touch-targets"></a>
## Touch targets and control sizes

Button sizes are `xs` 32 px, `sm` 40 px, `md` 56 px, `lg` 96 px and `xl` 136 px (same for `MIconButton`); the default `sm` is 40 px, below the 44–48 px minimum recommended for touch interfaces. Text fields are fixed at 56 px (`h-14`) with no compact size for dense filter bars. `MSelect`, `MCheckbox`, `MSwitch` and `MRadioGroup` have no `size` prop. (source: pkg:src/components/MButton.vue:41-44; pkg:src/components/MIconButton.vue:108-111; pkg:src/components/MTextField.vue:136)

Workaround: use `size="md"` for primary mobile/touch actions; for compact actions add at least `min-h-11` (44 px) or a custom styling wrapper in the application.

<a id="icon-font"></a>
## Icon font and CSP

Material Symbols is a font: the library ships the CSS rule but not the font file. By default it loads from Google Fonts; offline mode or a CSP that blocks `fonts.gstatic.com` requires self-hosting the `material-symbols` package and `@import 'material-symbols/outlined.css'`. An unknown icon name renders as plain text. (source: pkg:README.md:36-60)

Workaround: self-host the font (`material-symbols` package or a font module), ideally with trimmed axes (`wght`, `FILL`) for a smaller bundle.

<a id="avatar-image"></a>
## Avatar with a photo

`MAvatar` renders only initials (from `name`) or a `fallback`; it has no `src`, `alt` or icon slot. Workaround: a round container with `MIcon` for icons, or a plain `<img>` inside an avatar class for photos. (source: pkg:src/components/MAvatar.vue:2-8)

<a id="pagination-pages"></a>
## Pagination with page numbers

`MPagination` shows only previous and next with a range ("1–10 of 25"), no page number list. Workaround: a custom bar built on `MButtonGroup` or `MSegmentedButton`. (source: pkg:src/components/MPagination.vue:13-20)

<a id="polish-locale"></a>
## No Polish locale

Built-in locales in the package: `es`, `fr`, `pt`, `de`, `ja`, `zh`, `ko` and the right-to-left `ar` (English is the default). Polish is absent: pass a custom `Partial<M3Locale>` object to `createM3UI({ locale })` in Vue or `m3ui: { locale }` in Nuxt (the type has 768 keys; see `get_setup` (topic "locale-keys") and recipe `recipes/polish-locale`). (source: pkg:src/locales/index.ts:1-8; pkg:src/composables/useLocale.ts:1749-1758)

In Nuxt the language cannot be switched to Polish while the app runs: the module option is serialized at build time, `'auto'` maps only to the eight presets and the injection key `M3_LOCALE_KEY` is not exported. Plain Vue can pass a ref to `createM3UI({ locale })`. (source: nuxt:dist/runtime/plugin.js:36-40; pkg:src/composables/useLocale.ts:1734)

<a id="toast-details"></a>
## Notifications: title and body, limit, stack

`useToast` accepts a single `message` string with no `title` + `description` pair and no built-in limit on simultaneously visible notifications; `position` is shared across the whole application. Workaround: a custom helper that combines title/body and limits the number of active toasts via `dismiss`. (source: pkg:src/composables/useToast.ts:4-20)

<a id="overlay-programmatic"></a>
## Programmatically opened dialogs

`MConfirmDialog` is a `v-model`-driven component with an `@confirm` event and no promise-based manager. Workaround: a single host (`ConfirmHost`) in the application layout plus a singleton `useConfirm()` composable returning `Promise<boolean>`. (source: pkg:src/components/MConfirmDialog.vue:1-60)

<a id="shortcuts-sequences"></a>
## Key sequences

`MHotkeys` handles key combinations (`mod+k`, `shift+/`) while skipping text fields for single-character keys, but does not support two-key sequences (`g` then `n`). Workaround: use single combinations or a small state machine on `keydown` for sequences. (source: pkg:src/components/MHotkeys.vue:47-84)

<a id="scoped-theme"></a>
## Theme scoped to part of the app

M3UI defines one global CSS token set (plus `MScheme` for subtree colors). Dense admin-panel variants are most easily done with a utility class on the container that overrides size/radius variables, or with thin component wrappers in the application.

<a id="choice-cards"></a>
## Choice cards, descriptions and selection groups

`MRadioGroup` accepts options `{ label, value, disabled }` without a description; `MCheckbox` and `MSwitch` have no `description` prop (`MCheckbox`'s default slot replaces the label text, so markup with a second line can go there; `MSwitch` has no slot). (source: pkg:src/components/MCheckbox.vue:191) Workaround: individual `MRadio` / `MCheckbox` inside a clickable `MCard variant="outlined"` or `MList` with `selectable` and the description in `MListItem`. (source: pkg:src/components/MRadioGroup.vue:13-17)

<a id="resizable-sidebar"></a>
## Resizable side panel

`MAppLayout` and `MNavigationDrawer` support a collapsed state (`collapsed`, `width`) but not mouse-drag resizing of the sidebar. Free drag-to-split is provided by `MSplitter` for two adjacent panels. Since 1.10.0 `MListDetail` and `MSupportingPane` can also be resized with a drag handle (`resizable`, settling to `anchors`), but that resizes their list or supporting pane, not an app-level sidebar. (source: pkg:src/components/MAppLayout.vue:1-30; pkg:src/components/MListDetail.vue:39-44)

<a id="link-component"></a>
## Link component

There is no standalone `MLink` component (routing via the `to` prop works on buttons, list items and menus); for inline text links use `<RouterLink>` (Vue Router) or `<NuxtLink>` (Nuxt) with your own typography classes. (source: pkg:src/components/MButton.vue:73)

<a id="color-mode-resolved"></a>
## Resolved color mode

`useTheme()` (in Nuxt: `useM3Theme()`) exposes `theme` (`'light' | 'dark' | 'system'`) and `cycle()`, and applies the resolved theme as the `dark` class on `<html>`. When JavaScript needs to resolve `'system'`, check `document.documentElement.classList.contains('dark')` after mount or use `matchMedia('(prefers-color-scheme: dark)')`. (source: pkg:src/composables/useTheme.ts:21-30)

<a id="app-config-icons"></a>
## Global icon and loading-indicator configuration

There is no global icon-name mapping object like `app.config.ts`: theming relies on CSS variables and `useColorPalette()`, and the loading indicator is `MSpinner` or `MLoadingIndicator`. (inferred from source: pkg:src/plugin.ts:139-156)

## Minor differences

- `MTextField` accepts `string | number` as `modelValue` but always emits strings (`type="number"` still gives a string); for numbers use `MNumberField` (`number | null`), for dates and times `MDatePicker` / `MTimePicker`. (source: pkg:src/components/MTextField.vue:26; pkg:src/components/MTextField.vue:87)
- `MTabs` has an underline; for segmented tab-like controls use `MSegmentedButton` or filter chips.
- `MTooltip` in the `rich` variant supports rich content with `MKbd`; on touch it opens on long-press (or is not required at all when labels are explicit).
- `MChart` is built on `chart.js` and `vue-chartjs`.

# Gaps against M3 and M3 Expressive guidelines

The following entries are flagged by the guideline cards in `foundations/` and `expressive/` (the `gap` field). They cover mechanisms the library does not implement, or implements only partially, in version 1.10.2.

<a id="app-motion-scheme"></a>
## Application-wide motion scheme

M3 Expressive recommends choosing one motion scheme (expressive with springs, or standard and calmer) for the whole product. M3UI exports ready-made spring parameters (`motionSprings.standard` and `motionSprings.expressive`, each for spatial motion and effects), but every component picks its own set; there is no option in `createM3UI` or the Nuxt module to switch the scheme globally. Workaround: in custom components use `useSpring` and `motionSprings` from one application-level constant. (source: pkg:src/composables/motion.ts:14-20)

<a id="reduced-motion-springs"></a>
## Reduced motion (prefers-reduced-motion)

Support for the "reduce motion" setting is partial: a `prefersReducedMotion` helper exists in the spring animations and rules are present in `theme.css`, and several components (`MTabs`, `MProgressBar`, `MSpinner`, `MLoadingIndicator`, `MListDetail`) have their own rules. There is no single global option to enforce reduced motion independently of the OS setting; manually test screens with animations (e.g. confetti, shape morphing) with `prefers-reduced-motion` enabled. (source: pkg:src/composables/_springAnimation.ts:73-74; pkg:src/styles/theme.css:485)

<a id="brand-typeface-token"></a>
## Separate brand typeface for headings

M3 allows a brand typeface for display and headline styles while keeping a plain typeface for title, body and label. M3UI has one text token (`--font-sans`, Roboto by default) and one for code (`--font-mono`). Workaround: override `--font-sans`, or apply a separate heading-font class to `MText` / `MTopAppBar`. (source: pkg:README.md:62-75)

<a id="mtext-emphasized-variant"></a>
## Emphasized variants in MText

The `*-emphasized` tokens exist as classes (`text-title-large-emphasized` and the other 14), but `MText` accepts only the 15 base variants (`display-large` through `label-small`) and a `weight` prop. Workaround: use the token class directly on an HTML element, or `MText` with `weight="bold"` / `"medium"`. (source: pkg:src/components/MText.vue:9-14)

<a id="dialog-focus-management"></a>
## Focus management in modals

`MDialog` (in both the centred and the `fullscreen` variants) sets `role="dialog"` and `aria-modal="true"` on its surface, names it with `aria-labelledby` pointing at the title (`aria-label` taken from `title` when `bare`), closes on Escape (top-most dialog only, through the escape stack), locks page scrolling, shows a scrim and teleports to `body`. Consumer `class`, `style` and attributes go to the surface (`inheritAttrs: false`). The template and script contain no `focus()` call, no `autofocus`, no `tabindex` on the surface, no focus trap and no `inert` on the page behind: focus is not moved into the dialog when it opens, Tab can leave it, and focus is not returned to the trigger on close. (inferred from source: pkg:src/components/MDialog.vue:70-71; pkg:src/components/MDialog.vue:106-110; pkg:src/components/MDialog.vue:142-160; pkg:src/components/MDialog.vue:231-240) Workaround: after opening, move focus to the first field (`nextTick` + `focus()`; `MTextField` exposes `focus()`), and restore it to the opening element on close.

<a id="focus-ring-variants"></a>
## Focus indicator

The `v-focus-ring` directive draws a 3 px outline in `secondary` color on keyboard focus, with options `inset`, `within`, `color` and `disabled`; 59 component files in the library use their own `focus-visible` rules, so the outline appearance may differ. Workaround: apply `v-focus-ring` on custom interactive elements, and unify the color with `--m3-focus-ring-color`. (source: pkg:src/styles/theme.css:445-453)

<a id="icon-button-width"></a>
## Icon button width

M3 Expressive defines narrow, default and wide icon buttons. `MIconButton` has five sizes (32, 40, 56, 96 and 136 px) and a shape, but always keeps equal height and width. Workaround: use `MButton` with only an icon (`icon` prop) and width classes when a wider icon button is needed. (source: pkg:src/components/MIconButton.vue:108-111)

<a id="touch-target-48"></a>
## 48 px touch target

M3 requires a minimum touch target of 48 px. The `xs` (32 px) and `sm` (40 px) buttons are smaller and do not add invisible padding. Workaround: use `size="md"` for primary touch actions or add `min-h-12 min-w-12` (or `min-h-11 min-w-11` for compact UI); see also [Touch targets and sizes](#touch-targets). (source: pkg:src/components/MButton.vue:41-44)

<a id="locale-pl-and-plurals"></a>
## Polish locale and pluralisation

Beyond the missing built-in `pl` preset (see [No Polish locale](#polish-locale)), text templates use simple `{count}`, `{from}`, `{to}`, `{total}`, `{page}`, `{pages}` variables without plural rules. Workaround: in a Polish locale use neutral labels without inflection ("Orders: 5", "Page 2 of 4") and a custom plural function for application-level strings. (inferred from source: pkg:src/composables/useLocale.ts:213-215)

<a id="micon-axes"></a>
## Icon font axes

The Material Symbols variable font has weight, fill, grade and optical-size axes. `MIcon` exposes only `size`, `filled`, `label` (accessible name) and `mirror` (right-to-left flip); weight, grade and optical size are not props. Workaround: set `font-variation-settings` on a custom CSS class or extend the `.material-symbols-outlined` rule. (source: pkg:src/components/MIcon.vue:14-25)

<a id="state-layer-opacity-drift"></a>
## State layer opacity consistency

The `v-state-layer` directive applies the standard M3 opacities (hover 8%, focus 10%, press 10%, drag 16%; the pressed layer was 12% before 1.10.0), while individual library components sometimes use different modifiers (`/4`, `/8`, `/12`, `/20`). Use `v-state-layer` on custom interactive elements. (source: pkg:src/styles/theme.css:426-441)

<a id="static-color-harmonization"></a>
## Static colors are not harmonized to the palette

In M3UI the `success` extension is not generated from a seed (`generateScheme`) nor harmonized with the palette; the `warning` role is absent (see [No warning color role](#warning-color)). Define custom status colors in CSS and verify their contrast in both light and dark mode. (source: pkg:src/styles/theme.css:55-58)

<a id="ssr-first-render-values"></a>
## Values that differ between server and first client render

Found while re-reading the composables against 1.10.2; each is a hydration or flash risk in Nuxt, none is fixed by the module:

- `useDevice().isMobile` is `false` on the server and until `onMounted`, and ignores `initialState`; a phone gets desktop markup first. Use `useWindowSizeClass()` (fed by the viewport cookie) instead. (source: pkg:src/composables/useDevice.ts:5-19)
- `useThemeTokens()` returns empty strings on the server but reads `getComputedStyle` in the browser during setup, so anything rendered from it into HTML mismatches on hydration; use it only in client-only output. (source: pkg:src/composables/useThemeTokens.ts:59-64)
- `useToast().show()` and `useNotification().show()` called on the server push into a module-level list shared by every request and start a timer; the host app is created only in the browser. Call them from client code. (source: pkg:src/composables/useToast.ts:23-37; pkg:src/composables/useToast.ts:58-81)
- `useWindowSizeClass()` on a first visit without a viewport cookie renders `compact` (0 x 0) on the server. (source: pkg:src/composables/useWindowSizeClass.ts:53-59)
- `locale: 'ar'` does not set the page direction; without the module's `dir: 'rtl'` the server renders left to right. (source: pkg:src/locales/ar.ts:4-6; pkg:src/plugin.ts:99-106)
- The Nuxt module's `themeScript` receives no `seed`: a seed-generated palette appears only after the app loads on a first visit. (source: nuxt:dist/runtime/plugin.js:41-49)
