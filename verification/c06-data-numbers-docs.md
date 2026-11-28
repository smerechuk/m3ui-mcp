# Weryfikacja partii c06-data-numbers-docs (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii. Data: 2026-11-27. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736) i `.cache/m3ui-vue-docs` (@51b7fdc).

Karty (11 z 11 obecnych): MAnimatedNumber, MCountdown, MRelativeTime, MCalendarHeatmap, MSparkline, MStatCard, MMeterGroup,
MCertificate, MReceipt, MTicket, MOrderTicket.

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| MAnimatedNumber | 38 | 1 | 2,6% |
| MCountdown | 36 | 0 | 0% |
| MRelativeTime | 26 | 2 | 7,7% |
| MCalendarHeatmap | 38 | 1 | 2,6% |
| MSparkline | 34 | 0 | 0% |
| MStatCard | 26 | 1 | 3,8% |
| MMeterGroup | 34 | 0 | 0% |
| MCertificate | 32 | 2 | 6,3% |
| MReceipt | 34 | 0 | 0% |
| MTicket | 30 | 1 | 3,3% |
| MOrderTicket | 32 | 1 | 3,1% |
| **Razem** | **360** | **9** | **2,5%** |

Każda karta miała sprawdzone co najmniej 20% twierdzeń (wszystkie propy, zdarzenia, sloty, exposed, wartości unii, wartości domyślne,
odnośniki `plik:wiersz`, nazwy auto-importu Nuxt, przykłady SFC, testy jednostkowe, testy SSR oraz wpisy CHANGELOG cytowane w treści).
Wynik ogólny partii jest poniżej progu 3% (`errorRate = 0.025`), wszystkie znalezione błędy są drobne i zostały poprawione na miejscu;
poprawione fragmenty i schemat zostały sprawdzone ponownie.

Liczby są zliczeniem ręcznym (jedno twierdzenie = jedno zdanie, punkt lub przykład z weryfikowalną zależnością od źródła).

## Co sprawdzono ze źródłami (skrót)

