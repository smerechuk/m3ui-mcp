---
name: MMentionField
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.6.1"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MMentionField }
related: [MTextField, MRichTextEditor, MAutocomplete, MForm]
keywords: [mention, tag, at mention, hashtag, autocomplete, composer, chat, comment]
sources:
  - "pkg:src/components/MMentionField.vue:1-62"
  - "pkg:src/components/MMentionField.vue:64-136"
  - "pkg:src/components/MMentionField.vue:137-322"
  - "pkg:src/components/MMentionField.vue:324-389"
  - "pkg:src/__tests__/MMentionField.test.ts:53-163"
  - "pkg:dist/api.json"
  - "lib@9f843a3:CHANGELOG.md:221"
  - "docs@5c4de07:src/pages/components/inputs/MMentionField.vue"
  - "https://nuxt.com/docs/4.x/api/components/teleports"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MMentionField` is a text field (multi-line by default) that opens a pick list at the caret when you type a trigger
character (`@`, `#`, or any character configured in `sources`). Items come from a static array or an async
`search(query, signal)` function (debounced, aborted when replaced). Arrow keys move, Enter or Tab picks, Escape closes.
The text is the `v-model`, plain; the picked items still present in it are `v-model:mentions` with their ids. Built on
`MTextField` (source: pkg:src/components/MMentionField.vue:2-15).

## Usage

### When to use

- Chat composer or comment box with @user mentions or #tag lookup.
- Fields where references to entities (users, issues, tasks) are embedded as plain text and the ids are kept next to it.

### When not to use

- Full rich text with formatting (bold, links, images): use `MRichTextEditor`.
- Plain autocomplete without trigger characters: use `MAutocomplete`.

## Anatomy and variants

- The component has two roots: a wrapper `<div>` around the `MTextField` (all fallthrough attributes and `class` go on this
  wrapper because `inheritAttrs` is `false`), and a `<Teleport to="body">` with the list. The list is rendered only while
  open (source: pkg:src/components/MMentionField.vue:61-62; pkg:src/components/MMentionField.vue:324-327; pkg:src/components/MMentionField.vue:350-353).
- The list is `fixed z-500 max-h-72 overflow-auto rounded-xs bg-surface-container shadow-elevation-2`, 288px wide, placed
  under the caret (or above it when there is no room) and kept inside the viewport (source: pkg:src/components/MMentionField.vue:271-284;
  pkg:src/components/MMentionField.vue:357).
- Each entry shows an avatar image (`avatar`), a Material Symbol in a circle (`icon`) or initials (`MAvatar`), then the
  `label` and a second `description` line, both truncated; the `#item` slot (`{ item, source, active }`) replaces all of it
  (source: pkg:src/components/MMentionField.vue:29-40; pkg:src/components/MMentionField.vue:375-385).
- While a `search` is running without results the list shows a spinner row (locale `loading`); with no results it shows "No
  results" (locale `noResults`) (source: pkg:src/components/MMentionField.vue:360-363).
- Forwarded to `MTextField`: `label`, `variant`, `multiline`, `rows`, `autoGrow`, `maxRows`, `leadingIcon`, `hint`, `error`,
  `errorLabel`, `rules`, `validateOn`, `validateDebounce`, `name`, `required`, `disabled`. There is no `placeholder`,
  `fieldBg` or `readonly` prop (source: pkg:src/components/MMentionField.vue:64-106; pkg:src/components/MMentionField.vue:326-347).

## Behavior

- **Trigger detection**: after each text change, caret move, click and key up the component looks at the text before the
  caret. A trigger counts only at the start of a word (start of the text or after whitespace), and the query after it must
  contain no whitespace and be at most 40 characters. If several sources match, the one closest to the caret wins. A
  selection (not a collapsed caret) or `disabled` closes the list (source: pkg:src/components/MMentionField.vue:142-164;
  pkg:src/components/MMentionField.vue:261-265; pkg:src/__tests__/MMentionField.test.ts:54-71).
- **Static `items`** are filtered by label ignoring case and accents; labels that start with the query come first; `limit`
  (default 8) caps the list. A source with `items` and no hits shows no list at all (source: pkg:src/components/MMentionField.vue:135;
  pkg:src/components/MMentionField.vue:166-178).
- **`search(query, signal)`** runs after `debounce` ms (default 200); starting a new query aborts the previous request
  (`signal`) and a result for an outdated query is dropped. A rejection with a live signal shows "No results". A source with
  `search` opens the list immediately, in the loading state (source: pkg:src/components/MMentionField.vue:135; pkg:src/components/MMentionField.vue:179-196;
  pkg:src/__tests__/MMentionField.test.ts:117-132).
