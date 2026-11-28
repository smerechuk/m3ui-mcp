# Weryfikacja partii c17-advanced-apps (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii. Data: 2026-11-28. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (`CHANGELOG.md` @9a05736) i `.cache/m3ui-vue-docs` (@51b7fdc).

Karty (9 z 9 obecnych): MCalendar, MScheduler, MKanban, MCommandPalette, MSpotlightSearch, MMortgageCalculator, MOdontogram, MQuiz, MSeatMap.

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| MCalendar | 24 | 0 | 0% |
| MScheduler | 32 | 2 | 6,3% |
| MKanban | 30 | 0 | 0% |
| MCommandPalette | 28 | 0 | 0% |
| MSpotlightSearch | 30 | 1 | 3,3% |
| MMortgageCalculator | 30 | 1 | 3,3% |
| MOdontogram | 30 | 0 | 0% |
| MQuiz | 32 | 0 | 0% |
| MSeatMap | 30 | 0 | 0% |
| **Razem** | **266** | **4** | **1,5%** |

Każda karta miała sprawdzone co najmniej 20% twierdzeń (w praktyce całość sekcji: propy, zdarzenia, sloty, exposed, typy, wartości domyślne
i unie z `dist/api.json` oraz `.vue`, odnośniki `pkg:...:wiersz`, zachowanie klawiatury, ARIA, SSR, nazwy auto-importu Nuxt, testy i wpisy
`CHANGELOG.md`). Wynik ogólny dla partii wynosi `1,5%` (poniżej progu 3%); wszystkie znalezione błędy są drobne (zakresy wierszy `useLocale.ts`
oraz doprecyzowanie `@click` vs `@click.stop`) i zostały poprawione na miejscu. Pojedyncze odsetki powyżej 3% (`MScheduler`, `MSpotlightSearch`,
`MMortgageCalculator`) wynikają z małej liczby twierdzeń w próbie (~30 na kartę) i nie wymagają przepisania kart; poprawione fragmenty sprawdzono
ponownie.

Liczby są zliczeniem ręcznym (jedno twierdzenie = jedno zdanie lub punkt weryfikowalny ze źródłem), nie automatycznym.

## Co sprawdzono ze źródłami (skrót)

- Propy, zdarzenia, sloty, exposed, typy (`CalendarEvent`, `SchedulerEvent`, `KanbanColumn`, `KanbanCard`, `CommandItem`, `SpotlightResult`,
  `MortgageInput`, `OdontogramValue`, `OdontogramCondition`, `ToothState`, `ToothSurface`, `QuizQuestion`, `QuizAnswer`, `QuizResult`,
  `SeatCategory`, `SeatInfo`, `SeatState`), wartości domyślne i unie z `dist/api.json` oraz `defineProps`/`defineEmits`/`defineSlots`/`defineExpose`
  we wszystkich 9 komponentach `.vue`: zgodne.
- Wszystkie odnośniki `pkg:src/...:wiersz` do komponentów `.vue`, `src/composables/mortgage.ts`, `_useScrollLock.ts`, `_useEscapeStack.ts`,
  `useLocale.ts` oraz testów (`MScheduler.test.ts`, `MKanban.test.ts`, `MMortgageCalculator.test.ts`, `MOdontogram.test.ts`, `MQuiz.test.ts`,
  `MSeatMap.test.ts`, `ssr.test.ts`): zweryfikowane w plikach źródłowych, wszystkie w granicach plików i trafne po 4 poprawkach.
- Wpisy `lib@9a05736:CHANGELOG.md:<wiersz>`: 93, 102, 105, 108, 352, 403, 436, 592-604, 605, 668-701, 735, 755, 757, 809, 841, 902 oraz
  wersje `since` (`1.4.0` dla `MMortgageCalculator`, `MOdontogram`, `MQuiz`, `MSeatMap`; `null` dla pozostałych 5 komponentów bez sekcji `Added`):
  zgodne.
- Nazwy auto-importu Nuxt (`<MCalendar>`, `<MScheduler>`, `<MKanban>`, `<MCommandPalette>`, `<MSpotlightSearch>`, `<MMortgageCalculator>`,
  `<MOdontogram>`, `<MQuiz>`, `<MSeatMap>`) oraz `entry: "@m3ui-vue/m3ui-vue"` z `@m3ui-vue/nuxt/dist/module.mjs:52-56` i `dist/api.json`: zgodne.
  `peerDependencies: []` oraz `m3: null`: zgodne.
