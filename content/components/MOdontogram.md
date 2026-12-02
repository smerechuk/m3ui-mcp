---
name: MOdontogram
category: advanced
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MOdontogram }
related: [MBodyMap, MIcon, MButton, MTooltip]
keywords: [odontogram, dental chart, teeth, fdi, universal, tooth surface, stomatologia, zęby, diagram zębowy, próchnica]
sources:
  - "pkg:src/components/MOdontogram.vue:1-462"
  - "pkg:src/__tests__/MOdontogram.test.ts:20-93"
  - "pkg:src/composables/useLocale.ts:601-617"
  - "pkg:src/composables/useLocale.ts:1177-1193"
  - "pkg:src/__tests__/ssr.test.ts:65-77"
  - "pkg:dist/api.json"
  - "nuxt:dist/module.mjs:56-60"
  - "lib@5999b7c:CHANGELOG.md:243"
  - "docs@b784151:src/pages/components/advanced/MOdontogram.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MOdontogram` is an interactive SVG dental chart (`v-model` over `OdontogramValue`) supporting 32 `permanent` or 20 `primary` teeth in `fdi` or `universal` numbering, five clickable anatomical surfaces per tooth (`mesial`, `distal`, `buccal`, `lingual`, `occlusal`), built-in and custom whole-tooth conditions (`crown`, "rootCanal", `implant`, `missing`, `extraction`, or custom outlines), an eraser mode, and full keyboard charting (source: pkg:src/components/MOdontogram.vue:1-40; pkg:src/__tests__/MOdontogram.test.ts:20-93). Not an M3 spec component.

## Usage

### When to use

- Dental or medical charting interfaces where clinicians record per-surface findings (`caries`, `filling`, `sealant`, or custom conditions) and whole-tooth treatments or statuses (`crown`, "rootCanal", `implant`, `missing`, `extraction`) (source: pkg:src/components/MOdontogram.vue:80-89).
- Keyboard-first charting using arrow navigation across teeth and single-letter surface keys (`M`, `D`, `B`/`V`, `L`/`P`, `O`/`I`) (source: pkg:src/components/MOdontogram.vue:248-279; pkg:src/__tests__/MOdontogram.test.ts:77-86).

### When not to use

- General anatomical body-region charting: use `MBodyMap`.

## Anatomy and variants

- Condition toolbar (`[data-toolbar]`, hidden with `hideToolbar` or replaced via `#toolbar` `{ conditions, tool, setTool }`): `role="radiogroup"` chips for each `OdontogramCondition` plus an `eraser` toggle (source: pkg:src/components/MOdontogram.vue:294-326).
- Default `conditions`: surface-scoped `caries` (error), `filling` (primary), `sealant` (tertiary); tooth-scoped `crown` (primary), "rootCanal" (secondary), `implant` (tertiary), `missing` (on-surface-variant), and `extraction` (error) (source: pkg:src/components/MOdontogram.vue:80-89).
- SVG dental grid (`min-w-[34rem]` inside `overflow-x-auto`, dashed midline and arch divider):
  - `dentition`: `'permanent'` (default, 8 teeth per quadrant = 32) or `'primary'` (5 teeth per quadrant = 20) (source: pkg:src/components/MOdontogram.vue:122-140; pkg:src/__tests__/MOdontogram.test.ts:21-41).
  - `numbering`: `'fdi'` (default, e.g. `18..11 | 21..28`, `48..41 | 31..38`, or `55..85` for primary) or `'universal'` (`1..32` permanent, `A..T` primary) (source: pkg:src/components/MOdontogram.vue:104-128; pkg:src/__tests__/MOdontogram.test.ts:31-41).
  - Per-tooth geometry: root mark area (`implant` screw or "rootCanal" line), 40×40 crown box split into 4 trapezoidal outer polygons + central `occlusal` square, optional `crown` ring, `missing`/`extraction` cross, custom tooth-condition rectangles, and clickable tooth-number pill (`[data-number]`) (source: pkg:src/components/MOdontogram.vue:142-177; pkg:src/components/MOdontogram.vue:348-426).

## Behavior

