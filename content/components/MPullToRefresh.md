---
name: MPullToRefresh
category: feedback
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.7.0"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MPullToRefresh }
related: [MLoadingIndicator, MInfiniteScroll, MList, MSwipeToDismiss, MLoadingOverlay]
keywords: [pull to refresh, refresh, swipe down, reload list, scroll container, drag to refresh, przeciągnij, odśwież, odświeżanie listy, pociągnij w dół, lista, przewijanie, mobilne odświeżanie]
sources:
  - "pkg:src/components/MPullToRefresh.vue"
  - "pkg:src/__tests__/MPullToRefresh.test.ts"
  - "pkg:src/components/MLoadingIndicator.vue"
  - "pkg:dist/api.json"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/components/feedback/MPullToRefresh.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A wrapper that owns a vertical scroll container and lets the user drag down from its top (touch, mouse or pen) past a threshold to emit `refresh`, showing an `MLoadingIndicator` while `refreshing` is true (source: pkg:src/components/MPullToRefresh.vue:2-9; pkg:src/components/MPullToRefresh.vue:291-311).

## Usage

### When to use

- A list or pane that scrolls inside a fixed-height container, where the browser's own pull-to-refresh never fires because the scroller is not the page (source: lib@63e26b0:CHANGELOG.md:1016).
- Installed or wrapped apps (PWA, Capacitor, Electron) where the OS or browser gesture may not exist (source: lib@63e26b0:CHANGELOG.md:1016).
- Screens where a refresh gesture is expected, such as an order list for a warehouse worker.

### When not to use

- When the whole page scrolls in a mobile browser: the native gesture already refreshes it, and the two would clash (inferred from source: pkg:src/components/MPullToRefresh.vue:300-302).
- Loading more at the bottom: `MInfiniteScroll`.
- It does not replace a visible refresh button; the gesture is not discoverable and not keyboard accessible (inferred from source: pkg:src/components/MPullToRefresh.vue:156-178; pkg:src/components/MPullToRefresh.vue:184-220).

## Anatomy and variants

- Root: `relative overflow-hidden` box. Inside: an indicator layer (absolute, top, `pointer-events-none`, hidden until pulled) containing `MLoadingIndicator` with `contained`, and the scroller `h-full overflow-y-auto overscroll-y-contain` holding the default slot (source: pkg:src/components/MPullToRefresh.vue:291-311).
- The root has no height of its own: give it a bounded height (a fixed height or a flex/grid cell), otherwise `h-full` collapses and there is nothing to scroll (inferred from source: pkg:src/components/MPullToRefresh.vue:292; pkg:src/components/MPullToRefresh.vue:302).
- Props: `threshold` (px, default 64), `size` (indicator px, default 36), `color` (`primary` default, `secondary`, `tertiary`, `error`), `refreshing`, `disabled` (source: pkg:src/components/MPullToRefresh.vue:14-31).

## Behavior

