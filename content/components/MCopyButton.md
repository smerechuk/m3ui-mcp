---
name: MCopyButton
category: buttons
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.6.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MCopyButton }
related: [MIconButton, MTooltip, MTextField]
keywords: [copy button, copy to clipboard, clipboard, copy text, copied feedback, copy icon, kopiuj, kopiowanie, schowek, skopiowano, przycisk kopiowania, kopiuj do schowka, numer, identyfikator]
sources:
  - "pkg:src/components/MCopyButton.vue:11-45"
  - "pkg:src/components/MCopyButton.vue:47-65"
  - "pkg:src/components/MCopyButton.vue:68-77"
  - "pkg:src/components/MIconButton.vue:228-246"
  - "pkg:src/__tests__/MCopyButton.test.ts:5-49"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md:1087"
  - "docs@b784151:src/pages/components/buttons/MCopyButton.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MCopyButton` is an `MIconButton` that copies the `value` prop to the clipboard on click and shows a check mark (and a "Copied" accessible name) for `resetDelay` milliseconds, emitting `copied` on success and `error` when the browser refuses (source: pkg:src/components/MCopyButton.vue:1-8; pkg:src/components/MCopyButton.vue:47-65).

## Usage

### When to use

- A value users routinely paste elsewhere: an order or tracking number, an API key, a URL, a code snippet.
- Next to a read-only field or inside a list row, where a full text button would be noise.

### When not to use

- Copying something that is not a string you can pass in advance: compute it first, or use `MIconButton` with your own handler (the component copies `value` as it is at click time) (source: pkg:src/components/MCopyButton.vue:52-55).
- Sharing to other apps: use the Web Share API from an `MIconButton`.
- A labelled action with text: `MButton` with your own clipboard call.

## Anatomy and variants

- A single `MIconButton`; the icon is `content_copy` and switches to `check` after a successful copy; both are props (`icon`, `copiedIcon`) (source: pkg:src/components/MCopyButton.vue:68-77; pkg:src/components/MCopyButton.vue:35-36).
- Forwarded to `MIconButton`: `variant` (`standard` default, `filled`, `tonal`, `outlined`), `shape`, `size` (tier or pixel number), `disabled`, `icon` and `label`. Other `MIconButton` props (`color`, `contentColor`, `iconSize`, `to`) are not forwarded (source: pkg:src/components/MCopyButton.vue:68-77).
- `label` and `copiedLabel` are the `aria-label` in each state (English defaults "Copy" and "Copied") (source: pkg:src/components/MCopyButton.vue:37-38; pkg:src/components/MCopyButton.vue:71).

## Behavior

- Click: if not `disabled`, awaits `navigator.clipboard.writeText(value)`; on success sets the copied state, emits `copied` with the value and (re)starts a timer of `resetDelay` ms (default 2000) that returns it to idle. A second click restarts the timer (source: pkg:src/components/MCopyButton.vue:52-63; pkg:src/__tests__/MCopyButton.test.ts:13-32).
- On any failure (permission denied, no Clipboard API) it emits `error` with the thrown value and stays idle (source: pkg:src/components/MCopyButton.vue:60-62; pkg:src/__tests__/MCopyButton.test.ts:34-42).
- When `disabled` nothing is copied (source: pkg:src/components/MCopyButton.vue:53; pkg:src/__tests__/MCopyButton.test.ts:44-48).
- The timer is cleared on unmount (source: pkg:src/components/MCopyButton.vue:65).

## Styling

- Everything is `MIconButton` styling: variant, size, shape. Use the `variant` prop; color overrides are not available (source: pkg:src/components/MCopyButton.vue:68-77).
- The check mark replaces the icon but does not change color; for a "success" tone listen to `copied` and show your own feedback (inferred from source: pkg:src/components/MCopyButton.vue:68-77).
- Attributes such as `class` fall through to the `MIconButton` root (inferred from source: pkg:src/components/MCopyButton.vue:68-77).

## Accessibility

- The accessible name is `label` ("Copy") and becomes `copiedLabel` ("Copied") during the success state. These strings are plain props with English defaults, not `M3Locale` keys: always pass Polish text in a Polish interface (source: pkg:src/components/MCopyButton.vue:37-38; pkg:src/components/MCopyButton.vue:71).
- There is no live region: a screen reader may not announce the change to "Copied". For important copies also show a visible message or a snackbar from the `copied` handler (inferred from source: pkg:src/components/MCopyButton.vue:68-77).
- Same touch-target caveat as `MIconButton`: `sm` is 40px; use `size="md"` or a pixel number of 48 or more for touch (inferred from source: pkg:src/components/MIconButton.vue:108-121).

