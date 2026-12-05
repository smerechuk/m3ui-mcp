---
name: MSnackbar
category: feedback
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Snackbar"
  url: "https://m3.material.io/components/snackbar"
  expressive: false
since: null
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MSnackbar }
related: [useToast, useNotification, MAlert, MDialog, MSpinner]
keywords: [snackbar, toast, notification, undo, transient message, feedback, action toast, loading toast]
sources:
  - "pkg:src/components/MSnackbar.vue"
  - "pkg:src/composables/useToast.ts"
  - "pkg:dist/api.json"
  - "lib@ed784d6:CHANGELOG.md"
  - "docs@a6729cf:src/pages/composables/useToast.vue"
  - "docs@a6729cf:scripts/generate-llms.mjs"
  - "https://m3.material.io/components/snackbar"
  - "pkg:src/styles/theme.css:5"
  - "pkg:src/components/MAlert.vue:40-44"
  - "pkg:src/composables/dynamicColor.ts"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

The visual host for toasts: `useToast()` mounts it once on `document.body` the first time a toast is shown, and it renders the stack with variants, an optional action, a close button, a countdown bar and a repeat counter. You normally never write `<MSnackbar>` yourself (source: pkg:src/components/MSnackbar.vue:2-5; pkg:src/composables/useToast.ts:34-41).

## Usage

### When to use

- Do not place the component. Call `useToast()` (`success`, `error`, `warning`, `info`, `loading`, `show`) from any script; the snackbar appears. The full call surface is in the `useToast` card.
- Short, transient feedback after an action: "Zapisano", "Wysłano do Base", an undo offer with `action: { label: 'Cofnij', onClick }` (source: pkg:src/composables/useToast.ts:9; pkg:src/composables/useToast.ts:49-57).
- Progress of a quick background job: `loading()` then `update(id, { loading: false, ... })` (source: pkg:src/composables/useToast.ts:107-124).

### When not to use

- Errors that must persist or block: `MAlert` (inline) or `MDialog`.
- Several simultaneous long messages: `useNotification` (the notification host, a separate stack).
- A message that needs a screen-reader announcement: see Accessibility; there is no live region.
- The upstream docs host `MSnackbar` on the `useToast` page and the component has no demo page of its own, so the category `feedback` is assigned by this knowledge base (source: docs@a6729cf:scripts/generate-llms.mjs:247).

## Anatomy and variants

- Container: a `fixed` column with `z-[300]` and `pointer-events-none`; each toast row re-enables pointer events. Position comes from `useToast().position`: `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center` (default), `bottom-right` (source: pkg:src/components/MSnackbar.vue:21-39; pkg:src/composables/useToast.ts:5-7; pkg:src/composables/useToast.ts:30).
- Toast card: width `min-w-64 max-w-xs`, `rounded`, elevation 3, text `body-medium`; leading icon (24px) or a spinner while `loading`, message, optional action button, close button. With a `description` the message becomes a `label-large` title and the description a second `body-small` line at 80% opacity (source: pkg:src/components/MSnackbar.vue:96-158; pkg:src/components/MSnackbar.vue:123-127).
- Variants by `variant` (`info`, `success`, `warning`, `error`), each with its own icon (`info`, `check_circle`, `warning`, `error`) and its own role pair: `secondary-container`, `success-container`, `warning-container` and `error-container` (source: pkg:src/components/MSnackbar.vue:50-87).
- A custom `color` option replaces the variant colours with that background and white text (source: pkg:src/components/MSnackbar.vue:111-112; pkg:src/composables/useToast.ts:56).
- What each variant paints (all theme roles since 1.11.0; before, success and warning used fixed hex colors):

| Variant | Container | Icon | Theme-aware |
|---|---|---|---|
| `info` (also the fallback for an unknown variant) | `bg-secondary-container text-on-secondary-container` | `on-secondary-container` at 70 % | yes |
| `success` | `bg-success-container text-on-success-container`, a ring of `on-success-container` at 8 % | `text-success` | yes |
| `warning` | `bg-warning-container text-on-warning-container`, a ring of `on-warning-container` at 8 % | `text-warning` | yes |
| `error` | `bg-error-container text-on-error-container` | `text-error` | yes |

  The action button, close button and countdown bar use the variant's `on-*-container` role at 10 %, 60 % and 25 % (source: pkg:src/components/MSnackbar.vue:57-86).
