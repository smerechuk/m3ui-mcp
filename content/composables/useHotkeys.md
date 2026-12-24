---
name: useHotkeys
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Hotkeys }
ssr: ok
since: "2.3.0"
related: []
keywords: [hotkeys, registers, keyboard, shortcuts, calling, mounted, until, stop, called, outside]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/useHotkeys.ts"
  - "docs@e5c48b9:src/pages/composables/useHotkeys.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Registers keyboard shortcuts while the calling component is mounted (or until `stop()` when called outside one). ```ts useHotkeys({ 'mod+k': { run: openSearch, description: 'Search' }, 'g i': { run: () => router.push('/inbox'), description: 'Go to inbox', group: 'Navigation' }, '?': showCheatSheet, }) ``` The bindings can be a ref or a getter, re-read when they change.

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

### Under a dialog

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MDialog, useHotkeys } from '@m3ui-vue/m3ui-vue'

const dialog = ref(false)
const count = ref(0)
const pageHits = ref(0)
useHotkeys({ 'mod+shift+u': () => { pageHits.value++ } })

// DialogCounter.vue, rendered inside the dialog
useHotkeys({
  'mod+shift+u': () => { count.value++ },
  'r': () => { count.value = 0 },
})
</script>

<template>
  <p>Page: {{ pageHits }}</p>
  <MButton @click="dialog = true">Open dialog</MButton>
  <MDialog v-model="dialog" title="Counter">
    <DialogCounter />
    <p>{{ count }}</p>
  </MDialog>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/composables/useHotkeys.vue and https://m3ui.dev/composables/usehotkeys
