---
name: MBar
category: overlays
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.6.2"
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MBar }
related: [MWindow, MTopAppBar, MAppBar, MToolbar, MIconButton]
keywords: [title bar, electron, frameless window, window controls, minimize maximize close, drag region, desktop app, app region]
sources:
  - "pkg:src/components/MBar.vue"
  - "lib@cdd6293:CHANGELOG.md"
  - "docs@e5c48b9:src/pages/components/overlays/MBar.vue"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

A draggable title bar for frameless Electron windows (`frame: false`). It only draws the bar and emits `minimize`, `maximize` and `close`; your app must forward them to the real OS window over IPC (source: pkg:src/components/MBar.vue:2-14).

## Usage

### When to use

- An Electron app with a frameless window that needs its own title bar with window controls and a drag area.
- A custom title bar that holds an icon, a title, extra content (tabs, a search field) and trailing actions.

### When not to use

- A web app or PWA running in a browser: the browser provides the window, so use `MTopAppBar` or `MAppBar` for the screen header.
- A draggable, resizable window inside the page (a desktop-style panel): `MWindow`.
- It is not an M3 component; there is no Material 3 spec page for it (the bar styling uses the `surface-container` role, source: pkg:src/components/MBar.vue:89).

## Anatomy and variants

- Left to right: an optional 78px spacer on `platform="macos"` (room for the native traffic lights), the icon (`icon` prop or `#icon` slot), the title, the default slot, the `#trailing` slot, and the drawn minimize, maximize and close buttons (source: pkg:src/components/MBar.vue:94-160).
- `icon` takes a Material Symbol name or an image source; a value starting with `data:`, `http(s)://`, `/`, `./` or `../`, or ending in a common image extension, is treated as an image (16px, empty alt text) (source: pkg:src/components/MBar.vue:63-69).
- `titleAlign`: `start` (default) puts the title inline; `center` floats it over the whole bar with `px-20` padding so it stays centred whatever the side content width (source: pkg:src/components/MBar.vue:108-122).
- `height` is a number of pixels, default 36 (source: pkg:src/components/MBar.vue:56; pkg:src/components/MBar.vue:91).
- Controls: `controls` toggles the whole group; it defaults to true except on `platform="macos"`, where the OS draws the real traffic lights. `minimizable`, `maximizable` and `closable` hide one button each (all default to shown) (source: pkg:src/components/MBar.vue:71-75).
- `maximized` swaps the maximize button between `crop_square` ("Maximize") and `filter_none` ("Restore"); it is display state only (source: pkg:src/components/MBar.vue:142-150).

## Behavior

- The component cannot read or change the real window. Feed `maximized` from the Electron main process and call `BrowserWindow.minimize()`, `maximize()`/`unmaximize()` and `close()` from the three events (source: pkg:src/components/MBar.vue:3-4; pkg:src/components/MBar.vue:36).
- The root sets `-webkit-app-region: drag`; the icon, default slot, trailing slot and control group are `no-drag` so they stay clickable. The title area is draggable (source: pkg:src/components/MBar.vue:90; pkg:src/components/MBar.vue:100; pkg:src/components/MBar.vue:124-132).
- `doubleClickMaximize` (default true): a `dblclick` anywhere on the root emits `maximize`, as a native title bar does. Double-clicks on no-drag areas bubble to the root too (inferred from source: pkg:src/components/MBar.vue:77-82; pkg:src/components/MBar.vue:92).
- The three buttons are plain `<button type="button">`, 46px wide and as high as the bar. The close button turns `error` red on hover (source: pkg:src/components/MBar.vue:165-182).

## Styling

- Colours come from roles: `bg-surface-container`, `text-on-surface`, title `text-on-surface-variant` with `text-label-medium`; hover on the buttons uses `surface-container-highest`, close uses `error` and `on-error` (source: pkg:src/components/MBar.vue:89; pkg:src/components/MBar.vue:112; pkg:src/components/MBar.vue:175-182).
- The `.m3-bar-btn` and `.m3-bar-btn-close` classes are global, unscoped styles; override them in your own CSS only if you must (source: pkg:src/components/MBar.vue:164-182).
- Set the bar height through the `height` prop, not a class: it is an inline style (source: pkg:src/components/MBar.vue:91).

## Accessibility

- The control buttons are named from the locale: `windowMinimize`, `windowMaximize` or `windowRestore` (by `maximized`), and `close` (English "Minimize", "Maximize", "Restore", "Close"). Before 1.13.1 they were fixed English text (source: pkg:src/components/MBar.vue:137; pkg:src/components/MBar.vue:146; pkg:src/components/MBar.vue:155; lib@cdd6293:CHANGELOG.md:649).
- Control buttons are 46 by 36 px by default, a pointer-oriented size, not a touch target (source: pkg:src/components/MBar.vue:165-171).
- Do not put the bar's `title` in the only accessible name of the window: set `document.title` in the app (inferred from source: pkg:src/components/MBar.vue:94-160).

## SSR / Nuxt

- Auto-imported as `<MBar>`. Plain markup with no browser-only code; it renders on the server. The drag region only has an effect inside an Electron renderer (inferred from source: pkg:src/components/MBar.vue:87-161).

## Examples

### Minimal: title and controls

