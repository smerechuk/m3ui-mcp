---
name: useFieldBg
kind: composable
entry: "@m3ui-vue/m3ui-vue"
nuxt: { autoImport: true, name: useM3FieldBg }
ssr: ok
since: null
related: [MTextField, MSelect, MAutocomplete, MCard, MScheme]
keywords: [field background, outlined label, label cutout, floating label, --field-bg, background detection, outlined text field, notch, tło pola, etykieta pola, wycięcie etykiety, pole outlined, tło za etykietą, wykrywanie tła]
sources:
  - "pkg:src/composables/useFieldBg.ts"
  - "pkg:src/components/MTextField.vue"
  - "pkg:src/components/MCard.vue"
  - "pkg:src/components/MPhoneInput.vue"
  - "pkg:src/components/MSelect.vue"
  - "pkg:src/styles/theme.css"
  - "pkg:src/index.ts"
  - "docs@b784151:src/pages/composables/useFieldBg.vue"
  - "https://m3.material.io/components/text-fields/specs"
  - "https://m3ui.dev/composables/usefieldbg.md"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

Finds the colour behind a form field and exposes it as the CSS variable `--field-bg`, so the floating label of an outlined field can "cut" the border with a patch of exactly the surrounding colour; it is the helper the library's own field components use (source: pkg:src/composables/useFieldBg.ts:48-66; pkg:src/components/MTextField.vue:92-93).

## Usage

- You only need it when you build your own outlined field with a floating label that sits on the border, as the M3 outlined text field does (spec: https://m3.material.io/components/text-fields/specs). For the library's fields (`MTextField`, `MSelect`, `MAutocomplete`, `MNumberField`, pickers and others) it is already wired, and you override the colour with their `fieldBg` prop (source: pkg:src/components/MTextField.vue:74; pkg:src/components/MSelect.vue:71).
- Signature: `useFieldBg(containerEl, fieldBgProp)`: a `Ref<HTMLElement | null>` of the element that receives `--field-bg`, and a getter returning an explicit override or `undefined` (source: pkg:src/composables/useFieldBg.ts:57-60).

## Returns

| Field | Meaning |
|---|---|
| `resolvedFieldBg` | `ComputedRef<string>`: the override if the getter returns one, else the detected colour (a `var(--color-…)` reference when an M3 background class was found, otherwise a computed `rgb(…)` value) (source: pkg:src/composables/useFieldBg.ts:94-96) |

## Lifecycle and SSR

- Detection runs in `onMounted`, so on the server and before mount `resolvedFieldBg` is the initial `var(--color-surface)`; there is no hydration mismatch because nothing is read from the DOM until mount (source: pkg:src/composables/useFieldBg.ts:61; pkg:src/composables/useFieldBg.ts:83-90).
- On mount it also starts a `MutationObserver` on `<html>` for changes of `class`, `style` and `data-theme`, and re-detects each time (so a light/dark switch updates the colour); it disconnects in `onBeforeUnmount` (source: pkg:src/composables/useFieldBg.ts:81-92).
- It must be called from `setup`; the lifecycle hooks need an instance.
- Nuxt: auto-imported as `useM3FieldBg`.

## Behavior

- Detection walks up from the container's **parent**. At each ancestor, in this order: (1) an M3 background utility class (`bg-surface-container-high`, `bg-surface`, `bg-primary-container`… 25 classes) gives `var(--color-<role>)`; (2) reaching `<body>` gives `var(--color-surface)`; (3) a non-transparent computed `background-color` gives that raw colour; otherwise it continues (source: pkg:src/composables/useFieldBg.ts:3-36; pkg:src/composables/useFieldBg.ts:68-79).
- Raw colours are used when the ancestor's background does not come from one of those classes (a gradient is ignored, an alpha utility such as `bg-surface/50` has a non-zero alpha and is taken as a raw colour). A token reference is preferred because it changes in the same frame as the theme, while a raw colour lags a transition behind (source: pkg:src/composables/useFieldBg.ts:3-36; pkg:src/composables/useFieldBg.ts:48-53).
- `applyFieldBg` writes `--field-bg` as an inline style on `containerEl` using the override if present, else the detected colour; it re-runs only on mount and on the `<html>` mutations above, not when the override getter changes later. Bind `resolvedFieldBg` yourself in `:style` to keep it reactive, as the library's fields do (source: pkg:src/composables/useFieldBg.ts:63-66; pkg:src/components/MTextField.vue:217-220).
- An ancestor whose background class changes at runtime is not observed (only `<html>` is), so the value can go stale until the next theme or `<html>` change (inferred from source: pkg:src/composables/useFieldBg.ts:86-89).

### Styling

- Consume it as `bg-[var(--field-bg)]` on the label (the library does this in `MPhoneInput`), with a `px-1` patch so the border is cut around the text (source: pkg:src/components/MPhoneInput.vue:404).
- `theme.css` declares a default `--field-bg: var(--color-surface)` (source: pkg:src/styles/theme.css:330).
- `MCard` sets `--field-bg` for its variant (`elevated` → `surface-container-low`, `filled` → `surface-container-highest`, `outlined` → `surface`), although fields inside still detect their own (source: pkg:src/components/MCard.vue:49-55; pkg:src/components/MCard.vue:141).

## Examples

### Minimal: the override on a library field

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MTextField } from '@m3ui-vue/m3ui-vue'

