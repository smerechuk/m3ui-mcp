---
name: MHotkeys
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MHotkeys }
related: [MKbd, MCommandPalette, MSpotlightSearch, MContextMenu]
keywords: [hotkeys, keyboard shortcuts, keybindings, mod, shortcut overlay]
sources:
  - "pkg:src/components/MHotkeys.vue:1-129"
  - "pkg:src/__tests__/MHotkeys.test.ts:12-57"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md:726"
  - "docs@a6d865f:src/pages/components/utility/MHotkeys.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MHotkeys` registers global `document` `keydown` shortcuts while mounted and can optionally render a grouped shortcut reference list when `showOverlay` is `true` (source: pkg:src/components/MHotkeys.vue:3-5; pkg:src/components/MHotkeys.vue:86-129). It normalizes cross-platform `mod` combos (`Meta` on Apple platforms, `Ctrl` elsewhere) and suppresses single-key shortcuts while typing in form fields (source: pkg:src/components/MHotkeys.vue:28-84).

## Usage

### When to use

- Desktop-class screens (packing station, manager console, editors) that need global keyboard shortcuts (`mod+s`, `mod+k`, `Escape`, or single-key tool switches) active while a view is mounted (source: pkg:src/components/MHotkeys.vue:3-5; pkg:src/__tests__/MHotkeys.test.ts:13-55).
- Displaying an inline cheatsheet of active shortcuts inside a dialog or panel by setting `showOverlay` (source: pkg:src/components/MHotkeys.vue:23; pkg:src/components/MHotkeys.vue:101-128).

### When not to use

- Displaying static keycap badges inline in text or menus: use `MKbd`.
- A searchable command launcher UI with input filtering: use `MCommandPalette` or `MSpotlightSearch`.
- Component-scoped keys inside a single widget (like arrow navigation in a list): handle `@keydown` on that element directly.

## Anatomy and variants

- Headless listener (`showOverlay` = `false`, default): renders an empty comment node (via `v-if` on `showOverlay`) while keeping the `document` `keydown` listener active (source: pkg:src/components/MHotkeys.vue:25; pkg:src/components/MHotkeys.vue:86-101).
- Visible list (`showOverlay` = `true`): renders a vertical stack grouped by `binding.group` (with an uppercase `text-label-small` heading when `group` is non-empty), each row showing `binding.label` on the left and formatted `<kbd>` pills split on `+` on the right (`opacity-38` when `binding.disabled` is `true`) (source: pkg:src/components/MHotkeys.vue:89-128).
- Note on naming: despite the prop name `showOverlay`, the visible view renders inline in normal document flow, not inside a modal overlay or `<Teleport>` (inferred from source: pkg:src/components/MHotkeys.vue:100-128).

## Behavior

- Registration lifecycle: attaches a single `keydown` listener on `document` on mount and removes it before unmount (source: pkg:src/components/MHotkeys.vue:86-87).
- Exact modifier matching: splits `binding.keys` on `+`, resolves `mod` to `meta` on `Mac|iPhone|iPad` and `ctrl` elsewhere, and requires Ctrl, Alt, Shift, Meta flags and lowercased `e.key` to match the combo exactly (extra held modifiers prevent firing) (source: pkg:src/components/MHotkeys.vue:28; pkg:src/components/MHotkeys.vue:47-67; pkg:src/__tests__/MHotkeys.test.ts:20-44).
- Editable guard: when focus is inside `<input>`, `<textarea>`, or `[contenteditable]`, bindings without any modifier (`ctrl`, `alt`, `shift`, `meta`, `mod`) are skipped; modified combos (such as `mod+s`) still fire inside inputs (source: pkg:src/components/MHotkeys.vue:70-77; pkg:src/__tests__/MHotkeys.test.ts:46-55).
- First match wins: iterates `bindings` in array order, skips `disabled: true`, calls `e.preventDefault()` and `binding.handler()`, then returns immediately without checking later bindings (source: pkg:src/components/MHotkeys.vue:73-83).
- Key formatting in overlay: `mod`, `ctrl`, `alt`, `shift`, `meta`, `enter`, `escape`, `backspace`, `delete`, and `arrowup`/`down`/`left`/`right` are formatted into platform symbols (`⌘`, `⌃`, `⌥`, `⇧` on Apple platforms; `Ctrl`, `Alt`, `Shift` elsewhere) (source: pkg:src/components/MHotkeys.vue:30-45).

