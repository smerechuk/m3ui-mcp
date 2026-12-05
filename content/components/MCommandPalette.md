---
name: MCommandPalette
category: advanced
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCommandPalette }
related: [MSpotlightSearch, MSearchBar, MHotkeys, MKbd, MDialog]
keywords: [command palette, quick actions, keyboard shortcut, cmd k, ctrl k, commands]
sources:
  - "pkg:src/components/MCommandPalette.vue:1-240"
  - "pkg:src/composables/_useScrollLock.ts:1-41"
  - "pkg:src/composables/_useEscapeStack.ts:1-35"
  - "pkg:src/composables/useLocale.ts:9"
  - "pkg:src/composables/useLocale.ts:134-138"
  - "pkg:src/composables/useLocale.ts:670"
  - "pkg:src/composables/useLocale.ts:770-774"
  - "pkg:src/__tests__/ssr.test.ts:54-82"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:58-62"
  - "lib@ed784d6:CHANGELOG.md:564"
  - "lib@ed784d6:CHANGELOG.md:648"
  - "lib@ed784d6:CHANGELOG.md:817"
  - "lib@ed784d6:CHANGELOG.md:947"
  - "lib@ed784d6:CHANGELOG.md:1021"
  - "lib@ed784d6:CHANGELOG.md:1114"
  - "docs@a6729cf:src/pages/components/advanced/MCommandPalette.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MCommandPalette` is a teleported modal overlay (`v-model`) for executing grouped `CommandItem` actions using substring filtering, arrow-key/Enter navigation, Escape dismissal, and a global `Cmd/Ctrl+<hotkey>` toggle (`k` by default) (source: pkg:src/components/MCommandPalette.vue:19-56; pkg:src/components/MCommandPalette.vue:62-151). Not an M3 spec component.

## Usage

### When to use

- Global application action launcher (`Cmd/Ctrl+K`) for jumping between views, running commands, or toggling settings (source: pkg:src/components/MCommandPalette.vue:29-51; pkg:src/components/MCommandPalette.vue:118-128).
- Static or reactive client-side list of discrete commands with optional `icon`, `group`, `shortcut` hint, and an item selection callback (source: pkg:src/components/MCommandPalette.vue:19-27).

### When not to use

- Async, debounced, or server-backed search where results are fetched externally: use `MSpotlightSearch`.
- Inline page/header search box without a modal backdrop: use `MSearchBar` or `MSearchField`.
- General global hotkeys without a palette UI: use `MHotkeys`.

## Anatomy and variants

- Teleported to `body` inside `<Transition name="m3-cmd" appear>`, rendering a `fixed inset-0 z-50 bg-scrim/32 pt-[15vh]` backdrop over `MWindow` (`z-10`) (source: pkg:src/components/MCommandPalette.vue:151-157; lib@ed784d6:CHANGELOG.md:1021; lib@ed784d6:CHANGELOG.md:1114).
- Dialog card (`max-w-lg rounded-xl bg-surface-container-high shadow-elevation-3`):
  - Search header: `search` `MIcon`, `<input type="text">`, and an `ESC` `<kbd>` badge (source: pkg:src/components/MCommandPalette.vue:158-173).
  - Scrollable results list (`max-h-80`): uppercase group headings (`item.group`) and full-width `<button>` rows with optional `MIcon`, `label`, and `shortcut` `<kbd>` badge, or centered `noResultsText` (source: pkg:src/components/MCommandPalette.vue:176-203).
  - Footer hint bar showing keyboard legends for `navigateHint` (`↑↓`), `selectHint` (`↵`), and `closeHint` (`esc`) (source: pkg:src/components/MCommandPalette.vue:206-216).
- No slots and no exposed members (source: pkg:dist/api.json).

## Behavior

