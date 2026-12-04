---
id: product-grid
title: "Product grid: cards with image, price and rating, filter chips, sort, add to cart"
devices: [phone, tablet, desktop]
components: [MCard, MChip, MSelect, MRating, MButton, MEmptyState]
composables: [useToast]
guidelines: [accessibility, layout-adaptive]
keywords: [product grid, product list, catalog, shop, store, e-commerce, product card, price, rating, add to cart, filter, sort, category chips]
sources:
  - "pkg:src/components/MCard.vue:2-10"
  - "pkg:src/components/MCard.vue:18-22"
  - "pkg:src/components/MCard.vue:142-143"
  - "pkg:src/components/MCard.vue:148-163"
  - "pkg:src/components/MCard.vue:148-156"
  - "pkg:src/components/MCard.vue:161-163"
  - "pkg:src/components/MChip.vue:122"
  - "pkg:src/components/MChip.vue:208"
  - "pkg:src/components/MRating.vue:26-27"
  - "pkg:src/components/MRating.vue:205"
  - "pkg:src/components/MRating.vue:221-223"
verified:
  by: "R3"
  at: "2026-12-04"
  method: source-read
---

## When

Use it for a catalog page: products as cards in a grid that adapts to the width, category filters as chips above it, a sort order, and an "add to cart" action on each card. The detail page of one product is a separate screen; the card links to it.

For a dense list of products with many columns (stock, SKU, supplier) use a table instead (`data-table` recipe).

## Components

- `MCard`: `image` + `imageAlt` (a full-bleed `<img>`, `imageHeight` as a Tailwind height class, default `h-48`), `title` / `subtitle` or the `#header` slot, the default slot for the price and rating, `#actions` for the buttons. The `title` prop renders an `<h3>` (source: pkg:src/components/MCard.vue:2-10; pkg:src/components/MCard.vue:148-163).
- `MChip type="filter"` with `v-model:selected`: one chip per category; it has `aria-pressed` (source: pkg:src/components/MChip.vue:122; pkg:src/components/MChip.vue:208).
- `MSelect` (`options` of `{ label, value }`) for the sort order.
- `MRating readonly`: stars as an image whose accessible name is the value, e.g. "4.5 / 5" (source: pkg:src/components/MRating.vue:26-27; pkg:src/components/MRating.vue:205; pkg:src/components/MRating.vue:221-223).
- `MButton` for "Do koszyka", `MEmptyState` when the filters leave nothing, `useToast` to confirm the cart.

## M3 guideline

A card holds one subject with one main action. The image first, then the name, then what decides the purchase (price, rating), and the action last. Keep the cards of one grid the same height and the same layout, so the eye compares like with like.

## Code

### Catalog with filters, sort and add to cart

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MCard, MChip, MEmptyState, MRating, MSelect, useToast } from '@m3ui-vue/m3ui-vue'
import type { SelectOption } from '@m3ui-vue/m3ui-vue'

interface Product { id: number, name: string, category: string, price: number, rating: number, reviews: number, image: string }

const products = ref<Product[]>([
  { id: 1, name: 'Karton 30×20×15', category: 'Kartony', price: 2.49, rating: 4.6, reviews: 128, image: '/img/karton.jpg' },
  { id: 2, name: 'Taśma pakowa brązowa', category: 'Taśmy', price: 6.9, rating: 4.2, reviews: 54, image: '/img/tasma.jpg' },
  { id: 3, name: 'Folia bąbelkowa 50 m', category: 'Wypełniacze', price: 39, rating: 4.8, reviews: 211, image: '/img/folia.jpg' },
  { id: 4, name: 'Koperta bąbelkowa C5', category: 'Koperty', price: 0.89, rating: 3.9, reviews: 17, image: '/img/koperta.jpg' },
])

const categories = computed(() => [...new Set(products.value.map((p) => p.category))])
const chosen = ref<string[]>([])
const sort = ref<'popular' | 'price-asc' | 'price-desc'>('popular')
const sortOptions: SelectOption[] = [
  { label: 'Najpopularniejsze', value: 'popular' },
  { label: 'Cena: od najniższej', value: 'price-asc' },
  { label: 'Cena: od najwyższej', value: 'price-desc' },
]

const price = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' })
const toast = useToast()

