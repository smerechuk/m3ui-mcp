# Weryfikacja partii c09-layout-scaffold (C2, adwersarialnie)

Weryfikator: niezależny agent (nie pisał partii). Data: 2026-11-27.
Karty: MAppLayout, MNavigationSuite, MListDetail, MSupportingPane, MSplitter, MResponsive, MFooter, MFullscreen, MDragHandle, MShape (`content/components/`).
Źródło prawdy: `node_modules/@m3ui-vue/m3ui-vue` 1.6.0 (`src/components/*.vue`, `src/composables/`, `dist/api.json`, `src/__tests__/`), `node_modules/@m3ui-vue/nuxt` 0.5.0, `.cache/m3ui-vue/CHANGELOG.md`, `.cache/m3ui-vue-docs` (SHA 51b7fdc).

## Wynik

| Wskaźnik | Wartość |
|---|---|
| Sprawdzone twierdzenia | 412 (ok. 40-60 na kartę, znacznie powyżej progu 20% w każdej karcie) |
| Błędy | 11 (po przeliczeniu: jedna przyczyna źródłowa daje 8 z nich) |
| Odsetek błędów | 2,7% (partia), poniżej progu 3% |
| Poprawione na miejscu | tak, wszystkie 11 |
| Wymaga ponownej pracy | nie (brak kart: 10/10; błędy poniżej progu i poprawione) |

Odsetki na kartę przed poprawkami: MSupportingPane 8,0% (4/50), MNavigationSuite 6,9% (4/58), MListDetail 4,2% (2/48), MShape 2,3% (1/44); pozostałe karty 0%. Trzy karty przekraczały 3% pojedynczo, ale wszystkie błędy dotyczą jednego zagadnienia (SSR) lub drobiazgów i zostały naprawione; po poprawkach każda karta ma 0 znanych błędów.

Sprawdzone twierdzenia na kartę: MAppLayout 46, MNavigationSuite 58, MListDetail 48, MSupportingPane 50, MSplitter 40, MResponsive 30, MFooter 34, MFullscreen 28, MDragHandle 34, MShape 44.

## Co sprawdzono w każdej karcie

- Każdy prop, zdarzenie, slot, wartość unii i wartość domyślna użyte w tekście i przykładach (porównanie z `dist/api.json` i `defineProps`/`defineSlots`), także propy komponentów towarzyszących w przykładach (MNavigationDrawer, MTopAppBar, MFab, MAbsolute, MCard, MList, MListItem, MDialog, MChip, MButton, MIconButton, MSelect, MIcon, MBottomSheet).
- Klasy, atrybuty i znaczniki opisane w sekcjach Anatomy/Styling/Accessibility, odnośniki `plik:wiersz` (zakresy w granicach pliku i wskazujące właściwą treść), testy (`adaptiveLayouts.test.ts`, `MDragHandle.test.ts`, `MShape.test.ts`), wpisy CHANGELOG (numery wierszy i wersje `since`), strony dem i wiersze `registry.ts`.
- Nazwy auto-importu Nuxt (`useM3WindowSizeClass` z reguły modułu), pozostałe nazwy z `related` istnieją w `api.json`, eksporty `shapeNames` i `ShapeName` w `index.ts`.
- Brak kopiowania z m3ui-vue-docs: porównanie linii kodu i tekstu kart z plikami dem i aplikacji przykładowych; trafienia to wyłącznie jednowierszowe idiomy (importy, `computed` na klasie szerokości), przykłady są własne.
- `check-coverage.mjs --batch ...`: 10/10 kart, 0 błędów, 10 ostrzeżeń `unknown-identifier` (`onMounted`, `requestAnimationFrame`, `twoPane`, `badgeDot`, `offsetWidth`, `currentColor`, `preventDefault`), wszystkie nieszkodliwe (nazwy spoza API biblioteki użyte w opisie).

## Znalezione błędy i poprawki

Wszystkie poprawione w plikach kart.

### MNavigationSuite (4)

1. SSR / Nuxt: karta twierdziła, że serwer bez ciasteczka i podpowiedzi renderuje „dla szerokości 0 = compact: pasek”. Prawda dla 1.6.0 z modułem Nuxt (`cookies` domyślnie `true`): przy pierwszej wizycie serwer renderuje dla rozmiaru zgadywanego z rodzaju urządzenia (telefon 412x915, tablet 820x1180, komputer 1280x800, z `Sec-CH-UA-Mobile` i user agenta); szerokość 0 tylko gdy nic nie mówi o żądaniu lub `cookies: false`. Źródło: `src/composables/viewportHints.ts:21-52, 71-79`; `nuxt/dist/runtime/plugin.js:15-18`; `nuxt/dist/module.d.mts:41-54`; `nuxt/dist/module.mjs:28-29`; README modułu 155-163.
2. SSR / Nuxt: „Without either, a first visit on a tablet shows the bar for a moment and then the rail”. Fałsz przy zgadywaniu rodzaju urządzenia (tablet 820 px daje szynę od pierwszego malowania); zastąpione poprawnym opisem (zgadywanie, `viewportHints` dokładny rozmiar, korekta po hydratacji).
3. Pitfalls: ten sam błąd („a tablet briefly shows the bar”), poprawiony jak wyżej.
4. Anatomy: „flex-row when a rail is shown”, a kod daje `flex-col` tylko dla paska i `flex-row` we wszystkich pozostałych przypadkach (także `none`). Poprawione (`MNavigationSuite.vue:73`).

