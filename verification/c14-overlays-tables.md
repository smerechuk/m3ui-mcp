# Weryfikacja partii c14-overlays-tables

Weryfikator: adwersarialny (nie pisał partii). Data: 2026-11-27. Źródło prawdy: `node_modules/@m3ui-vue/m3ui-vue` 1.6.0 (`dist/api.json`, `src/components/*.vue`, `src/__tests__`, `src/composables`, `src/locales`), `@m3ui-vue/nuxt` 0.5.0, `.cache/m3ui-vue/CHANGELOG.md` przy SHA 9a05736, `.cache/m3ui-vue-docs`, historia gita Packio (`f05b3c5`).

Karty: MBar, MBottomSheet, MBottomSheetScaffold, MLoadingOverlay, MSideSheet, MWindow, MDataTable, MTable, MTreeTable, MVirtualTable (10/10, brak brakujących).

## Metoda

1. Każdą kartę porównano wiersz po wierszu z całym plikiem `.vue` (nie wyrywkowo): wartości domyślne, klasy, rozmiary, role/ARIA, zdarzenia, logika zachowania, numery wierszy w odnośnikach `pkg:`.
2. Skrypt (poza repozytorium, w scratchpadzie) sparsował `@vue/compiler-sfc` każdy blok ```` ```vue ```` ze wszystkich 10 kart i sprawdził z `api.json`: nazwy komponentów, propy (po kebab → camel), zdarzenia, `v-model` (w tym `v-model:expanded`, `v-model:page`), nazwy slotów, wartości unii (`variant`, `size`, `titleAlign`, `platform`…). Sprawdził też, że `related` istnieje w `api.json`, a każdy `pkg:plik:a-b` istnieje i mieści się w zakresie wierszy.
3. Nazwy `M*`, `use*` i klucze `M3Locale` z tekstu porównano z `api.json` i `useLocale.ts`.
4. Odnośniki `lib@9a05736:CHANGELOG.md:N` otwarto w `.cache/m3ui-vue/CHANGELOG.md` (czy wiersz mówi to, co karta); `docs@…` i listy „Example apps” sprawdzono grepem w `.cache/m3ui-vue-docs/src/examples`; adresy m3ui.dev z `llms.txt`.
5. Brak kopii z `m3ui-vue-docs`: przykłady są własne, odnośniki do dem to tylko linki.

## Wynik

| Miara | Wartość |
|---|---|
| Sprawdzone twierdzenia | ok. 630 (365 użyć komponent/prop/zdarzenie/slot w przykładach, sprawdzonych automatycznie, plus ok. 265 twierdzeń tekstowych z odnośnikami do źródła, sprawdzonych ręcznie z kodem) |
| Błędy | 12 |
| Odsetek błędów | 1,9% (poniżej progu 3%) |
| Naprawione w miejscu | tak, wszystkie 12 (plus 1 uwaga niżej) |
| needsRework | nie |

Udział karty w próbie przekracza 20% w każdej z 10 kart (praktycznie wszystkie twierdzenia z odnośnikami). Najwięcej błędów na kartę: MBar (2 z ok. 43; oba w przykładach), MTable (2), MWindow (2), MSideSheet (2), pozostałe po 0 lub 1. Żaden błąd nie dotyczył generowanych tabel API (karty ich nie zawierają, zgodnie z podziałem generowane/kuratorowane) ani wymyślonych propów, zdarzeń, slotów czy wartości unii: wszystkie propy, zdarzenia i sloty w przykładach istnieją (jedyne ostrzeżenia skryptu to dynamiczne sloty `cell-<key>`, które karty opisują prawidłowo jako brakujące w `api.json`).

## Znalezione błędy i poprawki

| # | Karta | Twierdzenie | Prawda | Poprawka |
|---|---|---|---|---|
| 1 | MBar | Przykład „Typical”: `@minimize="window.electron.minimize()"` w szablonie | W szablonie Vue `window` nie jest dostępne (lista globali jest zamknięta), więc wywołanie kończy się błędem w czasie renderu | Most `electron` pobrany w `<script setup>`, szablon wywołuje `electron.*` |
| 2 | MBar | Przykład „Advanced”: `@close="window.electron.close()"` w szablonie | To samo | Funkcja `closeWindow()` w skrypcie |
| 3 | MLoadingOverlay | Warstwa inline `z-10` „inside its own stacking context” | Wrapper ma tylko `relative` bez z-index (MLoadingOverlay.vue:49), więc nie tworzy kontekstu warstw | Przepisano: brak własnego kontekstu, element użytkownika powyżej `z-10` może przykryć warstwę; dodano `MDialog` = `z-50` |
| 4 | MLoadingOverlay | `nuxtUi: [ULoading]` | Nuxt UI nie ma komponentu `ULoading` (sprawdzono `node_modules/@nuxt/ui/dist/runtime/components`; Packio też go nie używało) | `nuxtUi: []` |
| 5 | MWindow | „z-index counter … starts at 10, below the overlay scale (dialogs and sheets use `z-200`): a window never covers a real modal” | `MDialog` ma `z-50`, arkusze `z-200`. Licznik rośnie o 1 przy każdym `bringToFront()` (MWindow.vue:183-188) bez limitu i resetu, więc po kilkudziesięciu interakcjach okno przekracza `z-50` i może przykryć dialog | Przepisano pitfall (wartości z-index, wzrost licznika, brak gwarancji) |
| 6 | MWindow | Odnośnik `MWindow.vue:121-122` dla parsowania `width`/`height` przez `parseInt` (2 miejsca) | W wierszach 121-122 jest `zIndex`/`active`; `parseInt` jest w 117-118 (oraz 427-428) | Poprawiono na 117-118; dodatkowo zakres snap 287-297 |
| 7 | MBottomSheet | „set the Polish locale in the module options” | Nie ma wbudowanego presetu `pl` (presety: de, es, fr, ja, ko, pt, zh; `module.d.mts:14-21`); trzeba podać własny `Partial<M3Locale>` | Przepisano, dodano odnośnik `nuxt:` i wpis w `sources` |
| 8 | MSideSheet | To samo zdanie o „Polish locale” | To samo | To samo |
| 9 | MSideSheet | „320px panel on a 360px screen is capped at 90vw” | 90vw z 360 px to 324 px, więc 320 px nie jest ucinane (zajmuje 89% szerokości) | Przepisano zdanie |
| 10 | MTable | „hide the pill by leaving `selectable` off” | Wyłączenie `selectable` usuwa też kolumnę pól wyboru, czyli całe zaznaczanie; rada była nietrafna (plakietka jest zawsze, gdy `selectable` i są zaznaczone wiersze) | Rada zastąpiona: dobrać `selectedText` do doklejanego `s` albo dodać własny licznik w `#toolbar` |
| 11 | MTable | Przykład „Advanced” (serverSide) zapisuje `page.value = params.page` | Przy zmianie wyszukiwania/sortowania `fetch` niesie nadal stronę z propa, więc przykład nigdy nie wraca na stronę 1 (dokładnie błąd, który karta opisuje w Pitfalls; MDataTable ma poprawną wersję) | Przykład przepisany jak w MDataTable: reset strony przy zmianie zapytania, obsługa `AbortError` |
| 12 | MDataTable | Klucze locale `search`, `clearSearch` … „useLocale.ts:629-648” | Zakres obejmuje `noResults`…`noGroup`, ale `search` jest w wierszu 628, a `clearSearch` w 800 | Odnośnik: 628-648 oraz 800 |

