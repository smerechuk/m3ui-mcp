---
name: MWindow
category: overlays
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: null
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MWindow }
related: [MDialog, MSideSheet, MBottomSheet, MBar, MSplitter, MOverlay]
keywords: [window, floating window, draggable window, resizable window, desktop ui, multi window, minimize maximize, snap, taskbar, mdi, floating panel, okno, okno pływające, przeciągane okno, zmiana rozmiaru, minimalizuj, maksymalizuj, panel pływający, pulpit]
sources:
  - "pkg:src/components/MWindow.vue"
  - "pkg:src/__tests__/MWindow.test.ts"
  - "pkg:src/components/MDialog.vue"
  - "lib@63e26b0:CHANGELOG.md"
  - "docs@a6d865f:src/pages/components/overlays/MWindow.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A floating, draggable, resizable window inside your app, for desktop-style multi-window UIs: drag from the title bar, resize from any edge or corner, minimize to the title bar, maximize to the container, and click to bring to front (source: pkg:src/components/MWindow.vue:13-20).

## Usage

### When to use

- A desktop-like workspace on a wide screen with several movable panels: a floor plan next to an order list, a notes window, a mini application launcher.
- Tools the user wants to place themselves and keep open while working in the page behind.

### When not to use

- A modal task that needs a decision: `MDialog`. A panel from the edge: `MSideSheet` (wide) or `MBottomSheet` (phone).
- Fixed side-by-side panes with a draggable divider: `MSplitter`, `MListDetail` or `MSupportingPane`.
- A phone or tablet in the warehouse: the window needs a pointer and a roomy container; there is no touch-friendly layout for it (inferred from source: pkg:src/components/MWindow.vue:36-77).
- Material 3 has no window component; this one is built from M3 pieces (surface tones, elevation levels, 32dp icon buttons with state layers, standard motion) (source: pkg:src/components/MWindow.vue:17-20).

## Anatomy and variants

- Root: a `role="dialog"` element, `absolute flex flex-col overflow-hidden bg-surface`, positioned by `left/top/width/height` inline styles inside its **parent element**. It is not teleported: the parent must be `position: relative` (or another positioned box) with a size (source: pkg:src/components/MWindow.vue:577-590; pkg:src/components/MWindow.vue:509-517).
- Title bar: 40px, `cursor-move touch-none` when draggable; the front window is `surface-container-high` with `on-surface` title and a `primary` icon, the others are `surface-container` with `on-surface-variant` (source: pkg:src/components/MWindow.vue:597-620; lib@63e26b0:CHANGELOG.md:787).
- Buttons in the bar, in this order after your `#actions` slot: minimize, maximize, close; each 32px with state layers, hidden by `minimizable`, `maximizable`, `closable` (all default true) (source: pkg:src/components/MWindow.vue:622-655; pkg:src/components/MWindow.vue:95-100).
- Initial geometry: `x` 50, `y` 50, `width` `'400px'`, `height` `'300px'` (strings parsed as integers, so `%` or `rem` values are not supported). Limits: `minWidth` 200, `minHeight` 150, `maxWidth` and `maxHeight` unbounded (source: pkg:src/components/MWindow.vue:36-61; pkg:src/components/MWindow.vue:95-102; pkg:src/components/MWindow.vue:118-119).
- Elevation: level 1 at rest, 3 for the front window, 4 while dragging; corners `rounded-xl`, square when maximized or snapped (source: pkg:src/components/MWindow.vue:584-588; pkg:src/__tests__/MWindow.test.ts:76-89).
- Slots: `#header` (replaces icon and title, keeps drag), `#actions` (extra bar buttons; `MIconButton size="xs"` matches), default (the content, unmounted while the window is hidden) (source: pkg:src/components/MWindow.vue:22-25).

## Behavior

