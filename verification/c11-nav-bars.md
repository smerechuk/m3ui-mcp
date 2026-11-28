# Weryfikacja partii c11-nav-bars (adwersarialna, C2)

Weryfikator: agent C2 (nie pisał partii). Data: 2026-11-27. Metoda: porównanie z kodem P1 (`node_modules/@m3ui-vue/m3ui-vue` 1.6.0: `src/components/*.vue`, `src/__tests__`, `dist/api.json`, `src/index.ts`, `src/composables/_*.ts`, `@m3ui-vue/nuxt/dist/module.mjs`) oraz z `.cache/m3ui-vue` (CHANGELOG @9a05736) i `.cache/m3ui-vue-docs` (@51b7fdc). Każda karta przeczytana w całości; sprawdzano znacznie więcej niż 20% twierdzeń.

Karty: MAppBar, MAppBarWithSearch, MTopAppBar, MBottomAppBar, MSearchBar, MToolbar, MNavigationBar, MShortNavigationBar, MNavigationRail (9 z 9, brak brakujących).

## Wynik zbiorczy

| Wskaźnik | Wartość |
|---|---|
| Sprawdzone twierdzenia | 330 |
| Błędy | 5 |
| Odsetek błędów | 1,5% (próg 3%) |
| Poprawione na miejscu | 5 z 5 |
| Wymaga ponownej pracy | nie |

Per karta (twierdzenia / błędy): MAppBar 22/0, MAppBarWithSearch 38/2, MTopAppBar 42/2, MBottomAppBar 32/0, MSearchBar 45/1, MToolbar 36/0, MNavigationBar 32/0, MShortNavigationBar 36/0, MNavigationRail 47/0.

## Co sprawdzono w każdej karcie

- Każdy prop, zdarzenie, slot i wartość unii użyte w tekście i w przykładach: skrypt porównał atrybuty wszystkich tagów `<M…>` z przykładów z `api.json` (0 nieznanych propów, zdarzeń i slotów; 0 nieznanych nazw komponentów i composables oprócz `useWarehouseData`, który jest celowo nazwą z Packio). Wartości unii (`variant`, `arrangement`, `scrollBehavior`, `fabPosition`, `iconPosition`, `searchVariant`, `color`) ręcznie z kodem.
- Ikony Material Symbols z przykładów: wszystkie 37 istnieją w metadanych Google Fonts z `.cache/downloads`.
- Nazwy auto-importu Nuxt: komponenty bez prefiksu; composables `use` + `M3` + reszta nazwy (`useM3WindowSizeClass`), potwierdzone w `module.mjs:59-64`.
- Klawiatura, ARIA, focus: `role="searchbox"`, `aria-expanded`, `aria-hidden` w MTopAppBar, `inert` w MToolbar, `focus-visible:outline-none`, brak `aria-current`, przycisk czyszczenia na `mousedown`, stos Escape i blokada przewijania.
- SSR: teleportacja panelu przy `expanded` na starcie, `resolveTarget` bez `window`, rozmiary startowe MToolbar, szerokość 220 px na serwerze w MNavigationRail.
- Liczby i tokeny: wysokości (64/112/136/120/152, 80/64, 56/80), 40 px progu MToolbar, 150 ms settle, 220 i 360 px szyny, wzór dopełnienia `centered` (3 pozycje 20% … 7+ 0%), `ITEM_CHROME` = 88 px i 272 px na etykietę.
- Odnośniki `plik:wiersz`: wszystkie próbki w zasięgu pliku (jeden błąd niżej); wiersze CHANGELOG (314, 352, 359, 362, 363, 372, 377, 436, 485, 486, 497, 500, 504, 505, 515, 608, 618, 637, 640, 641, 759, 769, 783, 784, 810, 818, 831, 882, 888) odpowiadają treści; `since` (0.4.0, 0.7.0, 0.8.1, 1.0.0) zgodne z nagłówkami wersji.
- Aplikacje przykładowe: MNavigationBar (travel), MShortNavigationBar (flick, music, recipes), MNavigationRail (recipes, travel), MSearchBar (flick, travel), MToolbar (photo), pozostałe bez użycia: zgodne z `.cache/m3ui-vue-docs/src/examples`.
- Kopiowanie z m3ui-vue-docs: porównanie sekwencji 8 słów kart z odpowiednią stroną dema. Zbieżności to wyłącznie JSDoc z pakietu (MIT, P1) i standardowy nagłówek `<script setup lang="ts">`; brak skopiowanych fragmentów dem ani aplikacji przykładowych.
- Ścieżki dem i adresy m3ui.dev (`…/<kategoria>/<nazwa>.md`) istnieją w `llms.txt` i w repozytorium przy SHA 51b7fdc.

## Znalezione błędy (poprawione w plikach)

1. **MTopAppBar, Behavior, punkt `pinned`**: karta mówiła, że w dwurzędowym pasku kolor „podąża za zwijaniem”. Przy `pinned` przesunięcie (`offset`) zostaje 0, więc `medium` i `large` nie zmieniają koloru wcale; kolor 2-rzędowy zmienia się tylko dla `enter-always` i `exit-until-collapsed` (`MTopAppBar.vue:139-157`, `:229`). Poprawiono tekst.
2. **MTopAppBar, Demo**: „orvian, travel (registry.ts)”, a rejestr wymienia MTopAppBar tylko dla `travel`; `orvian` używa go w `OrvianExample.vue`. Poprawiono źródło.
3. **MSearchBar, Behavior, punkt „Opening”**: „po otwarciu fokus przechodzi do pola” dotyczy tylko otwarcia przez fokus pola; ustawienie `expanded` z zewnątrz (`v-model:expanded`, ukryty pasek otwierany własnym przyciskiem, jak w przykładzie Advanced) nie przenosi fokusu, bo tylko `open()` wywołuje `focus()` (`MSearchBar.vue:84-88`, `:102-107`). Dopisano.
4. **MAppBarWithSearch, Pitfalls**: odnośnik do domyślnego `searchVariant` wskazywał wiersz 55, a domyślna wartość jest w wierszu 56. Poprawiono.
5. **MAppBarWithSearch, przykład Packio**: strona Nuxt z `definePageMeta` i `defineProps` (strony nie dostają propsów od routera) wprowadzała w błąd. Zamieniono na komponent z komentarzem, że dane przekazuje strona z `useWarehouseData`.

## Uwagi bez zmian (nie są błędami)

- MTopAppBar, przykład Packio: `defineEmits` w layoucie jest poprawne składniowo, ale layout zwykle emituje przez stan; to kwestia stylu, nie API.
- MToolbar i MNavigationRail: nazwa wewnętrznego komponentu `_MToolbarFab` i `m-toolbar-fab` nie trafia do kart (zgodnie z zasadą 5).
- Adresy m3.material.io w `m3.url` nie były sprawdzane siecią (reguła: sieć tylko w `fetch-sources`); należą do kontroli C1.

## Wniosek

Błędów 5 na 330 twierdzeń (1,5%), wszystkie drobne i poprawione. Partia nie wymaga ponownej pracy.
