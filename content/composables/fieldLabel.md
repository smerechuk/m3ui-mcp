---
name: fieldLabel
kind: function
entry: "@m3ui-vue/m3ui-vue/map"
nuxt: { autoImport: false, name: null }
ssr: ok
since: "1.0.3"
related: [formatFieldValue, identifyFeatures, orvianAdapter, MMapFeatureInfo, MMapIdentify]
keywords: [field label, property label, alias, feature property name, column title, capitalize, map attribute label, etykieta pola, alias pola, nazwa właściwości, nagłówek kolumny, atrybut obiektu, wielka litera]
sources:
  - "pkg:src/composables/mapAdapters.ts"
  - "pkg:src/__tests__/MMapLayers.test.ts"
  - "pkg:src/map.ts"
  - "lib@5999b7c:CHANGELOG.md"
  - "https://m3ui.dev/composables/usemaplayers.md"
verified: { by: "v04-map-media-pdf", at: "2026-11-28", method: "test-read" }
---

## Summary

Returns the label for a feature property: the format's `label` if there is one, otherwise the key with its first letter capitalized (source: pkg:src/composables/mapAdapters.ts:152-155).

## Usage

- Use it next to `formatFieldValue` when you render feature properties yourself; `identifyFeatures` already does both for its `fields` (source: pkg:src/composables/mapAdapters.ts:204).
- `format` is optional; `format.label` comes from the adapter (`alias` in an Orvian style) or from a `MapFieldFormat` you write (source: pkg:src/composables/mapAdapters.ts:3-6; pkg:src/composables/mapAdapters.ts:125).
- Only the first character changes: no splitting of `snake_case` or `camelCase`, no translation (source: pkg:src/composables/mapAdapters.ts:154).

## Returns

A string: `format.label` when it is defined (even an empty string is returned as is, because `??` only skips `null` and `undefined`), else `key.charAt(0).toUpperCase() + key.slice(1)` (source: pkg:src/composables/mapAdapters.ts:154).

## Lifecycle and SSR

Pure string function with no DOM access; safe on the server (source: pkg:src/composables/mapAdapters.ts:153-155).

## Behavior

- Test: with `{ label: 'Area' }` the label is `Area`; an `owner` key without format gives `Owner` in identify results (source: pkg:src/__tests__/MMapLayers.test.ts:245-250).
- With an Orvian style the `alias` of a property is the label; a property without `alias` has `label: undefined`, so the key rule applies (source: pkg:src/composables/mapAdapters.ts:125; pkg:src/composables/mapAdapters.ts:154).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { fieldLabel } from '@m3ui-vue/m3ui-vue/map'

const label = fieldLabel('owner')              // "Owner"
const custom = fieldLabel('owner', { label: 'Właściciel' })
</script>

<template>
  <p>{{ label }} / {{ custom }}</p>
</template>
```

### Typical: column headers for feature properties

```vue
<script setup lang="ts">
import { fieldLabel, type MapFieldFormat } from '@m3ui-vue/m3ui-vue/map'

const formats: Record<string, MapFieldFormat> = {
  area: { label: 'Powierzchnia' },
  zone: { label: 'Strefa' },
}
const keys = ['area', 'zone', 'status']
</script>

<template>
  <thead>
    <tr>
      <th v-for="key in keys" :key="key">{{ fieldLabel(key, formats[key]) }}</th>
    </tr>
  </thead>
</template>
```

### Advanced: translate keys through your own dictionary first

```vue
<script setup lang="ts">
import { fieldLabel, type MapFieldFormat } from '@m3ui-vue/m3ui-vue/map'

const props = defineProps<{ keys: string[]; dictionary: Record<string, string> }>()

// Dictionary label wins; the key itself is the fallback of fieldLabel
function labelOf(key: string) {
  const format: MapFieldFormat | undefined = props.dictionary[key] ? { label: props.dictionary[key] } : undefined
  return fieldLabel(key, format)
}
</script>

<template>
  <ul>
    <li v-for="key in keys" :key="key">{{ labelOf(key) }}</li>
  </ul>
</template>
```

## Pitfalls

- It does not translate; labels come from the style or from your formats (source: pkg:src/composables/mapAdapters.ts:152-155).
- `snake_case` keys keep their underscores (`internal_id` becomes `Internal_id`) (source: pkg:src/composables/mapAdapters.ts:154).

## Demo

- Reference page (shared with the layers composable): https://m3ui.dev/composables/usemaplayers.
