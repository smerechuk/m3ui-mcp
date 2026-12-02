---
name: useContainerTransform
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3ContainerTransform }
ssr: ok
since: "1.1.4"
related: [MContainerTransform, MCard, MDialog, MBottomSheet, useSpring]
keywords: [container transform, shared element, expand card, hero transition, card to detail, open from element, morph, expanded view, controller, material motion, przejście kontenera, rozwijanie karty, widok szczegółów, element współdzielony, animacja otwarcia, karta do szczegółów, morfing]
sources:
  - "pkg:src/composables/useContainerTransform.ts"
  - "pkg:src/components/MContainerTransform.vue"
  - "pkg:src/composables/_containerTransform.ts"
  - "pkg:src/__tests__/MContainerTransform.test.ts"
  - "pkg:src/index.ts"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/composables/useContainerTransform.vue"
  - "https://m3.material.io/styles/motion/transitions/transition-patterns"
  - "https://m3ui.dev/composables/usecontainertransform.md"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A small controller (`isOpen`, `item`, `source`, `open`, `close`) that connects many elements, such as a grid of cards, with one `<MContainerTransform :controller>` elsewhere: `open($event, item)` from a click makes that element grow into the expanded view, which shows `item`, and `close()` shrinks it back (source: pkg:src/composables/useContainerTransform.ts:31-59).

## Usage

- Use it when the elements that open the expanded view are not inside it in the template (a list or grid of cards, one detail). When there is a single trigger, skip the controller: put the trigger in the default slot of `MContainerTransform` and call the slot's `open()` (source: pkg:src/components/MContainerTransform.vue:65-66; pkg:src/components/MContainerTransform.vue:271-274).
- The pattern is Material's container transform: one container turns into another and keeps the user oriented (https://m3.material.io/styles/motion/transitions/transition-patterns). The component is described as a port of Android's `MaterialContainerTransform` (source: pkg:src/components/MContainerTransform.vue:3-10).
- The expanded view is chosen with the `mode` prop of `MContainerTransform`: `fullscreen` (default), `dialog` (centred panel) or `custom` (placed by your classes) (source: pkg:src/components/MContainerTransform.vue:28-33).

## Returns

`ContainerTransformController<T>` (source: pkg:src/composables/useContainerTransform.ts:7-18):

| Field | Meaning |
|---|---|
| `isOpen` | `Ref<boolean>`: the expanded view is open or opening |
| `item` | `Ref<T \| undefined>`: what the last `open` was given; shown by the `#expanded` slot |
| `source` | `ShallowRef<HTMLElement \| null>`: the element it grows from and shrinks back into |
| `open(origin?, item?)` | `origin` is an `Event` (its `currentTarget`, else `target`), an element, a component instance (its `$el`) or nothing; sets `source`, `item` and `isOpen` (source: pkg:src/composables/useContainerTransform.ts:20-29; pkg:src/composables/useContainerTransform.ts:50-54) |
| `close()` | Sets `isOpen` to false |

## Lifecycle and SSR

- The composable only creates refs: no listeners, no lifecycle hooks, no DOM access, so it is safe on the server and can be created anywhere, not only in `setup`. Each call is an independent controller (source: pkg:src/composables/useContainerTransform.ts:42-58).
- All work happens in `MContainerTransform`, which renders its panel through a `Teleport` to `body` only while open, so nothing is rendered on the server (source: pkg:src/components/MContainerTransform.vue:275-276).
- Nuxt: auto-imported as `useM3ContainerTransform`; `MContainerTransform` is auto-registered under its name.

## Behavior

- `open` called with no usable origin keeps the previous `source` (`originElement(origin) ?? source.value`), so a keyboard shortcut can reopen from the last card; with none at all the view opens without a transform (source: pkg:src/composables/useContainerTransform.ts:51; pkg:src/components/MContainerTransform.vue:177-183; pkg:src/components/MContainerTransform.vue:186).
- While open, the source element is hidden with `visibility: hidden`, and a clone of it takes part in the morph; closing restores it and returns focus to it (source: pkg:src/components/MContainerTransform.vue:112-116; pkg:src/components/MContainerTransform.vue:122-128).
- The transform lasts 500 ms opening and 400 ms closing (source: pkg:src/composables/_containerTransform.ts:21-22).
- It is skipped (the view just appears) under `prefers-reduced-motion`, when the source is no longer in the DOM, or when either box has no size (source: pkg:src/components/MContainerTransform.vue:183-186; pkg:src/components/MContainerTransform.vue:200-204).
- Closing during the opening, or reopening during the closing, turns the running animation around instead of jumping (source: pkg:src/components/MContainerTransform.vue:171-176; pkg:src/components/MContainerTransform.vue:192-198; pkg:src/__tests__/MContainerTransform.test.ts:101-149).
- Escape closes it (through the library's Escape stack), and so does Android's back where the browser has `CloseWatcher`, unless `closeOnBack` is `false`; with a scrim, a click on it closes it in `dialog` and `custom` modes unless `persistent` (source: pkg:src/components/MContainerTransform.vue:213-246; pkg:src/components/MContainerTransform.vue:282; pkg:src/__tests__/MContainerTransform.test.ts:151-171).
- The test exercises exactly this controller pattern: two buttons open the same panel with different `item`s, and the clicked button is the hidden one (source: pkg:src/__tests__/MContainerTransform.test.ts:262-279).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MButton, MContainerTransform, useContainerTransform } from '@m3ui-vue/m3ui-vue'

const detail = useContainerTransform()
</script>

