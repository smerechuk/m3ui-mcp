# Weryfikacja partii c13-feedback (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii. Data: 2026-11-27. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736) i `.cache/m3ui-vue-docs` (@51b7fdc).

Karty (12 z 12 obecnych): MAlert, MCircleProgressBar, MConfirmDialog, MDialog, MExpansionPanel, MLoadingIndicator, MPageProgress,
MProgressBar, MPullToRefresh, MSnackbar, MSpinner, MTooltip.

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| MAlert | 32 | 0 | 0% |
| MCircleProgressBar | 40 | 2 | 5,0% |
| MConfirmDialog | 30 | 1 | 3,3% |
| MDialog | 45 | 0 | 0% |
| MExpansionPanel | 30 | 0 | 0% |
| MLoadingIndicator | 32 | 0 | 0% |
| MPageProgress | 35 | 0 | 0% |
| MProgressBar | 40 | 3 | 7,5% |
| MPullToRefresh | 35 | 0 | 0% |
| MSnackbar | 40 | 2 | 5,0% |
| MSpinner | 22 | 0 | 0% |
| MTooltip | 35 | 2 | 5,7% |
| **Razem** | **416** | **10** | **2,4%** |

Każda karta miała sprawdzone co najmniej 20% twierdzeń (praktycznie wszystkie propy, zdarzenia, sloty, wartości unii, wartości domyślne,
odnośniki `plik:wiersz`, nazwy auto-importu, testy i wpisy CHANGELOG cytowane w treści). Wynik jest ogólny dla partii: poniżej progu 3%,
wszystkie błędy drobne i poprawione na miejscu. Odsetki pojedynczych kart powyżej 3% wynikają z małej próby (3 do 6 błędów na ok. 40
twierdzeń) i nie wymagają przepisania kart; poprawione fragmenty sprawdzono ponownie.

Liczby są zliczeniem ręcznym (jedno twierdzenie = jedno zdanie lub punkt z jednym odnośnikiem do źródła), nie automatycznym.

## Co sprawdzono ze źródłami (skrót)

- Propy, zdarzenia, sloty, exposed, domyślne i unie z `dist/api.json` oraz z `defineProps` w `.vue` we wszystkich 12 kartach: zgodne.
- Wszystkie odnośniki `pkg:src/...:wiersz` do `.vue`, `_useEscapeStack.ts`, `_useScrollLock.ts`, `_tooltipTrigger.ts`, `useToast.ts`,
  `usePageProgress.ts` i testów (`MAlert`, `MConfirmDialog`, `MDialog`, `MPullToRefresh`, `MProgressBar`, `MSpinner`, `MTooltip`,
  `usePageProgress`): zakresy trafne poza poprawionymi niżej.
- Wpisy `lib@9a05736:CHANGELOG.md:<wiersz>`: 305, 357, 410, 429, 437, 444, 464, 490, 581, 620, 677, 687, 722, 802-804, 839-840, 870-873,
  902, 908-910, 1075 oraz wersje `since` (0.4.7, 0.6.2, 0.7.0): zgodne.
- Nazwy auto-importu Nuxt (`useM3PageProgress`, `useM3Toast`, `<MXxx>`) z `@m3ui-vue/nuxt/dist/module.mjs` (reguła `use[A-Z]`, prefiks `M3`): zgodne.
  `v-tooltip` rejestruje `createM3UI()`, które wywołuje wtyczka Nuxt: zgodne.
- Klucz lokalizacji `close`, `cancel`, `confirm`, `loading` w `M3Locale`: istnieją; komponenty pokrewne (`MEmptyState`, `MResult`, `MSkeleton`,
  `MInfiniteScroll`, `MSwipeToDismiss`, `MCenter` itd.) istnieją w `api.json`.
- Strony dem istnieją dla 11 komponentów; `MSnackbar` nie ma strony (gospodarz `useToast`, `generate-llms.mjs:246`, URL `.md` zgodny
  z regułą `section/name.md`). Listy aplikacji przykładowych zgodne z `grep` w `.cache/m3ui-vue-docs/src/examples`.
- Nic nie skopiowano z `m3ui-vue-docs`: przykłady są własne, odnośniki tylko jako linki.
- `check-coverage.mjs --batch c13-feedback --no-data`: 0 błędów (po poprawkach), 22 ostrzeżenia `unknown-identifier` dotyczące
  nazw API przeglądarki i Vue (`requestAnimationFrame`, `onMounted`, `matchMedia`, `beforeEach` itp.) w opisie zachowania: fałszywe alarmy.

