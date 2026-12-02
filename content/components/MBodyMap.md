---
name: MBodyMap
category: advanced
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "1.4.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MBodyMap }
related: [MOdontogram, MVitalsChart, MSeatMap, useLocale]
keywords: [body map, anatomy, pain map, injury, medical, silhouette, svg, heatmap, mapa ciała, ból, uraz, sylwetka, medycyna, pacjent, bhp]
sources:
  - "pkg:src/components/MBodyMap.vue"
  - "pkg:src/composables/useLocale.ts"
  - "pkg:src/__tests__/MBodyMap.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "nuxt:dist/module.mjs"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/components/advanced/MBodyMap.vue"
verified:
  by: "R2"
  at: "2026-12-02"
  method: "source-read"
---

## Summary

`MBodyMap` renders interactive front and back human body silhouettes in SVG where clicking or pressing keys cycles anatomical regions through configurable severity `levels` (1 by default, or multi-level scales such as mild → moderate → severe), with patient-oriented left/right sides and localized region names (source: pkg:src/components/MBodyMap.vue:17-29; lib@5999b7c:CHANGELOG.md:242).

## Usage

### When to use

- Clinical intake, pain diagrams, dermatology/injury mapping, injection-site tracking, or workplace incident reports where users mark specific body regions (source: pkg:src/components/MBodyMap.vue:17-19).
- Multi-grade assessments (`levels > 1`) with color-coded intensity and a level legend (source: pkg:src/components/MBodyMap.vue:39-44; pkg:src/components/MBodyMap.vue:147-155; pkg:src/components/MBodyMap.vue:232-239).

### When not to use

- Dental charting by tooth and surface: use `MOdontogram`.
- Venue or seating selection: use `MSeatMap`.
- Time-series patient vitals: use `MVitalsChart`.

## Anatomy and variants

- Layout: root `<div>` renders one or two `<figure>` elements containing `<svg viewBox="0 0 200 410">` (`max-w-56` each) with `<figcaption>` labels (`Front` / `Back`) shown when `view="both"`, plus an optional bottom legend (`data-legend`) (source: pkg:src/components/MBodyMap.vue:201-240).
- Regions: `22` front regions (`head`, `neck`, `chest-right`/`left`, `abdomen`, `pelvis`, `shoulder-right`/`left`, `upper-arm-right`/`left`, `forearm-right`/`left`, `hand-right`/`left`, `thigh-right`/`left`, `knee-right`/`left`, `leg-right`/`left`, `foot-right`/`left`) and `23` back regions (`back-head`, `back-neck`, `back-shoulder-right`/`left`, `back-upper-back-right`/`left`, `back-lower-back`, `back-glute-right`/`left`, `back-upper-arm-right`/`left`, `back-forearm-right`/`left`, `back-hand-right`/`left`, `back-thigh-right`/`left`, `back-knee-right`/`left`, `back-calf-right`/`left`, `back-foot-right`/`left`) (source: pkg:src/components/MBodyMap.vue:21-24; pkg:src/components/MBodyMap.vue:78-138; pkg:src/__tests__/MBodyMap.test.ts:14-26).
- `modelValue` (`v-model`): `BodyMapValue` (`Record<string, number>`) mapping marked region IDs to levels `1…levels` (unmarked regions are omitted) (source: pkg:src/components/MBodyMap.vue:3; pkg:src/components/MBodyMap.vue:38).
- `levels`: number of active levels to cycle through (default `1` for plain toggle) (source: pkg:src/components/MBodyMap.vue:40; pkg:src/components/MBodyMap.vue:54).
- `levelColors` / `levelLabels`: optional arrays for per-level colors and legend labels; default colors use `var(--color-error)` for `levels === 1` or interpolate from `var(--color-error-container)` to `var(--color-error)` via `color-mix` (source: pkg:src/components/MBodyMap.vue:42-44; pkg:src/components/MBodyMap.vue:147-155).
- `view`: `'both' | 'front' | 'back'`, defaulting to `'both'` (source: pkg:src/components/MBodyMap.vue:46; pkg:src/components/MBodyMap.vue:55).
- `disabledRegions` (`string[]`) and `readonly` (`boolean`): lock specific regions or the entire map against edits (source: pkg:src/components/MBodyMap.vue:48-50; pkg:src/components/MBodyMap.vue:161-163).
- `#legend` slot: replaces the legend row with `{ levels, colors, labels }` (source: pkg:src/components/MBodyMap.vue:26; pkg:src/components/MBodyMap.vue:233).

