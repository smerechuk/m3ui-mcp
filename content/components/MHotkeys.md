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
  - "pkg:src/components/MHotkeys.vue:1-174"
  - "pkg:src/__tests__/MHotkeys.test.ts:12-57"
  - "pkg:dist/api.json"
  - "lib@ed784d6:CHANGELOG.md:795"
  - "docs@a6729cf:src/pages/components/utility/MHotkeys.vue"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "source-read" }
---

## Summary

`MHotkeys` registers global `document` `keydown` shortcuts while mounted and can optionally render a grouped shortcut reference list when `showOverlay` is `true` (source: pkg:src/components/MHotkeys.vue:3-6; pkg:src/components/MHotkeys.vue:129-174). A binding is a combination (`mod+k`) or, since 1.11.0, a sequence of steps separated by spaces (`g n`: G, then N within a second, as on GitHub or Gmail). It normalizes cross-platform `mod` combos (`Meta` on Apple platforms, `Ctrl` elsewhere) and suppresses shortcuts with a bare key while typing in form fields (source: pkg:src/components/MHotkeys.vue:1-16; pkg:src/components/MHotkeys.vue:30-127; lib@ed784d6:CHANGELOG.md:46).

## Usage

### When to use

- Desktop-class screens (packing station, manager console, editors) that need global keyboard shortcuts (`mod+s`, `mod+k`, `Escape`, or single-key tool switches) active while a view is mounted (source: pkg:src/components/MHotkeys.vue:3-6; pkg:src/__tests__/MHotkeys.test.ts:13-55).
- Displaying an inline cheatsheet of active shortcuts inside a dialog or panel by setting `showOverlay` (source: pkg:src/components/MHotkeys.vue:25; pkg:src/components/MHotkeys.vue:144-173).

### When not to use

- Displaying static keycap badges inline in text or menus: use `MKbd`.
- A searchable command launcher UI with input filtering: use `MCommandPalette` or `MSpotlightSearch`.
- Component-scoped keys inside a single widget (like arrow navigation in a list): handle `@keydown` on that element directly.

## Anatomy and variants

- Headless listener (`showOverlay` = `false`, default): renders an empty comment node (via `v-if` on `showOverlay`) while keeping the `document` `keydown` listener active (source: pkg:src/components/MHotkeys.vue:27; pkg:src/components/MHotkeys.vue:129-144).
- Visible list (`showOverlay` = `true`): renders a vertical stack grouped by `binding.group` (with an uppercase `text-label-small` heading when `group` is non-empty), each row showing `binding.label` on the left and formatted `<kbd>` pills split on `+` on the right (`opacity-38` when `binding.disabled` is `true`) (source: pkg:src/components/MHotkeys.vue:132-173).
- Note on naming: despite the prop name `showOverlay`, the visible view renders inline in normal document flow, not inside a modal overlay or `<Teleport>` (inferred from source: pkg:src/components/MHotkeys.vue:143-173).

## Behavior

- Registration lifecycle: attaches a single `keydown` listener on `document` on mount and removes it before unmount (source: pkg:src/components/MHotkeys.vue:129-130).
- Exact modifier matching: splits `binding.keys` on `+`, resolves `mod` to `meta` on `Mac|iPhone|iPad` and `ctrl` elsewhere, and requires Ctrl, Alt, Shift, Meta flags and lowercased `e.key` to match the combo exactly (extra held modifiers prevent firing) (source: pkg:src/components/MHotkeys.vue:30; pkg:src/components/MHotkeys.vue:58-78; pkg:src/__tests__/MHotkeys.test.ts:20-44).
- Editable guard: when focus is inside `<input>`, `<textarea>`, or `[contenteditable]`, bindings with any step lacking a modifier (`ctrl`, `alt`, `shift`, `meta`, `mod`) are skipped, so `g n` never fires while typing; modified combos (such as `mod+s`) still fire inside inputs (source: pkg:src/components/MHotkeys.vue:87-101; pkg:src/__tests__/MHotkeys.test.ts:46-55).
- Sequences (since 1.11.0): spaces separate steps and `+` joins a combination inside a step (`g i`, `mod+k mod+s`). Each next step must come within 1 s of the previous key, or the sequence starts over; a modifier pressed on its way (Shift for `shift+/`) is not a step. A completed sequence wins over a single-key binding, and a key that continues a sequence (the `n` of `g n`) does not also fire a single-key `n` binding (source: pkg:src/components/MHotkeys.vue:49-56; pkg:src/components/MHotkeys.vue:80-127).
- First match wins: bindings are checked in array order, `disabled: true` is skipped; the first completed sequence, else the first matching single combination, gets `e.preventDefault()` and its `handler()` (source: pkg:src/components/MHotkeys.vue:93-126).
- Key formatting in overlay: `mod`, `ctrl`, `alt`, `shift`, `meta`, `enter`, `escape`, `backspace`, `delete`, and `arrowup`/`down`/`left`/`right` are formatted into platform symbols (`⌘`, `⌃`, `⌥`, `⇧` on Apple platforms; `Ctrl`, `Alt`, `Shift` elsewhere) (source: pkg:src/components/MHotkeys.vue:32-47).

