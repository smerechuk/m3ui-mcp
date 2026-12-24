---
name: MMascot
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MMascot }
related: [MButton, MChip]
keywords: [mascot, data, display, animated, character, empty, states, onboarding, assistants, easter, eggs, body]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MMascot.vue"
  - "docs@e5c48b9:src/pages/components/data-display/MMascot.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

An animated character for empty states, onboarding, assistants and easter eggs: a body that is one of M3's expressive shapes (`MShape`) and spring-morphs with the mood, a face whose eyes follow the pointer and blink now and then, and a speech bubble. Sixteen moods (`idle`, `happy`, `thinking`, `sleeping`, `surprised`, `excited`, `love`, `sad`, `cry`, `angry`, `scared`, `dizzy`, `curious`, `playful`, `music`, `dance`), each with its own shape, eyes, mouth, entrance (a hop, a shake, a spin…) and extras (floating z's, hearts or music notes, headphones, sparkles, a tear or streams of them, a sweat drop, a tremble, sobs). Eyes and mouth can be set apart from the mood, a template ref plays reactions (`express()` a mood for a moment, `play()` an action), `talking` moves the mouth, `lively` gives it small beats of its own, `sleepAfter` dozes it off when nothing happens, `interactive` makes it a button that reacts to pokes. Not an M3 component (a plus): the docs' Bambo grown into a library piece. Colors are M3 roles (the body, its on-color for the face); the look follows the pointer on a spring (FastSpatial of the app's scheme), and reduced motion drops the hops, the breathing and the floating.

## Examples

### Moods

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMascot, MChip } from '@m3ui-vue/m3ui-vue'
import type { MascotMood } from '@m3ui-vue/m3ui-vue'

const moods: MascotMood[] = ['idle', 'happy', 'thinking', 'sleeping', 'surprised', 'excited', 'love', 'sad', 'cry', 'angry', 'scared', 'dizzy', 'curious', 'playful', 'music', 'dance']
const mood = ref<MascotMood>('idle')
</script>

<template>
  <div class="flex flex-col items-center gap-8">
    <MMascot :mood="mood" :size="128" :label="`Mascot, ${mood}`" />
    <div class="flex flex-wrap justify-center gap-2">
      <MChip v-for="m in moods" :key="m" type="filter" :selected="mood === m" @click="mood = m">{{ m }}</MChip>
    </div>
  </div>
</template>
```

### Reactions

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMascot, MButton, MChip } from '@m3ui-vue/m3ui-vue'
import type { MascotAction, MascotMood } from '@m3ui-vue/m3ui-vue'

const mascot = ref<InstanceType<typeof MMascot>>()
const reactions: { label: string; icon: string; mood: MascotMood }[] = [
  { label: 'Cheer', icon: 'celebration', mood: 'excited' },
  { label: 'Love', icon: 'favorite', mood: 'love' },
  { label: 'Scare', icon: 'flash_on', mood: 'scared' },
  { label: 'Scold', icon: 'thumb_down', mood: 'angry' },
  { label: 'Upset', icon: 'heart_broken', mood: 'sad' },
  { label: 'Make cry', icon: 'water_drop', mood: 'cry' },
  { label: 'Spin', icon: 'cyclone', mood: 'dizzy' },
  { label: 'Play music', icon: 'headphones', mood: 'music' },
  { label: 'Party', icon: 'nightlife', mood: 'dance' },
]
const actions: MascotAction[] = ['hop', 'jump', 'shake', 'nod', 'wiggle', 'spin', 'squish', 'droop']
// express(mood, { duration?: 1500, action? }) shows a mood for a moment; play(action) is just the movement
</script>

<template>
  <div class="flex flex-col items-center gap-6">
    <MMascot ref="mascot" :size="112" color="secondary" />
    <div class="flex flex-wrap justify-center gap-2">
      <MButton v-for="r in reactions" :key="r.label" variant="tonal" size="sm" :icon="r.icon" @click="mascot?.express(r.mood)">
        {{ r.label }}
      </MButton>
    </div>
    <div class="flex flex-wrap justify-center gap-2">
      <MChip v-for="a in actions" :key="a" type="assist" @click="mascot?.play(a)">{{ a }}</MChip>
    </div>
  </div>
</template>
```

### Speech bubble

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMascot, MButton } from '@m3ui-vue/m3ui-vue'
import type { MascotMood } from '@m3ui-vue/m3ui-vue'

const lines = ["Hi! I'm made of one MShape.", 'My eyes follow your pointer.', 'Let me think about that…', 'Ta-da!']
const step = ref(-1)
const mood = ref<MascotMood>('idle')
const said = ref('')
const typing = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
let typer: ReturnType<typeof setInterval> | undefined
function talk() {
  step.value = (step.value + 1) % lines.length
  mood.value = step.value === 2 ? 'thinking' : step.value === 3 ? 'excited' : 'idle'
  const line = lines[step.value]
  said.value = ''
  typing.value = true
  clearInterval(typer)
  clearTimeout(timer)
  // Typed one letter at a time, the mouth moving while it types
  typer = setInterval(() => {
    said.value = line.slice(0, said.value.length + 1)
    if (said.value.length < line.length) return
    clearInterval(typer)
    typing.value = false
    timer = setTimeout(() => { said.value = ''; mood.value = 'idle' }, 2500)
  }, 35)
}
</script>

<template>
  <div class="flex items-end gap-6 pt-16">
    <MMascot :mood="mood" color="tertiary" :size="96" :talking="typing">
      <template v-if="said" #bubble>{{ said }}</template>
    </MMascot>
    <MButton variant="tonal" icon="chat" @click="talk">Say something</MButton>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/data-display/MMascot.vue and https://m3ui.dev/components/data-display/mmascot
