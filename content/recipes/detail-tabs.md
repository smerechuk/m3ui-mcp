---
id: detail-tabs
title: "Detail screen: header with key facts, then tabs for its sections"
devices: [phone, tablet, desktop]
components: [MTopAppBar, MTabs, MCard, MAvatar, MChip, MList, MListItem, MButton]
composables: []
guidelines: [layout-adaptive, accessibility]
keywords: [detail page, customer detail, order detail, product detail, profile, tabs, tab panels, sections, overview history notes, entity page]
sources:
  - "pkg:src/components/MTabs.vue:13-18"
  - "pkg:src/components/MTabs.vue:254-322"
  - "pkg:src/components/MTabs.vue:260"
  - "https://m3.material.io/components/tabs/guidelines"
verified:
  by: "R3"
  at: "2026-12-04"
  method: source-read
---

## When

Use it for one thing with several kinds of information (a customer: overview, orders, notes; a product: details, stock, history): a header with the name, status and the main action, then tabs that switch between the sections without leaving the screen.

Do not use tabs for steps that must be done in order (use the `multi-step-wizard` recipe) or for two sections short enough to show one after the other on one page.

## Components

- `MTabs`: `v-model` with the active value and `tabs` (`{ value, label, icon?, disabled? }[]`); `variant` `primary` (main sections) or `secondary` (inside a section), `scrollable` for more than four or five tabs (source: pkg:src/components/MTabs.vue:13-18).
- `MTabs` renders only the row of tabs: there is no panel component or panel slot. Show the section yourself with `v-if` (fresh on every switch) or `v-show` (keeps scroll position and form state) on the v-model value (source: pkg:src/components/MTabs.vue:254-322).
- `MTopAppBar` with the back navigation, `MCard` for the header, `MAvatar` and `MChip` for identity and status, `MList` / `MListItem` for the rows in each section.

## M3 guideline

Tabs organize related content at the same level of hierarchy; the content below them changes, the header above them does not. Keep the tab labels short (one or two words) and put the facts people need in every section (name, status, the main action) in the header, not in a tab (source: https://m3.material.io/components/tabs/guidelines).

## Code

### Customer detail with three sections

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MAvatar, MButton, MCard, MChip, MList, MListItem, MTabs, MTopAppBar } from '@m3ui-vue/m3ui-vue'

const tab = ref('overview')
const tabs = [
  { value: 'overview', label: 'Overview', icon: 'person' },
  { value: 'orders', label: 'Orders', icon: 'receipt_long' },
  { value: 'notes', label: 'Notes', icon: 'sticky_note_2' },
]

const customer = { name: 'Anna Clark', company: 'North Store', email: 'anna@example.com', phone: '+1 202 555 0100' }
const orders = [
  { id: '1042', date: 'Dec 2, 2026', total: '$249.00', status: 'Shipped' },
  { id: '1031', date: 'Nov 28, 2026', total: '$89.90', status: 'Delivered' },
]
const notes = ['Prefers parcel locker delivery.', 'Invoice to the company; tax ID in the profile.']
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-surface">
    <MTopAppBar title="Customer" navigation-icon="arrow_back" navigation-label="Back" />

    <div class="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4">
      <MCard>
        <div class="flex items-center gap-4">
          <MAvatar :name="customer.name" :size="56" />
          <div class="min-w-0 flex-1">
            <h1 class="truncate text-title-large text-on-surface">{{ customer.name }}</h1>
            <p class="truncate text-body-medium text-on-surface-variant">{{ customer.company }}</p>
          </div>
          <MChip>Regular customer</MChip>
        </div>
        <div class="mt-4 flex flex-wrap gap-2">
          <MButton icon="call" variant="tonal">Call</MButton>
          <MButton icon="mail" variant="text">Write</MButton>
        </div>
      </MCard>

      <MTabs v-model="tab" :tabs="tabs" />

      <MList v-if="tab === 'overview'">
        <MListItem title="E-mail" :subtitle="customer.email" icon="mail" />
        <MListItem title="Phone" :subtitle="customer.phone" icon="call" />
      </MList>

      <MList v-else-if="tab === 'orders'">
        <MListItem
          v-for="o in orders"
          :key="o.id"
          :title="`Order ${o.id}`"
          :subtitle="o.date"
          :trailing-text="o.total"
          :overline="o.status"
        />
      </MList>

      <MList v-else>
        <MListItem v-for="(n, i) in notes" :key="i" :title="n" icon="sticky_note_2" />
      </MList>
    </div>
  </div>
</template>
```

Keep the active tab in the URL (`?tab=orders`, `useRoute` / `router.replace`) so a refresh or a shared link opens the same section.

## Phone

Three or four fixed tabs fit a phone; with icons they are 64 dp tall, without 48 dp. Put the header actions (call, write) in the header card, not in each tab. A long section scrolls the whole page with the tabs; if the header is tall, keep it compact on a phone (avatar, name, one chip).

## Wide window

At 840 dp and wider a detail with two main sections often reads better as two columns side by side than as tabs. Otherwise keep the content at a reading width (`max-w-3xl`); full-width tabs over a wide screen look empty.

## Pitfalls

- No panels and no tab roles: `MTabs` renders plain buttons, without `role="tablist"`/`role="tab"`, arrow-key navigation or `aria-controls`. Give each section a heading so screen-reader users know where they are, or switch to `MSegmentedButton` for two or three views (source: pkg:src/components/MTabs.vue:260).
- `v-if` destroys a section on every switch (its scroll position, a half-typed note); use `v-show` for sections with forms.
- Tab `value`s must be unique: they are the keys and the match for `v-model`.
- Fixed tabs share the width equally and long labels wrap inside a fixed-height tab; with long translated labels or more than four tabs use `scrollable`.
