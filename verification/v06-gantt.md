# Weryfikacja partii v06-gantt (C2, adwersarialnie)

Weryfikator: agent niezależny od autora partii. Data: 2026-11-28. Źródło prawdy: P1 (`@m3ui-vue/m3ui-vue` 1.6.0, `@m3ui-vue/nuxt` 0.5.0
z `tools/m3ui-mcp/node_modules`), pomocniczo `.cache/m3ui-vue` (CHANGELOG @9a05736, klon płytki: bez historii) i `.cache/m3ui-vue-docs` (@51b7fdc).

Karty (14 z 14 obecnych): useGantt, scheduleTasks, criticalPath, rollupSummaries, workingDays, addWorkingDays, taskSpan, toGanttCsv, parseGanttCsv,
toGanttJson, parseGanttJson, toMsProjectXml, parseMsProjectXml, useResourceTimeline.

## Wynik

| Karta | Sprawdzone twierdzenia | Błędy | Odsetek |
|---|---|---|---|
| useGantt | 34 | 0 | 0% |
| useResourceTimeline | 30 | 1 | 3,3% |
| scheduleTasks | 34 | 3 | 8,8% |
| criticalPath | 30 | 1 | 3,3% |
| rollupSummaries | 26 | 0 | 0% |
| workingDays | 22 | 0 | 0% |
| addWorkingDays | 22 | 1 | 4,5% |
| taskSpan | 22 | 2 | 9,1% |
| toGanttCsv | 22 | 1 | 4,5% |
| parseGanttCsv | 30 | 0 | 0% |
| toGanttJson | 18 | 0 | 0% |
| parseGanttJson | 22 | 1 | 4,5% |
| toMsProjectXml | 24 | 0 | 0% |
| parseMsProjectXml | 26 | 0 | 0% |
| **Razem** | **362** | **10** | **2,76%** |

Wynik ogólny poniżej progu 3%, więc partia nie wymaga ponownego pisania (`needsRework=false`); wszystkie znalezione błędy poprawiono w plikach (`fixedInPlace=true`).
Uwaga: trzy karty (`scheduleTasks`, `taskSpan` i w mniejszym stopniu `addWorkingDays`, `toGanttCsv`, `parseGanttJson`) mają indywidualnie odsetek powyżej 3%; po poprawkach są
zgodne z kodem. Liczby to zliczenie ręczne (jedno twierdzenie = jedno zdanie lub punkt z jednym odnośnikiem albo jedna linia przykładu), nie automatyczne.

## Co sprawdzono

W każdej karcie sprawdzono znacznie ponad 20% twierdzeń: wszystkie nazwy propów, zdarzeń, slotów i wartości unii z przykładów (`MGantt`: `v-model:tasks`, `schedule`,
`calendar`, `critical-path`, `columns`, `readonly`, `label`, `scale`, slot domyślny `{ gantt }`; `MResourceTimeline`: `v-model:events`, `resources`, slot `{ timeline }`;
`MGanttControls`; `MButton`: `variant`, `icon`, `disabled`; `MChip`: `tone`, `icon`; `MProgressBar`: `value`; `useToast`: `success`, `error`, `info`), typy z `dist/api.json`
i `dist/components/MGantt.vue.d.ts` (w tym rozwijanie refów w template ref przez `RawBindings = GanttContext`), nazwy auto-importu Nuxt (`module.mjs` linie 55-64 i README
modułu: tylko `use*` z prefiksem `M3`, więc `useM3Gantt` i `useM3ResourceTimeline` są poprawne, a funkcje i `MGantt` jak w kartach), kod `ganttSchedule.ts`,
`ganttFormats.ts`, `_ganttTime.ts`, `useGantt.ts`, `useResourceTimeline.ts`, wskazane fragmenty `MGantt.vue` i `MResourceTimeline.vue`, testy (`ganttSchedule.test.ts`,
`ganttFormats.test.ts`, `MGantt.test.ts`, `MResourceTimeline.test.ts`, numery wierszy) oraz wpisy CHANGELOG (wiersze 264-270 należą do 1.3.0). Skrypt sprawdził, że wszystkie
366 odnośników `pkg:`/`nuxt:`/`docs@` z zakresami wierszy w 14 kartach wskazuje istniejące pliki i wiersze w zasięgu (0 martwych). Twierdzenia „checked by running” zostały
powtórzone przeciwko `dist/gantt.js` (strefa Europe/Warsaw): przykłady `scheduleTasks`, `criticalPath`, `rollupSummaries`, `workingDays`/`addWorkingDays`, formaty CSV/JSON/XML
(w tym przypadki brzegowe, `useGantt()` poza `<MGantt>` z ostrzeżeniem Vue i tekstem błędu). Sprawdzono też, że bloki kodu nie są kopiami z `m3ui-vue-docs`
(automatyczne porównanie linii ≥ 45 znaków: tylko pojedyncze importy i idiomy, np. `import { useToast }`, `files?.[0]`).