<template>
  <MButton @click="detail.open($event)">Otwórz</MButton>

  <MContainerTransform :controller="detail" label="Szczegóły" mode="dialog">
    <template #expanded="{ close }">
      <div class="p-6">
        <p>Widok rozwinięty</p>
        <MButton variant="text" @click="close">Zamknij</MButton>
      </div>
    </template>
  </MContainerTransform>
</template>
```

### Typical: a grid of cards, one detail

```vue
<script setup lang="ts">
import { MButton, MCard, MContainerTransform, useContainerTransform } from '@m3ui-vue/m3ui-vue'

interface Recipe { id: string; title: string; text: string }

defineProps<{ recipes: Recipe[] }>()

// T types `item` for the #expanded slot
const detail = useContainerTransform<Recipe>()
</script>

<template>
  <div class="grid grid-cols-2 gap-3">
    <MCard
      v-for="r in recipes"
      :key="r.id"
      :title="r.title"
      clickable
      @click="detail.open($event, r)"
    />
  </div>

  <MContainerTransform :controller="detail" label="Przepis">
    <template #expanded="{ item, close }">
      <article v-if="item" class="p-6">
        <h2 class="text-headline-small">{{ item.title }}</h2>
        <p>{{ item.text }}</p>
        <MButton @click="close">Wróć</MButton>
      </article>
    </template>
  </MContainerTransform>
</template>
```

### Advanced: side panel, no scrim, opened from code

`custom` mode lets your classes place the panel; without a scrim the page stays usable and a press outside closes it. `open` can also be given an element or a component instance.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MContainerTransform, useContainerTransform } from '@m3ui-vue/m3ui-vue'

const detail = useContainerTransform<{ code: string }>()
const fab = ref<HTMLElement>()

function openFromFab() {
  detail.open(fab.value, { code: 'A-12' })   // an element works as origin, no event needed
}
</script>

<template>
  <button ref="fab" type="button" class="rounded-full bg-primary-container p-4" @click="openFromFab">Szczegóły</button>

  <MContainerTransform
    :controller="detail"
    mode="custom"
    :scrim="false"
    close-on-back
    class="inset-y-0 right-0 w-96 max-w-full"
    label="Panel szczegółów"
  >
    <template #expanded="{ item, close }">
      <div v-if="item" class="flex h-full flex-col gap-3 p-4">
        <p class="text-title-medium">Lokalizacja {{ item.code }}</p>
        <MButton variant="text" @click="close">Zamknij</MButton>
      </div>
    </template>
  </MContainerTransform>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const detail = useM3ContainerTransform<{ title: string }>()
</script>

<template>
  <MCard title="Pozycja" clickable @click="detail.open($event, { title: 'Pozycja' })" />
  <MContainerTransform :controller="detail" label="Pozycja">
    <template #expanded="{ item, close }">
      <div class="p-6">{{ item?.title }} <MButton @click="close">Zamknij</MButton></div>
    </template>
  </MContainerTransform>
</template>
```

### Scenario: order card to detail

On the manager's list a card morphs into the order's detail instead of a plain route change; on the phone `fullscreen` keeps the picker in one task. A route per order is still the right choice if the detail needs a URL (back button, sharing): this composable does not touch the history.

```vue
<script setup lang="ts">
import { MCard, MContainerTransform, useContainerTransform } from '@m3ui-vue/m3ui-vue'

interface OrderSummary { id: string; number: string; status: string }

defineProps<{ orders: OrderSummary[] }>()

const detail = useContainerTransform<OrderSummary>()
</script>

<template>
  <ul class="grid gap-2">
    <li v-for="o in orders" :key="o.id">
      <MCard :title="o.number" :subtitle="o.status" clickable @click="detail.open($event, o)" />
    </li>
  </ul>

  <MContainerTransform :controller="detail" label="Szczegóły zamówienia">
    <template #expanded="{ item, close }">
      <section v-if="item" class="p-4">
        <button type="button" class="mb-3" @click="close">Wróć do listy</button>
        <h2 class="text-headline-small">{{ item.number }}</h2>
      </section>
    </template>
  </MContainerTransform>
</template>
```

## Pitfalls

- Create the controller inside `setup` (or a component-scoped composable), not at module level: it is plain state, so a module-level controller is shared by every server request in SSR, and its `isOpen` and `item` would leak between users (source: pkg:src/composables/useContainerTransform.ts:42-58).
- `open()` on a controller that is already open only replaces `item` and `source`: the expanded view does not play a new transform, and the first source stays hidden until the view closes. Call `close()` before opening another element (inferred from source: pkg:src/components/MContainerTransform.vue:229-237; pkg:src/composables/useContainerTransform.ts:50-54).
- The controller does not render anything; the `MContainerTransform` that reads it must be mounted, or `open` changes state with nothing to show.
- One controller drives one `MContainerTransform`; use separate controllers for separate expanded views (inferred from source: pkg:src/components/MContainerTransform.vue:55-56).
- The origin must be the element you want to grow: `open($event)` uses `currentTarget`, so for a wrapper component the click handler's target is the component root. In a nested handler use `open(el)` with the element explicitly (source: pkg:src/composables/useContainerTransform.ts:20-29).
- The morph is not tied to the router: closing does not navigate, and the browser back button is not intercepted (Android back via `CloseWatcher` is) (source: pkg:src/components/MContainerTransform.vue:209-227).
- The panel is teleported to `body`; styles scoped to a parent component do not reach it (source: pkg:src/components/MContainerTransform.vue:275).
- Keep a stable source element: if its list re-renders and the element disappears while open, the close falls back to no transform (source: pkg:src/components/MContainerTransform.vue:200).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/composables/useContainerTransform.vue ; site: https://m3ui.dev/composables/usecontainertransform. Added in 1.1.4 (source: lib@5999b7c:CHANGELOG.md:504).
