---
name: useAutoGrow
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3AutoGrow }
ssr: ok
since: "1.2.0"
related: [MTextField, MSearchField]
keywords: [textarea, auto grow, autosize, auto resize, multiline, chat composer, comment box, min rows, max rows, grows with text, pole wieloliniowe, automatyczna wysokość, rosnące pole tekstowe, textarea rośnie, komentarz, notatka, wiersze]
sources:
  - "pkg:src/composables/useAutoGrow.ts"
  - "pkg:src/components/MTextField.vue"
  - "pkg:src/__tests__/useAutoGrow.test.ts"
  - "pkg:src/index.ts"
  - "lib@9a05736:CHANGELOG.md"
  - "docs@51b7fdc:src/pages/composables/useAutoGrow.vue"
  - "https://m3ui.dev/composables/useautogrow.md"
verified: { by: "v02-motion-feedback-effects", at: "2026-11-27", method: "test-read" }
---

## Summary

Makes any `<textarea>` as tall as its text, between `minRows` and `maxRows`, scrolling beyond the maximum; it follows typing, width changes and programmatic text changes, and returns `resize()` for other cases (source: pkg:src/composables/useAutoGrow.ts:15-21; pkg:src/composables/useAutoGrow.ts:72-77).

## Usage

- For a multi-line `MTextField` do not call it yourself: set `multiline`, `autoGrow`, `rows` (the minimum) and `maxRows`; the field calls this composable (source: pkg:src/components/MTextField.vue:82-86; pkg:src/__tests__/useAutoGrow.test.ts:85-102).
- Use the composable for a raw `<textarea>` of your own: a chat composer, a comment box, a notes field styled with your classes (source: pkg:src/composables/useAutoGrow.ts:15-19).
- `target` is a ref, a getter or an element; `null` or `undefined` detaches it (the textarea goes back to its own height) (source: pkg:src/composables/useAutoGrow.ts:21; pkg:src/composables/useAutoGrow.ts:47-56).

## Returns

| Field | Meaning |
|---|---|
| `resize()` | Re-measures and sets the height now; call it after changing the text in a way the composable cannot see (source: pkg:src/composables/useAutoGrow.ts:26-45) |

Options (`AutoGrowOptions`): `minRows` (default 1), `maxRows` (unset = grows without limit), `value` (a ref or getter of the text, so programmatic changes such as clearing after send resize it); `minRows` and `maxRows` may be refs or getters and are watched (source: pkg:src/composables/useAutoGrow.ts:3-13; pkg:src/composables/useAutoGrow.ts:73-74).

## Lifecycle and SSR

- The element is attached after render (`flush: 'post'`), so a template ref works; nothing touches the DOM on the server (source: pkg:src/composables/useAutoGrow.ts:72).
- It adds an `input` listener and a `ResizeObserver` (when available) and removes both in `onBeforeUnmount`, but only if there is a current component instance. Outside a component nothing is removed on its own: detach by passing `null` as the target (source: pkg:src/composables/useAutoGrow.ts:47-70; pkg:src/composables/useAutoGrow.ts:75).
- Nuxt: auto-imported as `useM3AutoGrow`.

## Behavior

- Height = text height clamped between `minRows * lineHeight` and `maxRows * lineHeight`, with padding and border added when the textarea is `border-box`. Line height is the computed one; with `line-height: normal` it uses 1.5 times the font size, and 24 px if that is unknown (source: pkg:src/composables/useAutoGrow.ts:28-37).
- It sets `style.height` in px and `style.overflowY` to `auto` only when the text exceeds the maximum, otherwise `hidden` (source: pkg:src/composables/useAutoGrow.ts:40-44; pkg:src/__tests__/useAutoGrow.test.ts:45-55).
- The width observer reacts only to width changes (text rewraps), because its own height writes would otherwise loop (source: pkg:src/composables/useAutoGrow.ts:59-66).
- Detaching clears the inline height and `overflowY` (source: pkg:src/composables/useAutoGrow.ts:50-54).
- `maxRows: 0` counts as unset (inferred from source: pkg:src/composables/useAutoGrow.ts:36-37).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useAutoGrow } from '@m3ui-vue/m3ui-vue'