- **Substring filtering**: filters out `disabled: true` items and matches `query` case-insensitively (`includes`) against `item.label` or `item.group`; there is no fuzzy matching (source: pkg:src/components/MCommandPalette.vue:62-68).
- **Grouping**: groups filtered items by `item.group ?? ''` in first-seen `Map` insertion order; flat arrow-key indexing operates over `filtered`, so visual group order should match `items` order (source: pkg:src/components/MCommandPalette.vue:70-78; pkg:src/components/MCommandPalette.vue:178-191).
- **Keyboard & pointer interaction**: `ArrowDown` / `ArrowUp` wrap modulo `filtered.length` and call `scrollIntoView({ block: 'nearest' })` on `[data-cmd-active="true"]`; `Enter` or clicking an item emits `select` with the `CommandItem`, invokes `item.onSelect?.()`, clears the search query, resets the active index, and emits `update:modelValue` `false` (source: pkg:src/components/MCommandPalette.vue:84-116; pkg:src/components/MCommandPalette.vue:189-190).
- **Global shortcut**: listens on `document` `keydown` for `(e.metaKey || e.ctrlKey) && e.key === props.hotkey`. Checks `e.defaultPrevented` first and calls `e.preventDefault()`, so when multiple instances are mounted only the first listener claims the keystroke (source: pkg:src/components/MCommandPalette.vue:118-128; lib@ed784d6:CHANGELOG.md:947).
- **Scroll lock & Escape stack**: shares the library's reference-counted `_useScrollLock` and `_useEscapeStack` while `modelValue` is true, so pressing `Escape` closes only the topmost overlay and clicking the backdrop (`@click.self`) closes the palette. Since 1.11.0 a focus trap keeps Tab inside the box while open and returns focus to the opener on close (source: pkg:src/components/MCommandPalette.vue:137-142; pkg:src/components/MCommandPalette.vue:156; pkg:src/composables/_useScrollLock.ts:1-41; pkg:src/composables/_useEscapeStack.ts:1-35).
- **Auto-focus**: focuses the search `<input>` on the next DOM tick whenever `modelValue` becomes `true`; since 1.11.0 the shared focus trap also keeps Tab inside the box and returns focus to the opener on close (source: pkg:src/components/MCommandPalette.vue:130-140).

## Styling

- Uses `bg-scrim/32`, `bg-surface-container-high`, `bg-surface-container`, `border-outline-variant`, `bg-primary/12 text-primary` for the active item, `hover:bg-on-surface/4`, and `shadow-elevation-3` (source: pkg:src/components/MCommandPalette.vue:155-216).
- Scoped transition `.m3-cmd-*` fades the backdrop (`150ms ease`) and scales/translates `.cmd-box` (`scale(0.95) translateY(-10px)`) (source: pkg:src/components/MCommandPalette.vue:223-240).
- Because the root uses `<Teleport to="body">`, fallthrough attributes apply to the teleported backdrop `<div>` (inferred from source: pkg:src/components/MCommandPalette.vue:151-157).

## Accessibility

- Results are native `<button type="button">` elements. Since 1.11.0 the box is `role="dialog"` with `aria-modal="true"` and `aria-label` (the `placeholder`, else the locale `search`), but the input and list still do not use `role="combobox"` / `role="listbox"` / `aria-activedescendant`, so arrow-key highlighting is not announced (source: pkg:src/components/MCommandPalette.vue:158-198).
- All user-visible strings (`placeholder`, `noResultsText`, `navigateHint`, `selectHint`, `closeHint`) fall back to `useLocale()` keys `searchCommand`, `noResults`, `navigateHint`, `selectHint`, and `closeHint` (source: pkg:src/components/MCommandPalette.vue:166-215; pkg:src/composables/useLocale.ts:670; pkg:src/composables/useLocale.ts:770-774).

## SSR / Nuxt

- Renders cleanly on SSR even when mounted open (`ssr.test.ts` explicitly tests `MCommandPalette` with `modelValue: true` under Node without `window`/`document`), because `_useScrollLock` and `_useEscapeStack` guard `typeof document === 'undefined'` and global `keydown` attaches only in the mount hook (source: pkg:src/__tests__/ssr.test.ts:54-82; pkg:src/components/MCommandPalette.vue:146; pkg:src/composables/_useScrollLock.ts:33; pkg:src/composables/_useEscapeStack.ts:23).
- Auto-imported in Nuxt as `<MCommandPalette>` (source: nuxt:dist/module.mjs:58-62).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MCommandPalette } from '@m3ui-vue/m3ui-vue'

type CommandItem = InstanceType<typeof MCommandPalette>['$props']['items'][number]

const open = ref(false)
const items: CommandItem[] = [
  { id: 'new', label: 'New order', onSelect: () => console.log('New order') },
  { id: 'print', label: 'Print label', onSelect: () => console.log('Print label') },
]
</script>

<template>
  <MButton @click="open = true">Commands (Ctrl+K)</MButton>
  <MCommandPalette v-model="open" :items="items" />
