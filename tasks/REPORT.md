# Etap 6: pomiar na 30 zadaniach (przebieg run1, 2026-12-04)

**Wynik: 27/30, próg 27: zaliczone.**

Każde zadanie robił osobny agent, który znał M3UI tylko z tego serwera (`scripts/mcp-call.ts`, szablon
`tasks/AGENT_PROMPT.md`). Ocena automatyczna: `node scripts/grade-tasks.ts .cache/tasks/run1`. Sprawdza parsowanie SFC,
`check_template` bez błędów, `vue-tsc` z prawdziwymi typami biblioteki i oczekiwane komponenty (`expect` w `tasks.json`).

Statystyka wywołań:
- 410 wywołań MCP, średnio 14 na zadanie;
- 223 `get_api`, 70 `search`, 41 `get_recipe`, 36 `tokens`, 33 `check_template`, 5 `get_setup`;
- błędy narzędzi: 4 (3× brak przepisu, 1× nieznany symbol `M3_LOCALE_KEY`).

## Porażki i ich przyczyny

| Zadanie | Co nie przeszło | Przyczyna |
|---|---|---|
| map-stores | vue-tsc: `Property 'value' does not exist on type 'Store[]'` w `v-for` w slocie `MMap` | **Typy biblioteki / vue-tsc.** Błąd występuje tylko przy `v-model:center` / `v-model:zoom` na `MMap`; ten sam plik bez v-model przechodzi. Kod agenta jest poprawny. Nie jest to wina MCP. |
| chat-screen | brak `MTextField` / `MMentionField` (zwykły `<textarea>` + `useAutoGrow`) | **Wybór agenta, wzmocniony przez kartę.** `search "message composer text field"` zwraca `MTextField` na 1. miejscu, ale karta `useAutoGrow` mówi „any `<textarea>`”, co zachęca do zwykłego pola. Nie jest to wina wyszukiwania. |
| pin-verify | brak `MCountdown` (odliczanie przez `setInterval`) | **Brak wiedzy w odpowiedzi.** Agent nie szukał licznika. Brak przepisu OTP, a `MPinInput` nie wskazuje `MCountdown` w „Related”. `search "countdown timer resend code"` znajduje `MCountdown` na 1. miejscu, więc wyszukiwanie działa. |

Według planu wyszukiwanie zmienia się tylko wtedy, gdy to ono jest przyczyną. W tym przebiegu nie było takiego
przypadku, więc wyszukiwania nie zmieniono.

## Zaliczone, ale niepełne

- **nuxt-i18n-locale:** przełącznik języka zmienia `MDatePicker`, a `MPagination` nie.
  - MCP nie pokazuje, jak zmienić język M3UI w czasie działania w Nuxcie. Opcja modułu `m3ui.locale` jest statyczna, a `createM3UI({ locale: ref })` jest tylko dla czystego Vue.
  - `M3_LOCALE_KEY` jest wymieniany w opisie `useLocale`, ale `get_api` go nie zna.
  - Ocena automatyczna tego nie wykrywa.

## Poprawki oczekiwań w trakcie (błędy pomiaru, nie agentów)

- **file-upload:** `MFileUpload` ma wbudowane paski postępu na plik (`status` / `progress`), więc liczy się jako
  pasek postępu.
- **nuxt-signup-validation, tasks-swipe-list:** snackbar może być pokazany przez `useToast` / `useM3Toast`.
- **orders-table:** dopuszczone `MTable` i `MVirtualTable` obok `MDataTable`.
- **settings-page:** wymagane `MSwitch` i `MListItem` (bez sztywnego `MList`).

## Błąd w narzędziu pomiaru (naprawiony)

`scripts/check-examples.ts` dzielił wyjście `vue-tsc` po `\n`. Na Windowsie wiersze kończą się CRLF, więc wszystkie
diagnostyki zlewały się w jedną „TSC”. Teraz dzieli po `\r?\n`. Dotyczy także `npm run check:examples`.

## Powtarzające się braki MCP (z notatek agentów, `*.notes.md`)

1. **`click` w `MButton` / `MIconButton`** (22/30 notatek). `get_api` nie pokazuje zdarzenia `click`. Dopiero
   notatka INFO z `check_template` wyjaśnia, że działa jako natywny listener. Najczęstszy szum w całym pomiarze.
2. **Przepisy** (29/30 notatek wspomina przepisy). Dla wielu ekranów brak pasującego przepisu, a `get_recipe` zwraca
   niepowiązany (np. FAB dla paska edytora, skaner dla OTP, kreator dla onboardingu). Brakuje m.in.: czat, kanban,
   OTP, onboarding, szczegóły z kartami, raport z wykresem, pasek edytora. Część przepisów jest tylko dla Nuxta.
3. **Tokeny:** odpowiedzi `tokens` dla intencji bywają ubogie albo puste. Agenci zgadują `text-title-large`,
   `bg-surface-container`, `text-on-surface-variant` z konwencji nazw, bez potwierdzenia.
4. **Sloty i typy:**
   - brak slotów `#cell-<key>` `MTable` / `MDataTable` w tabeli slotów;
   - niejasne, czy typy (`TableColumn`, `UploadFile`, `StepItem` …) są eksportowane;
   - `MChip.tone` typowany jako `string` bez listy wartości.
5. **Język:** brak polskiego presetu i brak przełączania w czasie działania w Nuxcie. Teksty komponentów (`MReceipt`,
   `MPagination`, licznik `MDataTable`) zostają po angielsku bez konfiguracji na poziomie aplikacji.
6. **Drobne niespójności kart:**
   - podwójne wpisy w pitfalls `MChart`;
   - `MNotificationCenter`: `createdAt` kontra `time`;
   - przepis skanera: sprzeczność „bez czytnika” kontra `MQRScanner` i odwołanie do nieistniejącego `camera-scan`;
   - `MTabs` nie mówi, że panele przełącza się samemu (`v-if` na v-model).