const area = ref<HTMLTextAreaElement>()
const text = ref('')

useAutoGrow(area)
</script>

<template>
  <textarea ref="area" v-model="text" rows="1" class="w-full resize-none rounded-md border border-outline p-3" />
</template>
```

### Typical: bounded composer that clears after send

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, useAutoGrow } from '@m3ui-vue/m3ui-vue'

const area = ref<HTMLTextAreaElement>()
const text = ref('')

// `value` makes clearing the text from code shrink the field
useAutoGrow(area, { minRows: 1, maxRows: 5, value: text })

function send() {
  if (!text.value.trim()) return
  // ...send text.value
  text.value = ''
}
</script>

<template>
  <div class="flex items-end gap-2">
    <textarea
      ref="area"
      v-model="text"
      rows="1"
      placeholder="Napisz wiadomość"
      class="flex-1 resize-none rounded-md border border-outline bg-surface p-3 text-body-large"
    />
    <MButton icon="send" @click="send">Wyślij</MButton>
  </div>
</template>
```

### Advanced: reactive limits and a manual resize

```vue
<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { MSwitch, useAutoGrow } from '@m3ui-vue/m3ui-vue'

const area = ref<HTMLTextAreaElement>()
const text = ref('')
const expanded = ref(false)

// limits follow reactive state
const maxRows = computed(() => (expanded.value ? 12 : 4))
const { resize } = useAutoGrow(area, { minRows: 2, maxRows })

function insertTemplate() {
  text.value += '\nUwagi: '
  // `value` was not given, so tell it that the text changed
  nextTick(resize)
}
</script>

<template>
  <MSwitch v-model="expanded" label="Szeroki edytor" />
  <textarea ref="area" v-model="text" class="w-full resize-none rounded-md border border-outline p-3" />
  <button type="button" @click="insertTemplate">Wstaw szablon</button>
</template>
```

### The ready-made field

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTextField } from '@m3ui-vue/m3ui-vue'

const note = ref('')
</script>

<template>
  <MTextField v-model="note" label="Notatka" multiline auto-grow :rows="2" :max-rows="6" />
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const area = ref<HTMLTextAreaElement>()
useM3AutoGrow(area, { maxRows: 6 })
</script>

<template>
  <textarea ref="area" class="w-full resize-none" />
</template>
```

### Scenario: order note on the warehouse phone

A note about a package grows up to four lines instead of showing a scrollbar inside a small card. The ready-made field is the right choice here.

```vue
<script setup lang="ts">
import { MTextField } from '@m3ui-vue/m3ui-vue'

const note = defineModel<string>({ default: '' })
</script>

<template>
  <MTextField v-model="note" label="Uwagi do paczki" multiline auto-grow :rows="1" :max-rows="4" />
</template>
```

## Pitfalls

- Give the textarea `resize-none` (or `resize: none`): a drag handle fights the computed height. `MTextField` drops its handle itself when `autoGrow` is on (source: pkg:src/__tests__/useAutoGrow.test.ts:85-93).
- Typing is tracked by itself; text changed from code is not, unless you pass `value` or call `resize()` (source: pkg:src/composables/useAutoGrow.ts:57; pkg:src/composables/useAutoGrow.ts:74).
- The textarea has to be rendered and measurable: inside `display: none` or a collapsed container `scrollHeight` is 0. Call `resize()` after showing it (inferred from source: pkg:src/composables/useAutoGrow.ts:40-41).
- A CSS `min-height` or `max-height` on the element still applies on top of the row limits (inferred from source: pkg:src/composables/useAutoGrow.ts:43).
- The `rows` attribute does not set the minimum; `minRows` does (source: pkg:src/composables/useAutoGrow.ts:35).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/composables/useAutoGrow.vue ; site: https://m3ui.dev/composables/useautogrow. Added in 1.2.0 (source: lib@9a05736:CHANGELOG.md:315).