- Zachowanie klawiatury, ARIA i SSR (`ssr.test.ts:31,37,43,54-82`, `_useScrollLock.ts`, `_useEscapeStack.ts`, `role`, `aria-*`, `tabindex`):
  zgodne z kodem źródłowym i testami.
- Klucze lokalizacji `M3Locale` w `useLocale.ts` oraz wszystkie komponenty/funkcje w `related` (w tym `amortize` w `api.json` `values`): istnieją.
- Strony dem w `.cache/m3ui-vue-docs/src/pages/components/advanced/*.vue` istnieją dla wszystkich 9 komponentów (kategoria `advanced`),
  a listy aplikacji przykładowych w sekcji `Demo` (`desktop` dla `MCalendar` i `MKanban`, `travel` dla `MScheduler`, `dashboard` dla
  `MCommandPalette`, `forge` dla `MSpotlightSearch`, brak dla pozostałych 4) zgadzają się z `grep` w `.cache/m3ui-vue-docs/src/examples/`.
- Brak kopiowania z `m3ui-vue-docs`: wszystkie opisy i 27 własnych przykładów SFC są autorskie (weryfikacja porównawcza wykazała 0 skopiowanych
  linii opisów/kodu poza standardowym nagłówkiem slotu `#column-header` w `MKanban`).
- `cd tools/m3ui-mcp && node scripts/check-coverage.mjs --batch c17-advanced-apps --no-data`: `9/9` komponentów, `0 errors, 0 warnings` przed
  i po poprawkach.

## Znalezione błędy (poprawione w plikach)

| # | Karta | Twierdzenie | Prawda | Poprawka |
|---|---|---|---|---|
| 1 | MScheduler | W `sources` i Behavior (`useLocale()`): odnośniki `useLocale.ts:19` i `:638` przy jednoczesnym wymienieniu kluczy `previous` i `next` | `previous` i `next` są w wierszach `17-18` oraz `636-637` (`today` w `19`/`638`) | Rozszerzono odnośniki w `sources` do `17-19` i `636-638` |
| 2 | MScheduler | „clicking an event calls `@click.stop` and emits `eventClick`” ze źródłami `:361` i `:404` | `@click.stop` jest tylko na blokach godzinowych (`:404`); paski całodniowe (`:361`) używają zwykłego `@click` (poza siatką kolumn) | Doprecyzowano rozróżnienie `@click` (`:361`) vs `@click.stop` (`:404`) w Behavior |
| 3 | MSpotlightSearch | `useLocale.ts:9` i `:629` jako źródło klucza `search` (obok `noResults`) | Klucz `search` jest w wierszu `8` (interfejs) i `628` (`defaultLocale`) | Zmieniono odnośniki w `sources` i Accessibility na `8-9` oraz `628-629` |
| 4 | MMortgageCalculator | `useLocale.ts:536-543` i `:1114-1125` dla listy kluczy do `mortgageTotal` oraz nagłówków harmonogramu | `536-543` kończy się na `mortgageFirstPayment`, a `1114-1125` na `mortgageTotal`; `mortgageLastPayment`..`mortgageBalance` sięgają wierszy `550` i `1128` | Rozszerzono odnośniki w `sources` i Accessibility do `536-550` i `1114-1128` |

Brak błędów istotnych (żaden nieistniejący prop, zdarzenie, slot, exposed, wartość unii, typ, nazwa auto-importu ani błąd w przykładach SFC).

## Uwagi nieliczone jako błędy

- `MCommandPalette`: w `onKeydown` (`MCommandPalette.vue:98,102`) nawigacja `ArrowDown`/`ArrowUp` przy pustej liście wyników (`filtered.value.length === 0`) wykonuje dzielenie modulo `0` (`NaN`), choć `Enter` (`:104`) zabezpiecza długość. Poza zakresem twierdzeń karty.
- `MQuiz`: `startTimer()` uruchamia `setInterval` synchronicznie podczas `setup()` w `immediate` watcherze, co zostało poprawnie wychwycone i opisane przez autora karty w sekcji `Pitfalls`.

## Wniosek

`errorRate` = `0,015` (1,5% ≤ 3%), wszystkie 9 kart obecnych, 4 drobne błędy poprawione bezpośrednio w plikach i potwierdzone przez `check-coverage.mjs --batch c17-advanced-apps --no-data` (`0 errors, 0 warnings`): `fixedInPlace = true`, `needsRework = false`.