- `color` accepts any CSS colour string, including `var(--color-primary)`, because it is written to `style.backgroundColor` as given. The text, action, close and countdown colours are then fixed white (`text-white`, `white/90`, `white/60`, `white/30`), so contrast is your responsibility and a light `color` makes the text unreadable (source: pkg:src/components/MSnackbar.vue:111-112; pkg:src/components/MSnackbar.vue:120; pkg:src/components/MSnackbar.vue:134; pkg:src/components/MSnackbar.vue:148; pkg:src/components/MSnackbar.vue:160).
- `useToast().warning()` follows the theme: the `warning` role keeps its `theme.css` amber under a ready-made palette and is harmonized with the seed under `setSeed` or `MScheme` (source: pkg:src/components/MSnackbar.vue:70-78; pkg:src/composables/dynamicColor.ts:80-97).
- `icon: null` hides the icon; `icon: 'name'` replaces it (source: pkg:src/components/MSnackbar.vue:115-121; pkg:src/composables/useToast.ts:20).
- Repeat counter: toasts with the same message, the same `description` and the same variant, without an action and not loading, merge into one toast with a badge (`count >= 2`) instead of stacking (source: pkg:src/components/MSnackbar.vue:99-106; pkg:src/composables/useToast.ts:71-84).
- Countdown: a 2px bar at the bottom animates over `duration` ms (source: pkg:src/components/MSnackbar.vue:156-162).
- The M3 Snackbar is a single colour, single-line surface; variants, the counter and the progress bar are library extensions, as the changelog states (source: lib@ed784d6:CHANGELOG.md:1016).

## Behavior

- The host is created lazily by the first `show()`: `createApp(...)` mounted on a `div#m3-toast-host` appended to `body`; it does nothing when `document` is undefined (source: pkg:src/composables/useToast.ts:26-41; pkg:src/composables/useToast.ts:67).
- Because the host is a separate Vue app, it does not see your app's `provide`; the plugin registers the locale as an app-wide fallback so the close label follows `createM3UI({ locale })` (source: lib@ed784d6:CHANGELOG.md:793).
- Default duration is 4000 ms, 6000 ms for `error`, and `0` means "stay" (always for `loading`) (source: pkg:src/composables/useToast.ts:87).
- Pressing the action runs `onClick` and dismisses the toast; the close button dismisses only (source: pkg:src/components/MSnackbar.vue:135-140; pkg:src/components/MSnackbar.vue:150).
- There is no pause on hover or focus and no Escape handler: timers are plain timeouts (source: pkg:src/composables/useToast.ts:89); the template has no keyboard handler (inferred from source: pkg:src/components/MSnackbar.vue:94-167).
- Toasts with an action are never merged, even when the text is identical (source: pkg:src/composables/useToast.ts:72-75).
- A merged toast restarts its timer (source: pkg:src/composables/useToast.ts:76-82).
- Toast state (`toasts`, `position`) is module-level, shared by the whole app (source: pkg:src/composables/useToast.ts:29-30).

## Styling

- Prop `closeAriaLabel` is the only prop of the component (source: pkg:dist/api.json).
- The look is hard-wired in the component's utility classes and scoped CSS; change tone with `variant` or `color`, and position with `useToast().position`, not with overrides (source: pkg:src/components/MSnackbar.vue:23-39; pkg:src/components/MSnackbar.vue:50-88).
- An app that used `color` to get a themed success or warning toast before 1.11.0 can drop it: the variants use the roles now, and `color` keeps forcing white text (source: pkg:src/components/MSnackbar.vue:61-78; pkg:src/components/MSnackbar.vue:111-112).
- `max-w-xs` (320px) wraps long Polish messages; keep messages short (source: pkg:src/components/MSnackbar.vue:97).
- Stack order animations use grid-row collapse, 220 ms in and 300 ms out with the curve `cubic-bezier(0.2, 0, 0, 1)` (source: pkg:src/components/MSnackbar.vue:185-221).

## Accessibility