- **Picking** (click, Enter without Shift, or Tab) replaces the trigger and the query with `trigger + label + " "` (a trailing space),
  moves the caret after it, and emits `update:modelValue`, `mention(item, trigger)` and `update:mentions`
  (source: pkg:src/components/MMentionField.vue:208-224; pkg:src/components/MMentionField.vue:247-259; pkg:src/__tests__/MMentionField.test.ts:72-96).
- **`mentions` tracking**: a mention stays while its exact `trigger + label` text is in the text, as many times as the text
  appears; editing the text away removes it and emits `update:mentions` (source: pkg:src/components/MMentionField.vue:226-245;
  pkg:src/__tests__/MMentionField.test.ts:97-105). It is matched by text, not by position, so two items with the same label
  share one text token.
- **Keys while the list is open** (arrows, Enter, Tab) are handled in a capture-phase listener and `preventDefault`ed before
  your own `@keydown` sees them. A composer that sends on Enter must check `e.defaultPrevented`. With the list closed
  or empty, Enter types normally; Escape closes the list through the Escape stack (source: pkg:src/components/MMentionField.vue:247-259;
  pkg:src/components/MMentionField.vue:267; pkg:src/components/MMentionField.vue:325; pkg:src/__tests__/MMentionField.test.ts:106-116;
  pkg:src/__tests__/MMentionField.test.ts:133-157).
- **Focus out** of the field closes the list; list entries use `mousedown.prevent`, so clicking one keeps the focus in the
  field (source: pkg:src/components/MMentionField.vue:325; pkg:src/components/MMentionField.vue:372).
- **Form**: `rules`, `validateOn`, `validateDebounce`, `name`, `required` and `disabled` are handled by the inner
  `MTextField`, which registers with an enclosing `MForm`. `MMentionField` exposes only `focus()` and `insert(text)`; there
  is no `validate()` or `resetValidation()` on it (source: pkg:src/components/MMentionField.vue:304-321; pkg:src/components/MMentionField.vue:337-345).
- **`insert(text)`** writes at the caret (or replaces the selection), focuses the field and re-detects, so `insert('@')`
  from a button opens the list (source: pkg:src/components/MMentionField.vue:307-320).
- **Events**: `update:modelValue`, `update:mentions`, `mention`, `blur` (no payload) (source: pkg:src/components/MMentionField.vue:110-115).

## Styling

- The field follows `MTextField` (filled or outlined, `rows` 3 and `autoGrow` by default); `maxRows` caps the growth
  (source: pkg:src/components/MMentionField.vue:107; pkg:src/components/MMentionField.vue:330-334).
- `class` and `style` go on the wrapper `<div>` around the field, not on the `MTextField`, so a width utility on `class`
  sizes the wrapper (source: pkg:src/components/MMentionField.vue:61-62; pkg:src/components/MMentionField.vue:325).
- The list uses a fixed 288px width and the `surface-container` role, independent of the field's width
  (source: pkg:src/components/MMentionField.vue:271; pkg:src/components/MMentionField.vue:357).

## Accessibility

- While mounted, the input is made an ARIA combobox with `watchEffect`: `aria-autocomplete="list"`, `aria-controls` (the
  list id), `aria-expanded`, and `aria-activedescendant` for the active option. These are set with `setAttribute` on the
  input after mount, so they are not in the server HTML; `aria-controls` points at the list id even when the list is not
  rendered (source: pkg:src/components/MMentionField.vue:288-297).
- The list is `role="listbox"` named by the field `label`; entries are `role="option"` with `aria-selected`; the loading
  and empty rows are `role="status"` (source: pkg:src/components/MMentionField.vue:351-369).
- The active entry scrolls into view when arrows move it (source: pkg:src/components/MMentionField.vue:249-253).

## SSR / Nuxt

The Teleport and `useFollowAnchor` suspicion is refuted: the list is v-if="open" and `open` is false until the user types a
trigger, so the teleported content is not rendered on the server or on first hydration, and `useFollowAnchor` attaches its
`window` listeners only while `open` (source: pkg:src/components/MMentionField.vue:135; pkg:src/components/MMentionField.vue:286;
pkg:src/components/MMentionField.vue:350-353; pkg:src/composables/_useFollowAnchor.ts:81-107). Setup uses `useId` (stable across
SSR), no `Date`, `Math.random` or `navigator`; `caretRect` (which builds a hidden mirror `div` in `document.body`) and the ARIA
`setAttribute` calls run only after mount or on user input. The server renders the wrapper `<div>` plus empty Teleport
comment markers. Auto-imported as `<MMentionField>`.

