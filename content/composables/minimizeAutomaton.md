---
name: minimizeAutomaton
kind: function
entry: "@m3ui-vue/m3ui-vue/math"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "2.1.0"
related: []
keywords: [minimize, automaton, math, minimal, dfa, same, language, moore, partition, refinement, unreachable, states]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/composables/automaton.ts"
verified: { by: "draft-cards", at: "2026-12-24", method: "demo-read" }
---

## Summary

The minimal DFA for the same language (Moore's partition refinement): unreachable states dropped, equivalent ones merged. An NFA is determinized first. The result is complete only if `trap` is true; otherwise the trap state the minimization needs is removed again. Ids are `M0`, `M1`… from the start; labels list the merged states.

## Examples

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
