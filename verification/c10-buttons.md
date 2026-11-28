# Weryfikacja partii c10-buttons (C2, adwersarialnie)

Weryfikator: niezależny agent (nie pisał partii). Data: 2026-11-27.
Karty: MButton, MButtonGroup, MCopyButton, MExportButton, MFab, MFabMenu, MIconButton, MSegmentedButton, MSplitButton, MToggleButton (`content/components/`).
Źródło prawdy: `node_modules/@m3ui-vue/m3ui-vue` 1.6.0 (`src/components/*.vue`, `src/composables/`, `src/styles/theme.css`, `dist/api.json`, `src/__tests__/`), `.cache/m3ui-vue/CHANGELOG.md`, `.cache/m3ui-vue-docs` (SHA 51b7fdc, rejestr i źródła przykładowych aplikacji), `.cache/material-web`.

## Wynik

| Wskaźnik | Wartość |
|---|---|
| Sprawdzone twierdzenia | 358 (30-50 na kartę, w każdej karcie znacznie powyżej progu 20%) |
| Błędy | 8 |
| Odsetek błędów | 2,2% (partia), poniżej progu 3% |
| Poprawione na miejscu | tak, wszystkie 8 |
| Wymaga ponownej pracy | nie (karty: 10/10; błędy poniżej progu i poprawione) |

Odsetki na kartę przed poprawkami: MExportButton 6,7% (2/30), MIconButton 5,0% (2/40), MSegmentedButton 3,3% (1/30), MSplitButton 2,9% (1/35), MFab 2,0% (1/50), MButton 2,5% (1/40); MButtonGroup, MCopyButton, MFabMenu, MToggleButton 0%. Błędy to drobiazgi (jeden numer wiersza, dwie listy użycia w przykładowych aplikacjach, jedna wartość promienia, trzy nieścisłości mechanizmu); żaden nie dotyczy nieistniejącego propu, zdarzenia, slotu, wartości unii ani nazwy auto-importu. Po poprawkach każda karta ma 0 znanych błędów.

Sprawdzone twierdzenia na kartę (przybliżenie): MButton 40, MButtonGroup 38, MCopyButton 30, MExportButton 30, MFab 50, MFabMenu 35, MIconButton 40, MSegmentedButton 30, MSplitButton 35, MToggleButton 30.

## Co sprawdzono w każdej karcie

- Każdy prop, zdarzenie, slot, wartość unii i wartość domyślna użyte w tekście i przykładach (porównanie z `dist/api.json` i `defineProps`/`defineEmits`/`defineSlots` źródeł), także propy komponentów towarzyszących w przykładach (MIcon, MSpinner, MButton, MIconButton, MFab, MTooltip). Brak wymyślonych propów, zdarzeń i slotów.
- Wartości liczbowe z tabel rozmiarów (wysokości, ikony, odstępy, promienie, opóźnienie 35 ms, odstęp 8 px, promień radial 80 px), klasy kolorów wariantów i stanów, stany wyłączone (38% / 10%), nazwy tokenów (`rounded-md/lg/xl` = 12/16/28 px z `theme.css:80-84`).
- Zachowanie: klawiatura, ARIA (`aria-pressed`, `aria-label`, `role`), `inheritAttrs`, zamykanie (zewnętrzny klik, przewijanie, IntersectionObserver), sprężyny, SSR (co renderuje serwer, co dopiero po mount), `Teleport`.
- Odnośniki `plik:wiersz` do kodu i testów (zakresy w granicach pliku i wskazujące właściwą treść), wpisy CHANGELOG (numery wierszy i wersje `since`: MButtonGroup 0.4.0, MSplitButton 0.4.0, MCopyButton 0.6.0, MExportButton 0.6.0, MFabMenu 0.7.0, MToggleButton 0.8.1 zgodne z sekcjami), klucze lokalizacji (`useLocale.ts:14, 631`), `vFocusRing`/`vRipple` w `api.json` `values`.
- Auto-import Nuxt: wszystkie 10 nazw zgodne z `components` (prefiks `M`); pozostałe nazwy z `related` i tekstu istnieją w `api.json`.
- `check-coverage.mjs --batch ...`: 10/10 kart, 0 błędów, 0 ostrzeżeń.
- Brak kopiowania z m3ui-vue-docs: przykłady w kartach są własne (inne dane, nazwy, układ niż w stronach dem i aplikacjach przykładowych); wspólne są wyłącznie nazwy komponentów, propów i importy. Odnośniki do dem to ścieżka + SHA + URL, bez treści.
- Przykłady: sprawdzone ręcznie pod kątem propów, typów i unii (generyczne `MButtonGroup`/`MSegmentedButton` z opcjami typowanymi `satisfies` / `as const`, `v-model:checked`, `#content="{ close }"`, `#menu="{ close }"`, `v-focus-ring` z `within`/`inset`). Pełna walidacja `check_template` należy do C3.

