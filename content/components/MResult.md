---
name: MResult
category: data-display
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MResult }
related: [MEmptyState, MAlert, MButton, MIcon]
keywords: [result, status page, success, error, "404", "403", "500", confirmation, outcome, wynik, sukces, błąd, strona błędu]
sources:
  - "pkg:src/components/MResult.vue"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs"
  - "lib@63e26b0:CHANGELOG.md:821"
  - "docs@a6d865f:src/pages/components/data-display/MResult.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

`MResult` renders a centered outcome or HTTP status screen (`success`, `error`, `warning`, `info`, `404`, `403`, `500`) with a status-colored icon badge, locale-aware default title and description (overridable via `title`/`description`), an `#actions` row, and a `#default` extra slot (source: pkg:src/components/MResult.vue:2-86; lib@63e26b0:CHANGELOG.md:821).

## Usage

### When to use

- End-of-flow confirmation screens (e.g. completed shipment, failed label print, blocked access) (source: pkg:src/components/MResult.vue:2-4).
- Full-page HTTP error states (`404`, `403`, `500`) where the numeric code is rendered in large display type above the icon (source: pkg:src/components/MResult.vue:15-19; pkg:src/components/MResult.vue:56-59).

### When not to use

- Empty search results, empty lists, or blank panels with a custom icon: use `MEmptyState`.
- Inline dismissible feedback banners inside a form or page: use `MAlert` or `useToast` (`MSnackbar`).

## Anatomy and variants

- **Root**: centered flex column `<div>` (`flex-col items-center justify-center gap-4 py-14 text-center`) (source: pkg:src/components/MResult.vue:55).
- **HTTP code** (`404`, `403`, `500` only): `<span>` in `text-display-small font-medium text-on-surface-variant/30` above the icon (source: pkg:src/components/MResult.vue:48-51; pkg:src/components/MResult.vue:57-59).
- **Icon circle**: `80×80` px (`h-20 w-20 rounded-full`) with a `40` px `MIcon` mapped by `status`:
  - `success`: `check_circle` on `bg-success-container text-on-success-container` (source: pkg:src/components/MResult.vue:29).
  - `error`: `error` on `bg-error-container text-on-error-container` (source: pkg:src/components/MResult.vue:30).
  - `warning`: `warning` on `bg-tertiary-container text-on-tertiary-container` (source: pkg:src/components/MResult.vue:31).
  - `info`: `info` on `bg-primary-container text-on-primary-container` (source: pkg:src/components/MResult.vue:32).
  - `404`: `search_off` on `bg-surface-container-high text-on-surface-variant` (source: pkg:src/components/MResult.vue:33).
  - `403`: `lock` on `bg-error-container text-on-error-container` (source: pkg:src/components/MResult.vue:34).
  - `500`: `cloud_off` on `bg-error-container text-on-error-container` (source: pkg:src/components/MResult.vue:35).
- **Text & slots**: `<h2>` (`text-headline-small font-medium text-on-surface`), `<p>` (`max-w-md text-body-large text-on-surface-variant`), centered `#actions` flex-wrap row, and `#default` slot underneath for secondary links or fine print (source: pkg:src/components/MResult.vue:67-85).

## Behavior

- **Locale defaults**: `title` and `description` fall back to `useLocale()` keys `result<Status>Title` and `result<Status>Desc` (e.g. `resultSuccessTitle`, `result404Desc`); passing `title` or `description` replaces the respective default (source: pkg:src/components/MResult.vue:38-46; pkg:src/components/MResult.vue:68-73; pkg:src/composables/useLocale.ts:798-811).
- **No events or exposed state**: `MResult` is purely presentational; attach handlers to buttons inside `#actions` (source: pkg:src/components/MResult.vue:14-86; pkg:dist/api.json).

## Styling

- **Semantic M3 container tokens**: uses `success-container`, `error-container`, `tertiary-container`, `primary-container`, and `surface-container-high` with their matching `on-*` roles, adapting automatically to palette and dark mode (source: pkg:src/components/MResult.vue:28-36; pkg:src/components/MResult.vue:62).
- **Root classes**: `class` falls through to the root `<div>` for adjusting padding or height (e.g. `min-h-[60vh]`) (inferred from source: pkg:src/components/MResult.vue:55).

## Accessibility

