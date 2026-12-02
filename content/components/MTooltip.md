---
name: MTooltip
category: feedback
entry: "@m3ui-vue/m3ui-vue"
m3:
  component: "Tooltips"
  url: "https://m3.material.io/components/tooltips/overview"
  expressive: false
since: null
ssr: ok
peerDependencies: []
nuxt: { autoImport: true, name: MTooltip }
related: [vTooltip, MIconButton, MButton, MMenu]
keywords: [tooltip, hint, hover label, rich tooltip, plain tooltip, long press, label, help text, podpowiedź, dymek, etykieta, opis po najechaniu, długie przytrzymanie, wskazówka]
sources:
  - "pkg:src/components/MTooltip.vue"
  - "pkg:src/composables/_tooltipTrigger.ts"
  - "pkg:src/__tests__/MTooltip.test.ts"
  - "pkg:dist/api.json"
  - "lib@5999b7c:CHANGELOG.md"
  - "docs@b784151:src/pages/components/feedback/MTooltip.vue"
  - "https://m3.material.io/components/tooltips/overview"
verified: { by: "R2", at: "2026-12-02", method: "source-read" }
---

## Summary

Wraps one trigger element and shows a floating label on mouse hover, keyboard focus or a touch long press: plain text, or a rich card with title, content and action buttons (source: pkg:src/components/MTooltip.vue:2-8; pkg:src/composables/_tooltipTrigger.ts:1-9).

## Usage

### When to use

- Name an icon-only control (an `MIconButton`) or explain an abbreviation. It supplements, it must not carry required information, because touch users need a long press to see it (source: pkg:src/composables/_tooltipTrigger.ts:4-6).
- Rich variant: a short explanation with an action ("Dowiedz się więcej") anchored to a control (source: pkg:src/components/MTooltip.vue:99-118).
- To tooltip an element without adding a wrapper, use the `v-tooltip` directive (`vTooltip`) instead; same plain tooltip input (source: pkg:dist/api.json).

### When not to use

- Content that must be read: put it in the layout, an `MAlert`, or an `MDialog`.
- Interactive popups with lists: `MMenu`. Rich tooltips here hold at most text and a row of buttons.
- Every button with a visible text label: redundant tooltips add visual noise.

## Anatomy and variants

- Plain: `inverse-surface` background, `body-small` text, radius `rounded`, `px-2 py-1`, `min-h-6 min-w-10`, `max-w-[200px]`; non-interactive (`pointer-events-none`); shown only when `text` is non-empty (source: pkg:src/components/MTooltip.vue:89-97).
- Rich (`rich`): `surface-container` card, `rounded-xl`, elevation 2, `max-w-[320px]`; `text` becomes the title line (`title-small`), `#content` the body, `#actions` a right-aligned button row (source: pkg:src/components/MTooltip.vue:99-118).
- `placement`: `top` (default), `bottom`, `left`, `right`, with a 4px gap, centred on the trigger and clamped 6px inside the window (source: pkg:src/composables/_tooltipTrigger.ts:16-34).
- The tooltip is Teleported to `body` with `fixed` positioning and `z-400` (source: pkg:src/components/MTooltip.vue:79; pkg:src/components/MTooltip.vue:92).

## Behavior