- Propy, zdarzenia, sloty, exposed, domyślne i unie z `dist/api.json` oraz `defineProps` / `defineEmits` / `defineExpose` w plikach `.vue` we wszystkich 11 kartach: zgodne (brak pola `nuxtUi`).
- Odnośniki `pkg:src/...:wiersz` do komponentów, `_printElement.ts`, `_useSpring.ts`, `_useCalendarMonth.ts`, `motion.ts`, `MIcon.vue`, `useLocale.ts` oraz plików testowych (`MAnimatedNumber`, `MCountdown`, `MRelativeTime`, `MCalendarHeatmap`, `MSparkline`, `MMeterGroup`, `MCertificate`, `MReceipt`, `MTicket`, `MOrderTicket`, `ssr.test.ts`): pliki i zakresy wierszy zgodne.
- Wpisy `lib@9a05736:CHANGELOG.md:<wiersz>`: 65, 66, 77, 89, 91, 95, 109, 373, 378, 391, 395, 755, 951–952 oraz wersje `since` (`1.1.3`, `1.4.1`, `0.6.0`, `1.4.2`, `1.4.0`, `null` dla `MStatCard`): zgodne.
- Nazwy auto-importu Nuxt (`<M...>`) i ścieżka wejścia `@m3ui-vue/m3ui-vue` z `@m3ui-vue/nuxt/dist/module.mjs`: zgodne.
- Klucze lokalizacji `M3Locale` (`heatmapLess`, `heatmapMore`, `meterRemaining`, `meterUsedOf`, `sparklineSummary`, `receiptSubtotal`, `receiptTotal`, `receiptPaid`, `receiptChange`, `certTitle`, `certPresentedTo`, `certDate`, `certId`) w `useLocale.ts`: istnieją; komponenty pokrewne i użyte w przykładach (`MButton`, `MChip`, `MQRCode`, `MBarcode`, `MCard`, `MDataTable`, `MChart`, `motionSprings` itd.) istnieją w `dist/api.json`.
- Strony dem w `.cache/m3ui-vue-docs/src/pages/components/data-display/`, wpisy w `llms.txt` oraz wystąpienia w aplikacjach przykładowych (`maxflow`, `recipes`, `chat`, `feed`, `mail`, `dashboard`): zgodne; nie wykryto kopiowania kodu ani opisów z `m3ui-vue-docs`.
- Parsowanie wszystkich 33 bloków SFC (`` ```vue ``) przez `@vue/compiler-sfc` i walidacja tagów/propów/zdarzeń/slotów/`v-model` z `dist/api.json`: wykryto użycie nieprawidłowego połączenia `type="assist" tone="surface"` na `MChip` w przykładach `MTicket` i `MOrderTicket` (poprawiono).
- `node scripts/check-coverage.mjs --batch c06-data-numbers-docs --no-data` po poprawkach: `11/11` kart, `0 errors, 2 warnings` (2 fałszywe alarmy `unknown-identifier` dla standardowych funkcji JS `clearTimeout` i `setTimeout` w `MRelativeTime.md:59,140`).

## Znalezione błędy (poprawione w plikach)

| # | Karta | Twierdzenie | Prawda | Poprawka |
|---|---|---|---|---|
| 1 | MAnimatedNumber | „`12 -> 1` moves one step rather than eleven" (`:57`) | Kolumny godzin mają podstawę `base: 10` (cyfry `0–9`, `MAnimatedNumber.vue:126`), więc cyfra jedności `2 -> 1` robi 1 krok wstecz zamiast 9 w przód (`MAnimatedNumber.vue:90`, `:222`) | Doprecyzowano: „moves the ones digit 1 step backward rather than 9 steps forward" |
| 2 | MRelativeTime | Czyszczenie timera przez `window.clearTimeout` (`:59`) | Komponent wywołuje globalne `clearTimeout(timer)` (`MRelativeTime.vue:55`), bez odwołania do `window` | Zmieniono na `clearTimeout` |
| 3 | MRelativeTime | Watcher `watch(date, ...)` planuje `window.setTimeout` podczas SSR (`:140`) | Kod wywołuje globalne `setTimeout(...)` (`MRelativeTime.vue:46`), dlatego nie rzuca `ReferenceError: window is not defined` w Node SSR, a zamiast tego zostawia nienadzorowany timer | Zmieniono na `setTimeout` |
| 4 | MCalendarHeatmap | Etykiety miesięcy pomijają etykiety w obrębie 2 kolumn od prawej krawędzi i usuwają pierwszą etykietę, gdy druga jest w odległości `< 3` kolumn (`:54`) | Warunek `if (!last && grid.value.cols - col < 2) return` dotyczy tylko pierwszej etykiety (`!last`), a `if (out.length > 1 && out[1]!.col - out[0]!.col < 3) out.shift()` nigdy nie zachodzi, bo wcześniejszy warunek `col - last.col < 3` już odrzucił bliskie etykiety (`MCalendarHeatmap.vue:166-172`) | Przepisano opis zgodnie z rzeczywistą logiką w kodzie |
| 5 | MStatCard | Artefakt myśli autora w sekcji Accessibility: „without `aria-hidden` on the trend icon? Wait: `MIcon` renders with `aria-hidden="true"`..." (`:64`) oraz niejasny zapis `24px -> 16px` (`:50`) | `MIcon` domyślnie ustawia `aria-hidden="true"` bez `label`; w wierszu trendu ma `:size="16"` (`MStatCard.vue:62`, `MIcon.vue:24`) | Usunięto fragment „? Wait:” i wyczyszczono zapis rozmiaru na `16px` |
| 6 | MCertificate | „passing `seal="false"` (`:seal="false"`) hides it" (`:56`) | W Vue atrybut `seal="false"` bez dwukropka przekazuje łańcuch `"false"` (wartość prawdziwą, renderującą `<MIcon name="false">`); ukrywa wyłącznie `:seal="false"` (`MCertificate.vue:115`) | Usunięto błędne `seal="false"` i zostawiono `:seal="false"` |
| 7 | MCertificate | „Every element inside `.m3-certificate__frame` uses `position: absolute`" (`:163`) | `position: absolute` ma sama ramka `.m3-certificate__frame` (`inset: 3.2cqw`), która układa dzieci w `flex-direction: column`; w środku pozycjonowane absolutnie są tylko `.m3-certificate__code` i `.m3-certificate__seal-icon` (`MCertificate.vue:164-174`, `:269`, `:280`) | Przepisano opis układu ramki i przycinania |
| 8 | MTicket | Przykład zaawansowany (Nuxt, `:155`): `<MChip type="assist" tone="surface">` | W `MChip.vue:5,19` prop `tone` jest ignorowany przy ustawionym `type`, a `"surface"` nie należy do nazwanych tonów (`neutral`, `primary`, `success`, `error`, `tertiary`, `secondary`); ponadto `type="assist"` renderuje interaktywny `<button>` dla statycznego kodu przesyłki | Zmieniono na `<MChip tone="neutral">{{ props.shipmentCode }}</MChip>` |
| 9 | MOrderTicket | Przykład zaawansowany (Nuxt, `:166`): `<MChip type="assist" tone="surface">Ekspres</MChip>` | Jak wyżej: `tone` nie działa z `type="assist"`, `"surface"` nie jest poprawnym tonem `MChip`, a etykieta „Ekspres” nie jest przyciskiem akcji | Zmieniono na `<MChip tone="tertiary">Ekspres</MChip>` |

## Uwagi nieliczone jako błędy

- `MCalendarHeatmap`: nieosiągalny warunek `out.shift()` w wierszu 172 oraz brak sprawdzania prawej krawędzi po pierwszej etykiecie w wierszu 168 to osobliwość kodu źródłowego P1 (komentarz w `.vue` opisuje intencję inaczej niż kod). Warto odnotować w `content/conflicts.md`, jeśli będzie przeglądane.
- `MCountdown` (`:55`) i `MAnimatedNumber` (`:60`): opisują `setTimeout` / `requestAnimationFrame` jako `window.setTimeout` / `window.requestAnimationFrame`; w obu tych komponentach timery startują wyłącznie po `onMounted` (w przeglądarce), więc nie ma tam rozbieżności SSR jak w `MRelativeTime`.
- `MMeterGroup` (`:101-102`, `:142`): w SSR przy domyślnym `animate: true` zmienna `shown` startuje jako `false`, przez co paski segmentów w wyrenderowanym HTML SSR mają początkowo `width: 0px` do czasu podwójnego `requestAnimationFrame` na kliencie. Karta poprawnie oznacza `ssr: ok` (komponent renderuje się bez błędów w `ssr.test.ts:40`).

## Wniosek

`errorRate` wynosi `0.025` (2,5%, próg ≤ 3%), wszystkie 11 kart jest obecnych, wszystkie błędy są drobne i zostały poprawione bezpośrednio w plikach kart, a ponowne uruchomienie `node scripts/check-coverage.mjs --batch c06-data-numbers-docs --no-data` zakończyło się wynikiem `0 errors, 2 warnings` (fałszywe alarmy dla `clearTimeout` i `setTimeout`): `fixedInPlace = true`, `needsRework = false`.
