---
id: loading-error-empty
title: "One data screen, four states: loading, error with retry, empty, list"
devices: [phone, tablet, desktop]
components: [MLoadingIndicator, MResult, MEmptyState, MButton, MList, MListItem]
composables: []
guidelines: [accessibility, interaction-states]
keywords: [loading state, error state, empty state, retry, try again, network error, offline, no data, first run, fetch states, loading error empty, placeholder screen]
sources:
  - "pkg:src/components/MLoadingIndicator.vue:190"
  - "pkg:src/components/MLoadingIndicator.vue:193-194"
  - "pkg:src/components/MResult.vue:7-8"
  - "pkg:src/components/MResult.vue:29-35"
  - "pkg:src/components/MResult.vue:62-70"
  - "pkg:src/components/MEmptyState.vue:16"
verified:
  by: "R3"
  at: "2026-12-04"
  method: source-read
---

## When

Use it for any screen that loads a collection: while it loads show progress, when the request fails say so and offer a retry, when it succeeds with nothing in it explain what goes here and how to add the first item, and otherwise show the list. One state at a time, chosen from one variable.

For a list with a search field whose search can find nothing see the `list-search-empty-state` recipe; for skeletons and progress bars see `loading-states`.

## Components

- `MLoadingIndicator`: the M3 shape-changing indicator; `size` (default 48), `contained`, `color`, `label`. It has `role="status"` and its `label` as `aria-label`, and it is `inline-flex`, so center it yourself (source: pkg:src/components/MLoadingIndicator.vue:190; pkg:src/components/MLoadingIndicator.vue:193-194).
- `MResult` with `status="error"`: an icon in an error container, a title (`<h2>`), a description, the `#actions` slot for the retry button and the default slot for extra text below it. Each status has its own icon; `status="500"` shows `cloud_off` and the code "500" above it (source: pkg:src/components/MResult.vue:7-8; pkg:src/components/MResult.vue:29-35; pkg:src/components/MResult.vue:62-70).
- `MEmptyState`: `icon`, `title`, `description`, `#actions`; `compact` for a smaller version inside a card or a panel (source: pkg:src/components/MEmptyState.vue:16).
- `MList` / `MListItem` for the loaded rows.

## M3 guideline

Every state says what is happening and what the user can do next: an error names the problem in plain words and has one clear action ("Spróbuj ponownie"), an empty state explains the screen and offers to create the first item. Keep the page frame (title, main action) the same in every state, so only the content area changes.

## Code

### Projects with the four states and one live announcement

```vue
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { MButton, MEmptyState, MList, MListItem, MLoadingIndicator, MResult } from '@m3ui-vue/m3ui-vue'

interface Project { id: number, name: string, updated: string }

const projects = ref<Project[]>([])
const loading = ref(true)
const failed = ref(false)

// One variable decides what is shown: the order of the checks is the order of the states.
const state = computed(() => (loading.value ? 'loading' : failed.value ? 'error' : projects.value.length ? 'list' : 'empty'))

// A region that is always in the page: screen readers announce a change of its text, not a newly inserted element.
const announcement = computed(() => ({
  loading: 'Wczytywanie projektów',
  error: 'Nie udało się wczytać projektów',
  empty: 'Brak projektów',
  list: `Wczytano projekty: ${projects.value.length}`,
})[state.value])

// Replace with your API call.
async function fetchProjects(): Promise<Project[]> {
  await new Promise((resolve) => setTimeout(resolve, 800))
  return [{ id: 1, name: 'Magazyn Kraków', updated: 'wczoraj' }]
}

async function load() {
  loading.value = true
  failed.value = false
  try {
    projects.value = await fetchProjects()
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}

function createProject() {
  projects.value = [...projects.value, { id: Date.now(), name: 'Nowy projekt', updated: 'teraz' }]
}

onMounted(load)
</script>

<template>
  <main class="mx-auto flex min-h-dvh max-w-3xl flex-col gap-4 bg-surface p-4">
    <header class="flex flex-wrap items-center justify-between gap-4">
      <h1 class="text-headline-small text-on-surface">Projekty</h1>
      <MButton icon="add" :disabled="state === 'loading'" @click="createProject">Nowy projekt</MButton>
    </header>

    <p class="sr-only" aria-live="polite">{{ announcement }}</p>

    <div v-if="state === 'loading'" class="flex flex-1 flex-col items-center justify-center gap-4">
      <MLoadingIndicator :size="64" label="Wczytywanie projektów" />
      <p class="text-body-medium text-on-surface-variant">Wczytywanie projektów…</p>
    </div>

    <MResult
      v-else-if="state === 'error'"
      status="error"
      title="Brak połączenia"
      description="Nie udało się wczytać projektów. Sprawdź połączenie z internetem i spróbuj ponownie."
    >
      <template #actions>
        <MButton icon="refresh" @click="load">Spróbuj ponownie</MButton>
      </template>
    </MResult>

    <MEmptyState
      v-else-if="state === 'empty'"
      icon="folder_open"
      title="Nie masz jeszcze projektów"
      description="Projekt zbiera zamówienia i zadania jednego klienta."
    >
      <template #actions>
        <MButton icon="add" @click="createProject">Utwórz pierwszy projekt</MButton>
      </template>
    </MEmptyState>

    <MList v-else dividers>
      <MListItem v-for="p in projects" :key="p.id" :title="p.name" :subtitle="`Zmieniono ${p.updated}`" icon="folder" />
    </MList>
  </main>
</template>
```

