# Sprzeczności źródeł

Stan na 2026-11-26. Wpisy 1–5 wynikają z inwentaryzacji lidera (`PLAN.md`, sekcja 1), reszta z pracy agenta A5 (przykłady, moduł Nuxt, synonimy, ikony). Format: co, gdzie, które źródło wygrało i dlaczego, skutek dla bazy wiedzy. Wpisy od innych agentów dopisuje A5 albo lider z sekcji „Zgłoszenia” ich raportów; do chwili zakończenia tego przebiegu żaden agent nie zgłosił dodatkowych sprzeczności A5.

Hierarchia źródeł: P1 (kod pakietu) przed P2 (dokumentacja i dema) przed P3 (zasady M3) przed P4 (kontekst Packio); przy sprzeczności wygrywa niższy numer.

## Z inwentaryzacji lidera

### 1. Liczba stron dem: 224 a 206

- Co: specyfikacja mówi o „224 stronach dem w 18 kategoriach”. Przy przypiętym `docs@51b7fdc` jest 206 stron komponentów w `src/pages/components/<kategoria>/`, a do tego 27 stron composables i 11 stron dyrektyw.
- Wygrało: stan repozytorium przy przypiętym SHA (P2, sprawdzony w `.cache`), bo specyfikacja liczyła prawdopodobnie wszystkie strony `src/pages/`.
- Skutek: karty komponentów nie zakładają strony dema dla każdego komponentu; 7 komponentów ma stronę-gospodarza (patrz 3 i 4).
- Źródło: (source: https://m3ui.dev/llms.txt).

### 2. „values 132 [composables i funkcje]”

- Co: w `api.json` jest 132 wartości, ale 11 z nich to dyrektywy (`v*`); 29 to composables `use*`, 92 to funkcje i stałe.
- Wygrało: `api.json` (P1).
- Skutek: karty dyrektyw trafiają do `content/directives/`, pozostałe 121 wartości do `content/composables/`; automatycznie importowanych przez moduł Nuxt jest tylko 29 `use*`.
- Źródło: (source: pkg:dist/api.json).

### 3. `MRadio` bez własnej strony dema

- Co: upstream przypisuje `MRadio` do strony `MRadioGroup` (`extraHosts`). Kategoria: `inputs`.
- Wygrało: reguła upstreamu z `generate-llms.mjs` (P2), bo kategorii nie da się wziąć ze ścieżki własnej strony.
- Źródło: (source: docs@51b7fdc:scripts/generate-llms.mjs:246).

### 4. `MSnackbar` bez strony komponentu

- Co: upstream przypisuje `MSnackbar` do strony `useToast`, a `llms.txt` publikuje go jako `composables/msnackbar.md`. Strona-gospodarz nie leży w `pages/components/`.
- Wygrało: decyzja lidera, kategoria `feedback` (snackbar w M3 jest komponentem komunikatów), `categorySource: "leader"`.
- Źródło: (source: docs@51b7fdc:scripts/generate-llms.mjs:246).

### 5. „8 języków” a 7 presetów

- Co: README i `llms.txt` piszą o 8 językach; w pakiecie jest 7 presetów (`es`, `fr`, `pt`, `de`, `ja`, `zh`, `ko`) plus wbudowany angielski.
- Wygrało: nie ma sprzeczności faktów, tylko inne liczenie; baza wiedzy podaje „7 presetów plus angielski”.
- Źródło: (source: nuxt:dist/module.d.mts:4-14; https://m3ui.dev/llms.txt).

## Z pracy A5

### 6. Opis `plugin.js` w specyfikacji a rzeczywisty podział modułu Nuxt

- Co: specyfikacja (P1) opisuje `dist/runtime/plugin.js` jako miejsce, które robi „ciasteczka, skrypt motywu, rejestrację komponentów, prefiks `useM3*`”. W rzeczywistości rejestracja komponentów i prefiks composables dzieją się w `dist/module.mjs` w czasie budowania; `plugin.js` w czasie działania czyta ciasteczka i rozmiar okna, wstawia skrypt motywu i instaluje `createM3UI()`.
- Wygrało: kod (P1, `module.mjs` i `plugin.js`).
- Skutek: strony `content/nuxt/` rozdzielają to, co dzieje się w buildzie (auto-importy, CSS, worker mapy), od tego, co dzieje się w czasie żądania (ciasteczka, rozmiar okna, język, skrypt motywu).
- Źródło: (source: nuxt:dist/module.mjs:33-120; nuxt:dist/runtime/plugin.js:10-51).

### 7. Opcjonalne zależności: sprawdza je moduł, a wymaga biblioteka

- Co: moduł Nuxt sprawdza dla każdego punktu wejścia tylko jeden pakiet (np. `chart.js` dla `/chart`, `codemirror` dla `/code-editor`, `@xterm/xterm` dla `/terminal`). Biblioteka deklaruje więcej opcjonalnych peerów i ładuje je dynamicznie (`vue-chartjs`, rozszerzenia `@tiptap/*`, pakiety `@codemirror/*`, `@xterm/addon-fit`), a README modułu mówi tylko, że komponenty są rejestrowane „when their optional dependency is installed”.
- Wygrało: kod (P1), bo opisuje faktyczne zachowanie. README modułu upraszcza.
- Skutek: karta `MChart` i strona `auto-imports` ostrzegają, że sam `chart.js` nie wystarcza (potwierdza to README aplikacji przykładowej dashboard), a brakujący pakiet objawia się dopiero przy ładowaniu komponentu (wniosek z kodu).
- Źródło: (source: nuxt:dist/module.mjs:7-17; pkg:package.json:112-210; pkg:src/components/MChart.vue:103-106; docs@51b7fdc:src/examples/dashboard/README.md:25-27).

### 8. Zakres wersji peera modułu a opcje wymagające nowszej biblioteki

- Co: `@m3ui-vue/nuxt` 0.5.0 deklaruje peer `@m3ui-vue/m3ui-vue ^1.1.3`, ale jego opcje wymagają nowszych wersji: ciasteczka 1.0.3, zgadywanie urządzenia przy pierwszej wizycie 1.2.0, `storagePrefix` 1.2.2, `mapWorker` 1.6.0.
- Wygrało: CHANGELOG i opisy opcji w `module.d.mts` (P1/P2), bo mówią, od której wersji co działa; sam zakres peera jest tylko dolną granicą instalacji.
- Skutek: strona `module-options` podaje minimalne wersje przy opcjach. Packio przypina 1.6.0 (zgodnie z `PLAN.md`), więc w praktyce nie ma problemu.
- Źródło: (source: nuxtrepo@df2bc63:CHANGELOG.md:8-75; nuxt:dist/module.d.mts:22-30; nuxt:dist/module.d.mts:55-65).

### 9. Adresy przykładów: gałąź `main` a przypięty SHA

- Co: `registry.ts` buduje adres źródła z `tree/main/src/examples`, więc wskazuje ruchomą gałąź. Baza wiedzy przypina SHA.
- Wygrało: przypięty SHA (zasada przypinania wersji z P2); pole `source.github` w `content/examples/*.md` używa pełnego SHA z `SOURCES.lock.json`, a `check-coverage` pilnuje zgodności.
- Źródło: (source: docs@51b7fdc:src/examples/registry.ts:18).

### 10. Specyfikacja zakłada użycie M3UI w tym drzewie roboczym; M3UI jest w katalogu obok

- Co: specyfikacja pisze, że w drzewie roboczym usunięto komponenty Nuxt UI i `app/app.config.ts` i że `grep -rn "<M[A-Z]" app` pokaże obecne użycie M3UI. W repozytorium `wms` na gałęzi `claude/m3ui-mcp` `nuxt.config.ts` nadal ładuje `@nuxt/ui` i nie ma klucza `m3ui`, a w `app` nie ma użycia M3UI. Przebudowa na M3UI leży w sąsiednim katalogu `../packio-m3` (osobne repozytorium z własną historią, np. commity `2c93f85`, `84f737a`, `6687609`), którego commitów nie da się wskazać jako `packio@<sha7>` w `content/`.
- Wygrało: obserwacja drzewa (P4 jest kontekstem, nie źródłem API). Do porównania z konfiguracją `m3ui` A5 przeczytał `../packio-m3/nuxt.config.ts` z jego katalogu roboczego (2026-11-26) i opisał to wprost tekstem, bez odnośnika źródłowego.
- Skutek: odnośniki `packio:` w treści wskazują pliki z tego repozytorium; opisy użycia M3UI w Packio pochodzą z `packio-m3` i są oznaczone jako takie. Przed ostatecznym raportem lider powinien zdecydować, czy `packio-m3` ma stać się dodatkowym źródłem z własnym prefiksem odnośnika.
- Źródło: (source: packio:nuxt.config.ts:26).

### 11. Metadane ikon: plik `.new` o innym sha256 niż w locku

- Co: `SOURCES.lock.json` zapisuje dla `material-symbols-metadata` sha256 `35a803f7…` (5 834 527 B). W `.cache/downloads/` jest tylko `material-symbols-metadata.json.new` z tym samym rozmiarem, ale sha256 `f0ae0565…`, i brak pliku bez `.new`, którego oczekują `build-index.mjs` i `check-coverage.mjs`. Plik nie ma też prefiksu `)]}'`, który zakłada specyfikacja.
- Wygrało: zawartość pliku (Apache 2.0, Google Fonts): `icons-pl.json` zbudowano z `.new` (6 143 wpisów, 4 274 różne nazwy, każda nazwa występuje osobno dla Material Icons i Material Symbols) i zachowano tylko nazwy obsługiwane przez rodzinę Material Symbols.
- Skutek: lider powinien powtórzyć `fetch-sources` (albo zaakceptować nowy skrót w locku) i upewnić się, że `icons.json` powstaje z właściwego pliku. Do tego czasu pokrycie ikon (`icons.json`) może być puste.
- Źródło: (source: https://fonts.google.com/metadata/icons?key=material_symbols&incomplete=true).

## Uwagi dla Packio (nie są sprzecznościami źródeł)

- Reguła Packio „zapis na urządzeniu tylko przez `usePersistentState`” koliduje z tym, że biblioteka sama zapisuje motyw i paletę w `localStorage` i ciasteczkach. `packio-m3` opisuje to w `nuxt.config.ts` jako świadomy wyjątek (serwer czyta ciasteczka przed pierwszym obrazem); wyjątek warto dopisać do listy wyjątków w `CLAUDE.md` po migracji. Reguła: (source: packio:CLAUDE.md:18).
- Przykład `dashboard` używa `MExportButton` (eksport CSV), a Packio zdecydował, żeby nie dodawać eksportu CSV bez prośby: przy przenoszeniu wzorca pomiń ten przycisk.
- Wiersze `CLAUDE.md` do aktualizacji po przebudowie aplikacji (bez zmieniania teraz): wiersz o stylu komponentów Nuxt UI w `app/app.config.ts`, `adminThemeUi` / `adminUi(...)` i MCP `nuxt-ui`. Wiersz: (source: packio:CLAUDE.md:20).

## Z weryfikacji kart (C2)

- **`MCarousel` i `MShader` `defineExpose` brakujące w `api.json`:** `MCarousel.vue` (`scrollToItem`, `next`, `prev`, `focus`) z generycznym `<script setup>` oraz `MShader.vue:555` (`renderer`) wywołują `defineExpose`, ale `dist/api.json` ma `exposed: []` dla obu komponentów. Wygrywa kod komponentu (P1 `.vue`), a przykłady unikają niezaindeksowanego pola w automatycznej tabeli.
- **`MTimePicker.use24h` w `api.json` bez użycia w kodzie:** `MTimePicker.vue` deklaruje prop `use24h` (domyślnie `true`) w `defineProps` i `api.json`, ale nie odczytuje go w skrypcie ani szablonie (zawsze renderuje siatkę 24h `00–23`). Karta opisuje faktyczne zachowanie z `.vue`.
- **Nieścisłości `CHANGELOG.md` względem kodu `.vue`:** wpis `lib@9a05736:CHANGELOG.md:759` przypisuje `MQRCode` gubienie atrybutów przez wiele korzeni (w kodzie jest `v-if`/`v-else` z pojedynczym węzłem głównym); `CHANGELOG.md:722` twierdzi, że `MChart` re-odczytuje `--font-sans` przy zmianie `style` na `<html>` (w kodzie czyta w setup, `onMounted` i `document.fonts?.ready`). Wygrywa kod `.vue`.
- **Typy komponentowe w `dist/index.d.ts` poza główną tablicą `api.json.types`:** szereg typów pomocniczych (np. `DateRange`, `FloorTable`, `Candle`, `VitalSeries`, `OrderBookLevel`, `QuizQuestion`) jest eksportowanych w `dist/index.d.ts` i `components[].types`, ale brakuje ich na najwyższym poziomie `api.json.types[]`. Przykłady używają inferencji typów TS, żeby uniknąć fałszywych błędów `check-coverage`.
- **`MSnackbar` montowanie hosta:** komentarz w kodzie mówi o pierwszym wywołaniu `useToast()`, a `ensureMounted` w kodzie wywołuje się przy pierwszym `show()`. Karta opisuje faktyczne zachowanie funkcji `show()`.