## Znalezione błędy i poprawki

Wszystkie poprawione w plikach kart.

### MButton (1)

1. Styling: „A CSS `color` changes `filled`, `outlined`, `text` and `elevated`”. Dla `outlined` zmienia się tylko kolor etykiety (`text-primary`); obramowanie jest stałe `border-outline-variant` (`MButton.vue:174-178`). Poprawione w tekście i w komentarzu przykładu („outlined only recolors the label”); zakres źródła rozszerzony do 166-178.

### MIconButton (2)

2. Styling: „tonal for a container at 20% with the color on it”. Dotyczy tylko koloru CSS (`color-mix(... 20%)`); dla roli (`primary`, `secondary`, `tertiary`, `error`) tonal używa `var(--color-<rola>-container)` z `on-<rola>-container` (`MIconButton.vue:89-92`, test `MIconButton.test.ts:76-80`). Poprawione.
3. SSR / Nuxt: „a checked toggle is first painted as a pill and morphs to its checked shape right after hydration”. Spring wywołuje `apply(current)` przy `onMounted` z wartością już równą celowi, więc promień jest ustawiany skokiem, bez animacji (`_useSpring.ts:74`, `MIconButton.vue:137-144`, test `MIconButton.test.ts:52-59`). Poprawione: „snaps to its checked radius on mount, without animating”; dopisano, że `squared` ma przed mount promień z klasy.

### MExportButton (2)

4. Styling: odnośnik `MExportButton.vue:34` dla domyślnego wariantu `outlined`; wartość jest w wierszu 35 (wiersz 34 to `icon: 'download'`). Poprawione na 35.
5. Demo: „No example app uses it”. `MExportButton` jest użyty w aplikacji przykładowej `dashboard` (`dashboard/views/OrdersView.vue:3, 81`, pasek narzędzi tabeli zamówień). Poprawione.

### MFab (1)

6. SSR / Nuxt (oraz Anatomy): „The speed-dial items and panel are `Teleport` and exist only while open, so the server markup has none of them”. Prawda tylko dla panelu `content` (`v-if="hasContent && open"`). Elementy speed dial (`v-for` w `v-if="hasItems"`, `MFab.vue:399-427`) są renderowane także przy zamkniętym FAB, jako `position: fixed` z `opacity: 0` i `pointer-events: none`, a na serwerze bez współrzędnych (`getRect()` zwraca `null`, `MFab.vue:214-217`). Poprawione w SSR i w opisie Anatomy. Dopisano w Accessibility wniosek z kodu (nie błąd autora, tylko brakujący fakt): zamknięte elementy speed dial zostają w kolejności Tab, a ich akcja działa na `pointerdown`, więc Enter/Space z klawiatury jej nie uruchamia (tylko element z `to` nawiguje jako link).

### MSegmentedButton (1)

7. Demo: „Used by the example apps circuits, desktop, floor, forge, photo and store”. Rzeczywiste użycie (przeszukanie źródeł każdej aplikacji): circuits, dashboard, desktop, files, floor, forge, maxflow, org, photo, store, travel. Poprawione.

### MSplitButton (1)

8. Styling: „The menu panel is `surface-container` with elevation 2 and 12px corners”. Panel ma klasę `rounded-xl` (`MSplitButton.vue:242`), a w motywie `--radius-xl` to 28 px (`theme.css:84`); 12 px to `rounded-md`. Poprawione na „`rounded-xl` corners (28px in the theme)”.

## Karty bez błędów

MButtonGroup, MCopyButton, MFabMenu, MToggleButton: wszystkie sprawdzone twierdzenia zgodne z kodem, testami i CHANGELOG. Potwierdzone m.in.: MButtonGroup (odstępy 12/2 px, promienie 8/4 px, wzrost 15% z limitem odstępu, `null` przy odznaczeniu, brak strzałek, SSR bez promienia do mount); MCopyButton (przekazywane tylko `variant`, `shape`, `size`, `disabled`, `icon`, `label`; `error`/`copied`; czyszczenie timera); MFabMenu (`itemSize` 18/20/24 px i 56 px wysokości dużego wiersza, domyślny `scrim`, `reduced-motion`, brak `medium`, akcje na `click` w przeciwieństwie do `pointerdown` w `MFab` items); MToggleButton (promienie zaznaczony/wciśnięty 12·12·16·28·28 i 8·6·12·16·16, sprężyna 1400/0,9, SSR bez promienia, `role="button"` jawnie).