const name = ref('')
</script>

<template>
  <!-- outlined label cutout on a custom coloured panel -->
  <div class="rounded-lg p-4" style="background: var(--color-primary-container)">
    <MTextField v-model="name" label="Nazwa" variant="outlined" field-bg="var(--color-primary-container)" />
  </div>
</template>
```

### Typical: your own outlined field

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useFieldBg } from '@m3ui-vue/m3ui-vue'

const wrapper = ref<HTMLElement | null>(null)
const value = ref('')
const { resolvedFieldBg } = useFieldBg(wrapper, () => undefined)
</script>

<template>
  <div ref="wrapper" class="relative mt-2" :style="{ '--field-bg': resolvedFieldBg }">
    <label class="absolute -top-2.5 left-3 bg-[var(--field-bg)] px-1 text-label-small text-on-surface-variant">
      Lokalizacja
    </label>
    <input
      v-model="value"
      class="h-14 w-full rounded-xs border border-outline bg-transparent px-4 text-body-large text-on-surface"
    />
  </div>
</template>
```

### Advanced: explicit override that stays reactive

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSwitch, useFieldBg } from '@m3ui-vue/m3ui-vue'

const wrapper = ref<HTMLElement | null>(null)
const onDark = ref(false)

// the getter wins over detection; bind resolvedFieldBg so a later change shows up
const override = computed(() => (onDark.value ? 'var(--color-inverse-surface)' : undefined))
const { resolvedFieldBg } = useFieldBg(wrapper, () => override.value)
</script>

<template>
  <MSwitch v-model="onDark" label="Ciemne tło" />
  <div :class="onDark ? 'bg-inverse-surface' : 'bg-surface-container'" class="rounded-lg p-4">
    <div ref="wrapper" class="relative mt-2" :style="{ '--field-bg': resolvedFieldBg }">
      <label class="absolute -top-2.5 left-3 bg-[var(--field-bg)] px-1 text-label-small">Kod</label>
      <input class="h-14 w-full rounded-xs border border-outline bg-transparent px-4" />
    </div>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const wrapper = ref<HTMLElement | null>(null)
const { resolvedFieldBg } = useM3FieldBg(wrapper, () => undefined)
</script>

<template>
  <div ref="wrapper" :style="{ '--field-bg': resolvedFieldBg }">
    <slot />
  </div>
</template>
```

## Pitfalls

- Needed only for custom outlined fields; with `MTextField` and friends use their `fieldBg` prop instead.
- A gradient or image background behind the field is not detected; pass an explicit colour.
- Do not call it outside `setup`; the hooks and observer need a component instance.
- `fieldBgProp` is a function, not a ref: pass `() => props.fieldBg`.
- The library fields bind `--field-bg` in `:style` only when `variant === 'outlined'`; `useFieldBg` itself still writes the variable imperatively on the container, so your own template should do the same check or ignore the variable for other variants (source: pkg:src/components/MTextField.vue:217-220; pkg:src/components/MSelect.vue:279).
- Every field instance observes `<html>` (`class`, `style`, `data-theme`) and walks its ancestors with `getComputedStyle` on each change, and `<html>` `style` writes (for example a scroll lock or a runtime theme colour) count: a page with hundreds of fields re-detects them all each time (inferred from source: pkg:src/composables/useFieldBg.ts:68-79; pkg:src/composables/useFieldBg.ts:85-89).
- Detection stops at `<body>` before its computed colour is read, so a background set on `<body>` or `<html>` is ignored and `var(--color-surface)` is used (source: pkg:src/composables/useFieldBg.ts:73).

## Demo

- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/composables/useFieldBg.vue ; site: https://m3ui.dev/composables/usefieldbg.