- **Heading level**: renders the title as `<h2>`; ensure the page context has an `<h1>` or appropriate heading structure above it (source: pkg:src/components/MResult.vue:67-69).
- **Status icon**: `MIcon` inside the icon circle has no `label`, so screen readers rely on the `<h2>` title and `<p>` description (source: pkg:src/components/MResult.vue:63).

## SSR / Nuxt

- **SSR safe**: pure template + `useLocale()`, verified in `ssr.test.ts` without a DOM (source: pkg:src/components/MResult.vue:10-86; pkg:src/__tests__/ssr.test.ts:51; pkg:src/__tests__/ssr.test.ts:71-84).
- **Nuxt**: auto-imported as `<MResult>` (source: nuxt:dist/module.mjs).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MResult } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MResult status="success" />
</template>
```

### Typical: order packed confirmation with actions and order reference

```vue
<script setup lang="ts">
import { MButton, MResult } from '@m3ui-vue/m3ui-vue'

const emit = defineEmits<{ nextOrder: []; printLabel: [] }>()
</script>

<template>
  <MResult
    status="success"
    title="Zamówienie #BL-48210 spakowane"
    description="Etykieta kurierska została przypisana i paczka jest gotowa do odbioru."
  >
    <template #actions>
      <MButton variant="filled" icon="qr_code_scanner" @click="emit('nextOrder')">Następne zamówienie</MButton>
      <MButton variant="outlined" icon="print" @click="emit('printLabel')">Drukuj ponownie</MButton>
    </template>
    <p class="text-body-small text-on-surface-variant">Stanowisko pakowania 03 · Kurier DPD</p>
  </MResult>
</template>
```

### Advanced: HTTP 404 / 403 error switcher for admin routes

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{ code: '404' | '403' | '500' }>()
const router = useRouter()

const titles: Record<'404' | '403' | '500', string> = {
  '404': 'Nie znaleziono zbiórki',
  '403': 'Brak uprawnień do panelu kierownika',
  '500': 'Błąd połączenia z bazą magazynu',
}
</script>

<template>
  <MResult :status="props.code" :title="titles[props.code]" class="min-h-[60vh]">
    <template #actions>
      <MButton variant="tonal" icon="arrow_back" @click="router.back()">Wróć</MButton>
      <MButton to="/admin" variant="filled">Panel główny</MButton>
    </template>
  </MResult>
</template>
```

## Pitfalls

- **Status colours are not one family**: there is no `warning` or `info` colour role, so `status="warning"` paints `tertiary-container` and `status="info"` paints `primary-container` (same as `MAlert`), while `success` and `error` use their own roles. `403` and `500` use the same red `error-container` as `error`, and `404` is neutral `surface-container-high`. For a real amber warning screen define your own `warning` role (see the `color` foundation card) and compose the screen from `MIcon` and your own markup (source: pkg:src/components/MResult.vue:28-36).
- **Heading and live region**: the title is a fixed `<h2>` and the root has no `role` or `aria-live`, so a result swapped in after an action is not announced; move focus to it or add `role="status"` yourself (source: pkg:src/components/MResult.vue:55; pkg:src/components/MResult.vue:67-69).
- **No custom `icon` prop**: unlike `MEmptyState`, `MResult` always picks the icon from `status` (`check_circle`, `error`, `warning`, `info`, `search_off`, `lock`, `cloud_off`) and cannot be overridden via a prop or slot (source: pkg:src/components/MResult.vue:28-36; pkg:dist/api.json).
- **Default English copy without a custom locale**: without passing a Polish `M3Locale` to `createM3UI({ locale })` (or `@m3ui-vue/nuxt` locale configuration), omitting `title` or `description` renders English defaults (source: pkg:src/components/MResult.vue:4-5; pkg:src/composables/useLocale.ts:798-811; lib@63e26b0:CHANGELOG.md:821).
- **Empty string `""` hides description, not `undefined`**: passing `description=""` evaluates `description ?? config.defaultDesc` to `""` (falsy in `v-if`), hiding the `<p>`, whereas omitting it shows the locale default (inferred from source: pkg:src/components/MResult.vue:72).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/data-display/MResult.vue and https://m3ui.dev/components/data-display/mresult
- Used by example apps: `desktop`, `store` (https://m3ui.dev/examples).
