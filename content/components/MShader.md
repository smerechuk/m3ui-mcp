---
name: MShader
category: advanced
entry: "@m3ui-vue/m3ui-vue"
m3: null
since: "0.5.9"
ssr: caveats
peerDependencies: []
nuxt: { autoImport: true, name: MShader }
related: [MAspectRatio, MSpinner, MSlider]
keywords: [shader, webgl, webgl2, webgpu, glsl, wgsl, canvas, shadertoy, graphics, animation]
sources:
  - "pkg:src/components/MShader.vue"
  - "pkg:src/__tests__/MShader.test.ts"
  - "pkg:src/__tests__/ssr.test.ts"
  - "nuxt:dist/module.mjs"
  - "lib@cdd6293:CHANGELOG.md"
  - "docs@e5c48b9:src/pages/components/advanced/MShader.vue"
  - "docs@e5c48b9:src/examples/flick/README.md"
  - "docs@e5c48b9:src/examples/registry.ts"
verified:
  by: "R2"
  at: "2026-12-02"
  method: source-read
---

## Summary

`MShader` renders custom fragment shaders onto a responsive `<canvas>`, using Shadertoy-style GLSL (`code`) on WebGL2 as the universal baseline and an optional WGSL module (`wgsl`) on WebGPU when supported, with automatic off-screen pausing, mouse/resolution/time uniforms, and imperative playback controls (source: pkg:src/components/MShader.vue:3-13; lib@cdd6293:CHANGELOG.md:1829-1831).

## Usage

### When to use

- Procedural backgrounds, visualizers, video-like shader scenes, or interactive GPU effects driven by elapsed time, mouse coordinates, and reactive custom `uniforms` (source: pkg:src/components/MShader.vue:29-43; docs@e5c48b9:src/examples/registry.ts:144).
- Progressive WebGPU upgrades where a single component serves WebGPU (`wgsl`) on capable browsers and falls back to WebGL2 (`code`) everywhere else under `renderer="auto"` (source: pkg:src/components/MShader.vue:3-6; pkg:src/components/MShader.vue:462-469).

### When not to use

- Standard data charts, images, or video files: use `MChart`, `MAspectRatio` + `<img>`, or `MVideoPlayer`.
- Large grids of many cards at once: browsers cap live WebGL contexts (~16 per page), so render thumbnails to static images instead (source: docs@e5c48b9:src/examples/flick/README.md:38).

## Anatomy and variants

- Root `<div class="relative h-full w-full overflow-hidden">` wraps a `<canvas class="block h-full w-full touch-none">` and conditional overlay containers for `#loading` (default `MSpinner`), `#fallback`, and `#error` (`{ message }`) (source: pkg:src/components/MShader.vue:599-622).
- `code` (required): GLSL fragment shader body defining `mainImage(out vec4 fragColor, in vec2 fragCoord)` without #version, precision, or uniform declarations (source: pkg:src/components/MShader.vue:29-33; pkg:src/components/MShader.vue:128-144).
- `wgsl`: optional WGSL fragment shader module defining `@fragment fn fs_main(...)` with manual uniform bindings (source: pkg:src/components/MShader.vue:34-36; pkg:src/components/MShader.vue:279-320).
- `renderer`: `'auto' | 'webgpu' | 'webgl'` (default `'auto'`) (source: pkg:src/components/MShader.vue:24; pkg:src/components/MShader.vue:38; pkg:src/components/MShader.vue:50).
- `uniforms`: `Record<string, number | number[]>` mapped to GLSL `float`/`vec2`/`vec3`/`vec4` uniforms or WGSL group `0` binding `1` `vec4f` array slots (source: pkg:src/components/MShader.vue:39-43; pkg:src/components/MShader.vue:100-105; pkg:src/components/MShader.vue:128-138; pkg:src/components/MShader.vue:342-357).
- `paused`: freezes the animation-frame loop and preserves elapsed shader time (source: pkg:src/components/MShader.vue:45; pkg:src/components/MShader.vue:391-412; pkg:src/components/MShader.vue:564-570).
- `pixelRatio`: overrides `Math.min(window.devicePixelRatio || 1, 2)` and resizes the canvas immediately when changed (source: pkg:src/components/MShader.vue:46-48; pkg:src/components/MShader.vue:96-98; pkg:src/components/MShader.vue:562; pkg:src/__tests__/MShader.test.ts:51-65).
- Events: `ready` (`'webgpu' | 'webgl'`) and `error` (`message: string`) (source: pkg:src/components/MShader.vue:53-56).
- Exposed via template ref: `canvas`, `renderer` (`'webgpu' | 'webgl' | null`), `status` (`'loading' | 'ready' | 'error' | 'fallback'`), `context()`, `pause()`, `play()`, and `restart()` (source: pkg:src/components/MShader.vue:573-594; pkg:src/__tests__/MShader.test.ts:40-49).