## Behavior

- Sides follow the patient's anatomy: on the front view, the patient's `right` sits on the viewer's left (`x < 100`); on the back view, the patient's `left` sits on the viewer's left (source: pkg:src/components/MBodyMap.vue:19; pkg:src/components/MBodyMap.vue:121-123; pkg:src/__tests__/MBodyMap.test.ts:18-25).
- Clicking an enabled region advances its level by `1` modulo `levels + 1`; returning to `0` deletes the key from the emitted `modelValue` object and emits `select` with `{ id, label, view, level }` (source: pkg:src/components/MBodyMap.vue:165-176; pkg:src/__tests__/MBodyMap.test.ts:28-49).
- The legend is rendered whenever `levels > 1 || !!levelLabels?.length` (source: pkg:src/components/MBodyMap.vue:197; pkg:src/components/MBodyMap.vue:232).
- Region names and front/back view titles come from `useLocale()` (`bodyFront`, `bodyBack`, `bodyRight`, `bodyLeft`, `bodyRear`, and `body*` part keys) (source: pkg:src/components/MBodyMap.vue:107-112; pkg:src/composables/useLocale.ts:1155-1176).

## Styling

- Unmarked regions fill with `var(--color-surface-container-highest)` and stroke with `var(--color-outline-variant)`; hover tints unmarked regions with 12% `on-surface` and brightens marked regions (`brightness(1.08)`) (source: pkg:src/components/MBodyMap.vue:244-257).
- Disabled or readonly regions receive `.is-disabled` (`cursor: default; opacity: 0.4`) (source: pkg:src/components/MBodyMap.vue:212; pkg:src/components/MBodyMap.vue:262-265).
- Override colors per level using `levelColors` (any CSS color string or CSS variable) (source: pkg:src/components/MBodyMap.vue:42; pkg:src/components/MBodyMap.vue:149).

## Accessibility

- Each view `<svg>` has `role="group"` and `aria-label` (`Front` / `Back`); each region shape has `role="checkbox"`, `aria-checked` (`level > 0`), `aria-label` (appending `: <level label>` when `levels > 1` and marked), `aria-disabled`, a native `<title>`, and `tabindex="0"` when enabled (`-1` when disabled) (source: pkg:src/components/MBodyMap.vue:191-195; pkg:src/components/MBodyMap.vue:204; pkg:src/components/MBodyMap.vue:214-225).
- Keyboard controls per focused region: `Enter` or `Space` cycles the level, `Delete` or `Backspace` clears to `0`, and digit keys `0`–`9` (when `<= levels`) set the level directly (source: pkg:src/components/MBodyMap.vue:178-189; pkg:src/__tests__/MBodyMap.test.ts:37-49).
- Focus indicator highlights the SVG region stroke in `var(--color-secondary)` at `3px` width (source: pkg:src/components/MBodyMap.vue:258-261).

## SSR / Nuxt

- Safe for SSR: renders complete SVG silhouettes, ARIA attributes, and legend purely from props and `useLocale()` without browser APIs (source: pkg:src/components/MBodyMap.vue:30-33; pkg:src/components/MBodyMap.vue:200-241; pkg:src/__tests__/ssr.test.ts:65-77).
- Nuxt: auto-imported as `<MBodyMap>` with no optional peer dependencies (source: nuxt:dist/module.mjs:56-61).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MBodyMap } from '@m3ui-vue/m3ui-vue'

const selected = ref<Record<string, number>>({})
</script>

<template>
  <MBodyMap v-model="selected" />