- `v-model` is visibility. Close emits `update:modelValue(false)` and `close`. With `resetPosition`, closing also restores position, size and states to the initial props (source: pkg:src/components/MWindow.vue:422-437).
- The front window is the one last brought to front: by pointerdown anywhere, by opening, by dragging, or by `focus()`. A module-level z-index counter starting at 10 is shared by all windows; `focus` is emitted once per activation (source: pkg:src/components/MWindow.vue:7-10; pkg:src/components/MWindow.vue:184-189; pkg:src/__tests__/MWindow.test.ts:45-66; pkg:src/__tests__/MWindow.test.ts:247-266).
- Drag: from the title bar with pointer events (mouse, touch and pen), clamped inside the parent. Buttons in the bar do not start a drag (source: pkg:src/components/MWindow.vue:221-232).
- Resize: eight handles (edges 6 to 8px, corners 16 to 20px). Resizing from the top or left keeps the opposite edge in place and never passes the parent's top-left. Resize is off while minimized or maximized or snapped (source: pkg:src/components/MWindow.vue:564-573; pkg:src/components/MWindow.vue:676-684; pkg:src/__tests__/MWindow.test.ts:91-102).
- Minimize folds the height to the 40px bar; the body is kept rendered during the 300ms animation, then hidden with `v-show` (source: pkg:src/components/MWindow.vue:659; pkg:src/__tests__/MWindow.test.ts:157-171).
- Maximize (button, or double-click on the title bar) fills the parent and restores the previous geometry; it emits `maximize(true/false)`. `maximizable` false disables both (source: pkg:src/components/MWindow.vue:450-472; pkg:src/__tests__/MWindow.test.ts:104-118).
- Dragging a maximized or snapped window detaches it only after the pointer travels 40px, then the size eases back (250ms) with the grab point kept under the pointer (source: pkg:src/components/MWindow.vue:208-214; pkg:src/__tests__/MWindow.test.ts:119-156).
- `snap`: holding the pointer within 12px of the parent's top edge previews and applies a maximize; at the left or right edge, half the container; a top corner snaps to that side, not maximize; the top-edge maximize applies only when `maximizable` is true. A preview is drawn in the parent through a Teleport (source: pkg:src/components/MWindow.vue:139; pkg:src/components/MWindow.vue:288-298; pkg:src/components/MWindow.vue:664-673; pkg:src/__tests__/MWindow.test.ts:172-211; pkg:src/__tests__/MWindow.test.ts:234-246).
- `offscreen`: the window may leave the container up to 3/4 of its width on either side and down until only the 40px bar shows, never above the top. The container should clip it with `overflow: hidden` (source: pkg:src/components/MWindow.vue:75-80; pkg:src/__tests__/MWindow.test.ts:212-233).
- It follows the container: a `ResizeObserver` on the parent re-clamps the geometry; windows that open later also watch the parent (source: pkg:src/components/MWindow.vue:501-517; lib@63e26b0:CHANGELOG.md:793).
- Exposed through a template ref: `focus()`, `toggleMaximize()`, `toggleMinimize()` (source: pkg:src/components/MWindow.vue:556-561; lib@63e26b0:CHANGELOG.md:773).
- Position and size are not persisted by the component; keep them in your own state if needed (searched the file for storage) (inferred from source: pkg:src/components/MWindow.vue:36-126).

## Styling

- Roles and tokens: `bg-surface` body, `surface-container(-high)` bar, `shadow-elevation-1/3/4`, snap preview `border-primary/40` with `bg-primary/12` (source: pkg:src/components/MWindow.vue:583-588; pkg:src/components/MWindow.vue:669).
- Motion: open scales from 92% with a fade (300ms emphasized decelerate), close is quicker; maximize animates left, top, width, height over 300ms. All of them are switched off under `prefers-reduced-motion: reduce` (source: pkg:src/components/MWindow.vue:729-767).
- Size and position are props (`width`, `height`, `x`, `y`), not classes: the root's `left/top/width/height/z-index` are inline styles (source: pkg:src/components/MWindow.vue:175-181; pkg:src/components/MWindow.vue:589).
- The bar buttons use scoped `.m3-window-btn` classes; do not restyle them from outside (source: pkg:src/components/MWindow.vue:689-720).

## Accessibility

- The root has `role="dialog"` and `aria-label` equal to `title`; it is not `aria-modal` and there is no focus trap, so it behaves as a non-modal dialog. Without `title`, the dialog has no name (source: pkg:src/components/MWindow.vue:581-582).
- Bar buttons are real buttons with `aria-label` and `title` from `M3Locale` (`windowMinimize`, `windowMaximize`, `windowRestore`, `close`) (source: pkg:src/components/MWindow.vue:628-651; lib@63e26b0:CHANGELOG.md:774).
- Moving and resizing exist only through the pointer: there are no keyboard shortcuts for them and no Escape handling (searched for key handlers in the file). If keyboard access matters, provide an alternative way to reach the content, or the maximize button (inferred from source: pkg:src/components/MWindow.vue:184-301).
- The bar buttons are 32px, under a 48px touch target (source: pkg:src/components/MWindow.vue:691-695).

## SSR / Nuxt

- Auto-imported as `<MWindow>`. It renders where it is placed (no Teleport except the snap preview, which needs the mounted parent). Geometry clamping and the `ResizeObserver` run after mount, so a window open on first render is clamped one tick after hydration, which can move it if the container is smaller than the initial geometry (inferred from source: pkg:src/components/MWindow.vue:518-525).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MWindow, MButton } from '@m3ui-vue/m3ui-vue'

const open = ref(true)
</script>

<template>
  <div class="relative h-96 overflow-hidden rounded-xl bg-surface-container">
    <MButton class="m-3" @click="open = true">Otwórz okno</MButton>
    <MWindow v-model="open" title="Notatki" icon="sticky_note_2">
      <p class="p-4 text-body-large text-on-surface">Treść okna.</p>
    </MWindow>
  </div>
</template>
```

### Typical: two windows, edge snapping

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MWindow } from '@m3ui-vue/m3ui-vue'

const orders = ref(true)
const plan = ref(true)
</script>

<template>
  <div class="relative h-[32rem] overflow-hidden bg-surface-container-lowest">
    <MWindow v-model="orders" title="Zamówienia" icon="receipt_long" :x="20" :y="20" width="420px" height="360px" snap reset-position>
      <div class="p-4 text-body-large">Lista zamówień</div>
    </MWindow>
    <MWindow v-model="plan" title="Plan magazynu" icon="map" :x="480" :y="60" width="460px" height="360px" snap :min-width="320">
      <div class="p-4 text-body-large">Plan</div>
    </MWindow>
  </div>
</template>
```