## Styling

- When `showOverlay` is `true`, rows use `hover:bg-on-surface/4`, `rounded-lg`, `text-body-medium`, and `<kbd>` chips styled with `bg-surface-container text-label-small text-on-surface-variant` (source: pkg:src/components/MHotkeys.vue:111-122).
- Wrap `<MHotkeys show-overlay>` inside an `MDialog` or `MCard` when you want it presented as a modal cheatsheet (inferred from source: pkg:src/components/MHotkeys.vue:101).

## Accessibility

- Uses semantic `<kbd>` elements for key tokens in the cheatsheet view (source: pkg:src/components/MHotkeys.vue:116-122).
- Does not trap or manage keyboard focus and has no built-in screen-reader announcement when a shortcut triggers (inferred from source: pkg:src/components/MHotkeys.vue:69-85).

## SSR / Nuxt

- `ssr: caveats`: platform detection checks `typeof navigator !== 'undefined'`, so on SSR it defaults to non-Apple. With `showOverlay: true`, SSR renders `Ctrl`/`Alt`/`Shift` labels, which mismatches `⌘`/`⌥`/`⇧` on Mac clients during hydration unless wrapped in `<ClientOnly>` (inferred from source: pkg:src/components/MHotkeys.vue:28-36; pkg:src/components/MHotkeys.vue:121).
- Shortcuts attach on mount, so keys are inactive until client hydration completes (source: pkg:src/components/MHotkeys.vue:86).
- Auto-imported in Nuxt as `<MHotkeys>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MHotkeys } from '@m3ui-vue/m3ui-vue'

type Binding = InstanceType<typeof MHotkeys>['$props']['bindings'][number]

const bindings: Binding[] = [
  { keys: 'mod+s', label: 'Save', handler: () => console.log('Saved') },
]
</script>

<template>
  <MHotkeys :bindings="bindings" />
</template>
```

### Typical: cheatsheet inside a dialog

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MHotkeys, MDialog, MButton } from '@m3ui-vue/m3ui-vue'

type Binding = InstanceType<typeof MHotkeys>['$props']['bindings'][number]

const helpOpen = ref(false)

const bindings: Binding[] = [
  { keys: 'mod+s', label: 'Save order', group: 'Actions', handler: () => console.log('save') },
  { keys: 'mod+shift+p', label: 'Print label', group: 'Actions', handler: () => console.log('print') },
  { keys: '?', label: 'Show shortcuts', group: 'Help', handler: () => (helpOpen.value = true) },
]
</script>

<template>
  <MButton variant="outlined" @click="helpOpen = true">Shortcuts (?)</MButton>
  <MDialog v-model="helpOpen" title="Keyboard shortcuts">
    <MHotkeys :bindings="bindings" show-overlay />
  </MDialog>