- **Charting surfaces**: clicking a surface while a `surface`-scoped tool is active assigns that condition key, or removes it if that surface already holds the active tool (or if `tool === 'eraser'`). Clicking a surface while a `tooth`-scoped tool is active delegates to whole-tooth toggling (source: pkg:src/components/MOdontogram.vue:211-228; pkg:src/__tests__/MOdontogram.test.ts:52-75).
- **Charting whole teeth**: clicking a tooth number pill (`[data-number]`) or pressing `Enter`/`Space` on a tooth toggles a `tooth`-scoped condition in `ToothState.conditions` (multiple whole-tooth conditions can coexist on one tooth), or clears the entire tooth (surfaces and conditions) when `tool === 'eraser'` (source: pkg:src/components/MOdontogram.vue:230-243; pkg:src/__tests__/MOdontogram.test.ts:64-75).
- **Anatomical mirror orientation**: `mesial` always faces the vertical midline (right trapezoid on the patient's right side, left trapezoid on the patient's left), `distal` faces outward, and `buccal` / `lingual` flip between the upper and lower arches (source: pkg:src/components/MOdontogram.vue:157-164; pkg:src/__tests__/MOdontogram.test.ts:43-50).
- **Events & normalization**: edits emit `update:modelValue` (deleting empty tooth entries from the map) and `change` (`{ tooth, surface?, condition }`, with `condition: null` when cleared); `v-model:tool` emits `update:tool` when picking a toolbar tool (source: pkg:src/components/MOdontogram.vue:95-98; pkg:src/components/MOdontogram.vue:201-243).
- **`readonly`**: disables toolbar buttons and ignores surface/tooth/keyboard mutations (source: pkg:src/components/MOdontogram.vue:212; pkg:src/components/MOdontogram.vue:231; pkg:src/components/MOdontogram.vue:264; pkg:src/__tests__/MOdontogram.test.ts:88-92).

## Styling

- Unscoped `.m3-odontogram*` classes use `--color-surface-container-lowest`, `--color-outline`, `--color-on-surface`, `--color-secondary-container`, and `--color-secondary` (2px focus-visible outline on `.m3-odontogram__number-bg`) (source: pkg:src/components/MOdontogram.vue:434-462).
- Teeth marked `missing` dim their surfaces to `opacity: 0.35`; custom tooth-scoped keys draw nested rounded `<rect>` outlines around the 40×40 crown box in `condition.color` (source: pkg:src/components/MOdontogram.vue:198-199; pkg:src/components/MOdontogram.vue:399-411; pkg:src/components/MOdontogram.vue:448-450).

## Accessibility

- SVG uses `role="grid"`, two `role="row"` arch groups (`odontoUpper` / `odontoLower`), and `role="gridcell"` per tooth with roving `tabindex` (`0` on active tooth, `-1` on others) (source: pkg:src/components/MOdontogram.vue:329-345).
- Each tooth computes a descriptive `aria-label` listing the tooth number plus every charted condition and surface (e.g. `"Tooth 18, Occlusal: Caries, Mesial: Caries"`) (source: pkg:src/components/MOdontogram.vue:281-287; pkg:src/__tests__/MOdontogram.test.ts:83).
- Keyboard controls on a focused tooth: `ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown` move focus between teeth, `M`/`D`/`B`/`V`/`L`/`P`/`O`/`I` chart the corresponding surface, `Enter`/`Space` toggles whole-tooth conditions, and `Delete`/`Backspace` clears the tooth (source: pkg:src/components/MOdontogram.vue:248-279; pkg:src/__tests__/MOdontogram.test.ts:77-86).
- Uses locale keys `odontoTooth`..`odontoEraser` (source: pkg:src/composables/useLocale.ts:601-617; pkg:src/composables/useLocale.ts:1177-1193).

## SSR / Nuxt

- Renders cleanly on SSR (`ssr.test.ts`); `document` is touched only when moving focus inside the keydown handler (source: pkg:src/__tests__/ssr.test.ts:65-77; pkg:src/components/MOdontogram.vue:278).
- Auto-imported in Nuxt as `<MOdontogram>` (source: nuxt:dist/module.mjs:56-60).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MOdontogram } from '@m3ui-vue/m3ui-vue'

type OdontogramValue = NonNullable<InstanceType<typeof MOdontogram>['$props']['modelValue']>

const chart = ref<OdontogramValue>({})
</script>

<template>
  <MOdontogram v-model="chart" />
