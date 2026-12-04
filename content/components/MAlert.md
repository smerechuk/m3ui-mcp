---
name: MAlert
category: feedback
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MAlert }
related: [MSnackbar, MDialog, MConfirmDialog, MEmptyState, MResult, MButton]
keywords: [alert, banner, inline message, notice, info, success, warning, error, callout, status message]
sources:
  - "pkg:src/components/MAlert.vue"
  - "pkg:src/__tests__/MAlert.test.ts"
  - "pkg:dist/api.json"
  - "docs@6fd42e9:src/pages/components/feedback/MAlert.vue"
  - "pkg:src/components/MSnackbar.vue:50-60"
  - "lib@79fce0d:CHANGELOG.md"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

An inline banner for contextual status messages in four tones (info, success, warning, error), with an optional title, close button and action row. It is part of the page flow, not an overlay (source: pkg:src/components/MAlert.vue:58-85).

## Usage

### When to use

- A message that belongs to a specific block of the screen and should stay visible until the cause is fixed: a failed API sync above the order list, a missing scanner permission above the scan field, a form-level error above the submit button.
- A persistent message that needs a follow-up action: put buttons in the `actions` slot (source: pkg:src/components/MAlert.vue:71-73).

### When not to use

- A short, transient confirmation ("Zapisano", "Cofnij"): `MSnackbar` through `useToast`.
- A decision that blocks work: `MDialog` or `MConfirmDialog`.
- An empty list or a finished flow: `MEmptyState` or `MResult`.
- Material 3 has no alert/banner component in the current spec, so there is no M3 rule to cite; the library's own tone roles are the contract (inferred from source: pkg:src/components/MAlert.vue:34-55).

## Anatomy and variants

- Root `div`: leading icon, text column (optional bold `title`, default slot body, optional `actions` row), optional close button on the right (source: pkg:src/components/MAlert.vue:58-85).
- `type` selects both icon and colour roles; there is no other variant or size (source: pkg:src/components/MAlert.vue:34-55):

| `type` | Icon | Container / text | Icon colour |
|---|---|---|---|
| `info` (default) | `info` | `bg-primary-container` / `text-on-primary-container` | `text-primary` |
| `success` | `check_circle` | `bg-success-container` / `text-on-success-container` | `text-success` |
| `warning` | `warning` | `bg-warning-container` / `text-on-warning-container` | `text-warning` |
| `error` | `error` | `bg-error-container` / `text-on-error-container` | `text-error` |

- The icon is fixed per type and cannot be replaced; there is no `icon` prop or slot (source: pkg:src/components/MAlert.vue:13-23).
- `success`, `warning` and `error` use their own status roles (`warning*` since 1.11.0; it was the tertiary pair before). There is no `info` role, so `info` borrows the primary pair, while `MSnackbar` paints info with `secondary-container`: an inline info alert and an info toast differ (source: pkg:src/components/MAlert.vue:34-55; pkg:src/components/MSnackbar.vue:50-60; lib@79fce0d:CHANGELOG.md:31).
- The warning and success roles keep the `theme.css` colors under a ready-made palette and are harmonized with the seed under `setSeed` or `MScheme` (see the `color` foundation card). `MAlert` has no `color` prop or class hook to swap its container; for another status color build your own banner from role classes (source: pkg:src/components/MAlert.vue:13-28; pkg:src/components/MAlert.vue:59).

## Behavior

- `closeable` only draws the close button; clicking it emits `close` and nothing else. The component keeps no visibility state, so the parent must hide it with `v-if` (source: pkg:src/components/MAlert.vue:32; pkg:src/components/MAlert.vue:75-83; pkg:src/__tests__/MAlert.test.ts:43-50).
- Without `closeable` there is no `<button>` in the DOM, so an alert with no actions has no tab stop (source: pkg:src/__tests__/MAlert.test.ts:36-41).
- Content is not announced when it appears: the root has no `role` or `aria-live` (see Accessibility).

## Styling

- Shape `rounded-md`, padding `p-4`, title `text-label-large font-medium`, body `text-body-medium` (source: pkg:src/components/MAlert.vue:59; pkg:src/components/MAlert.vue:67-68).
- Colours are role classes from the table above; change tone with `type`, not with `class="bg-..."` overrides, so the dark theme and contrast levels keep working (inferred from source: pkg:src/components/MAlert.vue:34-55).
- `class` falls through to the root `div` (single root, no `inheritAttrs: false`) (inferred from source: pkg:src/components/MAlert.vue:58). Use it for width and margin only.
- The `success` tone uses the `success` colour role, which is not part of the M3 baseline scheme but is in the library's token set (source: pkg:src/components/MAlert.vue:41-43).