</template>
```

### Typical: grouped commands, icons, shortcuts, and @select

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MCommandPalette } from '@m3ui-vue/m3ui-vue'

type CommandItem = InstanceType<typeof MCommandPalette>['$props']['items'][number]

const open = ref(false)
const lastCommand = ref('')

const commands: CommandItem[] = [
  { id: 'pick', label: 'Start picking wave', group: 'Warehouse', icon: 'qr_code_scanner', shortcut: 'P' },
  { id: 'pack', label: 'Open packing station', group: 'Warehouse', icon: 'inventory_2', shortcut: 'K' },
  { id: 'users', label: 'Manage operators', group: 'Settings', icon: 'group' },
  { id: 'export', label: 'Export audit log', group: 'Settings', icon: 'download', disabled: true },
]

function onSelect(item: CommandItem) {
  lastCommand.value = item.label
}
</script>

<template>
  <div class="flex items-center gap-3">
    <MButton variant="tonal" icon="terminal" @click="open = true">Open palette</MButton>
    <span v-if="lastCommand" class="text-body-medium text-on-surface-variant">Last: {{ lastCommand }}</span>
    <MCommandPalette
      v-model="open"
      :items="commands"
      placeholder="Search commands..."
      @select="onSelect"
    />
  </div>
</template>
```

### Advanced: quick switcher with custom hotkey in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = ref(false)
const darkMode = ref(false)

const items = computed(() => [
  {
    id: 'orders',
    label: 'Przejdź do zamówień',
    group: 'Nawigacja',
    icon: 'list_alt',
    shortcut: 'G O',
    onSelect: () => console.log('/orders'),
  },
  {
    id: 'baskets',
    label: 'Podgląd koszyków',
    group: 'Nawigacja',
    icon: 'shopping_basket',
    onSelect: () => console.log('/baskets'),
  },
  {
    id: 'theme',
    label: darkMode.value ? 'Przełącz na tryb jasny' : 'Przełącz na tryb ciemny',
    group: 'Wygląd',
    icon: 'contrast',
    onSelect: () => {
      darkMode.value = !darkMode.value
    },
  },
])
</script>

<template>
  <MCommandPalette
    v-model="open"
    :items="items"
    hotkey="p"
    placeholder="Wpisz polecenie..."
    no-results-text="Brak pasujących poleceń"
    navigate-hint="nawigacja"
    select-hint="wybierz"
    close-hint="zamknij"
  />
</template>
```

## Pitfalls

- `items` and `modelValue` are both required with no defaults (`v-model` boolean and `CommandItem[]`) (source: pkg:src/components/MCommandPalette.vue:31-34; pkg:dist/api.json).
- `hotkey` is compared case-sensitively against `e.key` (`e.key === props.hotkey`); passing `'K'` instead of `'k'` will fail when Shift is not held (source: pkg:src/components/MCommandPalette.vue:123).
- Active-item scrolling uses `document.querySelector('[data-cmd-active="true"]')`; if two `MCommandPalette` overlays were ever open at the exact same time, it would query the first match in DOM order (inferred from source: pkg:src/components/MCommandPalette.vue:111-116).
- Grouping in `grouped` keeps insertion order of `group` while keyboard `ArrowUp`/`ArrowDown` moves by index in `filtered`; if items sharing a `group` are interleaved in `items` (e.g., `[A, B, A]`), visual arrow movement will jump non-linearly (inferred from source: pkg:src/components/MCommandPalette.vue:70-78; pkg:src/components/MCommandPalette.vue:186-190).
- **Do not mount it already open in Nuxt SSR**: the overlay is teleported to the `body` element, and the Nuxt docs (the Teleport component page, https://nuxt.com/docs/4.x/api/components/teleports) say SSR supports only the Nuxt teleport container, with other targets needing a `ClientOnly` wrapper. A component rendered with `v-model` initially `true` on the server therefore has its content missing from the server HTML and can mismatch on hydration (inferred from the Nuxt docs and the `body` target). Keep the model `false` on first render and open it after mount (a keyboard or button trigger does), or wrap it in `ClientOnly` (source: pkg:src/components/MCommandPalette.vue:150-157).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/advanced/MCommandPalette.vue and https://m3ui.dev/components/advanced/mcommandpalette
- Used by example app: `dashboard` (https://m3ui.dev/examples).