- Mouse: shows after `delay` ms (default 600) on `pointerenter`, hides on `pointerleave` (source: pkg:src/composables/_tooltipTrigger.ts:57-76; pkg:src/__tests__/MTooltip.test.ts:27-36).
- Touch and pen: a plain tap shows nothing and the click goes through; a press held 500 ms shows it, swallows the click it would end in, and hides it 1.5 s after the finger lifts. Moving more than 10 px cancels it as a scroll (source: pkg:src/composables/_tooltipTrigger.ts:13-14; pkg:src/composables/_tooltipTrigger.ts:85-136; pkg:src/__tests__/MTooltip.test.ts:38-83; lib@5999b7c:CHANGELOG.md:582).
- Keyboard: shows on `focusin` only when the target matches the CSS focus-visible state (mouse clicks do not trigger it), hides on `focusout` (source: pkg:src/composables/_tooltipTrigger.ts:138-142).
- Escape hides a visible tooltip and stops the event, so a dialog around it stays open; the `keydown` listener sits on the trigger span, so this works only while the key press starts inside the trigger (focus on or in it), not when the tooltip was opened by hover and focus is elsewhere. Any scroll (capture, any element) hides it (source: pkg:src/composables/_tooltipTrigger.ts:143-152; pkg:src/composables/_tooltipTrigger.ts:154-162; pkg:src/__tests__/MTooltip.test.ts:101-109; lib@5999b7c:CHANGELOG.md:490).
- Rich: hiding is delayed 120 ms so the pointer can move onto the tooltip; entering it cancels the hide, leaving it closes at once. After a touch long press a rich tooltip stays until a touch outside it (source: pkg:src/composables/_tooltipTrigger.ts:15; pkg:src/composables/_tooltipTrigger.ts:61-65; pkg:src/components/MTooltip.vue:43-49; pkg:src/__tests__/MTooltip.test.ts:85-99).
- The trigger wrapper is `<span class="inline-flex">`; listeners attach to it on mount, so it works with any child, and events from nested focusable elements bubble through `focusin`/`keydown` (source: pkg:src/components/MTooltip.vue:57-66; pkg:src/components/MTooltip.vue:71-77).
- The listeners are attached once, to the wrapper `<span>`, so swapping or re-rendering the child in the default slot is fine; `delay` and `rich` are read when needed and `placement` when the tooltip opens, so changes to them apply without re-mounting (inferred from source: pkg:src/components/MTooltip.vue:37-66).

## Styling

- Plain tooltip colours are `bg-inverse-surface` and `text-inverse-on-surface`, rich uses `bg-surface-container` and `text-on-surface-variant`; elevation on plain is 0 as in the spec (source: pkg:src/components/MTooltip.vue:92; pkg:src/components/MTooltip.vue:103; lib@5999b7c:CHANGELOG.md:940-941).
- `class`, `style`, `id` and `data-*` given to `MTooltip` go to the trigger `<span>`, not the tooltip (attribute inheritance is off and the span receives them explicitly) (source: pkg:src/components/MTooltip.vue:13; pkg:src/components/MTooltip.vue:71-75).
- Do not style through global overrides of `[role="tooltip"]`; the tooltips carry their own utility classes (inferred from source: pkg:src/components/MTooltip.vue:89-105).

## Accessibility

- Both variants have `role="tooltip"`. The trigger gets no `aria-describedby` and the tooltip has no `id`, so the link is not exposed programmatically (searched both files; none) (inferred from source: pkg:src/components/MTooltip.vue:71-105).
- Icon-only controls still need their own accessible name: `MIconButton` takes `label` for `aria-label`; the tooltip is only the visible echo (source: lib@5999b7c:CHANGELOG.md:602).
- Keyboard users see it on Tab focus, with the same delay; Escape dismisses it (source: pkg:src/composables/_tooltipTrigger.ts:138-149).
- Touch users must long-press; on a scanner screen with gloves this is unreliable, so never hide essential instructions in a tooltip (inferred from source: pkg:src/composables/_tooltipTrigger.ts:85-102).
- A rich tooltip's actions are reachable with a pointer only; they are not in the tab order while the tooltip is not rendered, and focus does not move into it (inferred from source: pkg:src/components/MTooltip.vue:99-118).

## SSR / Nuxt

- The tooltip DOM exists only while `visible`, and listeners are added on mount, so the server HTML is just the trigger `<span>` (source: pkg:src/components/MTooltip.vue:57-66; pkg:src/components/MTooltip.vue:89-101).
- No hydration mismatch is expected (inferred from source: pkg:src/components/MTooltip.vue:29-32).
- The template has two roots (the trigger `span` and a `<Teleport to="body">`) and `inheritAttrs: false`; `$attrs` (`class`, `style`, listeners) are bound to the trigger `span` only, so `class="w-full"` there does not stretch the wrapped child (the span is `inline-flex`) (source: pkg:src/components/MTooltip.vue:13; pkg:src/components/MTooltip.vue:70-79). The server HTML holds only the span and the empty teleport markers.
- Auto-imported as `<MTooltip>` in Nuxt; the directive is `v-tooltip` once the plugin or module registers it (source: pkg:dist/api.json).

