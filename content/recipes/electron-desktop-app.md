---
id: electron-desktop-app
title: "Electron desktop app: M3 title bar, menus and window state (@m3ui-vue/electron)"
devices: [desktop]
components: [MMenuBar, MIconButton, MSegmentedButton]
composables: [useTheme, useColorPalette]
guidelines: [layout-adaptive, dark-mode-and-contrast]
keywords: [electron, desktop app, title bar, titlebar, window controls, frameless window, menu bar, mtitlebar, useelectronwindow, m3ui-vue/electron, taskbar progress, badge, accent color]
sources:
  - "docs@5c4de07:src/pages/integrations/ElectronPage.vue:9-96"
  - "docs@5c4de07:src/pages/integrations/ElectronPage.vue:111-147"
  - "docs@5c4de07:src/pages/integrations/electron/MTitleBar.vue:120-142"
  - "docs@5c4de07:src/pages/integrations/electron/useElectronWindow.vue:83-100"
  - "pkg:src/components/MMenuBar.vue:37-45"
  - "lib@9f843a3:CHANGELOG.md:22"
verified:
  by: "update-1.13.1"
  at: "2026-12-05"
  method: demo-read
---

## When

Use it for a desktop app built with Electron that should look native: an M3 title bar with the app icon, menus (File, Edit, View…) and the window buttons, in the colors of your theme. The title bar and the window composable are not in `@m3ui-vue/m3ui-vue`: they come from the separate package `@m3ui-vue/electron` (MIT, repository m3ui-vue/m3ui-vue-electron; 0.3.0 at the time of writing), which needs Electron 33 or later and `@m3ui-vue/m3ui-vue` 1.13.0 (source: docs@5c4de07:src/pages/integrations/ElectronPage.vue:111-114). This knowledge base does not hold that package's API: `get_api` and `check_template` know only the library, so the props below come from its documentation pages.

The same Vue app keeps working in a browser: without the Electron bridge the window composable reports `isElectron: false` and its actions do nothing (source: docs@5c4de07:src/pages/integrations/electron/useElectronWindow.vue:84). For Tauri, see the `tauri-desktop-app` recipe.

## Components