</template>
```

### Typical: multi-level pain assessment with labels and event log

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MBodyMap } from '@m3ui-vue/m3ui-vue'

const pain = ref<Record<string, number>>({ 'shoulder-right': 2, 'back-lower-back': 3 })
const lastChanged = ref<{ id: string; label: string; view: 'front' | 'back'; level: number } | null>(null)
</script>

<template>
  <div class="flex flex-col items-center gap-3">
    <MBodyMap
      v-model="pain"
      :levels="3"
      :level-labels="['Mild', 'Moderate', 'Severe']"
      @select="lastChanged = $event"
    />
    <p v-if="lastChanged" class="text-body-small text-on-surface-variant">
      {{ lastChanged.label }}: level {{ lastChanged.level }}
    </p>
  </div>
</template>
```

### Advanced: single-view injection map with disabled regions and custom legend

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MBodyMap } from '@m3ui-vue/m3ui-vue'

const sites = ref<Record<string, number>>({ 'upper-arm-left': 1 })
</script>

<template>
  <MBodyMap
    v-model="sites"
    view="front"
    :levels="2"
    :level-colors="['var(--color-primary-container)', 'var(--color-primary)']"
    :level-labels="['Planned', 'Administered']"
    :disabled-regions="['head', 'neck', 'pelvis']"
  >
    <template #legend="{ colors, labels }">
      <div class="flex gap-4 text-label-medium">
        <span v-for="(color, idx) in colors" :key="idx" class="flex items-center gap-1.5">
          <span class="h-3 w-3 rounded-xs" :style="{ background: color }" />
          {{ labels?.[idx] }}
        </span>
      </div>
    </template>
  </MBodyMap>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const injuries = ref<Record<string, number>>({})
</script>

<template>
  <MBodyMap
    v-model="injuries"
    :levels="3"
    :level-labels="['Lekki', 'Średni', 'Silny']"
  />
</template>
```

## Pitfalls

- `BodyRegion`'s TypeScript doc comment mentions a `region` slot, but `MBodyMap` only implements `#legend` — there is no `region` slot in the component template (source: pkg:src/components/MBodyMap.vue:5; pkg:src/components/MBodyMap.vue:200-241).
- **Capped at 14rem per body**: each `<figure>` is `min-w-0 max-w-56 flex-1` and the svg `w-full`, so a view never grows beyond 224px wide however large the container is (two views side by side: about 450px). `class` on `<MBodyMap>` lands on the root `div` and cannot lift that cap; override with a CSS rule on `.m3-body-map figure` if you need a bigger figure (source: pkg:src/components/MBodyMap.vue:201-204).
- **Many tab stops**: every enabled region is `tabindex="0"` (about two dozen per view, doubled with `view="both"`); `readonly` and `disabledRegions` set `tabindex="-1"` and `aria-disabled`, so a read-only map is skipped by Tab but still readable by screen readers (source: pkg:src/components/MBodyMap.vue:161-163; pkg:src/components/MBodyMap.vue:214-218).
- **Back-view ids are prefixed `back-`**: a region id is `<kebab part>[-right|-left]`, and on the back view `back-` is prepended (for example `back-head`, `back-glute-left`, but `glute` parts exist only on the back). Front and back marks of the same body part are therefore separate keys in `modelValue`; labels of non-back-only parts on the back get the locale's "rear" wording (source: pkg:src/components/MBodyMap.vue:96-117).
- `disabledRegions` only blocks clicks and keystrokes; any region ID already present in `modelValue` still renders filled with its level color (source: pkg:src/components/MBodyMap.vue:161-166; pkg:src/components/MBodyMap.vue:213).
- When `levels` exceeds `9`, digit-key shortcuts (`0`–`9`) can only select levels up to `9`; higher levels require clicking or pressing `Enter`/`Space` (source: pkg:src/components/MBodyMap.vue:185-188).
- Setting `levels: 1` together with `levelLabels` renders the legend, yet the region `aria-label` omits the level name whenever `levels === 1` (source: pkg:src/components/MBodyMap.vue:191-197).

## Demo

- Docs page: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/advanced/MBodyMap.vue and https://m3ui.dev/components/advanced/mbodymap
