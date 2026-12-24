---
name: MAutomaton
category: math
entry: "@m3ui-vue/m3ui-vue/math"
m3: null
since: "2.1.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MAutomaton }
related: [MChip, MSegmentedButton]
keywords: [automaton, math, finite, dfa, nfa, included, state, diagram, read, edit, run, start]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MAutomaton.vue"
  - "docs@e5c48b9:src/pages/components/math/MAutomaton.vue"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

A finite automaton (DFA or NFA, ε-moves included) as a state diagram you can read, edit and run: start arrow, double-ringed accepting states, transitions with their symbols (several between the same two states share one arrow, self-loops sit above the state), and a simulator that reads an input one symbol at a time, lighting the active states and the transitions just taken, then says whether it's accepted. `editable` adds a tool palette: add states with a tap, drag from one state to another (or onto itself) for a transition, select one to rename it, change its symbols, make it accepting or the start, or delete it. The automaton is a plain JSON `v-model` (`Automaton`); the engine underneath (`runAutomaton`, `determinizeAutomaton`, `minimizeAutomaton`…) is exported from `/math` too. SVG, no dependencies. Not an M3 spec component.

## Examples

### Run an Input

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MChip } from '@m3ui-vue/m3ui-vue'
import { MAutomaton, type Automaton } from '@m3ui-vue/m3ui-vue/math'

const div3 = ref<Automaton>({
  states: [{ id: 'r0', label: '0', accept: true }, { id: 'r1', label: '1' }, { id: 'r2', label: '2' }],
  start: 'r0',
  transitions: [
    { from: 'r0', to: 'r0', symbol: '0' }, { from: 'r0', to: 'r1', symbol: '1' },
    { from: 'r1', to: 'r2', symbol: '0' }, { from: 'r1', to: 'r0', symbol: '1' },
    { from: 'r2', to: 'r1', symbol: '0' }, { from: 'r2', to: 'r2', symbol: '1' },
  ],
})
const input = ref('1001')
const samples = ['110', '1001', '111', '10101', '1100']
const verdict = ref('')
function onResult(r: { input: string; accepted: boolean }) {
  verdict.value = `${r.input} = ${parseInt(r.input || '0', 2)} → ${r.accepted ? 'divisible by 3' : 'not divisible by 3'}`
}
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <div class="flex flex-wrap gap-2">
      <MChip v-for="s in samples" :key="s" type="suggestion" @click="input = s">{{ s }}</MChip>
    </div>
    <MAutomaton v-model="div3" v-model:input="input" @result="onResult" />
    <p class="text-body-medium text-on-surface-variant">{{ verdict }}</p>
  </div>
</template>
```

### NFA, Subset Construction, Minimization

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSegmentedButton } from '@m3ui-vue/m3ui-vue'
import { MAutomaton, determinizeAutomaton, minimizeAutomaton, automatonKind, type Automaton } from '@m3ui-vue/m3ui-vue/math'

const nfa: Automaton = {
  states: [{ id: 'q0' }, { id: 'q1' }, { id: 'q2' }, { id: 'q3', accept: true }],
  start: 'q0',
  transitions: [
    { from: 'q0', to: 'q0', symbol: 'a, b' },
    { from: 'q0', to: 'q1', symbol: 'a' },
    { from: 'q1', to: 'q2', symbol: 'b' },
    { from: 'q2', to: 'q3', symbol: 'ε' },
    { from: 'q3', to: 'q3', symbol: 'a, b' },
  ],
}
const view = ref<'nfa' | 'dfa' | 'min'>('nfa')
const views = [
  { value: 'nfa', label: 'NFA' },
  { value: 'dfa', label: 'Subset construction' },
  { value: 'min', label: 'Minimized' },
]
const shown = computed(() => (view.value === 'nfa' ? nfa : view.value === 'dfa' ? determinizeAutomaton(nfa) : minimizeAutomaton(nfa)))
const nfaInput = ref('babab')
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <MSegmentedButton v-model="view" :options="views" />
    <MAutomaton :model-value="shown" v-model:input="nfaInput" />
    <p class="text-body-medium text-on-surface-variant">{{ shown.states.length }} states · {{ automatonKind(shown).toUpperCase() }}</p>
  </div>
</template>
```

### Editor

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MAutomaton, type Automaton } from '@m3ui-vue/m3ui-vue/math'

// An even number of a's
const draft = ref<Automaton>({
  states: [{ id: 'even', accept: true, x: 0, y: 0 }, { id: 'odd', x: 170, y: 0 }],
  start: 'even',
  transitions: [
    { from: 'even', to: 'odd', symbol: 'a' }, { from: 'odd', to: 'even', symbol: 'a' },
    { from: 'even', to: 'even', symbol: 'b' }, { from: 'odd', to: 'odd', symbol: 'b' },
  ],
})
const draftInput = ref('abab')
const draftJson = computed(() => JSON.stringify({ start: draft.value.start, states: draft.value.states.map(({ id, accept }) => ({ id, accept })), transitions: draft.value.transitions }, null, 1))
</script>

<template>
  <div class="grid w-full gap-3 md:grid-cols-[1fr_16rem]">
    <MAutomaton v-model="draft" v-model:input="draftInput" editable />
    <pre class="max-h-[28rem] overflow-auto rounded-lg bg-surface-container p-3 text-body-small">{{ draftJson }}</pre>
  </div>
</template>
```

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/math/MAutomaton.vue and https://m3ui.dev/components/math/mautomaton