- The package has three entries, all needed: `@m3ui-vue/electron/main` (main process: `m3WindowOptions()` for the `BrowserWindow` options and `setupM3Window(win, options)`, given the same options), `@m3ui-vue/electron/preload` (`exposeM3UI()`, or `createM3Bridge()` inside a bridge of your own) and `@m3ui-vue/electron` (the renderer: the title bar component and `useElectronWindow()`), plus the stylesheet `@m3ui-vue/electron/styles` (source: docs@5c4de07:src/pages/integrations/ElectronPage.vue:9-63).
- Window options: `controls` (`'native'`, default: the system's buttons recolored from the theme, snap layouts on Windows, real traffic lights on macOS; or `'custom'`: drawn by the bar), `titleBarHeight` (default 40), `overlay` (native button colors before the page loads), `rememberBounds` (reopen with the last size, position and maximized state), `externalLinks` (default `true`: http(s) and mailto links that would open a window go to the system browser) (source: docs@5c4de07:src/pages/integrations/ElectronPage.vue:76-82; docs@5c4de07:src/pages/integrations/ElectronPage.vue:136-138).
- Title bar props (documentation of the package): `title`, `icon` (an image or a Material Symbol), `menus` (`MenuBarMenu[]`, rendered by `MMenuBar`), `menusPosition` (`'inline'` or `'below'`), `menusVisibility` (`'visible'`, `'compact'`, `'toggle'` on Alt, `'hidden'`), `color` (an M3 role or CSS color, default `'surface'`), `titleAlign`, `syncNativeTheme` (default `true`), and for custom controls `buttons`, `side`, `look`. Event `menu-select(item, menuIndex)`; slots `default`, `icon`, `start`, `end` and `controls` (source: docs@5c4de07:src/pages/integrations/electron/MTitleBar.vue:120-142).
- `useElectronWindow()`: `isElectron`, `ready`, `controls`, `platform`, `isMac`, `titleBarHeight`, `maximized`, `fullscreen`, `focused`, `accentColor` (refs), and `minimize()`, `toggleMaximize()`, `close()`, `setProgress(0–1 | 'indeterminate' | null)`, `setBadge(count)`, `requestAttention()`, `setTheme()`, `setOverlay()` (source: docs@5c4de07:src/pages/integrations/electron/useElectronWindow.vue:83-100).
- `MMenuBar` (in the library since 1.13.0) is what the bar renders for `menus`; use it on its own for a bar of your own (source: pkg:src/components/MMenuBar.vue:37-45; lib@9f843a3:CHANGELOG.md:22).

## M3 guideline

M3 has no desktop title bar or menu bar. The package builds them from M3 roles (the bar takes a surface or container role, the native buttons follow it) and keeps Electron's native theme (dialogs, context menus, scrollbars) on the app's light or dark choice, so the window follows the same dark-mode rules as the rest of the app (source: docs@5c4de07:src/pages/integrations/electron/MTitleBar.vue:126-128).

## Code

The blocks below use `@m3ui-vue/electron`, which this knowledge base does not contain, so they are marked pseudo: neither type-checked nor validated by `check_template`.

### Main process and preload (electron-vite folders)

```ts
// pseudo: needs electron and @m3ui-vue/electron
// src/main/index.ts
import { join } from 'node:path'
import { app, BrowserWindow } from 'electron'
import { m3WindowOptions, setupM3Window, type M3WindowOptions } from '@m3ui-vue/electron/main'

const m3: M3WindowOptions = { controls: 'native', rememberBounds: true }

app.whenReady().then(() => {
  const win = new BrowserWindow({
    width: 1100,
    height: 720,
    show: false,
    ...m3WindowOptions(m3), // after width/height
    webPreferences: { preload: join(import.meta.dirname, '../preload/index.mjs') },
  })
  setupM3Window(win, m3)
  win.once('ready-to-show', () => win.show())
})

// src/preload/index.ts
// import { exposeM3UI } from '@m3ui-vue/electron/preload'
// exposeM3UI()
```

### Renderer: the app's root component

```vue
<!-- pseudo: needs @m3ui-vue/electron -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MIconButton, useTheme, type MenuBarMenu } from '@m3ui-vue/m3ui-vue'
import { MTitleBar, useElectronWindow } from '@m3ui-vue/electron'
import icon from './assets/icon.png'

const { isDark, cycle } = useTheme()
const win = useElectronWindow()
const wrap = ref(true)

const menus = computed<MenuBarMenu[]>(() => [
  { label: 'File', items: [{ label: 'New', icon: 'add', shortcut: 'Ctrl+N', id: 'new' }, { divider: true }, { label: 'Quit', icon: 'logout', danger: true, onSelect: () => win.close() }] },
  { label: 'View', items: [{ label: 'Wrap lines', checked: wrap.value, onSelect: () => (wrap.value = !wrap.value) }] },
])
</script>

<template>
  <div class="flex h-full flex-col bg-surface text-on-surface">
    <MTitleBar title="Notes" :icon="icon" color="surface-container" :menus="menus">
      <template #end>
        <MIconButton :icon="isDark ? 'light_mode' : 'dark_mode'" label="Theme" @click="cycle()" />
      </template>
    </MTitleBar>
    <main class="min-h-0 flex-1 overflow-auto">…</main>
  </div>
</template>
```

Add `@import '@m3ui-vue/electron/styles'` (or `import '@m3ui-vue/electron/styles'` in `main.ts`) next to the library's styles, and `html, body, #app { height: 100%; margin: 0; overflow: hidden; }` so the bar stays on top (source: docs@5c4de07:src/pages/integrations/ElectronPage.vue:51-63).

## Phone

Not applicable: Electron runs on Windows, macOS and Linux. If the same Vue app is also served on the web, `isElectron` is `false` there; render the title bar only when it is `true` and use the usual adaptive navigation otherwise.

## Wide window

- Prefer `controls: 'native'` on Windows and macOS (snap layouts, real traffic lights); `'custom'` gives the same M3 buttons on every system and lets you pick the buttons and their side (source: docs@5c4de07:src/pages/integrations/ElectronPage.vue:136-138).
- Many menus in a narrow window: `menus-visibility="compact"` puts them behind one ☰ button (source: docs@5c4de07:src/pages/integrations/electron/MTitleBar.vue:125).
- Long jobs: `setProgress()` on the taskbar button or dock icon, `requestAttention()` when it ends while the user is elsewhere (source: docs@5c4de07:src/pages/integrations/electron/useElectronWindow.vue:95-97).

## Pitfalls

- All three entries are needed: without the preload bridge the bar renders, but nothing reaches the window (source: docs@5c4de07:src/pages/integrations/ElectronPage.vue:120-125).
- With `sandbox: true` (Electron's default for preloads) a preload cannot import packages: bundle it, or set `sandbox: false` (source: docs@5c4de07:src/pages/integrations/ElectronPage.vue:145-147).
- Spread `m3WindowOptions()` after `width` and `height`, and pass the same options to `setupM3Window()` (source: docs@5c4de07:src/pages/integrations/ElectronPage.vue:12-35).
- `accentColor` is only exposed, never applied: call `useColorPalette().setSeed(accentColor)` yourself if the app should take the system color (source: docs@5c4de07:src/pages/integrations/electron/useElectronWindow.vue:91).
- The badge works on macOS and Linux Unity launchers only, and the accent color is `null` on Linux (source: docs@5c4de07:src/pages/integrations/ElectronPage.vue:89-96).
- On macOS with native controls (since the package's 0.3.0) the `menus` move to the system menu bar at the top of the screen: the app menu first, a standard Edit menu (which makes ⌘C/⌘V work in the page) unless yours is called Edit, then yours. `onSelect` and `menu-select` still run, the shortcuts are bound by the native menu (do not bind them again), icons are not shown and `selected` shows as a check. On Windows and Linux the menus stay in the bar (source: docs@5c4de07:src/pages/integrations/electron/MTitleBar.vue:123; docs@5c4de07:src/pages/integrations/electron/MTitleBar.vue:209-214).
- `check_template` does not validate the package's components: it skips names imported from `@m3ui-vue/electron`, so typos in its props are not caught.