## Accessibility

- No `role="alert"`, `role="status"` or `aria-live` anywhere in the template: an alert inserted after load is not read out by a screen reader. If the message must be announced (a scan error), wrap it in your own live region, for example `<div role="status">` that stays mounted, or pass `role="alert"` as an attribute: `<MAlert role="alert">` (inferred from source: pkg:src/components/MAlert.vue:58-85).
- Close button: `aria-label` is `closeAriaLabel`, else the locale key `close` (`M3Locale.close`, English "Close") (source: pkg:src/components/MAlert.vue:79; pkg:src/__tests__/MAlert.test.ts:52-58). Provide a localized `M3Locale` or pass `close-aria-label` (e.g., `close-aria-label="Zamknij"`).
- The close button is 32x32 px (`h-8 w-8`), below the 48 px touch-target guidance; on a phone prefer a persistent alert with an action button (`MButton`) over `closeable` (source: pkg:src/components/MAlert.vue:78).
- The icon is decorative; meaning is carried by colour plus icon plus your text, which is enough for non-colour cues. Do not rely on the tone alone: write "Błąd:" or a title (inferred from source).

## SSR / Nuxt

- Pure template, no browser API: renders identically on the server (source: pkg:src/components/MAlert.vue:58-85).
- Auto-imported as `<MAlert>`; no composable.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MAlert } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MAlert type="warning" title="Brak połączenia">
    Zmiany zapiszą się po odzyskaniu sieci.
  </MAlert>
</template>
```

### Typical: dismissible alert owned by the parent

The parent owns visibility; `close` does not hide anything by itself.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAlert } from '@m3ui-vue/m3ui-vue'

const visible = ref(true)
</script>

<template>
  <MAlert
    v-if="visible"
    type="success"
    title="Wysłano"
    closeable
    close-aria-label="Zamknij komunikat"
    @close="visible = false"
  >
    Etykieta została wygenerowana i czeka w kolejce wydruku.
  </MAlert>
</template>
```

### Advanced: error with retry, announced to screen readers

`role` is an extra attribute and falls through to the root element (inferred from source: pkg:src/components/MAlert.vue:58). The retry button sits in the `actions` slot.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAlert, MButton } from '@m3ui-vue/m3ui-vue'

const error = ref<string | null>('Nie udało się pobrać zamówień z API.')
const retrying = ref(false)

async function retry() {
  retrying.value = true
  try {
    await new Promise((resolve) => setTimeout(resolve, 800)) // your fetch
    error.value = null
  } finally {
    retrying.value = false
  }
}
</script>

<template>
  <MAlert v-if="error" type="error" title="Synchronizacja nie powiodła się" role="alert">
    {{ error }}
    <template #actions>
      <MButton variant="text" :loading="retrying" @click="retry">Spróbuj ponownie</MButton>
    </template>
  </MAlert>
</template>
```

### Scenario: sync banner above the picking list (phone)

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{ offline: boolean; pendingScans: number }>()
</script>

<template>
  <MAlert v-if="props.offline" type="warning" title="Tryb offline">
    {{ props.pendingScans }} skanów czeka na wysłanie. Pracuj dalej, zsynchronizujemy po powrocie sieci.
  </MAlert>
</template>
```

## Pitfalls

- `close` does not remove the alert (the event description says so); forgetting `v-if` makes the close button look broken (source: pkg:src/components/MAlert.vue:7-8).
- `type="info"` is `primary-container`, not the `secondary-container` of an info toast (see Anatomy and variants) (source: pkg:src/components/MAlert.vue:34-39).
- A `type` outside the four literals (a runtime string from an API) makes `config[type]` undefined and the render throws; map external statuses to `info | success | warning | error` first (source: pkg:src/components/MAlert.vue:34-64).
- No live region: errors that appear after an action are silent for assistive technology unless you add `role="alert"` or an outer live region (inferred from source).
- `closeAriaLabel` shows no default in `api.json` (`null`); the fallback is the locale string, so without a custom `M3Locale` it yields the English "Close" (source: pkg:src/components/MAlert.vue:79).
- Long `title` and body wrap (`min-w-0 flex-1`); there is no truncation (source: pkg:src/components/MAlert.vue:66).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/feedback/MAlert.vue; site: https://m3ui.dev/components/feedback/malert.
- No example application uses it.
