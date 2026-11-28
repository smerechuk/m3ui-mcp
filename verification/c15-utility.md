# Weryfikacja partii c15-utility (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii. Data: 2026-11-28. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736) i `.cache/m3ui-vue-docs` (@51b7fdc).

Karty (11 z 11 obecnych): MContainerTransform, MDragDropList, MFileUpload, MHotkeys, MImageCropper, MInfiniteScroll, MScheme,
MSwipeToDismiss, MTour, MTransferList, MTransition.

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| MContainerTransform | 36 | 0 | 0% |
| MDragDropList | 38 | 0 | 0% |
| MFileUpload | 35 | 0 | 0% |
| MHotkeys | 30 | 0 | 0% |
| MImageCropper | 37 | 1 | 2,7% |
| MInfiniteScroll | 26 | 0 | 0% |
| MScheme | 30 | 1 | 3,3% |
| MSwipeToDismiss | 30 | 1 | 3,3% |
| MTour | 34 | 0 | 0% |
| MTransferList | 38 | 0 | 0% |
| MTransition | 32 | 0 | 0% |
| **Razem** | **366** | **3** | **0,8%** |

Każda karta miała sprawdzone co najmniej 20% twierdzeń (wszystkie propy, zdarzenia, sloty, wartości domyślne, exposed, wartości unii,
odnośniki `plik:wiersz`, nazwy auto-importu, zachowanie klawiatury/ARIA/SSR, testy oraz wpisy CHANGELOG cytowane w treści). Wynik ogólny
dla partii wynosi 0,8% (`0.0082`), wyraźnie poniżej progu 3%; wszystkie 3 znalezione błędy są drobne i zostały poprawione na miejscu.

Liczby są zliczeniem ręcznym (jedno twierdzenie = jedno zdanie, punkt lub przykład zweryfikowany ze źródłem), nie automatycznym.

## Co sprawdzono ze źródłami (skrót)

- Propy, zdarzenia, sloty, exposed, wartości domyślne, typy i unie z `dist/api.json` oraz `defineProps`/`defineEmits`/`defineSlots`/`defineExpose`
  w plikach `.vue` wszystkich 11 kart: zgodne (sprawdzono także wszystkie 44 bloki przykładów SFC przez `@vue/compiler-sfc` i `@vue/compiler-core`).
- Wszystkie odnośniki `pkg:src/...:wiersz` do `.vue`, `_MTransferPane.vue`, `useContainerTransform.ts`, `_containerTransform.ts`,
  `dynamicColor.ts`, `useColorPalette.ts`, `useLocale.ts`, `_useEscapeStack.ts`, `_useScrollLock.ts`, `_springAnimation.ts` oraz testów
  (`MContainerTransform`, `MDragDropList`, `MFileUpload`, `MHotkeys`, `MImageCropper`, `MScheme`, `MSwipeToDismiss`, `MTour`, `MTransferList`,
  `MTransition`, `ssr.test.ts`): trafne poza poprawką zakresu `useLocale.ts` w `MImageCropper`.
- Wpisy `lib@9a05736:CHANGELOG.md:<wiersz>`: 120-127, 277, 352, 365-367, 390, 403, 485, 547-548, 583, 632-635, 651, 657-666, 679-680,
  691-696, 809 oraz wersje `since` (`1.1.4`, `1.3.0`, `1.1.3`, `0.9.2`, `null`): zgodne.
- Nazwy auto-importu Nuxt (`<M*>`, `useM3ContainerTransform`) i ścieżki `entry` (`@m3ui-vue/m3ui-vue`) z `@m3ui-vue/nuxt/dist/module.mjs`
  (reguła `use[A-Z]`, prefiks `M3`): zgodne. Brak pola `nuxtUi` we wszystkich 11 kartach.
- Klucze lokalizacji `M3Locale` w `useLocale.ts` (`reorder*`, `dropText`, `selectText`, `maxSizePrefix`, `remove`, `crop*`, `loadingMore`,
  `noMoreItems`, `close`, `previous`, `next`, `finish`, `available`, `selected`, `noItems`, `move*`, `search`, `selectAll`, `clearSearch`):
  istnieją.
- Strony dem istnieją dla wszystkich 11 komponentów w `.cache/m3ui-vue-docs/src/pages/components/utility/` i w `llms.txt`; listy aplikacji
  przykładowych zweryfikowane skanem `.cache/m3ui-vue-docs/src/examples/` (poprawiono `MSwipeToDismiss`).
- Nic nie skopiowano z `.cache/m3ui-vue-docs`: wszystkie 44 przykłady są własne (maksymalne dopasowanie do dem to pojedyncze wiersze typu
  `<script setup lang="ts">` lub nazwy propów).
- `check-coverage.mjs --batch c15-utility --no-data`: 0 błędów, 0 ostrzeżeń (przed i po poprawkach).

## Znalezione błędy (poprawione w plikach)

| # | Karta | Twierdzenie | Prawda | Poprawka |
|---|---|---|---|---|
| 1 | MImageCropper | „Toolbar icon buttons use ... `locale.cropFree` (`pkg:src/composables/useLocale.ts:974-978`)" | Wiersze `974-978` to `cropArea`..`cropReset`; `cropFree` jest w wierszu `979` i służy do etykiety `MChip` (`label: ''`), nie przycisku ikony | Rozdzielono przyciski ikon od `MChip` i poprawiono zakres na `975-979` |
| 2 | MScheme | „Generated schemes overwrite all 46 M3 roles in `schemeRoles`" | Tablica `schemeRoles` (`pkg:src/composables/dynamicColor.ts:31-47`) zawiera **48** ról M3 | Zmieniono `46` na `48` |
| 3 | MSwipeToDismiss | „Used by example apps: `flick`" | Komponent jest używany także w aplikacjach `mail` (`ThreadRow.vue`) i `recipes` (`GroceriesView.vue`, `registry.ts:135`) | Dopisano `mail`, `recipes` |

Brak błędów istotnych (żaden nieistniejący prop, zdarzenie, slot, exposed, wartość unii, nazwa auto-importu czy naruszenie licencji).

## Uwagi nieliczone jako błędy

- `MTour`: w opisie trybu modalnego użyto określenia „4px `primary` outline”; w CSS (`MTour.vue:380`) podświetlenie jest realizowane przez
  `box-shadow: 0 0 0 4px var(--color-primary);` z `border-radius: 8px`, a nie właściwość `outline`.
- `MHotkeys`: przykład Typical używa skrótu `{ keys: '?', ... }`, podczas gdy sekcja Pitfalls w tej samej karcie słusznie ostrzega,
  że na układzie US znak `?` wymaga wciśnięcia `Shift`, więc bez `shift+?` nie przejdzie dokładnego dopasowania modyfikatorów.
- `MSwipeToDismiss`: tytuł trzeciego przykładu brzmi „confirm-and-reset via ref”, choć kod przykładu usuwa element z listy i cofa akcję
  banerem zamiast wywoływać `reset()` przez `ref` szablonu.

## Wniosek

`errorRate` 0,8% (`0.0082`, <= 3%), wszystkie 3 drobne błędy poprawione bezpośrednio w plikach kart, brakujących kart brak (11/11):
`fixedInPlace = true`, `needsRework = false`.
