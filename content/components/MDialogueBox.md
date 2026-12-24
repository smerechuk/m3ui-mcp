---
name: MDialogueBox
category: games
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MDialogueBox }
related: [MButton]
keywords: [dialogue, box, games, visual-novel, rpg, portrait, speaker, name, plate, line, typing, itself]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MDialogueBox.vue"
  - "docs@e5c48b9:src/pages/components/games/MDialogueBox.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

Visual-novel / RPG dialogue: a portrait, the speaker's name plate, and the line typing itself out (MTypewriter). Click, tap, Space or Enter types the rest of the line at once; once typed, the same advances to the next line (a bouncing arrow shows it's waiting). A line with `choices` lists them as buttons when typed; picking one goes to its `next` line (or the following one) and emits `choice`. The history button opens a log of the lines seen so far and the choices made. The current line is `v-model` (an index); `end` is emitted after the last line. The portrait springs in when the speaker changes; under reduced motion lines appear whole. Sizes to its container. Not an M3 component.

## Examples

### Prologue

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MDialogueBox, MButton, type DialogueLine } from '@m3ui-vue/m3ui-vue'

const intro: DialogueLine[] = [
  { text: 'The year the rivers froze, the lighthouse went dark.' },
  { text: 'Nobody remembered who had kept it, only that someone always had.' },
  { speaker: 'Keeper', side: 'end', color: 'primary', text: 'Someone has to climb those stairs again.' },
]
const introLine = ref(0)
const introDone = ref(false)
</script>

<template>
  <div class="flex w-full max-w-xl flex-col gap-3">
    <MDialogueBox v-model="introLine" :lines="intro" :auto-advance="1600" :type-speed="45" :history="false" @end="introDone = true" />
    <MButton v-if="introDone" icon="play_arrow" class="self-start" @click="introLine = 0; introDone = false">Play again</MButton>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/games/MDialogueBox.vue and https://m3ui.dev/components/games/mdialoguebox