## Behavior

- GLSL preamble automatically prepends `#version 300 es`, `precision highp float;`, built-in Shadertoy uniforms (iTime, iResolution, iMouse, iFrame), one `uniform` per key in `uniforms`, `out vec4 fragColor;`, and `main()` calling `mainImage(fragColor, gl_FragCoord.xy)` (source: pkg:src/components/MShader.vue:128-144; lib@cdd6293:CHANGELOG.md:1331).
- In WGSL, group `0` binding `0` is a 48-byte uniform buffer (`Float32Array(12)`): `[0]` time, `[2..3]` resolution width/height, `[4..7]` mouse (`x, y` always positive, `clickX, clickY` negated when released), `[8]` frame count; group `0` binding `1` (present only when `uniforms` has keys) packs one `vec4f` per key in insertion order (source: pkg:src/components/MShader.vue:243; pkg:src/components/MShader.vue:289-319; pkg:src/components/MShader.vue:331-357; docs@e5c48b9:src/pages/components/advanced/MShader.vue:117-120).
- Pointer events update iMouse in scaled device pixels (`y` flipped bottom-up to match Shadertoy) (source: pkg:src/components/MShader.vue:201-207; pkg:src/components/MShader.vue:507-523).
- `ResizeObserver` keeps the canvas backing store sized to container dimensions × `pixelRatio`, while `IntersectionObserver` automatically pauses the render loop when scrolled out of view and resumes when visible again (source: pkg:src/components/MShader.vue:531-540).
- Changing `code`, `wgsl`, or `renderer` tears down the active backend (without losing the WebGL context on the reused canvas) and recompiles; unmounting calls `WEBGL_lose_context` / `device.destroy()` to release GPU memory immediately (source: pkg:src/components/MShader.vue:221-229; pkg:src/components/MShader.vue:370-378; pkg:src/components/MShader.vue:551-560).

## Styling

- Root wrapper uses `h-full w-full overflow-hidden`, so the parent element must provide explicit width and height (e.g. `h-72 w-full` or `MAspectRatio`) (source: pkg:src/components/MShader.vue:600; docs@e5c48b9:src/pages/components/advanced/MShader.vue:324).
- Default `#fallback` text uses `text-body-medium text-on-surface-variant`, and default `#error` renders a `<pre>` with `text-body-small text-error` (source: pkg:src/components/MShader.vue:609-621).

## Accessibility

- `<canvas>` renders purely visual graphics with `touch-none` and no ARIA role or label by default; if the canvas conveys meaningful information or acts as a scene, label its wrapper container or add descriptive text, and keep `paused` accessible when users need to stop motion (inferred from source: pkg:src/components/MShader.vue:599-602).

## SSR / Nuxt