const shown = computed(() => {
  const list = products.value.filter((p) => !chosen.value.length || chosen.value.includes(p.category))
  if (sort.value === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
  if (sort.value === 'price-desc') return [...list].sort((a, b) => b.price - a.price)
  return [...list].sort((a, b) => b.reviews - a.reviews)
})

function toggle(category: string, on: boolean) {
  chosen.value = on ? [...chosen.value, category] : chosen.value.filter((c) => c !== category)
}

function addToCart(product: Product) {
  toast.success(`Dodano do koszyka: ${product.name}`)
}
</script>

<template>
  <main class="mx-auto flex max-w-6xl flex-col gap-4 bg-surface p-4">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <h1 class="text-headline-small text-on-surface">Materiały do pakowania</h1>
      <MSelect v-model="sort" :options="sortOptions" label="Sortuj" variant="outlined" class="w-56" />
    </header>

    <div class="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Kategorie">
      <MChip
        v-for="c in categories"
        :key="c"
        type="filter"
        :selected="chosen.includes(c)"
        @update:selected="toggle(c, $event)"
      >
        {{ c }}
      </MChip>
    </div>

    <p class="text-body-medium text-on-surface-variant" aria-live="polite">Produkty: {{ shown.length }}</p>

    <ul v-if="shown.length" class="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-4">
      <li v-for="p in shown" :key="p.id" class="flex">
        <MCard variant="outlined" class="flex w-full flex-col" :image="p.image" :image-alt="p.name" image-height="h-40">
          <template #header>
            <h2 class="text-title-medium text-on-surface">
              <a :href="`/produkt/${p.id}`" class="hover:underline">{{ p.name }}</a>
            </h2>
          </template>
          <div class="flex flex-1 flex-col gap-1 px-4">
            <p class="text-title-large text-on-surface">{{ price.format(p.price) }}</p>
            <div class="flex items-center gap-2">
              <MRating :model-value="p.rating" readonly half-increments :size="18" />
              <span class="text-body-small text-on-surface-variant">{{ p.rating.toLocaleString('pl-PL') }} ({{ p.reviews }})</span>
            </div>
          </div>
          <template #actions>
            <MButton variant="tonal" icon="add_shopping_cart" class="w-full" @click="addToCart(p)">Do koszyka</MButton>
          </template>
        </MCard>
      </li>
    </ul>

    <MEmptyState
      v-else
      icon="filter_alt_off"
      title="Brak produktów w tych kategoriach"
      description="Odznacz część filtrów, aby zobaczyć więcej."
    >
      <template #actions>
        <MButton variant="text" @click="chosen = []">Wyczyść filtry</MButton>
      </template>
    </MEmptyState>
  </main>
</template>
```

## Phone

`repeat(auto-fill, minmax(14rem, 1fr))` gives one column below about 480 px and two from there, with no breakpoints to maintain. On a narrow phone two columns of 14 rem do not fit, so the grid stays at one; if you want two small cards side by side, lower the minimum to about 10 rem and shorten the card (`image-height="h-32"`, the button as an `MIconButton`). The chips scroll sideways in one row instead of wrapping into three.

## Wide window

Keep the grid at a readable width (`max-w-6xl`): four or five columns are enough. On a desktop move the filters into a side column (checkboxes per category, price range) and keep the chips for phones.

## Pitfalls

- Do not make the whole card `clickable` when it has its own button: a clickable `MCard` is a `role="button"` with `tabindex`, and a button inside a button is invalid and confusing for screen readers. Link the name instead, as above (source: pkg:src/components/MCard.vue:18-22; pkg:src/components/MCard.vue:142-143).
- The `title` prop renders an `<h3>`. Under a page `<h1>` with no `<h2>` in between that skips a level: use the `#header` slot with your own `<h2>` as above (source: pkg:src/components/MCard.vue:161-163).
- `imageAlt` defaults to an empty string, so without it the picture is decorative. That is right only when the name next to it says everything; for a product photo the name is usually enough (source: pkg:src/components/MCard.vue:148-156).
- The rating's accessible name is the plain value ("4.5 / 5", with a dot) whatever the app language; keep the visible number and the review count next to the stars (source: pkg:src/components/MRating.vue:205).
- Cards of one row stretch to the same height only if the card fills its cell: `class="flex"` on the `<li>` and `w-full flex-col` on the card, with `flex-1` on the middle part so the button stays at the bottom.
- Format prices with `Intl.NumberFormat` and the right currency; never build "2.49 zł" by hand.
