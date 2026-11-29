# Gaps and limitations of `@m3ui-vue/m3ui-vue` 1.6.0

What `@m3ui-vue/m3ui-vue` 1.6.0 (and `@m3ui-vue/nuxt` 0.5.0) does not provide directly, or implements differently from common Vue 3 / Nuxt and Material Design 3 expectations — with verified workarounds. Gaps are derived from the package source code.

## Most important practical limitations

1. [Text field attributes](#input-attributes): `inputmode`, `enterkeyhint`, `maxlength`, `pattern`, `aria-label` land on the outer `div` instead of the `<input>`.
2. [No warning color role](#warning-color): the theme has no `warning` role (`MAlert` type `warning` uses `tertiary-container`).
3. [Form validation](#form-validation): no built-in form container / field wrapper connecting schemas (e.g. Zod) to multiple controls.
4. [Table with controlled state](#table-controlled-state): `MDataTable` keeps sorting, column visibility and row expansion state internally — no full `v-model:*`.
5. [Touch targets and sizes](#touch-targets): buttons come in 32, 40, 56 px steps (`sm` = 40 px < 44/48 px).
6. [Icon font](#icon-font): Material Symbols loads from Google Fonts by default; offline or strict CSP requires self-hosting (`material-symbols`).

<a id="input-attributes"></a>
## Text field attributes do not reach the input

`MTextField` consists of an outer `div` and an inner `<input>` (or `<textarea>`). Attributes passed at usage time (`inputmode`, `enterkeyhint`, `autocapitalize`, `autocorrect`, `spellcheck`, `pattern`, `min`, `max`, `step`, `maxlength`, `aria-label`) land on the outer `div` because the component does not disable `inheritAttrs` or split them. Only `type`, `autocomplete`, `disabled`, `required` and the value reach the `<input>`. There is also no `placeholder` prop: the component holds a single space inside for the floating label, and `label` is required. `MNumberField` has the same layout (`min`, `max` and `step` are props; other attributes do not pass through). (source: pkg:src/components/MTextField.vue:165-205)

Workaround: the field exposes `inputEl` (the `<input>` or `<textarea>` element), so attributes can be set after mount (`onMounted` + `watch` on `inputEl`) in a thin application wrapper that forwards `inputmode`, `enterkeyhint`, `maxlength` and `aria-label` to `inputEl`. Length limits should also be enforced in validation. (inferred from source: pkg:src/components/MTextField.vue:150-165)

<a id="warning-color"></a>
<a id="warning-color-role"></a>
## No warning color role

The theme has roles `primary`, `secondary`, `tertiary`, `error`, `success` and surfaces; `warning` is absent. `MAlert` of type `warning` uses the `tertiary-container` role, so it is not amber on most palettes. `MSnackbar` has a warning hardcoded in hex values. `MChip` accepts tones `neutral`, `primary`, `success`, `error`, `tertiary` and `secondary`; a custom color is produced by appending an alpha channel to the string (`tone` + `22`), so it must be a literal CSS color — `var(--x)` breaks the background. `MButton` accepts any CSS color string but only overrides `--color-primary` on that button instance. (source: pkg:src/components/MAlert.vue:45-50; pkg:src/components/MSnackbar.vue:70-77; pkg:src/components/MChip.vue:69-75; pkg:src/components/MButton.vue:79-87)

Workaround: define custom tokens `--color-warning`, `--color-on-warning`, `--color-warning-container`, `--color-on-warning-container` in the main CSS file (inside `@theme`, with `.dark` overrides) so that `bg-warning-container` and `text-on-warning-container` utility classes work.

<a id="form-validation"></a>
## Form validation

Each text field has its own `label`, `hint`, `error` (flag) and `errorLabel` (message), but the library provides no form container connecting schema-based validation (e.g. Zod/Valibot) to multiple fields; `MCheckbox`, `MSwitch` and `MRadioGroup` have neither `error` nor `hint`. (inferred from source: pkg:src/components/MTextField.vue:165-168)

Workaround: a custom composable (e.g. `useFormErrors`) that runs the schema's `safeParse`, collects the first message per field and returns `{ error, errorLabel }`, wired up through a native `<form>` and `MButton type="submit"`. See recipe `recipes/form-validation`.

<a id="table-controlled-state"></a>
## Table without controlled state and without cell renderers

`MTable` and `MDataTable` accept columns `{ key, label, sortable, width, align }` and data as plain objects. Missing: `v-model:sorting` (sorting is internal or server-side via a `fetch` event), `v-model:column-visibility` (the column menu is built in via `columnToggle` with no external persistence), `v-model:expanded` (expansion is internal), row classes, cell render functions (instead of `cell-<key>` slots), a row-id function (only a field-name string `rowKey`), and a table caption. Row selection works via a `v-model` array of rows. (source: pkg:src/components/MDataTable.vue:549; pkg:src/components/MTable.vue:420)

The `TableColumn` type (from `MTable`) is not exported from the main entry point — `DataTableColumn` is. (source: pkg:src/index.ts:306)

Workaround: for tables that require persisting state (cookies/localStorage/URL) use `MDataTable` in `serverSide` mode with a `@fetch` handler and controlled column visibility (`hidden` on the column definition), or use `MVirtualTable` / a custom table based on `MTable`.

<a id="touch-targets"></a>
## Touch targets and control sizes

Button sizes are `xs` 32 px, `sm` 40 px, `md` 56 px, `lg` 96 px and `xl` 136 px (same for `MIconButton`); the default `sm` is 40 px, below the 44–48 px minimum recommended for touch interfaces. Text fields are fixed at 56 px (`h-14`) with no compact size for dense filter bars. `MSelect`, `MCheckbox`, `MSwitch` and `MRadioGroup` have no `size` prop. (source: pkg:src/components/MButton.vue:39-45; pkg:src/components/MIconButton.vue:108-111; pkg:src/components/MTextField.vue:96)

Workaround: use `size="md"` for primary mobile/touch actions; for compact actions add at least `min-h-11` (44 px) or a custom styling wrapper in the application.

<a id="icon-font"></a>
## Icon font and CSP

Material Symbols is a font: the library ships the CSS rule but not the font file. By default it loads from Google Fonts; offline mode or a CSP that blocks `fonts.gstatic.com` requires self-hosting the `material-symbols` package and `@import 'material-symbols/outlined.css'`. An unknown icon name renders as plain text. (source: pkg:README.md:36-60)

Workaround: self-host the font (`material-symbols` package or a font module), ideally with trimmed axes (`wght`, `FILL`) for a smaller bundle.

<a id="avatar-image"></a>
## Avatar with a photo

`MAvatar` renders only initials (from `name`) or a `fallback`; it has no `src`, `alt` or icon slot. Workaround: a round container with `MIcon` for icons, or a plain `<img>` inside an avatar class for photos. (source: pkg:src/components/MAvatar.vue:2-8)

<a id="avatar-group"></a>
## Avatar group

No built-in overlapping avatar group with a `max` limit and a `+N` counter. Workaround: `MStack` in a row with negative spacing and a custom trailing counter.

<a id="collapsible"></a>
## Collapsible block without a header

`MExpansionPanel` requires its own header (`title`). Workaround: a custom trigger button with `aria-expanded` plus `v-if` + `<Transition>` (or `MTransition`). (source: pkg:src/components/MExpansionPanel.vue:2-20)

<a id="pagination-pages"></a>
## Pagination with page numbers

`MPagination` shows only previous and next with a range ("1–10 of 25"), no page number list. Workaround: a custom bar built on `MButtonGroup` or `MSegmentedButton`. (source: pkg:src/components/MPagination.vue:13-20)

<a id="polish-locale"></a>
## No Polish locale

Built-in locales in the package: `es`, `fr`, `pt`, `de`, `ja`, `zh`, `ko` (English is the default). Polish is absent: pass a custom `Partial<M3Locale>` object to `createM3UI({ locale })` in Vue or `m3ui: { locale }` in Nuxt (the type has 545 keys; see `get_locale_keys` and recipe `recipes/polish-locale`). (source: pkg:src/composables/useLocale.ts:1213-1222)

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

`MRadioGroup` accepts options `{ label, value, disabled }` without a description; `MCheckbox` and `MSwitch` have no `description` prop. Workaround: individual `MRadio` / `MCheckbox` inside a clickable `MCard variant="outlined"` or `MList` with `selectable` and the description in `MListItem`. (source: pkg:src/components/MRadioGroup.vue:9-20)

<a id="resizable-sidebar"></a>
## Resizable side panel

`MAppLayout` and `MNavigationDrawer` support a collapsed state (`collapsed`, `width`) but not mouse-drag resizing of the sidebar. Drag-to-split is provided by `MSplitter` for two adjacent panels. (source: pkg:src/components/MAppLayout.vue:1-30)

<a id="link-component"></a>
## Link component

There is no standalone `MLink` component (routing via the `to` prop works on buttons, list items and menus); for inline text links use `<RouterLink>` (Vue Router) or `<NuxtLink>` (Nuxt) with your own typography classes. (source: pkg:src/components/MButton.vue:73)

<a id="color-mode-resolved"></a>
## Resolved color mode

`useTheme()` (in Nuxt: `useM3Theme()`) exposes `theme` (`'light' | 'dark' | 'system'`) and `cycle()`, and applies the resolved theme as the `dark` class on `<html>`. When JavaScript needs to resolve `'system'`, check `document.documentElement.classList.contains('dark')` after mount or use `matchMedia('(prefers-color-scheme: dark)')`. (source: pkg:src/composables/useTheme.ts:21-30)

<a id="app-config-icons"></a>
## Global icon and loading-indicator configuration

There is no global icon-name mapping object like `app.config.ts`: theming relies on CSS variables and `useColorPalette()`, and the loading indicator is `MSpinner` or `MLoadingIndicator`. (inferred from source: pkg:src/plugin.ts:124-140)

## Minor differences

- `MTextField` always works with strings; for numbers use `MNumberField`, for dates and times `MDatePicker` / `MTimePicker`.
- `MTabs` has an underline; for segmented tab-like controls use `MSegmentedButton` or filter chips.
- `MTooltip` in the `rich` variant supports rich content with `MKbd`; on touch it opens on long-press (or is not required at all when labels are explicit).
- `MChart` is built on `chart.js` and `vue-chartjs`.

# Gaps against M3 and M3 Expressive guidelines

The following entries are flagged by the guideline cards in `foundations/` and `expressive/` (the `gap` field). They cover mechanisms the library does not implement, or implements only partially, in version 1.6.0.

<a id="app-motion-scheme"></a>
## Application-wide motion scheme

M3 Expressive recommends choosing one motion scheme (expressive with springs, or standard and calmer) for the whole product. M3UI exports ready-made spring parameters (`motionSprings.standard` and `motionSprings.expressive`, each for spatial motion and effects), but every component picks its own set; there is no option in `createM3UI` or the Nuxt module to switch the scheme globally. Workaround: in custom components use `useSpring` and `motionSprings` from one application-level constant. (source: pkg:src/composables/motion.ts:14-20)

<a id="reduced-motion-springs"></a>
## Reduced motion (prefers-reduced-motion)

Support for the "reduce motion" setting is partial: a `prefersReducedMotion` helper exists in the spring animations and rules are present in `theme.css`, and several components (`MTabs`, `MProgressBar`, `MSpinner`, `MLoadingIndicator`, `MListDetail`) have their own rules. There is no single global option to enforce reduced motion independently of the OS setting; manually test screens with animations (e.g. confetti, shape morphing) with `prefers-reduced-motion` enabled. (source: pkg:src/composables/_springAnimation.ts:73-74; pkg:src/styles/theme.css:432)

<a id="brand-typeface-token"></a>
## Separate brand typeface for headings

M3 allows a brand typeface for display and headline styles while keeping a plain typeface for title, body and label. M3UI has one text token (`--font-sans`, Roboto by default) and one for code (`--font-mono`). Workaround: override `--font-sans`, or apply a separate heading-font class to `MText` / `MTopAppBar`. (source: pkg:README.md:62-75)

<a id="mtext-emphasized-variant"></a>
## Emphasized variants in MText

The `*-emphasized` tokens exist as classes (`text-title-large-emphasized` and the other 14), but `MText` accepts only the 15 base variants (`display-large` through `label-small`) and a `weight` prop. Workaround: use the token class directly on an HTML element, or `MText` with `weight="bold"` / `"medium"`. (source: pkg:src/components/MText.vue:9-14)

<a id="dialog-focus-management"></a>
## Focus management in modals

`MDialog` sets `role="dialog"`, `aria-modal`, closes on Escape (top-most dialog only), locks scrolling and shows a scrim, but the source does not show automatic focus transfer into the dialog, a focus trap or focus restoration to the trigger. (inferred from source: pkg:src/components/MDialog.vue:156-157) Workaround: after opening, move focus to the first element or the title (`nextTick` + `focus()`), and restore it to the opening element on close.

<a id="focus-ring-variants"></a>
## Focus indicator

The `v-focus-ring` directive draws a 3 px outline in `secondary` color on keyboard focus, with options `inset`, `within`, `color` and `disabled`; 59 component files in the library use their own `focus-visible` rules, so the outline appearance may differ. Workaround: apply `v-focus-ring` on custom interactive elements, and unify the color with `--m3-focus-ring-color`. (source: pkg:src/styles/theme.css:392-400)

<a id="icon-button-width"></a>
## Icon button width

M3 Expressive defines narrow, default and wide icon buttons. `MIconButton` has five sizes (32, 40, 56, 96 and 136 px) and a shape, but always keeps equal height and width. Workaround: use `MButton` with only an icon (`icon` prop) and width classes when a wider icon button is needed. (source: pkg:src/components/MIconButton.vue:108-111)

<a id="touch-target-48"></a>
## 48 px touch target

M3 requires a minimum touch target of 48 px. The `xs` (32 px) and `sm` (40 px) buttons are smaller and do not add invisible padding. Workaround: use `size="md"` for primary touch actions or add `min-h-12 min-w-12` (or `min-h-11 min-w-11` for compact UI); see also [Touch targets and sizes](#touch-targets). (source: pkg:src/components/MButton.vue:39-45)

<a id="locale-pl-and-plurals"></a>
## Polish locale and pluralisation

Beyond the missing built-in `pl` preset (see [No Polish locale](#polish-locale)), text templates use simple `{count}`, `{from}`, `{to}`, `{total}`, `{page}`, `{pages}` variables without plural rules. Workaround: in a Polish locale use neutral labels without inflection ("Orders: 5", "Page 2 of 4") and a custom plural function for application-level strings. (inferred from source: pkg:src/composables/useLocale.ts:213-215)

<a id="rtl-coverage"></a>
## Right-to-left

RTL layout mirroring is implemented in only some components (including `MListDetail`, `MRating`, `MCarousel`, `MGantt`, `MScrollable`, `MSwipeToDismiss`); there is no global direction switch in `createM3UI`. (inferred from source: pkg:src/components/MListDetail.vue:1-40)

<a id="micon-axes"></a>
## Icon font axes

The Material Symbols variable font has weight, fill, grade and optical-size axes. `MIcon` exposes only `size` and `filled`. Workaround: set `font-variation-settings` on a custom CSS class or extend the `.material-symbols-outlined` rule. (source: pkg:src/components/MIcon.vue:1-20)

<a id="state-layer-opacity-drift"></a>
## State layer opacity consistency

The `v-state-layer` directive applies the standard M3 opacities (hover 8%, focus/press 10%, drag 16%), while individual library components sometimes use different modifiers (`/4`, `/8`, `/12`, `/20`). Use `v-state-layer` on custom interactive elements. (source: pkg:src/styles/theme.css:375-390)

<a id="static-color-harmonization"></a>
## Static colors are not harmonized to the palette

In M3UI the `success` extension is not generated from a seed (`generateScheme`) nor harmonized with the palette; the `warning` role is absent (see [No warning color role](#warning-color)). Define custom status colors in CSS and verify their contrast in both light and dark mode. (source: pkg:src/styles/theme.css:49-52)