### The same states in Nuxt with useFetch

```vue
<!-- nuxt -->
<script setup lang="ts">
interface Project { id: number, name: string, updated: string }

// pending, error and data replace the three refs; refresh() is the retry
const { data, pending, error, refresh } = await useFetch<Project[]>('/api/projects', { default: () => [] })

const state = computed(() => (pending.value ? 'loading' : error.value ? 'error' : data.value.length ? 'list' : 'empty'))
</script>

<template>
  <main class="mx-auto flex min-h-dvh max-w-3xl flex-col gap-4 bg-surface p-4">
    <h1 class="text-headline-small text-on-surface">Projekty</h1>

    <div v-if="state === 'loading'" class="flex flex-1 items-center justify-center">
      <MLoadingIndicator :size="64" label="Wczytywanie projektów" />
    </div>
    <MResult v-else-if="state === 'error'" status="error" title="Brak połączenia" description="Nie udało się wczytać projektów.">
      <template #actions>
        <MButton icon="refresh" @click="refresh()">Spróbuj ponownie</MButton>
      </template>
    </MResult>
    <MEmptyState v-else-if="state === 'empty'" icon="folder_open" title="Nie masz jeszcze projektów" />
    <MList v-else dividers>
      <MListItem v-for="p in data" :key="p.id" :title="p.name" :subtitle="`Zmieniono ${p.updated}`" icon="folder" />
    </MList>
  </main>
</template>
```

With `await useFetch` the server renders the list (or the error) already, so the page usually opens without the loading state; `pending` shows on `refresh()` and on client-side navigation. Add the `aria-live` announcement from the example above in the same way. M3UI components are auto-imported in Nuxt; `computed` and `useFetch` too.

## Phone

The states fill the free height under the header (`flex-1` with centered content), so the indicator, the error and the empty message sit in the middle of the screen, not at the top. Keep the retry button within thumb reach: on a phone it is the main action of the error state.

## Wide window

Keep the content at a reading width (`max-w-3xl`); a centered empty or error message across a 1400 px window looks lost. In a list-detail layout show these states inside the pane that loads, not over the whole screen.

## Pitfalls

- `MResult` and `MEmptyState` have no live region: a screen reader does not announce that an error replaced the spinner. Keep one `aria-live` element in the page and change its text, as above; putting `role="alert"` on an element that appears together with its text is announced unreliably.
- `MLoadingIndicator` is `inline-flex` and not centered by default: wrap it in a `flex … items-center justify-center` box (source: pkg:src/components/MLoadingIndicator.vue:190).
- `MResult status="error"` always shows the `error` icon and has no icon prop; for "offline" use `status="500"` (shows `cloud_off` and the code "500") only if showing the code is right, or `MEmptyState` with `icon="cloud_off"` and your own retry button (source: pkg:src/components/MResult.vue:29-35).
- `MResult` renders its title as `<h2>`; with the page title as `<h1>` the outline stays right, but do not put it inside another `<h2>` section (source: pkg:src/components/MResult.vue:62-70).
- Check `loading` before `error` and `error` before "empty": an empty array from a failed request is not an empty state.
- Do not show the spinner for very short loads: a flash of the indicator reads as a glitch. If your data usually comes in under 300 ms, show the indicator only after a short delay.
