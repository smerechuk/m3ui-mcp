---
name: schemeRoles
kind: constant
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "0.9.2"
related: [generateScheme, schemeToCss, useColorPalette, useThemeTokens, MScheme]
keywords: [scheme roles, color roles, color tokens, role names, primary, surface container, on-primary, fixed roles, role list]
sources:
  - "pkg:src/composables/dynamicColor.ts"
  - "pkg:src/composables/_themeTransition.ts"
  - "pkg:src/__tests__/dynamicColor.test.ts"
  - "lib@cdd6293:CHANGELOG.md"
  - "https://m3ui.dev/styles/colors.md"
  - "docs@e5c48b9:src/pages/PalettesPage.vue"
verified: { by: "update-1.11.0", at: "2026-12-04", method: "test-read" }
---

## Summary

The readonly list of the 48 colour roles a generated scheme sets, as `--color-<role>` variables: primary/secondary/tertiary/error each with `on-`, `-container`, `on-…-container`; `background`; the `surface*` family; `outline`, `outline-variant`; the inverse roles; `scrim`, `shadow`; and the `*-fixed` roles of primary, secondary and tertiary (source: pkg:src/composables/dynamicColor.ts:36-56).

## Usage

- Use it to iterate roles when exporting, previewing or validating a scheme (for example to render every swatch of `generateScheme()` output).
- The names are the same as the Tailwind colour utilities of the theme: a role `on-surface-variant` is `--color-on-surface-variant`, `text-on-surface-variant`, `bg-on-surface-variant` (source: pkg:src/composables/dynamicColor.ts:113-114; https://m3ui.dev/styles/colors.md).
- It does not contain `success*` or `warning*`: those library extensions are not M3 dynamic-color roles. Since 1.11.0 a generated scheme still sets them, as M3 custom colors (`#2e7d32` green, `#ffb300` amber) harmonized with the seed, on top of this list; so a generated scheme has 56 keys, not 48 (source: pkg:src/composables/dynamicColor.ts:35-39; pkg:src/composables/dynamicColor.ts:89-106; lib@cdd6293:CHANGELOG.md:683).
- The theme-switch transition animates the same set plus `success` and `warning` (and their `on-`, container variants) (source: pkg:src/composables/_themeTransition.ts:13-20).

## Behavior

- `Object.keys(scheme.light)` and `Object.keys(scheme.dark)` of a generated scheme start with this list, in this order, followed by the `success*` and `warning*` roles (source: pkg:src/__tests__/dynamicColor.test.ts:7-12).
- The array is declared `as const`, so its element type is the union of role names, usable as a key type (source: pkg:src/composables/dynamicColor.ts:40-56).
- The `*-fixed*` roles are the same in light and dark (source: pkg:src/__tests__/dynamicColor.test.ts:17-20).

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

- Do not assume every `--color-*` variable of a generated scheme is in this list: the eight `success*` and `warning*` roles are added after it, so iterate the scheme's own keys when you copy it (source: pkg:src/composables/dynamicColor.ts:89-101).
- The list is a snapshot of the library version: a new role added later in the library would appear in generated schemes automatically, so iterate the constant instead of hard-coding names (inferred from source: pkg:src/composables/dynamicColor.ts:80).

## Demo

- Colour roles: https://m3ui.dev/styles/colors.md