### Advanced: taskbar raising windows by ref, custom actions

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MWindow, MIconButton, MButton } from '@m3ui-vue/m3ui-vue'

const open = ref({ a: true, b: true })
const winA = ref<InstanceType<typeof MWindow> | null>(null)
const winB = ref<InstanceType<typeof MWindow> | null>(null)
</script>

<template>
  <div class="relative h-[32rem] overflow-hidden">
    <MWindow ref="winA" v-model="open.a" title="Okno A" offscreen @focus="console.log('A na wierzchu')">
      <template #actions><MIconButton icon="push_pin" label="Przypnij" size="xs" /></template>
      A
    </MWindow>
    <MWindow ref="winB" v-model="open.b" title="Okno B" :x="200" :y="120" @maximize="(m: boolean) => console.log(m)">B</MWindow>
    <div class="absolute inset-x-0 bottom-0 z-50 flex gap-2 bg-surface-container p-2">
      <MButton variant="text" @click="open.a = true; winA?.focus()">A</MButton>
      <MButton variant="text" @click="open.b = true; winB?.focus()">B</MButton>
    </div>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const open = ref(false)
onMounted(() => (open.value = true))
</script>

<template>
  <div class="relative h-96">
    <MWindow v-model="open" title="Podgląd" width="360px" height="240px">Treść</MWindow>
  </div>
</template>
```

## Pitfalls

- The parent must be positioned (`relative`) and have a height; otherwise the window is placed against some other ancestor, or collapses (source: pkg:src/components/MWindow.vue:583; pkg:src/components/MWindow.vue:509-517).
- Content is unmounted while `modelValue` is false (the root is `v-if`): local state inside the slot is lost on close (source: pkg:src/components/MWindow.vue:579).
- `width` and `height` must be pixel strings; other units are parsed as integers and give wrong sizes (source: pkg:src/components/MWindow.vue:118-119).
- Changing `x` or `y` later moves the window (they are watched), so do not bind them to live positions (source: pkg:src/components/MWindow.vue:527-534).
- `width` and `height` are read once at setup (and by `resetPosition` on close); only `x`, `y` and `modelValue` are watched, so changing the size props afterwards does nothing. Resize through the handles or `toggleMaximize()`, or remount the window with a `:key` (source: pkg:src/components/MWindow.vue:116-119; pkg:src/components/MWindow.vue:422-433; pkg:src/components/MWindow.vue:526-545).
- `minWidth`, `minHeight`, `maxWidth` and `maxHeight` limit only interactive resizing. The initial `width`/`height` and the geometry after maximize or a half snap are not clamped to them (a parent smaller than the window shrinks it, but not below the minimums) (source: pkg:src/components/MWindow.vue:342-343; pkg:src/components/MWindow.vue:474-481; pkg:src/components/MWindow.vue:494-505).
- Double-clicking the title bar maximizes, but a double-click on its buttons does not (the handler skips targets inside a `button`); pointerdown on a button in `#actions` or `#header` does not start a drag either, while any other element in `#header` does start one (source: pkg:src/components/MWindow.vue:221-225; pkg:src/components/MWindow.vue:483-486).
- Server rendering: the root is positioned with the inline `left/top/width/height` of the initial props, and `bringToFront()` (the z-index counter and the active window) runs only after mount, so on the server every window has `z-index: 10` and none looks focused. The open `v-model` window therefore appears in its unfocused look first, then jumps to front on the client; render windows after mount (`<ClientOnly>`) if that flash matters (source: pkg:src/components/MWindow.vue:122-124; pkg:src/components/MWindow.vue:520-524; pkg:src/components/MWindow.vue:597-601).
- With `offscreen` the container must clip, otherwise the page grows scrollbars (source: pkg:src/components/MWindow.vue:75-80).
- The z-index counter is shared module-wide and starts at 10, below the overlay scale (`MDialog` is `z-50`, the sheets `z-200`), but it grows by one on every bring-to-front (open, pointerdown, drag, resize, `focus()`) and is never reset or capped. After enough interactions a window can pass `z-50` and paint over an open `MDialog`, so do not rely on windows staying below modals; your own sticky elements above `z-10` can also cover fresh windows (source: pkg:src/components/MWindow.vue:7-10; pkg:src/components/MWindow.vue:184-189; pkg:src/components/MDialog.vue:148; lib@63e26b0:CHANGELOG.md:1045).
- Touch: the title bar is `touch-none` and resize handles are 8 to 20px; usable, but small (source: pkg:src/components/MWindow.vue:601; pkg:src/components/MWindow.vue:564-572).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/a6d865f2c4f235613d39352357f1f063cdc67640/src/pages/components/overlays/MWindow.vue; site: https://m3ui.dev/components/overlays/mwindow.
- Example apps that use it: `desktop`, `mail`, `orvian` (https://m3ui.dev/examples).
