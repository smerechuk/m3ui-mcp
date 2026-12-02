---
name: schemeRoles
kind: constant
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "0.9.2"
related: [generateScheme, schemeToCss, useColorPalette, useThemeTokens, MScheme]
keywords: [scheme roles, color roles, color tokens, role names, primary, surface container, on-primary, fixed roles, role list, role kolorów, nazwy ról, tokeny kolorów, schemat kolorów, lista ról]
sources:
  - "pkg:src/composables/dynamicColor.ts"
  - "pkg:src/composables/_themeTransition.ts"
  - "pkg:src/__tests__/dynamicColor.test.ts"
  - "lib@5999b7c:CHANGELOG.md"
  - "https://m3ui.dev/styles/colors.md"
  - "docs@b784151:src/pages/PalettesPage.vue"
verified: { by: "v01-theme-color-adaptive", at: "2026-11-27", method: "test-read" }
---

## Summary

The readonly list of the 48 colour roles a generated scheme sets, as `--color-<role>` variables: primary/secondary/tertiary/error each with `on-`, `-container`, `on-…-container`; `background`; the `surface*` family; `outline`, `outline-variant`; the inverse roles; `scrim`, `shadow`; and the `*-fixed` roles of primary, secondary and tertiary (source: pkg:src/composables/dynamicColor.ts:30-47).

## Usage

- Use it to iterate roles when exporting, previewing or validating a scheme (for example to render every swatch of `generateScheme()` output).
- The names are the same as the Tailwind colour utilities of the theme: a role `on-surface-variant` is `--color-on-surface-variant`, `text-on-surface-variant`, `bg-on-surface-variant` (source: pkg:src/composables/dynamicColor.ts:82-83; https://m3ui.dev/styles/colors.md).
- It does not contain `success*`: that family is a library extension kept out of generated schemes (source: pkg:src/composables/dynamicColor.ts:30).
- The theme-switch transition animates the same set plus `success` (and its `on-`, container variants) (source: pkg:src/composables/_themeTransition.ts:12-19).

## Behavior

- `Object.keys(scheme.light)` and `Object.keys(scheme.dark)` of a generated scheme equal this list, in this order (source: pkg:src/__tests__/dynamicColor.test.ts:7-11).
- The array is declared `as const`, so its element type is the union of role names, usable as a key type (source: pkg:src/composables/dynamicColor.ts:31-47).
- The `*-fixed*` roles are the same in light and dark (source: pkg:src/__tests__/dynamicColor.test.ts:16-19).

## Examples

### Minimal

```ts
import { schemeRoles } from '@m3ui-vue/m3ui-vue'

console.log(schemeRoles.length) // 48
```

### Typical: a table of roles for a generated scheme, light and dark

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { generateScheme, schemeRoles, type GeneratedScheme } from '@m3ui-vue/m3ui-vue'

const scheme = ref<GeneratedScheme | null>(null)
onMounted(async () => { scheme.value = await generateScheme('#0B6E4F') })
</script>

<template>
  <table v-if="scheme">
    <tbody>
      <tr v-for="role in schemeRoles" :key="role">
        <th scope="row">{{ role }}</th>
        <td><span class="inline-block size-5 rounded" :style="{ backgroundColor: scheme.light[role] }" /> {{ scheme.light[role] }}</td>
        <td><span class="inline-block size-5 rounded" :style="{ backgroundColor: scheme.dark[role] }" /> {{ scheme.dark[role] }}</td>
      </tr>
    </tbody>
  </table>
</template>
```

### Advanced: a typed role name for a helper

```ts
import { schemeRoles } from '@m3ui-vue/m3ui-vue'

export type SchemeRole = (typeof schemeRoles)[number]

export function roleVar(role: SchemeRole) {
  return `var(--color-${role})`
}
```

## Pitfalls

- Do not assume every `--color-*` variable on the page is in this list: `success`, `on-success`, `success-container` and `on-success-container` come from the theme, not from generation (source: pkg:src/composables/_themeTransition.ts:17; pkg:src/composables/dynamicColor.ts:30).
- The list is a snapshot of the library version: a new role added later in the library would appear in generated schemes automatically, so iterate the constant instead of hard-coding names (inferred from source: pkg:src/composables/dynamicColor.ts:71).

## Demo

- Colour roles: https://m3ui.dev/styles/colors.md