Do `sources:` dopisano użyte w poprawce źródła (`viewportHints.ts`, `plugin.js`, `module.d.mts`, `module.mjs`, CHANGELOG:618).

### MListDetail (2)

5. SSR / Nuxt: ta sama nieaktualna reguła „w przeciwnym razie szerokość 0” (bez zgadywania rodzaju urządzenia). Poprawione.
6. SSR / Nuxt: „On a first desktop visit without the cookie the page therefore shows one pane for a frame, then two”. Fałsz: komputer jest zgadywany jako 1280x800 (dwa panele od pierwszego malowania). Zastąpione prawdziwym przypadkiem: tablet zgadywany jako 820 px (poniżej 840 px) daje najpierw jeden panel, po zmierzeniu dwa (o ile okno jest szersze).

### MSupportingPane (4)

7. SSR / Nuxt: ta sama nieaktualna reguła szerokości 0. Poprawione.
8. SSR / Nuxt: „A desktop first visit without the cookie shows the one-pane layout briefly” (fałsz, patrz 6). Poprawione.
9. Accessibility: „dialog-like `MBottomSheet` with `sheetTitle`; always set `sheetTitle` so it has a name”. Panel arkusza nie ma `role="dialog"`, `aria-modal` ani `aria-labelledby`; tytuł to widoczny `<h2>` (`MBottomSheet.vue:218-253`). Poprawione: tytuł jest nagłówkiem, nie nazwą dostępną.
10. Pitfalls: „supporting slot is rendered in one place at a time ... state is lost when crossing 840px” było zbyt ogólne: przy `singlePane="below"` ten sam węzeł `div` zostaje, utrata stanu dotyczy tylko trybu `sheet` (`v-if="!inSheet"` / `v-else`, `MSupportingPane.vue:64-78`). Doprecyzowane.

### MShape (1)

11. Pitfalls: „resolved in your favour since 1.0.x (defaults live in `@layer base`)”. Poprawka jest w CHANGELOG pod `[1.1.1]` (wiersz 415), nie 1.0.x. Zmienione na 1.1.1.

## Karty bez błędów

MAppLayout, MSplitter, MResponsive, MFooter, MFullscreen, MDragHandle: wszystkie sprawdzone twierdzenia zgodne z kodem, testami i CHANGELOG. Potwierdzone m.in.: `100dvh` także dla pustej wartości; klasy `order-1/order-2`; MFab w trybie speed-dial używa `fixed` tylko dla elementów rozwijanych (nie dla przycisku w slocie `fab`); klawiatura MSplitter (strzałki, Shift = 10, Home/End, `preventDefault` tylko dla obsłużonych klawiszy) i test `MDragHandle.test.ts:47-56`; `aria-valuenow/min/max/orientation`; tabela klas MResponsive 1:1 z `showClasses`/`hideClasses`; `@source '..'` w `theme.css:2`; `since` MFooter 0.2.5 (CHANGELOG:1211 w sekcji 0.2.5); parametry sprężyny MShape (0,8 / 380 / 31,2), brak sprawdzania `prefers-reduced-motion`, 35 nazw kształtów w kolejności z `api.json`; `shape-morph` w `dependencies` (`package.json:277-279`).

## Uwagi i zgłoszenia poza zakresem partii

- `content/recipes/adaptive-navigation.md:190`: „Without a known window size the server renders compact ... otherwise a desktop sees the phone layout flash” jest nieaktualne dla biblioteki 1.2.0+ (zgadywanie rodzaju urządzenia przy pierwszej wizycie; patrz `nuxt/ssr-and-hydration.md:54-55`). Do poprawy przez właściciela przepisów (B8). Karty `nuxt/*` i `foundations/layout-adaptive.md` są zgodne z kodem.
- Nie sprawdzono offline: adresów m3.material.io w `m3.url` (tylko składnia), działania odnośników m3ui.dev (sprawdza `check-coverage` względem `llms.txt`), tekstu dokumentacji Google.
- Poprawki są w plikach: `MNavigationSuite.md`, `MListDetail.md`, `MSupportingPane.md`, `MShape.md` (w `tools/m3ui-mcp/content/components/`). Brak zmian w kodzie aplikacji, bez commitów.
