---
name: formatFieldValue
kind: function
entry: "@m3ui-vue/m3ui-vue/map"
nuxt: { autoImport: false, name: null }
ssr: caveats
since: "1.0.3"
related: [fieldLabel, identifyFeatures, orvianAdapter, MMapFeatureInfo, MMapIdentify, MMapHover]
keywords: [format value, number mask, prefix, suffix, feature property, thousands separator, decimals, intl number format, html lang, map attribute, formatowanie wartości, maska liczby, prefiks, sufiks, separator tysięcy, miejsca dziesiętne, atrybut obiektu]
sources:
  - "pkg:src/composables/mapAdapters.ts"
  - "pkg:src/__tests__/MMapLayers.test.ts"
  - "pkg:src/map.ts"
  - "lib@9a05736:CHANGELOG.md"
  - "https://m3ui.dev/composables/usemaplayers.md"
verified: { by: "v04-map-media-pdf", at: "2026-11-28", method: "test-read" }
---

## Summary

Turns a feature property into display text: a number is formatted through a mask in the page's language, then `prefix` and `suffix` are added; empty values give `''` (source: pkg:src/composables/mapAdapters.ts:157-177).

## Usage

- Use it with `identifyFeatures` output or for your own tables and popups of feature data; the same `MapFieldFormat` object also feeds `fieldLabel` (source: pkg:src/composables/mapAdapters.ts:3-15; pkg:src/composables/mapAdapters.ts:204).
- `format` is `MapFieldFormat`: `mask`, `prefix`, `suffix` matter here (`label` is for `fieldLabel`, `hidden` is applied by `identifyFeatures`) (source: pkg:src/composables/mapAdapters.ts:3-15; pkg:src/composables/mapAdapters.ts:203).
- Mask rules: the number of characters after the first dot sets the fraction digits (`#.00` is 2, `#,###` is 0; every character counts, so `#.00 %` would give 4), and a comma anywhere turns grouping on (source: pkg:src/composables/mapAdapters.ts:11; pkg:src/composables/mapAdapters.ts:165-172).

## Returns

A string. `''` for `null`, `undefined` and blank strings (whitespace only). Otherwise the text of the value, with mask, prefix and suffix as described (source: pkg:src/composables/mapAdapters.ts:162-176).

## Lifecycle and SSR

Pure apart from reading `document.documentElement.lang` when a document exists; without `document` the locale is the runtime default, so on the server a masked number may format differently than in the browser (hydration mismatch if rendered on both) (source: pkg:src/composables/mapAdapters.ts:165-172). Identify results exist only in the browser, so this rarely matters in practice (inferred from source: pkg:src/composables/mapAdapters.ts:194-208).

## Behavior

- Numeric detection: a number as is, or `Number(raw)` for strings; if that is `NaN` the mask is skipped and the original text is used (source: pkg:src/composables/mapAdapters.ts:163-165).
- `lang` is `<html lang>` or `undefined` (browser default) when empty; the test shows `1,234.50` in `en` and `1.234,50` in `es` for the same mask (source: pkg:src/composables/mapAdapters.ts:166-172; pkg:src/__tests__/MMapLayers.test.ts:97-103).
- The order is mask, then prefix with a space, then suffix with a space: `{ prefix: '$' }` on 3 gives `$ 3`; `{ suffix: 'm²' }` on `1234.5` with a mask gives `1,234.50 m²` (source: pkg:src/composables/mapAdapters.ts:174-175; pkg:src/__tests__/MMapLayers.test.ts:97-102).
- Without a mask a number is just `String(raw)`; there is no rounding (source: pkg:src/composables/mapAdapters.ts:163-164).
- Prefix and suffix are applied only when truthy; an empty string adds nothing (source: pkg:src/composables/mapAdapters.ts:174-175).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { formatFieldValue } from '@m3ui-vue/m3ui-vue/map'

const area = formatFieldValue(1234.5, { mask: '#,###.00', suffix: 'm²' })
</script>

<template>
  <p>Powierzchnia: {{ area }}</p>
</template>
```

### Typical: a property table with your own formats

```vue
<script setup lang="ts">
import { fieldLabel, formatFieldValue, type MapFieldFormat } from '@m3ui-vue/m3ui-vue/map'

const props = defineProps<{ properties: Record<string, unknown> }>()

const formats: Record<string, MapFieldFormat> = {
  area: { label: 'Powierzchnia', mask: '#,###.0', suffix: 'm²' },
  price: { label: 'Cena', mask: '#,###.00', suffix: 'zł' },
  owner: { label: 'Właściciel' },
}

const rows = Object.entries(props.properties).map(([key, raw]) => ({
  key,
  label: fieldLabel(key, formats[key]),
  value: formatFieldValue(raw, formats[key]),
}))
</script>

<template>
  <table>
    <tr v-for="r in rows.filter((x) => x.value !== '')" :key="r.key">
      <th scope="row">{{ r.label }}</th>
      <td>{{ r.value }}</td>
    </tr>
  </table>
</template>
```

### Advanced: format on the fly from a hover handler

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { formatFieldValue, useMap } from '@m3ui-vue/m3ui-vue/map'

const { onLayer } = useMap()
const hint = ref('')

onLayer('mousemove', 'parcels-fill', (e) => {
  const area = e.features?.[0]?.properties?.area
  hint.value = formatFieldValue(area, { mask: '#,###', suffix: 'm²' })
})
onLayer('mouseleave', 'parcels-fill', () => { hint.value = '' })
</script>

<template>
  <p v-if="hint" class="rounded bg-surface-container px-3 py-1">{{ hint }}</p>
</template>
```

## Pitfalls

- Masks are not full number patterns: only the length of the text after the first dot (the fraction digits, whatever the characters are) and the presence of a comma are read; the rest of the mask is ignored, and a suffix written inside the mask counts as decimals, so use `suffix` instead (source: pkg:src/composables/mapAdapters.ts:165-172).
- The result depends on `<html lang>`: set it (Nuxt: through your head or i18n setup) or numbers format in the browser's language (source: pkg:src/composables/mapAdapters.ts:166-168).
- A numeric-looking identifier (`'007'`) with a mask is turned into a number and loses its zeros; leave `mask` off for ids (inferred from source: pkg:src/composables/mapAdapters.ts:163-172).
- `0` is formatted (only `null`, `undefined` and blank strings are empty) (source: pkg:src/composables/mapAdapters.ts:162).

## Demo

- Reference page (shared with the layers composable): https://m3ui.dev/composables/usemaplayers.