## Znalezione błędy (wszystkie poprawione w plikach)

1. `scheduleTasks`, Behavior: opis `SF` w nawiasie „(or start)” sugerował parowanie start z startem; w kodzie `SF` dopasowuje koniec zadania do początku poprzednika
   (`ganttSchedule.ts:288`). Poprawiono na „FF: koniec do końca, SF: koniec do początku poprzednika”.
2. `scheduleTasks`, Pitfalls: „only `updateTask`, `link` and drags re-run it under `schedule=auto`”: pominięto ruchy klawiaturą (Alt + strzałki), które też wołają
   `scheduleTasks` (`MGantt.vue:1152`). Dopisano.
3. `scheduleTasks`, Pitfalls: zadanie bez dni roboczych „zwija się do zadania o zerowej długości”: zwrócone napisy czytają się jako zadanie jednodniowe (`start` równe `end`,
   sprawdzone uruchomieniem: sobota-niedziela z `calendar: {}` daje `2026-03-09`/`2026-03-09`); zerowa długość jest tylko wewnętrzna (dla następników). Przepisano.
4. `criticalPath`, Usage: „the roadmap demo does this order” (najpierw `scheduleTasks`, potem `criticalPath`): odnośnik wskazywał stronę dema `MGantt`, a przykład `roadmap`
   wywołuje `criticalPath` na wyniku `rollupSummaries` (`RoadmapExample.vue:59`). Poprawiono opis; doprecyzowano też, że slack w tooltipie pokazuje się tylko przy włączonym
   `critical-path` (`MGantt.vue:1670`).
5. `addWorkingDays`, Usage: „always returns a date-only string”: przy kalendarzu z pustym `workingDays` funkcja zwraca argument bez zmian, także datę z godziną
   (`ganttSchedule.ts:184`, sprawdzone uruchomieniem). Dopisano wyjątek.
6. `taskSpan`, Behavior: odnośnik `gantt.ts:6` (lista typów) jako dowód, że `taskDays`/`spanDates` nie są eksportowane; listy eksportów to wiersze 5-7. Poprawiono.
7. `taskSpan`, Returns/Pitfalls: „`end` never before `start`” nie dotyczy nieparsowalnego `end` (`Math.max(start, NaN)` daje `NaN`, sprawdzone uruchomieniem). Dodano punkt w Pitfalls.
8. `toGanttCsv`, Behavior: „round trip equals the input for tasks that use only the written fields”: nieprawda dla zadania bez `end` i `type` (wraca `type: 'milestone'`) oraz dla
   `progress` z przedziału 0-1 z kropką (np. `0.5` wraca jako `50`); sprawdzone uruchomieniem. Dopisano wyjątki.
9. `parseGanttJson`, Pitfalls: „a bad `end` ... is then read as a milestone or a zero-length span”: `taskSpan` zwraca wtedy `end: NaN`, a nie kamień milowy ani zerową rozpiętość
   (sprawdzone uruchomieniem). Poprawiono.
10. `useResourceTimeline`, Returns: `setSelection` wymieniony w „Editing, undoable”, a wybór nie wchodzi do historii (`MResourceTimeline.vue:156-160`; `useGantt` ma to poprawnie).
    Przepisano na wzór `useGantt`.

## Uwagi bez zmian w plikach (nie liczone jako błędy)

- `since: "1.3.0"` w `taskSpan` jest wnioskowane z faktu, że punkt wejścia `/gantt` pojawił się w 1.3.0: CHANGELOG nie wymienia `taskSpan` (wiersz 269 go pomija), a klon
  `.cache/m3ui-vue` jest płytki, więc nie da się sprawdzić historii. Autor oznaczył to w źródłach, ale warto traktować jako niepotwierdzone.
- `useGantt` i `useResourceTimeline`, „Usage”: kolejność odnośników (`1328; 1296; 1323`) nie odpowiada kolejności opisu (composable, slot, template ref), wszystkie wiersze są poprawne.
- `toMsProjectXml`: `Summary` 1 dostaje też zadanie z `type: 'summary'` bez dzieci (`summaryIds`), karta wspomina tylko zadania z dziećmi; drobna nieścisłość, bez wpływu na użycie.
- `workingDays`, Pitfalls: odnośnik do `ganttSchedule.test.ts:29` potwierdza włączanie obu końców (piątek-poniedziałek = 2), nie przypadek „ten sam dzień dwa razy” (działa: 1, sprawdzone uruchomieniem).
- Brak kopii z `m3ui-vue-docs`; brak powtórzeń tabel API (karty zawierają tylko część kuratorowaną).
