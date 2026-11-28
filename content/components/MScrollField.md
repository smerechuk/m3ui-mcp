---
name: MScrollField
category: inputs
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.9.2"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MScrollField }
related: [MTimeScroll, MNumberField, MSelect, MSlider, MTimePicker]
keywords: [scroll field, scroll wheel, wheel picker, number wheel, drum, endless wheel, picker, expressive, time scroll, hours minutes, pokrętło, koło wyboru, przewijane pole, wybór liczby, godziny, minuty, ilość]
sources:
  - "pkg:src/components/MScrollField.vue:1-48"
  - "pkg:src/components/MScrollField.vue:101-110"
  - "pkg:src/components/MScrollField.vue:163-181"
  - "pkg:src/components/MScrollField.vue:193-264"
  - "pkg:src/components/MScrollField.vue:266-309"
  - "pkg:src/__tests__/MScrollField.test.ts:14-68"
  - "pkg:dist/api.json"
  - "lib@9a05736:CHANGELOG.md:525"
  - "lib@9a05736:CHANGELOG.md:539"
  - "lib@9a05736:CHANGELOG.md:546"
  - "docs@51b7fdc:src/pages/components/inputs/MScrollField.vue"
verified: { by: "c01-inputs-fields", at: "2026-11-26", method: "test-read" }
---

## Summary

An endless vertical wheel for picking a number or one of a few options by scrolling: the item in the center is the
selected one. It is the library's port of the Compose Material 3 Expressive `ScrollField`; two of them side by side make
a time picker (`MTimeScroll` does exactly that). The bound value is the index of the centered item.

## Usage

### When to use

- A small bounded set that wraps around (0 to 59 minutes, months, a handful of sizes), on touch screens where dragging
  is natural (source: pkg:src/components/MScrollField.vue:2-6).
- Two fields side by side for hour and minute, when you want the Expressive scroll look instead of the clock dial
  (source: pkg:src/components/MScrollField.vue:5-6; lib@9a05736:CHANGELOG.md:525).

### When not to use

- Long or unbounded lists, or values the user must type: `MNumberField`, `MSelect`.
- A dense desktop form: the wheel is 200px tall by default (source: pkg:src/components/MScrollField.vue:24; pkg:src/components/MScrollField.vue:30).
- Time of day in the ready-made form: `MTimeScroll`, `MTimePicker`.
- It wraps after the last item, so a range with a real start and end (a year range) is easy to misread; name the range in
  `label` (source: pkg:src/components/MScrollField.vue:14-21).
- Material 3 documents it for Compose only (M3 Expressive); there is no m3.material.io component page to link.

## Anatomy and variants

- A rounded (`rounded-lg`), `surface-container-lowest` box of `height` px (default 200) with items 200/3 px tall; three
  items fit in the default height (source: pkg:src/components/MScrollField.vue:24; pkg:src/components/MScrollField.vue:39;
  pkg:src/components/MScrollField.vue:287-289).
- The centered item grows from display-medium (45px, regular weight) to display-large emphasized (57px, weight 500), and
  its text color blends from `outline` to `on-surface` as it approaches the center
  (source: pkg:src/components/MScrollField.vue:83-90). This is the M3 Expressive emphasized-typography idea applied to a value.
- Items show `format(index)`, by default the index with at least two digits (`05`); the `#item` slot receives
  `{ index, selected }` and replaces the text, in which case the width is not auto-sized
  (source: pkg:src/components/MScrollField.vue:28-29; pkg:src/components/MScrollField.vue:297-307).
- The box width is set by the widest of `format(0)` and `format(count - 1)` (source: pkg:src/components/MScrollField.vue:266-273).

## Behavior

- **v-model** is an index from 0 to `count - 1`, emitted whenever a different item becomes the centered one, including
  items passed while a fling is still moving, not only when it settles (source: pkg:src/components/MScrollField.vue:101-110).
- **Wrapping**: the wheel is endless; the emitted value is always inside the range (source: pkg:src/components/MScrollField.vue:48;
  pkg:src/components/MScrollField.vue:107).
- **Drag and fling**: pointer drag moves the wheel; on release it snaps with a spring. A fling moves at most one item past
  the release point (source: pkg:src/components/MScrollField.vue:193-235).
- **Click** on any visible item scrolls it to the center (source: pkg:src/components/MScrollField.vue:217-221).
- **Mouse wheel**: each 40px of wheel delta is one step; the page does not scroll while the pointer is over the field
  (the listener is non-passive and prevents the default) (source: pkg:src/components/MScrollField.vue:239-247; pkg:src/components/MScrollField.vue:257-259).
- **Keyboard**: ArrowDown moves to the next item, ArrowUp to the previous; there is no Home, End, PageUp or PageDown
  (source: pkg:src/components/MScrollField.vue:249-255; pkg:src/__tests__/MScrollField.test.ts:15-26).
- **Outside changes** to `modelValue` animate the short way around the wheel (58 to 1 on a 60-item wheel goes 59, 0, 1),
  and the wheel ignores its own value coming back through v-model while it is still moving
  (source: pkg:src/components/MScrollField.vue:170-181; pkg:src/__tests__/MScrollField.test.ts:28-63; lib@9a05736:CHANGELOG.md:539).
- **Disabled** blocks pointer, wheel and keys, removes it from the tab order and dims it (source: pkg:src/components/MScrollField.vue:194;
  pkg:src/components/MScrollField.vue:240; pkg:src/components/MScrollField.vue:250; pkg:src/components/MScrollField.vue:280).
- `count` of 0 or less shows nothing and never emits (source: pkg:src/components/MScrollField.vue:106; pkg:src/components/MScrollField.vue:307).

## Styling