## SSR / Nuxt

- Auto-imported as `<MCopyButton>`. The clipboard is touched only on click, never during render, so it is safe on the server (source: pkg:src/components/MCopyButton.vue:52-58).
- `navigator.clipboard` exists only in secure contexts (HTTPS or localhost): on plain HTTP the click ends in the `error` event (inferred from source: pkg:src/components/MCopyButton.vue:55; pkg:src/components/MCopyButton.vue:60-62).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MCopyButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MCopyButton value="ORD-2026-0001" />
</template>
```

### Typical: beside a value, with feedback

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCopyButton } from '@m3ui-vue/m3ui-vue'

const apiKey = 'pk_live_example_value'
const status = ref('')
</script>

<template>
  <div class="flex items-center gap-2">
    <code class="rounded-md bg-surface-container px-2 py-1 text-body-medium">{{ apiKey }}</code>
    <MCopyButton
      :value="apiKey"
      variant="tonal"
      label="Copy key"
      copied-label="Key copied"
      @copied="status = 'Copied to clipboard'"
      @error="status = 'Could not copy'"
    />
    <span class="text-body-small text-on-surface-variant" aria-live="polite">{{ status }}</span>
  </div>
</template>
```

### Advanced: custom icons and delay, larger touch target

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MCopyButton } from '@m3ui-vue/m3ui-vue'

const link = ref('https://example.com/share/123')
</script>

<template>
  <div class="flex items-center gap-2">
    <input v-model="link" class="rounded-md border border-outline-variant bg-transparent px-3 py-2" aria-label="Link" />
    <MCopyButton
      :value="link"
      icon="link"
      copied-icon="done_all"
      :size="48"
      variant="outlined"
      shape="squared"
      :reset-delay="4000"
      label="Copy link"
      copied-label="Link copied"
      :disabled="!link"
    />
  </div>
</template>
```

### Scenario: copy an order number

```vue
<!-- nuxt -->
<script setup lang="ts">
defineProps<{ orderNumber: string }>()
</script>

<template>
  <div class="flex items-center gap-1">
    <span class="text-title-medium">{{ orderNumber }}</span>
    <MCopyButton
      :value="orderNumber"
      size="md"
      label="Kopiuj numer zamówienia"
      copied-label="Skopiowano"
    />
  </div>
</template>
```

## Pitfalls

- Labels are English by default and are not taken from the locale: pass `label` and `copiedLabel` for every non-English UI (source: pkg:src/components/MCopyButton.vue:37-38).
- Only `string` values are copied; convert numbers, dates and objects yourself (source: pkg:src/components/MCopyButton.vue:13-14).
- On insecure origins (HTTP on a LAN address for a warehouse tablet, for example) the Clipboard API is unavailable and every click emits `error`: handle that event (inferred from source: pkg:src/components/MCopyButton.vue:55; pkg:src/components/MCopyButton.vue:60-62).
- Not forwarded: `color`, `contentColor`, `iconSize`, `to`, `checked`; the success state is shown only by the icon and the accessible name (source: pkg:src/components/MCopyButton.vue:68-77).
- `click` is not a declared emit, so a parent `@click` on `MCopyButton` falls through to the inner `MIconButton` root and runs in addition to the copy handler (it fires even while `disabled` is false but before the async copy has finished, and regardless of whether the copy succeeds). Use `@copied` / `@error` for logic that depends on the result. `class` and other attributes also fall through to the `<button>` (source: pkg:src/components/MCopyButton.vue:47; pkg:src/components/MCopyButton.vue:68-77).
- The accessible name is `label` ("Copy") or `copiedLabel` ("Copied") in English by default; they are not taken from `M3Locale`, so pass Polish strings (`label="Kopiuj"`, `copied-label="Skopiowano"`) (source: pkg:src/components/MCopyButton.vue:37-38; pkg:src/components/MCopyButton.vue:71).
- Layout is that of `MIconButton`: an inline-flex `shrink-0` square with inline `width`/`height` from `size`; `w-*` classes do not resize it (source: pkg:src/components/MIconButton.vue:166-168; pkg:src/components/MIconButton.vue:237).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/buttons/MCopyButton.vue and https://m3ui.dev/components/buttons/mcopybutton
- Used by the example apps flick and forge: https://m3ui.dev/examples
