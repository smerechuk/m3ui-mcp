---
name: MShortcutEditor
category: devtools
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MShortcutEditor }
related: [MButton, MCard, MCommandPalette]
keywords: [shortcut, editor, devtools, keyboard, shortcuts, settings, page, keybindings, screen, every, command, binding]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MShortcutEditor.vue"
  - "docs@e5c48b9:src/pages/components/devtools/MShortcutEditor.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A keyboard shortcuts settings page, like an editor's keybindings screen: every command with its binding as key chips (⌘ ⇧ ⌥ on Apple, Ctrl / Shift / Alt elsewhere), grouped, searchable by name or key. Click a binding (or press Enter on it) and press the new combination to record it; Escape cancels, and with `sequences` a second combination within a second makes a sequence (`g i`). Two commands on the same keys are flagged (or, with `conflict="replace"`, the other one loses it). Bindings use MHotkeys' syntax (`mod+k`, `shift+/`, `g i`), so the v-model can feed MHotkeys directly. Not an M3 component.

## Examples

### Palette, cheat sheet and rebinding

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MCard, MCommandPalette, MShortcutEditor, useHotkeyRegistry, useHotkeys } from '@m3ui-vue/m3ui-vue'

const folder = ref('Inbox')
const compact = ref(false)
const palette = ref(false)
const cheatSheet = ref(false)
const last = ref('Press a shortcut')

useHotkeys({
  'mod+.': { run: () => { palette.value = true }, description: 'Open the command palette', group: 'General', icon: 'search', id: 'palette' },
  '?': { run: () => { cheatSheet.value = !cheatSheet.value }, description: 'Show the shortcuts', group: 'General', icon: 'keyboard', id: 'help' },
  'g i': { run: () => { folder.value = 'Inbox' }, description: 'Go to Inbox', group: 'Navigation', icon: 'inbox', id: 'inbox' },
  'g s': { run: () => { folder.value = 'Starred' }, description: 'Go to Starred', group: 'Navigation', icon: 'star', id: 'starred' },
  'g t': { run: () => { folder.value = 'Sent' }, description: 'Go to Sent', group: 'Navigation', icon: 'send', id: 'sent' },
  'mod+shift+e': { run: () => { compact.value = !compact.value }, description: 'Toggle compact view', group: 'View', icon: 'density_small', id: 'compact' },
})

// Every shortcut registered anywhere in the app, and the rebound keys
const { hotkeys, commands, overrides } = useHotkeyRegistry()
</script>

<template>
  <MCard variant="outlined" class="p-4">
    <p>{{ folder }} · {{ compact ? 'compact' : 'comfortable' }} · {{ last }}</p>
    <MButton variant="tonal" icon="keyboard" @click="cheatSheet = !cheatSheet">Shortcuts</MButton>
    <dl v-if="cheatSheet">
      <template v-for="h in hotkeys" :key="h.id">
        <dt>{{ h.description }}</dt>
        <dd><kbd>{{ h.label }}</kbd></dd>
      </template>
    </dl>
  </MCard>

  <MShortcutEditor v-model="overrides" :commands="commands" :search="false" sequences />
  <MCommandPalette v-model="palette" :items="[]" hotkeys />
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/devtools/MShortcutEditor.vue and https://m3ui.dev/components/devtools/mshortcuteditor