- Caveats on SSR: renders the wrapper `<div>`, `<canvas>`, and `#loading` (`MSpinner`) on the server without touching `window` or `navigator.gpu`; GPU initialization, `ResizeObserver`, and `IntersectionObserver` run only on mount (source: pkg:src/components/MShader.vue:525-542; pkg:src/components/MShader.vue:599-607; pkg:src/__tests__/ssr.test.ts:105-117).
- Nuxt: auto-imported as `<MShader>` with no optional peer dependencies (source: nuxt:dist/module.mjs:71-76).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MShader } from '@m3ui-vue/m3ui-vue'

const code = `void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 uv = (fragCoord - 0.5 * iResolution.xy) / iResolution.y;
  float ring = 0.5 + 0.5 * cos(length(uv) * 10.0 - iTime * 2.5);
  fragColor = vec4(0.2 + 0.6 * ring, 0.35, 0.75, 1.0);
}`
</script>

<template>
  <div class="h-64 w-full overflow-hidden rounded-xl">
    <MShader :code="code" />
  </div>
</template>
```

### Typical: custom uniforms, pause toggle, and quality control

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MShader, MSlider } from '@m3ui-vue/m3ui-vue'

const shaderRef = ref<InstanceType<typeof MShader> | null>(null)
const paused = ref(false)
const speed = ref(1)
const pixelRatio = ref(1)

const code = `void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 uv = (fragCoord - 0.5 * iResolution.xy) / iResolution.y;
  float wave = 0.5 + 0.5 * sin(length(uv) * 14.0 - iTime * uSpeed * 3.0);
  fragColor = vec4(vec3(wave * 0.4, wave * 0.65, 0.9), 1.0);
}`
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="h-64 w-full overflow-hidden rounded-xl">
      <MShader
        ref="shaderRef"
        :code="code"
        :uniforms="{ uSpeed: speed }"
        :paused="paused"
        :pixel-ratio="pixelRatio"
      />
    </div>
    <div class="flex flex-wrap items-center gap-3">
      <MButton variant="tonal" size="sm" @click="paused = !paused">
        {{ paused ? 'Play' : 'Pause' }}
      </MButton>
      <MButton variant="outlined" size="sm" @click="shaderRef?.restart()">Restart</MButton>
      <MSlider v-model="speed" :min="0.2" :max="3" :step="0.1" class="w-36" />
      <MSlider v-model="pixelRatio" :min="0.5" :max="2" :step="0.5" class="w-28" />
    </div>
  </div>
</template>
```

### Advanced: dual GLSL + WGSL shader with fallback and error slots

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MShader } from '@m3ui-vue/m3ui-vue'

const activeBackend = ref<'webgpu' | 'webgl' | null>(null)

const glsl = `void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 uv = fragCoord / iResolution.xy;
  fragColor = vec4(uv.x, uv.y, 0.5 + 0.5 * sin(iTime * uRate), 1.0);
}`

const wgsl = `struct Builtins { time: f32, res: vec2f, mouse: vec4f, frame: f32 }
@group(0) @binding(0) var<uniform> u: Builtins;
@group(0) @binding(1) var<uniform> custom: array<vec4f, 1>;

@fragment
fn fs_main(@builtin(position) pos: vec4f) -> @location(0) vec4f {
  let uv = vec2f(pos.x / u.res.x, 1.0 - pos.y / u.res.y);
  let b = 0.5 + 0.5 * sin(u.time * custom[0].x);
  return vec4f(uv.x, uv.y, b, 1.0);
}`
</script>

<template>
  <div class="h-64 w-full overflow-hidden rounded-xl border border-outline-variant">
    <MShader
      :code="glsl"
      :wgsl="wgsl"
      :uniforms="{ uRate: 1.5 }"
      @ready="activeBackend = $event"
    >
      <template #fallback>
        <p class="text-body-medium text-on-surface-variant">GPU shaders unavailable.</p>
      </template>
      <template #error="{ message }">
        <p class="p-4 text-body-small text-error">Shader error: {{ message }}</p>
      </template>
    </MShader>
  </div>