```vue
<script setup lang="ts">
import { MBar } from '@m3ui-vue/m3ui-vue'

interface ElectronBridge { windowControl(action: 'minimize' | 'maximize' | 'close'): void }

function send(action: 'minimize' | 'maximize' | 'close') {
  // Forward to Electron over your preload bridge; read `window` only in the browser, never during setup.
  ;(window as unknown as { electron?: ElectronBridge }).electron?.windowControl(action)
}
</script>

<template>
  <MBar title="Warehouse App" icon="inventory_2" @minimize="send('minimize')" @maximize="send('maximize')" @close="send('close')" />
</template>
```

### Typical: window state from the main process

```vue
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { MBar } from '@m3ui-vue/m3ui-vue'

interface ElectronBridge {
  isMaximized(): Promise<boolean>
  onMaximizeChange(callback: (value: boolean) => void): void
  minimize(): void
  toggleMaximize(): void
  close(): void
}
// Read the preload bridge lazily: `window` does not exist during server rendering.
const electron = () => (window as unknown as { electron: ElectronBridge }).electron

const maximized = ref(false)

onMounted(async () => {
  maximized.value = await electron().isMaximized()
  electron().onMaximizeChange((value: boolean) => (maximized.value = value))
})
</script>

<template>
  <MBar
    title="Packing station"
    icon="/logo.svg"
    title-align="center"
    :maximized="maximized"
    @minimize="electron().minimize()"
    @maximize="electron().toggleMaximize()"
    @close="electron().close()"
  />
</template>
```

### Advanced: macOS native lights, tabs and trailing actions

```vue
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { MBar, MIconButton } from '@m3ui-vue/m3ui-vue'

const platform = ref<'windows' | 'macos'>('windows')
// detect after mount, so the server HTML and the first client render agree
onMounted(() => { if (navigator.userAgent.includes('Mac')) platform.value = 'macos' })
const tab = ref('orders')

// `window` is not available inside a Vue template, so call the preload bridge from the script.
function closeWindow() {
  (window as unknown as { electron: { close(): void } }).electron.close()
}
</script>

<template>
  <MBar :platform="platform" :height="40" :minimizable="false" @close="closeWindow()">
    <template #icon><img src="/logo.svg" alt="" class="h-5 w-5" /></template>
    <template #title>Warehouse</template>
    <button type="button" class="px-3 text-label-large" :aria-pressed="tab === 'orders'" @click="tab = 'orders'">Orders</button>
    <template #trailing>
      <MIconButton icon="settings" label="Settings" />
    </template>
  </MBar>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const maximized = ref(false)
</script>

<template>
  <MBar title="Panel" :maximized="maximized" @maximize="maximized = !maximized" />
</template>
```

## Pitfalls

- Clicking the buttons does nothing to the OS window until you handle the events; `maximized` does not change by itself (source: pkg:src/components/MBar.vue:3-4; pkg:src/components/MBar.vue:36).
- The `dblclick` handler on the root does not check the event target. A double-click on the minimize, maximize or any slotted button also emits `maximize` (on top of two `click` events), so a fast double-click on `minimize` emits `minimize` twice and then `maximize`. Set `:double-click-maximize="false"` and handle the title area's double-click yourself if that matters, or make your handlers idempotent (source: pkg:src/components/MBar.vue:77-82; pkg:src/components/MBar.vue:92; pkg:src/components/MBar.vue:132-159).
- The title area is `flex ... truncate`: `overflow: hidden` and `white-space: nowrap` apply, but `text-overflow: ellipsis` does not render on a flex container's text, so a long title is cut off at the edge without an ellipsis (inferred from source: pkg:src/components/MBar.vue:110-115; pkg:src/components/MBar.vue:117-122).
- The root has a fixed inline `height` (the `height` prop, 36px), so an `h-*` class on `<MBar>` loses to it; the root is also `w-full shrink-0` and sets `user-select: none` (`select-none`) for everything inside, including slotted text fields unless they re-enable selection (source: pkg:src/components/MBar.vue:88-92).
- Content placed in the default or trailing slot is `no-drag`, but anything you add outside those slots is not; extra markup inside the title slot is draggable and may swallow clicks (inferred from source: pkg:src/components/MBar.vue:110-131).
- With `titleAlign="center"` the title layer is `pointer-events-none`; interactive content there will not receive clicks, use the default slot instead (source: pkg:src/components/MBar.vue:119).
- The props `controls`, `minimizable`, `maximizable` and `closable` are deliberately `undefined` by default: pass `:controls="false"` to hide the group, an omitted value falls back to the platform rule (source: pkg:src/components/MBar.vue:47-54).
- With SSR (Nuxt, or an Electron renderer served by a Node server) do not read `window.electron` or `navigator` during setup: `window` does not exist on the server and a platform guessed there differs from the client. Read the bridge in the event handlers or in `onMounted`, as the examples do.
- The frameless window itself (`frame: false`, and the macOS traffic-light placement) is configured in Electron's `BrowserWindow` options; the component does not set them (inferred from source: pkg:src/components/MBar.vue:2-4).

## Demo

- Source: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/overlays/MBar.vue; site: https://m3ui.dev/components/overlays/mbar.
- No example app uses it (checked `src/examples`).