## Styling

- When `showOverlay` is `true`, rows use `hover:bg-on-surface/4`, `rounded-lg`, `text-body-medium`, and `<kbd>` chips styled with `bg-surface-container text-label-small text-on-surface-variant` (source: pkg:src/components/MHotkeys.vue:154-165).
- Wrap `<MHotkeys show-overlay>` inside an `MDialog` or `MCard` when you want it presented as a modal cheatsheet (inferred from source: pkg:src/components/MHotkeys.vue:144).

## Accessibility

- Uses semantic `<kbd>` elements for key tokens in the cheatsheet view (source: pkg:src/components/MHotkeys.vue:159-165).
- Does not trap or manage keyboard focus and has no built-in screen-reader announcement when a shortcut triggers (inferred from source: pkg:src/components/MHotkeys.vue:84-128).

## SSR / Nuxt

- `ssr: caveats`: platform detection checks `typeof navigator !== 'undefined'`, so on SSR it defaults to non-Apple. With `showOverlay: true`, SSR renders `Ctrl`/`Alt`/`Shift` labels, which mismatches `⌘`/`⌥`/`⇧` on Mac clients during hydration unless wrapped in `<ClientOnly>` (inferred from source: pkg:src/components/MHotkeys.vue:30-38; pkg:src/components/MHotkeys.vue:164).
- Shortcuts attach on mount, so keys are inactive until client hydration completes (source: pkg:src/components/MHotkeys.vue:129).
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

### Advanced: Packing station shortcuts with a sequence and dynamic disabled state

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
    // A sequence: G, then Z within a second (does not fire while typing in a field)
    keys: 'g z',
    label: 'Przejdź do zamówień',
    group: 'Nawigacja',
    handler: () => {
      lastAction.value = 'Lista zamówień'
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

- Single-key combos with `Shift` implicitly pressed (such as `?` on a US layout where `e.key === '?'` and `e.shiftKey === true`) fail exact modifier matching unless `shift+?` is used or `e.shiftKey` is false, because the matcher compares `e.shiftKey === wanted.shift` (source: pkg:src/components/MHotkeys.vue:73-77).
- Syntax: within a step, modifiers and one key joined by `+` (spaces around `+` are allowed), in any order and any case; steps are separated by spaces: `mod+b`, `mod+shift+z`, `ctrl+alt+k`, `shift+?`, `escape`, `arrowdown`. The key is compared with `e.key` lowercased, so letters work with Shift (`mod+shift+l` matches `L`), but a digit or symbol with Shift does not: `mod+shift+8` waits for `e.key === '8'` while the US layout sends `*` (and other layouts other characters). Bind such shortcuts without Shift or by the character they produce. The `+` key itself cannot be bound, since `+` separates the parts (source: pkg:src/components/MHotkeys.vue:58-78).
- `MHotkeys` does not integrate with the library's modal Escape stack (`_useEscapeStack`): an `escape` binding on `MHotkeys` listens directly on `document` and may fire alongside or before a modal's own handler depending on listener registration order (inferred from source: pkg:src/components/MHotkeys.vue:129).
- `showOverlay` uses `b.keys` as the `v-for` `:key`, so avoid duplicate `keys` strings in `bindings`; in addition, only the first matching non-disabled binding fires (source: pkg:src/components/MHotkeys.vue:97-126; pkg:src/components/MHotkeys.vue:153).
- Key names are compared with `e.key.toLowerCase()` after splitting on `+` and trimming: write `escape`, `enter`, `arrowup`, `/`, not `esc` or `up`. The Space key (`e.key === ' '`) and the `+` key itself cannot be expressed, because the part is trimmed to an empty string or split away (source: pkg:src/components/MHotkeys.vue:58-60; pkg:src/components/MHotkeys.vue:70-77).
- On macOS `alt+<letter>` produces another character in `e.key` (`alt+s` gives `ß`), so Alt combos with letters never match there; prefer `mod` or `shift` combos for letters (inferred from source: pkg:src/components/MHotkeys.vue:77).
- The editable guard covers only `INPUT`, `TEXTAREA` and `contenteditable`: a bare-key binding still fires while a `<select>` or a button has focus, and during IME composition (source: pkg:src/components/MHotkeys.vue:87-101).
- The overlay prints the key part as written after symbol replacement (`s` stays lower-case, `arrowup` becomes `↑`); `formatKey` replaces substrings, not whole words, so a part that merely contains `mod`, `alt` or `shift` is rewritten too (source: pkg:src/components/MHotkeys.vue:32-47).
- In `showOverlay` mode, the list renders inline, not as a floating modal overlay — wrap it in `MDialog` or `MCard` when a popup cheatsheet is wanted (inferred from source: pkg:src/components/MHotkeys.vue:144-173).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/utility/MHotkeys.vue; site: https://m3ui.dev/components/utility/mhotkeys.
- Used by example apps: `photo` (https://m3ui.dev/examples).