## Examples

### Minimal

```vue
<script setup lang="ts">
import { MIconButton, MTooltip } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MTooltip text="Drukuj etykietę">
    <MIconButton icon="print" label="Drukuj etykietę" />
  </MTooltip>
</template>
```

### Typical: placement and delay

```vue
<script setup lang="ts">
import { MIconButton, MTooltip } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MTooltip text="Skanuj kod" placement="left" :delay="300">
    <MIconButton icon="qr_code_scanner" label="Skanuj kod" />
  </MTooltip>
</template>
```

### Advanced: rich tooltip with actions

The pointer can move onto the tooltip, so its buttons are clickable with a mouse (source: pkg:src/components/MTooltip.vue:43-49).

```vue
<script setup lang="ts">
import { MTooltip, MButton, MIcon } from '@m3ui-vue/m3ui-vue'

function openHelp() {
  // navigate to your help page
}
</script>

<template>
  <MTooltip rich text="Stan magazynowy" placement="bottom">
    <MIcon name="info" />
    <template #content>
      Liczba sztuk dostępnych do zebrania, bez rezerwacji innych zamówień.
    </template>
    <template #actions>
      <MButton variant="text" @click="openHelp">Dowiedz się więcej</MButton>
    </template>
  </MTooltip>
</template>
```

### Directive alternative: no wrapper element

```vue
<script setup lang="ts">
import { vTooltip, MIconButton } from '@m3ui-vue/m3ui-vue'
</script>

<template>
  <MIconButton v-tooltip="'Zapisz'" icon="save" label="Zapisz" />
</template>
```

### Scenario: icon button on the manager toolbar

```vue
<!-- nuxt -->
<template>
  <MTooltip text="Odśwież dane" placement="bottom">
    <MIconButton icon="sync" label="Odśwież dane" />
  </MTooltip>
</template>
```

## Pitfalls

- Plain tooltips with empty `text` render nothing (the `v-if` needs `text`) (source: pkg:src/components/MTooltip.vue:90).
- `text` is the title in rich mode; `#content` and `#actions` are ignored when `rich` is false (source: pkg:src/components/MTooltip.vue:7-8; pkg:src/components/MTooltip.vue:90-101).
- Wrapping adds an `inline-flex` `<span>`: in a flex or grid parent this wrapper becomes the item; put layout classes on `MTooltip` (they land on the span) or use `v-tooltip` (source: pkg:src/components/MTooltip.vue:71-75).
- A long press on a wrapped button suppresses its click; do not rely on tooltips for buttons that users hold (source: pkg:src/composables/_tooltipTrigger.ts:127-133; pkg:src/__tests__/MTooltip.test.ts:54-74).
- Scrolling anything on the page hides an open tooltip, including a scroll in an unrelated list (source: pkg:src/composables/_tooltipTrigger.ts:150-162).
- Position is computed once when it opens (after the next render), not on resize, so a tooltip over a moving element can drift (inferred from source: pkg:src/components/MTooltip.vue:37-55).
- `MIconButton` `label` sets only `aria-label`, not a `title`, so there is no native fallback tooltip; wrap it for a visible one (source: lib@5999b7c:CHANGELOG.md:602).

## Demo

- Source: https://github.com/SrWither/m3ui-vue-docs/blob/b7841510f89a71d18ce3b9aa74fa4230b5b1b8aa/src/pages/components/feedback/MTooltip.vue; site: https://m3ui.dev/components/feedback/mtooltip.
- Example apps that use it: `automations`, `chat`, `circuits`, `dashboard`, `desktop`, `feed`, `files`, `flick`, `floor`, `forge`, `mail`, `maxflow`, `music`, `org`, `orvian`, `photo`, `recipes`, `roadmap`, `shifts`, `sketchbook`, `store`, `travel` (https://m3ui.dev/examples).