- No `role="status"`, `aria-live` or `aria-atomic` on the container or the toast: a new toast is not announced to screen readers (searched the file for `role` and `aria-`; only the close button's `aria-label` exists) (inferred from source: pkg:src/components/MSnackbar.vue:94-167). Material Web's snackbar does announce (see `content/material-web/components/snackbar.md`).
- Close button: 32x32 px, `aria-label` from `closeAriaLabel` or locale key `close` (source: pkg:src/components/MSnackbar.vue:145-150).
- The action button is about 28 px tall (`px-2 py-1` on `label-large`), under the 48 px touch minimum; on a phone with gloves it is easy to miss and the toast disappears after 4 s (inferred from source: pkg:src/components/MSnackbar.vue:133).
- Time limit: an action toast vanishes on a timer with no way to pause it; set a long `duration` (or `0`) for actions that matter and give a second path to the same action (inferred from source: pkg:src/composables/useToast.ts:87-89).

## SSR / Nuxt

- `useToast().show` calls are safe in any context: `ensureMounted()` returns when `document` is undefined, so the host mounts only in the browser (source: pkg:src/composables/useToast.ts:34-36).
- The toast list and timers are module-level; calling `show` during server rendering would push to state shared by all requests and set a timer, though nothing renders. Call toasts from client-only code (event handlers, mounted hooks) (inferred from source: pkg:src/composables/useToast.ts:25-30; pkg:src/composables/useToast.ts:86-91).
- In Nuxt the composable is auto-imported as `useM3Toast`; the component is registered as `<MSnackbar>` but you should not render it (source: pkg:dist/api.json).
- It is a separate Vue app inside `body`, not part of the Nuxt app tree: Vue devtools and app-level plugins (i18n, router) are not available inside it (inferred from source: pkg:src/composables/useToast.ts:40).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MButton, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
</script>

<template>
  <MButton @click="toast.success('Zapisano')">Zapisz</MButton>
</template>
```

### Typical: undo action with a longer duration

The action runs and dismisses the toast. A longer `duration` gives time to reach the button (source: pkg:src/components/MSnackbar.vue:135-140).

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
const items = ref(['A-01', 'A-02', 'A-03'])

function remove(code: string) {
  const index = items.value.indexOf(code)
  items.value.splice(index, 1)
  toast.info(`Usunięto ${code}`, {
    duration: 8000,
    action: {
      label: 'Cofnij',
      onClick: () => items.value.splice(index, 0, code),
    },
  })
}
</script>

<template>
  <ul>
    <li v-for="code in items" :key="code">
      {{ code }}
      <MButton variant="text" @click="remove(code)">Usuń</MButton>
    </li>
  </ul>
</template>
```

### Advanced: loading toast turned into a result

`loading()` returns the toast id; `update` with `loading: false` restarts a dismiss timer (4000 ms unless `duration` is in the patch) (source: pkg:src/composables/useToast.ts:107-124).

```vue
<script setup lang="ts">
import { MButton, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
toast.position.value = 'top-center'

async function sync() {
  const id = toast.loading('Synchronizacja z Base…')
  try {
    await new Promise((resolve) => setTimeout(resolve, 1500)) // your request
    toast.update(id, { loading: false, variant: 'success', message: 'Zsynchronizowano', duration: 3000 })
  } catch {
    toast.update(id, { loading: false, variant: 'error', message: 'Synchronizacja nie powiodła się', duration: 6000 })
  }
}
</script>

<template>
  <MButton @click="sync">Synchronizuj</MButton>
</template>
```

### Scenario: scan feedback on the phone

Short text, error tone, and a long enough duration to read while holding a scanner.

```vue
<!-- nuxt -->
<script setup lang="ts">
const toast = useM3Toast()

function onScanRejected(code: string) {
  toast.error(`Nieznany kod ${code}`, { duration: 6000 })
}

defineExpose({ onScanRejected })
</script>

<template>
  <slot />
</template>
```

## Pitfalls

- Do not render `<MSnackbar>` in a template and also call `useToast()`: the composable mounts its own host, so you would get two (source: pkg:src/composables/useToast.ts:34-41).
- No announcement for screen readers, no pause on hover, no Escape (see Accessibility and Behavior).
- Identical toasts merge with a counter badge; a counter on a repeated "Zapisano" is expected, and a changed message or variant creates a new toast (source: pkg:src/composables/useToast.ts:71-84).
- `loading` toasts stay until you `update` or `dismiss` them; forgetting the `catch` branch leaves a spinner on the screen forever (source: pkg:src/composables/useToast.ts:87; pkg:src/composables/useToast.ts:122-124).
- Updating `loading: true` back on is not handled (the timer logic only runs when `loading` becomes false) (inferred from source: pkg:src/composables/useToast.ts:111-119).
- Position is shared state: `position.value = ...` moves every toast of the app, not one (source: pkg:src/composables/useToast.ts:30).
- The countdown bar shrinks toward the start edge: `origin-left`, and `m3-rtl:origin-right` on a right-to-left page (source: pkg:src/components/MSnackbar.vue:159).
- Before 1.10.2 that direction followed the page's `lang`, not `dir`: Tailwind's lightningcss rewrote the `m3-rtl:` variant's `:dir(rtl)` into `:lang(ar)`, `:lang(he)`… checks, so a `dir="rtl"` page in another language was not mirrored. 1.10.2 matches the `dir` attribute; on an older version also set a right-to-left `lang` (source: pkg:src/styles/theme.css:6-11; lib@ed784d6:CHANGELOG.md:80; pkg:src/components/MSnackbar.vue:159).

## Demo

- Hosted on the `useToast` page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/composables/useToast.vue; llms page: https://m3ui.dev/composables/msnackbar.md (source: docs@a6729cf:scripts/generate-llms.mjs:247).