</template>
```

### Advanced: Packing station shortcuts with dynamic disabled state

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MHotkeys } from '@m3ui-vue/m3ui-vue'

type Binding = InstanceType<typeof MHotkeys>['$props']['bindings'][number]

const canPack = ref(true)
const lastAction = ref('Brak')

const bindings = computed<Binding[]>(() => [
  {
    keys: 'enter',
    label: 'Zatwierdź paczkę',
    group: 'Pakowanie',
    disabled: !canPack.value,
    handler: () => {
      lastAction.value = 'Zatwierdzono paczkę'
    },
  },
  {
    keys: 'mod+p',
    label: 'Drukuj etykietę',
    group: 'Pakowanie',
    handler: () => {
      lastAction.value = 'Wysłano do druku'
    },
  },
  {
    keys: 'escape',
    label: 'Anuluj ważenie',
    group: 'Nawigacja',
    handler: () => {
      lastAction.value = 'Anulowano'
    },
  },
])
</script>

<template>
  <div class="space-y-4">
    <p class="text-body-medium">Ostatnia akcja: {{ lastAction }}</p>
    <MHotkeys :bindings="bindings" show-overlay />
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const count = ref(0)
const bindings = [
  { keys: 'mod+k', label: 'Zwiększ licznik', handler: () => count.value++ },
]
</script>

<template>
  <div>
    <p>{{ count }}</p>
    <MHotkeys :bindings="bindings" />
  </div>
</template>
```

## Pitfalls

- Single-key combos with `Shift` implicitly pressed (such as `?` on a US layout where `e.key === '?'` and `e.shiftKey === true`) fail exact modifier matching unless `shift+?` is used or `e.shiftKey` is false, because the matcher compares `e.shiftKey === wanted.shift` (source: pkg:src/components/MHotkeys.vue:62-66).
- Syntax: modifiers and one key joined by `+`, in any order and any case: `mod+b`, `mod+shift+z`, `ctrl+alt+k`, `shift+?`, `escape`, `arrowdown`. The key is compared with `e.key` lowercased, so letters work with Shift (`mod+shift+l` matches `L`), but a digit or symbol with Shift does not: `mod+shift+8` waits for `e.key === '8'` while the US layout sends `*` (and other layouts other characters). Bind such shortcuts without Shift or by the character they produce. The `+` key itself cannot be bound, since `+` separates the parts (source: pkg:src/components/MHotkeys.vue:47-67).
- `MHotkeys` does not integrate with the library's modal Escape stack (`_useEscapeStack`): an `escape` binding on `MHotkeys` listens directly on `document` and may fire alongside or before a modal's own handler depending on listener registration order (inferred from source: pkg:src/components/MHotkeys.vue:86).
- `showOverlay` uses `b.keys` as the `v-for` `:key`, so avoid duplicate `keys` strings in `bindings`; in addition, only the first matching non-disabled binding fires (source: pkg:src/components/MHotkeys.vue:73-83; pkg:src/components/MHotkeys.vue:110).
- Key names are compared with `e.key.toLowerCase()` after splitting on `+` and trimming: write `escape`, `enter`, `arrowup`, `/`, not `esc` or `up`. The Space key (`e.key === ' '`) and the `+` key itself cannot be expressed, because the part is trimmed to an empty string or split away (source: pkg:src/components/MHotkeys.vue:47-49; pkg:src/components/MHotkeys.vue:59-66).
- On macOS `alt+<letter>` produces another character in `e.key` (`alt+s` gives `ß`), so Alt combos with letters never match there; prefer `mod` or `shift` combos for letters (inferred from source: pkg:src/components/MHotkeys.vue:66).
- The editable guard covers only `INPUT`, `TEXTAREA` and `contenteditable`: a bare-key binding still fires while a `<select>` or a button has focus, and during IME composition (source: pkg:src/components/MHotkeys.vue:70-77).
- The overlay prints the key part as written after symbol replacement (`s` stays lower-case, `arrowup` becomes `↑`); `formatKey` replaces substrings, not whole words, so a part that merely contains `mod`, `alt` or `shift` is rewritten too (source: pkg:src/components/MHotkeys.vue:30-45).
- In `showOverlay` mode, the list renders inline, not as a floating modal overlay — wrap it in `MDialog` or `MCard` when a popup cheatsheet is wanted (inferred from source: pkg:src/components/MHotkeys.vue:101-128).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/utility/MHotkeys.vue; site: https://m3ui.dev/components/utility/mhotkeys.
- Used by example apps: `photo` (https://m3ui.dev/examples).
