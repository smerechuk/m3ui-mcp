---
name: useDebounce
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3Debounce }
ssr: ok
since: null
related: [MSearchField, MAutocomplete, MMultiAutocomplete, MTextField]
keywords: [debounce, delay, throttle, search as you type, typeahead, input delay, wait until typing stops, cancel, opóźnienie, wyszukiwanie przy pisaniu, wstrzymaj wywołanie, anulowanie, szukaj po wpisaniu]
sources:
  - "pkg:src/composables/useDebounce.ts"
  - "pkg:src/__tests__/useDebounce.test.ts"
  - "pkg:src/components/MAutocomplete.vue"
  - "pkg:src/components/MTextField.vue"
  - "pkg:src/index.ts"
  - "docs@51b7fdc:src/pages/composables/useDebounce.vue"
  - "https://m3ui.dev/composables/usedebounce.md"
verified: { by: "v02-motion-feedback-effects", at: "2026-11-27", method: "test-read" }
---

## Summary

Wraps a function so it runs once, `ms` milliseconds after the last call, with the arguments of that last call; returns `debounced` and `cancel`, and cancels a pending call when the component unmounts (source: pkg:src/composables/useDebounce.ts:3-23; pkg:src/__tests__/useDebounce.test.ts:18-49).

## Usage

- Use it for search-as-you-type, validation on idle and resize-style handlers inside a component. It is the same helper the library's own autocompletes use for their filter input (source: pkg:src/components/MAutocomplete.vue:96).
- It is trailing-edge only: there is no immediate first call, no `maxWait` and no `flush` (inferred from source: pkg:src/composables/useDebounce.ts:6-12).
- `fn` is typed `(...args: any[]) => void`, so the arguments are not type-checked against it; wrap the call or type the parameters of `fn` yourself (source: pkg:src/composables/useDebounce.ts:3).

## Returns

| Field | Meaning |
|---|---|
| `debounced(...args)` | Restarts the timer; after `ms` of quiet calls `fn(...args)` once (source: pkg:src/composables/useDebounce.ts:6-12) |
| `cancel()` | Drops a pending call (source: pkg:src/composables/useDebounce.ts:14-19; pkg:src/__tests__/useDebounce.test.ts:51-62) |

## Lifecycle and SSR

- It calls `onBeforeUnmount(cancel)`, so it must run in a component's `setup` (or another place with an active instance); outside one Vue warns that there is no active component instance and no cleanup is registered (source: pkg:src/composables/useDebounce.ts:21).
- `ms` is read once; changing it later does nothing, because the closure keeps the first value (inferred from source: pkg:src/composables/useDebounce.ts:3-12).
- Safe on the server: it only creates a timer when `debounced` is called (source: pkg:src/composables/useDebounce.ts:4-12).
- Nuxt: auto-imported as `useM3Debounce`.

## Behavior

- Each call clears the previous timer, so a steady stream of calls shorter than `ms` apart never fires (source: pkg:src/__tests__/useDebounce.test.ts:34-49).
- After the call runs or is cancelled the internal timer is reset, so the next `debounced` starts fresh (source: pkg:src/composables/useDebounce.ts:9-10; pkg:src/composables/useDebounce.ts:15-18).
- Unmounting cancels a pending call, so `fn` never runs on a destroyed component (source: pkg:src/composables/useDebounce.ts:21; pkg:src/__tests__/useDebounce.test.ts:64-75).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTextField, useDebounce } from '@m3ui-vue/m3ui-vue'

const query = ref('')
const result = ref('')
const { debounced } = useDebounce((q: string) => { result.value = `Szukam: ${q}` }, 300)

function onInput(value: string) {
  query.value = value
  debounced(value)
}
</script>

<template>
  <MTextField :model-value="query" label="Szukaj" @update:model-value="onInput" />
  <p>{{ result }}</p>
</template>
```

### Typical: search with cancel on clear

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSearchField, useDebounce } from '@m3ui-vue/m3ui-vue'

const query = ref('')
const items = ref<string[]>([])

async function search(q: string) {
  const res = await fetch(`/api/items?q=${encodeURIComponent(q)}`)
  items.value = await res.json()
}

const { debounced, cancel } = useDebounce(search, 350)

function onUpdate(value: string) {
  query.value = value
  if (!value) {
    cancel()          // an empty field shows the full list immediately
    search('')
    return
  }
  debounced(value)
}
</script>

<template>
  <MSearchField :model-value="query" @update:model-value="onUpdate" />
  <ul>
    <li v-for="item in items" :key="item">{{ item }}</li>
  </ul>
</template>
```

### Advanced: ignore stale answers

`useDebounce` does not abort a request that already started. Guard against an older response arriving after a newer one.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSearchField, useDebounce } from '@m3ui-vue/m3ui-vue'

const results = ref<string[]>([])
let latest = 0

async function run(q: string) {
  const ticket = ++latest
  const res = await fetch(`/api/items?q=${encodeURIComponent(q)}`)
  const data: string[] = await res.json()
  if (ticket === latest) results.value = data   // drop answers that are no longer the latest
}

const { debounced } = useDebounce(run, 300)
const query = ref('')
</script>

<template>
  <MSearchField v-model="query" @update:model-value="debounced" />
  <p v-for="r in results" :key="r">{{ r }}</p>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const text = ref('')
const { debounced } = useM3Debounce((v: string) => navigateTo({ query: { q: v } }), 400)
</script>

<template>
  <MTextField v-model="text" label="Szukaj" @update:model-value="debounced" />
</template>
```

### Scenario: warehouse search box

A picker types a location or SKU on a phone; one lookup after the typing pause saves requests against the data layer.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MSearchField, useDebounce } from '@m3ui-vue/m3ui-vue'

const term = ref('')
const emit = defineEmits<{ search: [term: string] }>()

// 300 ms is a starting point; tune it on the device
const { debounced } = useDebounce((t: string) => emit('search', t.trim()), 300)
</script>

<template>
  <MSearchField v-model="term" @update:model-value="debounced" />
</template>
```

## Pitfalls

- Must be created during `setup`; calling it inside an event handler leaves the pending call without cleanup and warns.
- Arguments are `any[]`: no type safety between `debounced` and `fn`.
- A debounced async function does not cancel the request in flight; use a ticket or `AbortController` (see Advanced).
- `MTextField` and the autocompletes already have a `debounce` prop and a `debounced` event (the autocompletes use this composable for it); prefer those for a plain field, and do not stack your own delay on top (source: pkg:src/components/MAutocomplete.vue:96-97; pkg:src/components/MTextField.vue:57-58).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/composables/useDebounce.vue ; site: https://m3ui.dev/composables/usedebounce.
