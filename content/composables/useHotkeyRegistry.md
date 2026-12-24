---
name: useHotkeyRegistry
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3HotkeyRegistry }
ssr: ok
since: "2.3.0"
related: []
keywords: [hotkey, registry, every, shortcut, registered, usehotkeys, mhotkeys, right, now, command, palette, cheat]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useHotkeys.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Every shortcut registered with `useHotkeys` (and `MHotkeys`) that's on right now, for a command palette, a cheat sheet or a shortcut editor, plus `overrides`: rebound keys by binding id. Bind an `MShortcutEditor` to them and the shortcuts follow live: ```vue <MShortcutEditor v-model="overrides" :commands="commands" /> ```.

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