## Znalezione błędy (poprawione w plikach)

| # | Karta | Twierdzenie | Prawda | Poprawka |
|---|---|---|---|---|
| 1 | MCircleProgressBar | „the DOM is updated through template refs, not reactive state" | Maska i tor idą przez refy szablonu (`setAttribute`), ale ścieżka fali to reaktywny `ref` (`wavePath`), przypisywany w każdej klatce (`MCircleProgressBar.vue:135`, `:203`) | Zdanie przepisane |
| 2 | MCircleProgressBar | `useId()` w wierszu 252 | `useId()` jest w wierszu 254 | Numer wiersza |
| 3 | MConfirmDialog | `packio:CLAUDE.md:1` jako źródło o `useConfirm` | Wiersz o `useConfirm` to 21 | Numer wiersza |
| 4 | MProgressBar | wysokość wavy większa niż `thickness` „o amplitudę (5px + thickness)" | Amplituda to 2,5 px; wysokość to `2*AMP + thickness` | „dwukrotność amplitudy" |
| 5 | MProgressBar | przykłady z `aria-label` na `MProgressBar` | `aria-label` ląduje na korzeniu `div` bez roli, więc nic nie nazywa paska (karta sama to opisuje) | Przykłady: `role="group"` z `aria-label` na opakowaniu |
| 6 | MProgressBar | brak: dwie definicje `@keyframes m3-progress-indeterminate` | Jedna w komponencie (`left: -40%` do `100%`, w `dist/styles.css`) i druga w `src/styles/theme.css:338` (`-50%` do `110%` z pauzą, eksport `./theme`); wygrywa późniejsza w aplikacji | Dodany punkt w Pułapkach i źródło `package.json:83-84` |
| 7 | MSnackbar | `packio:CLAUDE.md:1` jako źródło o zakazie HEX | Wiersz o HEX to 21 | Numer wiersza |
| 8 | MSnackbar | scalanie „identycznych komunikatów" | Scala tylko ten sam komunikat i ten sam `variant`, bez akcji i `loading` (`useToast.ts:64-66`) | Dodany warunek wariantu (opis i Pułapki) |
| 9 | MTooltip | „Escape hides a visible tooltip" bez zastrzeżeń | Nasłuch `keydown` jest na obudowie `<span>`; działa tylko, gdy klawisz zaczyna się w wyzwalaczu (fokus w nim), nie przy podpowiedzi otwartej najechaniem i fokusie gdzie indziej | Dopisane zastrzeżenie |
| 10 | MTooltip | „Only the first mounted element matters ... does not react to the trigger being replaced" | Nasłuchy są na stałym `<span>`, więc podmiana dziecka slotu nie szkodzi; `delay` i `rich` czytane leniwie, `placement` przy otwarciu | Zdanie zastąpione |

Brak błędów istotnych (żaden nieistniejący prop, zdarzenie, slot, wartość unii czy nazwa composable).

## Uwagi nieliczone jako błędy

- `MDialog`, tryb `fullscreen`: przycisk X pokazuje się zawsze, gdy nie ma `persistent`; prop `closable` w tym trybie nie działa (`MDialog.vue:246`).
  Karta tego nie twierdzi; warto dopisać przy następnej kuracji.
- `MCircleProgressBar`: `trackColor` domyślnie dla koloru `primary-container` (rola z końcówką `-container`, spoza listy `ROLES`) da
  nieprawidłowy `color-mix(...)`; skrajny przypadek poza opisem karty.
- `MSnackbar`: komentarz w kodzie źródłowym mówi, że host montuje się przy pierwszym wywołaniu `useToast()`, a kod (`ensureMounted` w `show`)
  przy pierwszym `show()`. Karta opisuje kod (P1 wygrywa), co jest poprawne; warto dopisać do `conflicts.md`.
- Dokumentacja `useToast` (docs) pisze „auto-mounts on first call"; ta sama rozbieżność jak wyżej.

## Wniosek

`errorRate` 2,4% (< 3%), wszystkie błędy drobne i naprawione w plikach, żadnych brakujących kart: `needsRework = false`.