- **Nuxt and `Teleport to="body"`**: Nuxt documents SSR support for teleports to the #teleports target only, and expects `<ClientOnly>` for other targets such as `body` (source: https://nuxt.com/docs/4.x/api/components/teleports). While the teleported part is closed (v-if) there is nothing to hydrate, but if a hydration warning ever names the teleport (for example after opening it before hydration finishes), wrap the component in `<ClientOnly>`.

## Examples

### Example 1

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMentionField, type MentionRef } from '@m3ui-vue/m3ui-vue'

const text = ref('')
const mentions = ref<MentionRef[]>([])

const sources = [
  {
    trigger: '@',
    items: [
      { id: '1', label: 'Alice' },
      { id: '2', label: 'Bob' },
    ],
  },
]
</script>

<template>
  <MMentionField
    v-model="text"
    v-model:mentions="mentions"
    :sources="sources"
    label="Comment"
  />
</template>
```

### Async search with a custom item

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMentionField, type MentionItem, type MentionSource } from '@m3ui-vue/m3ui-vue'

const text = ref('')

// Replace with your API; `signal` aborts a request the user has already replaced
async function findUsers(query: string, signal: AbortSignal): Promise<MentionItem[]> {
  const res = await fetch(`/api/users?q=${encodeURIComponent(query)}`, { signal })
  return (await res.json()) as MentionItem[]
}

const sources: MentionSource[] = [{ trigger: '@', search: findUsers, limit: 6 }]
</script>

<template>
  <MMentionField v-model="text" :sources="sources" label="Comment" :debounce="300">
    <template #item="{ item }">
      <span class="truncate">{{ item.label }} <small class="text-on-surface-variant">{{ item.description }}</small></span>
    </template>
  </MMentionField>
</template>
```

### Nuxt usage

```vue
<!-- nuxt -->
<script setup lang="ts">
const text = ref('')
const users = [
  { id: '1', label: 'Alice' },
  { id: '2', label: 'Bob' },
]
</script>
<template>
  <MMentionField v-model="text" :sources="[{ trigger: '@', items: users }]" label="Comment" />
</template>
```

### Multi-trigger with users and tags

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MMentionField } from '@m3ui-vue/m3ui-vue'

const text = ref('')
const sources = [
  { trigger: '@', items: [{ id: '1', label: 'Alice' }, { id: '2', label: 'Bob' }] },
  { trigger: '#', items: [{ id: 'bug', label: 'bug' }, { id: 'feature', label: 'feature' }] },
]
</script>
<template>
  <MMentionField v-model="text" :sources="sources" label="Write a comment" />
</template>
```

## Pitfalls

- The trigger must be at the start of a word (start of the text or after whitespace); a trigger inside a word
  (`mail@host`) is ignored (source: pkg:src/components/MMentionField.vue:153).
- The query cannot contain whitespace and is limited to 40 characters, so a multi-word label cannot be searched by its
  second word, although a label with spaces is inserted whole (source: pkg:src/components/MMentionField.vue:154-156; pkg:src/components/MMentionField.vue:32).
- The text keeps only `trigger + label` plus a trailing space; ids live in `v-model:mentions`. Persist both, and match
  mentions on the server by id, not by re-parsing the text (source: pkg:src/components/MMentionField.vue:213; pkg:src/components/MMentionField.vue:218).
- Items still in the text are tracked automatically (deletions remove them from `mentions`), by label text, so two
  different items with the same label are indistinguishable once in the text (source: pkg:src/components/MMentionField.vue:226-237).
- For async sources, a replaced request is aborted: pass `signal` to `fetch`, otherwise the old request continues (source: pkg:src/components/MMentionField.vue:180-189).
- Enter, Tab and the arrows are taken while the list is open and not empty; a send-on-Enter handler must check
  `e.defaultPrevented`, or Enter will both pick and send (source: pkg:src/components/MMentionField.vue:8-9; pkg:src/components/MMentionField.vue:247-259).
- Attributes and `class` go to the wrapper `<div>`, not to the `<textarea>`; pass input attributes through the props
  that exist (`rows`, `maxRows`, `name`); there is no `placeholder` prop (source: pkg:src/components/MMentionField.vue:61-62; pkg:src/components/MMentionField.vue:64-106).
- No `validate()` is exposed; to trigger validation use an enclosing `MForm` (source: pkg:src/components/MMentionField.vue:304-321).
- `sources` triggers are single characters in practice: the text is scanned with `lastIndexOf(trigger)`, and the label
  is written right after it (source: pkg:src/components/MMentionField.vue:43-46; pkg:src/components/MMentionField.vue:150).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mmentionfield
- GitHub: https://github.com/m3ui-vue/m3ui-vue-docs/blob/5c4de073918af4bead20f473912331222125ff80/src/pages/components/inputs/MMentionField.vue
- Used by example apps: none in the registry.