</template>
```

### Nuxt

```vue
<!-- nuxt -->
<script setup lang="ts">
const code = `void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 uv = fragCoord / iResolution.xy;
  fragColor = vec4(uv, 0.5 + 0.5 * sin(iTime), 1.0);
}`
</script>

<template>
  <div class="h-48 w-full overflow-hidden rounded-xl">
    <MShader :code="code" />
  </div>
</template>
```

## Pitfalls

- `MShader` fills `h-full w-full` of its parent; mounting `<MShader :code="..." />` directly without a height-constrained wrapper collapses it to `0px` (source: pkg:src/components/MShader.vue:600).
- `uniforms` keys and vector dimensions (`number` vs `number[]` length) are frozen when the shader compiles; adding new keys or changing a number to an array later requires changing `code`/`wgsl`/`renderer` or calling `restart()` (source: pkg:src/components/MShader.vue:438; pkg:src/components/MShader.vue:554-560; pkg:src/components/MShader.vue:588-593).
- Passing `renderer="webgpu"` without a `wgsl` prop immediately enters `'error'` state and emits `error` (source: pkg:src/components/MShader.vue:441-446; pkg:src/__tests__/MShader.test.ts:31-38).
- Under `renderer="auto"`, a broken `wgsl` shader displays `#error` instead of falling back to WebGL2; fallback to WebGL2 occurs only when WebGPU itself is unsupported (`UnsupportedError`) (source: pkg:src/components/MShader.vue:462-474).
- WebGPU `@builtin(position)` has its origin at top-left (y-down), whereas GLSL `gl_FragCoord` has its origin at bottom-left (y-up); invert Y in WGSL when porting GLSL shaders (source: docs@e5c48b9:src/pages/components/advanced/MShader.vue:168-169).
- **Size the parent, not `<MShader>`**: the root already carries `h-full w-full`, and an extra height class on `<MShader>` (`h-72`) competes with `h-full` in the stylesheet instead of overriding it predictably; give a wrapper the size (`<div class="h-72"><MShader .../></div>` or `MAspectRatio`). The canvas renders at the container's CSS size times `pixelRatio` (default `min(devicePixelRatio, 2)`) and is re-measured by a `ResizeObserver` (source: pkg:src/components/MShader.vue:46-48; pkg:src/components/MShader.vue:97; pkg:src/components/MShader.vue:531-532; pkg:src/components/MShader.vue:600).
- **Off-screen shaders stop rendering**: an `IntersectionObserver` pauses the frame loop when the container leaves the viewport and restarts it when it returns, so `iTime`/`iFrame` do not advance while hidden by scrolling; `paused` additionally freezes the shader clock (source: pkg:src/components/MShader.vue:534-539; pkg:src/components/MShader.vue:564-569).
- **`#fallback` default text** is the locale's `shaderUnsupported` (English "Shaders are not supported in this browser."; hardcoded English before 1.13.1); supply the `#fallback` slot for your own message. Contexts are released on unmount (`teardown(true)`) (source: pkg:src/components/MShader.vue:612; pkg:src/components/MShader.vue:544-552; lib@cdd6293:CHANGELOG.md:649).
- **Hydration**: the server HTML and the first client render are identical (`status` starts as `loading`, so the spinner is shown); `navigator.gpu`, WebGL2 and every observer are used only from `onMounted`, so no `<ClientOnly>` is needed (source: pkg:src/components/MShader.vue:61; pkg:src/components/MShader.vue:388; pkg:src/components/MShader.vue:525-542).

## Demo

- Docs page: https://github.com/m3ui-vue/m3ui-vue-docs/blob/e5c48b991023827359b01bd9ddfa896378fc6dcb/src/pages/components/advanced/MShader.vue and https://m3ui.dev/components/advanced/mshader
- Used by example apps: `flick` (https://m3ui.dev/examples).