- Controlled loading: on `refresh` the parent sets `refreshing` to true, then back to false when the fetch ends. The indicator settles 12px inside the top edge while refreshing and then slides out (source: pkg:src/components/MPullToRefresh.vue:3-9; pkg:src/components/MPullToRefresh.vue:55; pkg:src/components/MPullToRefresh.vue:222-238).
- A pull begins only if not `disabled`, not `refreshing`, not already committed, and the scroller is at `scrollTop <= 0` (source: pkg:src/components/MPullToRefresh.vue:88-90).
- Pull distance follows the finger up to `threshold`, then with 45% resistance, capped at 1.8 times the threshold; the indicator scales from 50% to 100% and fades in with progress (source: pkg:src/components/MPullToRefresh.vue:35-38; pkg:src/components/MPullToRefresh.vue:63-70; pkg:src/components/MPullToRefresh.vue:111-126).
- On release at or beyond `threshold` it emits `refresh` once; a shorter pull hides the indicator with a 250 ms transition (source: pkg:src/components/MPullToRefresh.vue:128-141; pkg:src/__tests__/MPullToRefresh.test.ts:23-42).
- Setting `refreshing` to true yourself (no drag) also settles the indicator, so programmatic refresh shows the same state; `refresh` is not emitted for it (source: pkg:src/components/MPullToRefresh.vue:222-238).
- Touch: handled with `touchstart`/`touchmove`/`touchend`, with a non-passive `touchmove` that calls `preventDefault()` once the gesture is claimed. The first move decides: dragging down at the top is a pull; dragging up leaves the gesture to native scrolling for good (source: pkg:src/components/MPullToRefresh.vue:143-148; pkg:src/components/MPullToRefresh.vue:184-212; pkg:src/__tests__/MPullToRefresh.test.ts:44-54).
- Mouse and pen: pointer events; the pointer is captured only after a 4px downward drag, so a plain click on an item at the top still reaches the item (source: pkg:src/components/MPullToRefresh.vue:150-178; pkg:src/__tests__/MPullToRefresh.test.ts:86-105; lib@63e26b0:CHANGELOG.md:763).
- While a pull can start, `touch-action` of the scroller is `pan-down` where supported (smoother 120 Hz dragging), otherwise `pan-y`; it switches back once scrolled, refreshing or disabled (source: pkg:src/components/MPullToRefresh.vue:92-102; pkg:src/__tests__/MPullToRefresh.test.ts:107-122; lib@63e26b0:CHANGELOG.md:633).
- When scrolled down, touches scroll normally and never refresh (source: pkg:src/__tests__/MPullToRefresh.test.ts:56-66).
- `<KeepAlive>`: the scroll position is remembered from scroll events and restored on `onActivated` (source: pkg:src/components/MPullToRefresh.vue:261-269; pkg:src/__tests__/MPullToRefresh.test.ts:137-155; lib@63e26b0:CHANGELOG.md:500).
- Exposes `scrollEl` (the scrolling element) and `scrollTo(options)` through a template ref (source: pkg:src/components/MPullToRefresh.vue:271-276; pkg:src/__tests__/MPullToRefresh.test.ts:126-135).

## Styling

- The indicator is `MLoadingIndicator` in its contained variant; only `color` and `size` are forwarded (source: pkg:src/components/MPullToRefresh.vue:297).
- Its position and opacity are written directly to the DOM (`transform`, `opacity`), not bound in the template; style the scroller and slot content, not the indicator layer (source: pkg:src/components/MPullToRefresh.vue:241-247).
- `select-none` is applied to the scroller during a pull to avoid text selection (source: pkg:src/components/MPullToRefresh.vue:303).
- `overscroll-y-contain` stops scroll chaining into the page (source: pkg:src/components/MPullToRefresh.vue:302).
- Put padding and background on the content inside the slot, because the scroller itself is the scroll container with no extra classes beyond the ones above (inferred from source: pkg:src/components/MPullToRefresh.vue:300-310).

## Accessibility

- No ARIA: the indicator layer has no role, label or live region, and the gesture has no keyboard equivalent (searched for `aria` and `keydown`, none) (inferred from source: pkg:src/components/MPullToRefresh.vue:291-311).
- Provide a visible refresh control and announce the result (a count change, `MSnackbar` or an `aria-live` region); treat the pull as a shortcut only (inferred from source: pkg:src/components/MPullToRefresh.vue:156-178).
- The scroller is a normal `overflow-y-auto` region; if it should be keyboard-scrollable, make sure it holds focusable content or give it `tabindex="0"` yourself (inferred from source: pkg:src/components/MPullToRefresh.vue:300-310).

## SSR / Nuxt

- Auto-imported as `<MPullToRefresh>` (source: pkg:dist/api.json).
- Listeners are attached in `onMounted` and the indicator is hidden there; the server renders the wrapper, a hidden indicator and the slot, so there is no hydration difference (source: pkg:src/components/MPullToRefresh.vue:248-260; pkg:src/components/MPullToRefresh.vue:291-311).
- It uses `CSS.supports` guarded by `typeof CSS !== "undefined"`, so no server-only code path fails (source: pkg:src/components/MPullToRefresh.vue:99).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MPullToRefresh } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <!-- a bounded height is required -->
  <MPullToRefresh class="h-80" @refresh="() => {}">
    <p class="p-4">Treść do przewijania</p>
  </MPullToRefresh>
</template>
```

### Typical: controlled `refreshing`

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MPullToRefresh, MList, MListItem } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ items: string[]; load: () => Promise<void> }>()

const refreshing = ref(false)

async function onRefresh() {
  refreshing.value = true
  try {
    await props.load()
  } finally {
    refreshing.value = false // releases the indicator
  }
}
</script>

<template>
  <MPullToRefresh class="h-96" :refreshing="refreshing" @refresh="onRefresh">
    <MList>
      <MListItem v-for="item in items" :key="item" :title="item" />
    </MList>
  </MPullToRefresh>
</template>
```