- The look is built in: spring-driven transforms and emphasized type are written to each item with inline styles each
  frame, so utility classes on the items do not apply; customize through the `#item` slot instead (source: pkg:src/components/MScrollField.vue:75-92).
- Size it with `height`; the item height stays 200/3 px, a larger `height` shows more items (source: pkg:src/components/MScrollField.vue:39; pkg:src/components/MScrollField.vue:56).
- The motion constants are the Compose pager and `MotionScheme` springs (snap, scroll-to, emphasis), ported literally
  (source: pkg:src/components/MScrollField.vue:38-46). The wheel does not read the library's motion tokens.
- Focus shows a 2px `primary` outline offset by 2px, for keyboard focus only (source: pkg:src/components/MScrollField.vue:287).

## Accessibility

- The root is `role="slider"` with `aria-valuenow` (the index), `aria-valuemin` 0, `aria-valuemax` `count - 1`,
  `aria-valuetext` (the formatted item) and `aria-label` from `label`; the items are `aria-hidden`
  (source: pkg:src/components/MScrollField.vue:279-286; pkg:src/components/MScrollField.vue:302).
- Because the wheel wraps, a screen reader cannot tell where it ends; give a `label` that states the range, for example
  "Select year between 2000 and 2025" (source: pkg:src/components/MScrollField.vue:17-21).
- Focusable with Tab, changed with ArrowUp and ArrowDown (source: pkg:src/components/MScrollField.vue:280; pkg:src/components/MScrollField.vue:249-255).
- The box has `touch-none`, so a swipe that starts on it never scrolls the page (source: pkg:src/components/MScrollField.vue:287).
  Leave room around it so a user can still scroll the page.

## SSR / Nuxt

The item positions are written after mount through `style.transform`, so server HTML has the items stacked at the
top until hydration (inferred from source: pkg:src/components/MScrollField.vue:75-79; pkg:src/components/MScrollField.vue:257-260;
pkg:src/components/MScrollField.vue:298-308). Its animation loop starts only in the browser. Render it inside
`<ClientOnly>` in Nuxt when the first paint matters. Auto-imported as `<MScrollField>`.

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MScrollField } from '@m3ui-vue/m3ui-vue'

const minute = ref(0)
</script>

<template>
  <MScrollField v-model="minute" :count="60" label="Minuty" />
</template>
```

### Typical: hours and minutes side by side with a separator

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MScrollField } from '@m3ui-vue/m3ui-vue'

const hour = ref(8)
const minute = ref(30)
const time = computed(() => `${String(hour.value).padStart(2, '0')}:${String(minute.value).padStart(2, '0')}`)
</script>

<template>
  <div class="flex items-center gap-2">
    <MScrollField v-model="hour" :count="24" label="Godziny" :height="150" />
    <span class="text-display-small text-on-surface" aria-hidden="true">:</span>
    <MScrollField v-model="minute" :count="60" label="Minuty" :height="150" />
    <span class="sr-only" aria-live="polite">{{ time }}</span>
  </div>
</template>
```

### Advanced: custom labels and a custom item

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MScrollField } from '@m3ui-vue/m3ui-vue'

const sizes = ['S', 'M', 'L', 'XL'] as const
const size = ref(1)
</script>

<template>
  <MScrollField
    v-model="size"
    :count="sizes.length"
    :format="(index) => sizes[index] ?? ''"
    label="Rozmiar opakowania"
  >
    <template #item="{ index, selected }">
      <span :class="selected ? 'text-primary text-display-medium' : 'text-on-surface-variant text-headline-medium'">
        {{ sizes[index] }}
      </span>
    </template>
  </MScrollField>
</template>
```

### Scenario: number of labels to print on a tablet

A big, glove-friendly way to choose a small count without opening the keyboard. The index is the number minus one.

```vue
<!-- nuxt -->
<script setup lang="ts">
const copies = defineModel<number>({ default: 0 })

const total = computed(() => copies.value + 1)
</script>

<template>
  <div class="flex items-center gap-4">
    <MScrollField v-model="copies" :count="20" :format="(i) => String(i + 1)" label="Liczba etykiet, od 1 do 20" />
    <p class="text-body-large text-on-surface">Do wydruku: {{ total }}</p>
  </div>
</template>
```

## Pitfalls

- The value is an index, not the displayed number: map it (`index + 1`, or a lookup array) in your code
  (source: pkg:src/components/MScrollField.vue:13-14).
- It wraps: 59 to 0 is one step, so it cannot express "no more than N" and it has no minimum or maximum stop
  (source: pkg:src/components/MScrollField.vue:48; pkg:src/components/MScrollField.vue:12-16).
- v-model emits many times during a fling. Do not run expensive work or API calls on each emit; use a watcher with a
  delay, or commit on a button press (source: pkg:src/components/MScrollField.vue:101-110).
- With the `#item` slot the width is not measured, so give the field its own width through a class
  (inferred from source: pkg:src/components/MScrollField.vue:297).
- A long custom `format` in the middle of the range can be wider than the measured first and last labels and gets cut
  (inferred from source: pkg:src/components/MScrollField.vue:266-273).
- Item height is fixed at 200/3 px regardless of `height`; a small `height` shows fewer items, not smaller ones
  (source: pkg:src/components/MScrollField.vue:39; pkg:src/components/MScrollField.vue:56).
- The mouse wheel is captured over the field: inside a scrolling page this can feel like a trap on desktop
  (source: pkg:src/components/MScrollField.vue:241).

## Demo

- m3ui.dev: https://m3ui.dev/components/inputs/mscrollfield
- GitHub: https://github.com/SrWither/m3ui-vue-docs/blob/51b7fdcb7c0bd017e9b8b44ca19d7d8af823a6fc/src/pages/components/inputs/MScrollField.vue
- Used by example apps: none in the registry; `MTimeScroll` is built from two of these fields.
