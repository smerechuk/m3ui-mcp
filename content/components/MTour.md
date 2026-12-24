---
name: MTour
category: utility
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTour }
related: [MTourHost, MTourBeacon, MTourChecklist, MMascot, MTooltip, MDialog]
keywords: [tour, tutorial, walkthrough, onboarding, coach marks, spotlight, step guide, product tour]
sources:
  - "pkg:dist/api.json"
  - "pkg:src/components/MTour.vue"
  - "docs@e5c48b9:src/pages/components/utility/MTour.vue"
  - "docs@e5c48b9:src/pages/composables/useTour.vue"
verified: { by: "local", at: "2026-12-24", method: "demo-read" }
---

## Summary

A guided walkthrough of one page or several (`mode="tour"`), or a tutorial the user learns by doing (`mode="tutorial"`). Each step lights its target through a hole in the scrim and explains it in a card beside it, docked to the screen's edge under 600px. Rewritten in 2.4.0. Not an M3 spec component.

## Usage

### When to use

- `MTour` with `v-model` and `steps`: a tour that belongs to one page.
- `defineTour()` + `useTour()` + one `<MTourHost />` in App.vue: tours started from anywhere, that cross routes, are remembered and can start on their own.
- `mode="tutorial"` with `advanceOn` in the steps: the user does each thing and the step moves on by itself.

### When not to use

- One explanation of one control: `MTooltip` or `MTourBeacon`.
- A list of things to complete over days: `MTourChecklist`.

### Targets

- `target` is a CSS selector, `'@name'` for an element marked with `v-tour-step="'name'"`, or a function returning the element; an array lights several. Without a target the card sits in the viewport.

## Behavior

- A step with `route` goes there first (vue-router, or your `navigate`) and waits for the target up to `targetTimeout`; `missingTarget` says what to do if it never appears.
- `beforeEnter` runs, awaited, before the step shows; `afterLeave` when it is left; `when` leaves the step out, also of the count.
- `choices` replace Next and branch the tour; `next` names the step that follows (`null` ends it).
- If the user leaves the step's page, `onRouteLeave` decides: `pause` (default, a pill resumes), `follow`, `close` or `stay`.
- `interactive` (implied by a tutorial) removes the scrim and leaves the page usable, with a ring over the target.

## Accessibility

- Keyboard focus is trapped in the card and given back on closing, except with `interactive` and in steps with `advanceOn`. Arrow keys move between steps; Escape closes.

## Examples

### Tour of a page

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MTour, vTourStep } from '@m3ui-vue/m3ui-vue'
import type { TourStep } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const steps: TourStep[] = [
  { target: '@new-order', title: 'New order', content: 'Everything starts here.', placement: 'bottom' },
  { target: '@history', title: 'History', content: 'Past orders, by day.' },
  { title: 'Ready', content: 'You can open this tour again from Help.' },
]
</script>

<template>
  <div class="flex gap-4">
    <MButton v-tour-step="'new-order'" icon="add">New order</MButton>
    <MButton v-tour-step="'history'" variant="outlined">History</MButton>
    <MButton variant="text" @click="open = true">Show me around</MButton>
    <MTour v-model="open" :steps="steps" />
  </div>
</template>
```

### Tutorial: each step moves on when it is done

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MSwitch, MTextField, MTour, vTourStep } from '@m3ui-vue/m3ui-vue'
import type { TourStep } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const note = ref('')
const pinned = ref(false)
const steps: TourStep[] = [
  { target: '@note-text', title: 'Write a note', content: 'Anything you like.', advanceOn: 'input', hint: 'Click the field and type.' },
  { target: '@note-pin', title: 'Pin it', content: 'Pinned notes stay on top.', advanceOn: () => pinned.value },
  { target: '@note-save', title: 'Save', advanceOn: 'click' },
  { title: 'Your first note!', content: 'You learned it by doing it.', mood: 'excited' },
]
</script>

<template>
  <div class="flex flex-col gap-4">
    <MTextField v-model="note" v-tour-step="'note-text'" label="Note" />
    <MSwitch v-model="pinned" v-tour-step="'note-pin'" label="Pinned" />
    <MButton v-tour-step="'note-save'">Save</MButton>
    <MButton variant="text" @click="open = true">Teach me</MButton>
    <MTour v-model="open" :steps="steps" mode="tutorial" mascot />
  </div>
</template>
```

### Across pages, started from anywhere

```ts
// tours.ts, imported once in main.ts. App.vue has <MTourHost /> outside the router view.
import { defineTour, useTour } from '@m3ui-vue/m3ui-vue'

defineTour({
  id: 'welcome',
  auto: true, // once, on its own, for who has not seen it
  version: 1, // change it to show the tour again
  steps: [
    { route: '/orders', target: '@new-order', title: 'New order', content: 'Everything starts here.' },
    { route: '/tables', target: '@floor', title: 'Your tables' },
  ],
})

export function showWelcome() {
  useTour().start('welcome')
}
```

### Branches

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MTour, vTourStep } from '@m3ui-vue/m3ui-vue'
import type { TourStep } from '@m3ui-vue/m3ui-vue'

const open = ref(true)
const steps: TourStep[] = [
  { id: 'role', title: 'What do you do here?', choices: [
    { label: 'I wait tables', icon: 'room_service', next: 'tables' },
    { label: 'I run the register', icon: 'point_of_sale', next: 'payments' },
  ] },
  { id: 'tables', target: '@tables', title: 'Your tables', next: null },
  { id: 'payments', target: '@payments', title: 'Payments', next: null },
]
</script>

<template>
  <div class="flex gap-4">
    <MButton v-tour-step="'tables'">Tables</MButton>
    <MButton v-tour-step="'payments'">Payments</MButton>
    <MTour v-model="open" :steps="steps" />
  </div>
</template>
```

## Pitfalls

- 2.4.0 no longer lifts the target: there is no `m3-tour-highlight` class, `position` or `z-index` on it, so CSS that relied on them does nothing.
- On windows narrower than 600px the card is docked; `compact-layout="anchored"` keeps it beside the target.
- `MTourHost` goes in App.vue outside the router view, once: inside a page, a tour ends when the page changes.

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/utility/MTour.vue and https://m3ui.dev/components/utility/mtour