</template>
```

### Typical: controlled tool, Universal primary dentition, and change log

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MOdontogram } from '@m3ui-vue/m3ui-vue'

type OdontogramValue = NonNullable<InstanceType<typeof MOdontogram>['$props']['modelValue']>

const chart = ref<OdontogramValue>({
  E: { surfaces: { occlusal: 'caries' } },
  K: { conditions: ['crown'] },
})
const activeTool = ref('filling')
const lastChange = ref('')

function onChange(payload: { tooth: string; surface?: string; condition: string | null }) {
  lastChange.value = `${payload.tooth} (${payload.surface ?? 'whole'}): ${payload.condition ?? 'cleared'}`
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <MOdontogram
      v-model="chart"
      v-model:tool="activeTool"
      numbering="universal"
      dentition="primary"
      @change="onChange"
    />
    <p v-if="lastChange" class="text-body-small text-on-surface-variant">Last edit: {{ lastChange }}</p>
  </div>
</template>
```

### Advanced: custom clinical conditions and custom #toolbar in Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const chart = ref({
  '16': { surfaces: { occlusal: 'caries', mesial: 'composite' } },
  '21': { conditions: ['veneer'] },
})
const tool = ref('caries')

const conditions = [
  { key: 'caries', label: 'Próchnica', color: 'var(--color-error)', scope: 'surface' as const },
  { key: 'composite', label: 'Wypełnienie', color: 'var(--color-primary)', scope: 'surface' as const },
  { key: 'crown', label: 'Korona', color: 'var(--color-tertiary)', scope: 'tooth' as const },
  { key: 'veneer', label: 'Licówka', color: '#00897b', scope: 'tooth' as const },
]
</script>

<template>
  <MOdontogram v-model="chart" v-model:tool="tool" :conditions="conditions">
    <template #toolbar="{ conditions: list, tool: current, setTool }">
      <div class="flex flex-wrap items-center gap-2">
        <MButton
          v-for="item in list"
          :key="item.key"
          size="sm"
          :variant="current === item.key ? 'filled' : 'outlined'"
          @click="setTool(item.key)"
        >
          {{ item.label }}
        </MButton>
        <MButton
          size="sm"
          :variant="current === 'eraser' ? 'tonal' : 'text'"
          icon="ink_eraser"
          @click="setTool('eraser')"
        >
          Gumka
        </MButton>
      </div>
    </template>
  </MOdontogram>
</template>
```

## Pitfalls

- **Minimum width 34rem, scroll inside**: the svg is `block w-full min-w-[34rem]` (544px) in an `overflow-x-auto` wrapper, so on a phone the chart scrolls sideways instead of shrinking, and the tooth numbers (10px text) stay tiny; put the tool palette (which wraps) above it and give the component the full width (source: pkg:src/components/MOdontogram.vue:328-329).
- **Surfaces are pointer-only, teeth are keyboard-focusable**: the polygons and the occlusal rect have click handlers but no `tabindex`; keyboard users focus the tooth (`gridcell`, roving tabindex, focus ring on the number pill) and use the surface letters. Arrow keys move linearly through teeth: right/left by index (wrapping from the upper row into the lower), up/down by one row length (source: pkg:src/components/MOdontogram.vue:250-279; pkg:src/components/MOdontogram.vue:337-346; pkg:src/components/MOdontogram.vue:378-396).
- Keys in `modelValue` are tooth **labels** in the active `numbering` scheme (`"18"` in FDI, `"1"` or `"A"` in Universal); switching `numbering` or `dentition` does not automatically migrate existing keys in `modelValue` (source: pkg:src/components/MOdontogram.vue:11-12; pkg:src/components/MOdontogram.vue:188-209).
- Custom `conditions` with `scope: 'tooth'` only get specialized root/cross/circle SVG drawings for the five built-in keys (`missing`, `extraction`, `crown`, "rootCanal", `implant`); any other key draws a rectangular outline around the tooth (source: pkg:src/components/MOdontogram.vue:14-17; pkg:src/components/MOdontogram.vue:398-415).
- Surface keyboard shortcuts (`m`, `d`, `b`, `v`, `l`, `p`, `o`, `i`) call the surface handler directly: if a whole-tooth tool is selected, pressing a surface letter still charts the whole tooth (source: pkg:src/components/MOdontogram.vue:222-225; pkg:src/components/MOdontogram.vue:269-272).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/advanced/MOdontogram.vue and https://m3ui.dev/components/advanced/modontogram
- No example app in `src/examples` uses `MOdontogram`.