Dodatkowa poprawka bez liczenia jako błąd merytoryczny: MBar, przykład „Minimal” używał `window.electron?.windowControl(...)`, co nie przechodzi `vue-tsc` (brak typu `Window.electron`); dodano typowany most przez rzutowanie. MWindow: dodano brakującą informację, że snap na górnej krawędzi działa tylko przy `maximizable` (MWindow.vue:295). We frontmatterze dopisano `sources` dla nowych odnośników (`nuxt:dist/module.d.mts`, `pkg:src/components/MDialog.vue`).

## Co sprawdzono i potwierdzono (wybór)

- MBar: wszystkie propy i wartości domyślne (`height` 36, `titleAlign`, `platform`, wartości `undefined` dla `controls`/`minimizable`/…), reguła wykrywania obrazu w `icon`, 78 px odstępu na macOS, `no-drag` dla ikony/slotów/przycisków, `pointer-events-none` przy `center`, przyciski 46 px, ikony `crop_square`/`filter_none`, stałe angielskie `aria-label` (bez `M3Locale`), `since 0.6.2` (CHANGELOG:905-916).
- MBottomSheet: `z-200`, `max-w-[640px]`, `rounded-t-[28px]`, `shadow-elevation-1`, uchwyt 48 px / pasek 32×4, przycisk zamknięcia 36 px, `maxHeight` (60vh, pełny ekran z `partial`, `fullHeight` 92vh), `partial` (`true` = 0,5, zakres 0-1), `update:expanded` tylko z `partial`, rola przycisku uchwytu tylko przy kotwicy częściowej, kółko myszy, progi 100 px / 1000 px/s, stos Escape.
- MBottomSheetScaffold: kotwice, `skipHiddenState`, progi 56 px / 125 px/s, opis uchwytu (`sheetExpand`/`sheetCollapse`/`sheetDismiss`), `role="region"` bez nazwy, brak Escape, emisja `update:modelValue` tylko po przeciągnięciu lub kliknięciu uchwytu, brak emisji przy zmianie z zewnątrz; zgodność z testami (`MBottomSheetScaffold.test.ts`).
- MLoadingOverlay: dwa tryby, `z-300`/`z-10`, rozmiary tekstu, `inheritAttrs: false` z ręcznym `$attrs`, `#content` tylko poza trybem pełnoekranowym, `role="status"` spinnera z domyślnym `locale.loading`.
- MSideSheet: tylko prawa krawędź, pasek przeciągania 12 px, `width` jako klasa Tailwind (nie wartość CSS), nagłówek tylko z `title` lub `#header`, brak blokady przewijania, pomijanie animacji przy `prefers-reduced-motion`.
- MWindow: pełny przegląd 767 wierszy: geometria i limity, 8 uchwytów (6-8 px krawędzie, 16-20 px rogi), detach po 40 px / 250 ms, snap 12 px, `offscreen`, `ResizeObserver`, `exposed` (`focus`, `toggleMaximize`, `toggleMinimize`), `role="dialog"` bez `aria-modal`, klucze `M3Locale`, wygaszanie animacji przy reduced-motion.
- MDataTable, MTable, MTreeTable, MVirtualTable: logika sortowania (asc, desc, off; porównanie tekstowe z `numeric`), wyszukiwanie po widocznych kolumnach, zaznaczanie po `rowKey` ponad stronami, `selectOnRowClick` (CHANGELOG:706/714), emisja `fetch` (raz po zamontowaniu i po zmianie), literalne `s` w liczniku, `minHeight` (tylko `px`/`rem` wpływa na szkielet), eksport CSV (`data.csv`, bez BOM, cytowanie tylko `,` i `"`), `groupBy` bez efektu w szablonie, `pinned`/`filterable` nieużywane, brak `Transition` w MTreeTable mimo CHANGELOG:1055, stopka MVirtualTable na stałe po hiszpańsku, brak eksportu typu `TableColumn` (`dist/index.d.ts:309`), pamięć kolumn w `AdminDataTable` z `f05b3c5` (wiersze 7-9, 24, 58-67).
- Wszystkie listy „Example apps that use it” zgodne z `.cache/m3ui-vue-docs/src/examples` (MSideSheet: automations, circuits, files, maxflow, org, roadmap, sketchbook, store; MBottomSheet: automations, flick, floor, music, photo, recipes, shifts; MWindow: desktop, mail, orvian; MDataTable: dashboard; pozostałe brak). Adresy m3ui.dev zgodne z `llms.txt`.

## Uwagi do autora i lidera (bez zmian w treści)

- MDialog ma `z-50`, a arkusze `z-200`: dialog otwarty nad arkuszem (MBottomSheet/MSideSheet) znajdzie się pod nim, mimo że stos Escape oddaje mu klawisz. Warto dodać wpis do `conflicts.md` albo do Pitfalls (to zachowanie biblioteki, nie błąd karty).
- Komentarz w `MWindow.vue:3-4` obiecuje, że okna nigdy nie przykryją modala; kod tego nie gwarantuje (poz. 5 wyżej). Kandydat do `conflicts.md` (komentarz źródła vs kod).
- CHANGELOG:1055 obiecuje animację rozwijania w `MTreeTable`, szablon jej nie ma (już opisane w karcie; do `conflicts.md`).
- `since: null` w większości kart (MBottomSheet, MLoadingOverlay, MSideSheet, MWindow, tabele): wartość da się ustalić z CHANGELOG, ale nie jest to błąd faktu.