### Advanced: threshold, colour, scrolling to the top and disabling while editing

```vue
<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { MPullToRefresh, MButton } from '@m3ui-vue/m3ui-vue'

const pane = useTemplateRef<InstanceType<typeof MPullToRefresh>>('pane')
const refreshing = ref(false)
const editing = ref(false)

async function onRefresh() {
  refreshing.value = true
  await new Promise((resolve) => setTimeout(resolve, 800))
  refreshing.value = false
  pane.value?.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <div class="flex h-96 flex-col gap-2">
    <MButton variant="text" @click="editing = !editing">
      {{ editing ? 'Zakończ edycję' : 'Edytuj' }}
    </MButton>
    <MPullToRefresh
      ref="pane"
      class="min-h-0 flex-1"
      :threshold="96"
      :size="40"
      color="tertiary"
      :disabled="editing"
      :refreshing="refreshing"
      @refresh="onRefresh"
    >
      <div class="p-4">Zawartość</div>
    </MPullToRefresh>
  </div>
</template>
```

### Scenario: order list for the warehouse worker

The list sits in a flex column so the pane has a bounded height; a refresh button keeps the action reachable without a gesture (inferred from source: pkg:src/components/MPullToRefresh.vue:156-178).

```vue
<!-- nuxt -->
<script setup lang="ts">
const props = defineProps<{ reload: () => Promise<void> }>()
const refreshing = ref(false)

async function refresh() {
  refreshing.value = true
  try {
    await props.reload()
  } finally {
    refreshing.value = false
  }
}
</script>

<template>
  <div class="flex h-dvh flex-col">
    <MPullToRefresh class="min-h-0 flex-1" :refreshing="refreshing" @refresh="refresh">
      <slot />
    </MPullToRefresh>
  </div>
</template>
```

## Pitfalls

- Never leaving `refreshing` true: the component stays committed (`committed`), new pulls are ignored and the indicator stays pinned. Reset it in `finally` (source: pkg:src/components/MPullToRefresh.vue:88-90; pkg:src/components/MPullToRefresh.vue:224-238).
- `refresh` fires on release, not during the drag, and not when you set `refreshing` yourself (source: pkg:src/components/MPullToRefresh.vue:128-141).
- A root without bounded height makes the scroller `h-full` of an auto-height parent, so the page scrolls instead and the gesture works only on its own scroller that never scrolls (inferred from source: pkg:src/components/MPullToRefresh.vue:292; pkg:src/components/MPullToRefresh.vue:302).
- Nested scrollers inside the slot: the pull checks only the outer `scrollTop`, so a nested list scrolled down still lets the outer one start a pull on a downward drag (inferred from source: pkg:src/components/MPullToRefresh.vue:88-90).
- Horizontal swipes inside the slot (carousels, swipe actions): a first move down by a few pixels still claims the touch gesture; a mostly horizontal drag with a small downward component can start a pull (inferred from source: pkg:src/components/MPullToRefresh.vue:192-211).
- It was beta until 0.8.6 because touch dragging in real mobile browsers lost the race with native scrolling; later versions use touch events with a non-passive `touchmove` and report the problem fixed (source: lib@63e26b0:CHANGELOG.md:820; lib@63e26b0:CHANGELOG.md:830). Test on the real device, since the unit tests dispatch synthetic events only (source: pkg:src/__tests__/MPullToRefresh.test.ts:5-14).
- The indicator is always mounted, only moved out of view with `opacity: 0` and a translate, so its `MLoadingIndicator` runs its `requestAnimationFrame` morph loop for the whole life of the component, even when nothing is being pulled. Several pull containers on screen (tabs kept alive, long lists of them) mean several continuous animation loops (source: pkg:src/components/MPullToRefresh.vue:297; pkg:src/components/MLoadingIndicator.vue:179-184).
- `class` and attributes fall through to the outer `relative overflow-hidden` root, not to the scroller; the scroller's own classes cannot be changed, and `scrollEl` (exposed) is the only handle to it (source: pkg:src/components/MPullToRefresh.vue:292; pkg:src/components/MPullToRefresh.vue:271-276).
- Inside a `<KeepAlive>`, scroll position is restored only if scroll events fired before deactivation (source: pkg:src/components/MPullToRefresh.vue:261-269).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/feedback/MPullToRefresh.vue; site: https://m3ui.dev/components/feedback/mpulltorefresh.
- Example apps that use it: `feed`, `mail` (https://m3ui.dev/examples).
