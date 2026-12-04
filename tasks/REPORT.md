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

## Drugi pomiar (run2, po poprawkach decd89e i nowych przepisach ef6180d)

Wynik **30/30** (pierwszy pomiar: 27/30). Średnio 13,5 wywołania MCP na zadanie (pierwszy: 14). Ostrzeżeń 0.

- **chat-screen:** teraz zaliczone w 7 wywołaniach. Przepis `chat-conversation` znaleziony od razu, kompozytor to
  `MTextField multiline auto-grow`.
- **pin-verify:** zaliczone w 8 wywołaniach, z `MCountdown` (przepis `otp-verification` i lista `related`).
- **map-stores:** zaliczone. Agent typował środek mapy jako `ref<[number, number]>`, więc `v-model:center`
  przeszedł `vue-tsc`.
- **Nowe przepisy:** agenci kanbanu, onboardingu, paska edytora, szczegółów z kartami i raportu trafiali na nie
  od razu (7–11 wywołań zamiast 12–20).
- **`click` w `MButton`:** zamiast 22/30 notatek wspominają go już tylko 3. Opis zdarzeń natywnych w karcie
  rozwiązał najczęstszy szum.

### Nadal niepełne

- **nuxt-i18n-locale:** jak w pierwszym pomiarze, ocena automatyczna to przepuszcza. Nadal nie ma opisanej drogi do
  przełączania języka M3UI w czasie działania w Nuxcie, a `M3_LOCALE_KEY` nie jest znany `get_api`.

### Braki z notatek run2

1. **Tokeny** (13/30 notatek): agenci nadal zgadują klasy typografii i kolorów, bo `tokens` dla intencji daje mało
   odpowiedzi.
2. **Eksport typów** (7/30): karty typów nie mówią, skąd importować (`import type { X } from '@m3ui-vue/m3ui-vue'`).
   Dotyczy m.in. `UploadFile`, `KanbanColumn`, `SegmentedOption`, `HotkeyBinding`.
3. **`get_recipe` z opisem** (4/30): zwraca kandydatów zamiast otworzyć wyraźnie pasujący przepis, więc potrzebne
   jest drugie wywołanie.
4. **Język polski:** brak kluczy klawiatury POS i paragonu (`MPosKeypad`, `MReceipt`), `MPagination` i
   `MNotificationCenter` w przepisie `polish-locale`.
5. **Brakujące przepisy:**
   - łączony ekran ładowania, błędu i pustego stanu;
   - lista z przesunięciem do usunięcia (`MSwipeToDismiss` w `MList` daje `<div>` w `<ul>`);
   - POS;
   - wyszukiwarka z podpowiedziami;
   - dynamiczne wiersze faktury.
6. **Drobne:**
   - `useToast` nie pokazuje kształtu `ToastOptions`;
   - `MStepper` `step-<index>` działa tylko pionowo;
   - pitfall `MPinInput` przeczy propsom;
   - `error` w `MNumberField` przeczy jego pitfallowi;
   - `MLoadingIndicator` o centrowaniu mówi tylko w sekcji styling.

### Odstępstwa agentów od zasad

`settings-page`, `profile-edit` i `empty-error-states` poprawiały swój plik `sed`-em zamiast narzędziem edycji.
Żaden agent nie czytał plików repozytorium.

## Trzeci pomiar (run3, po poprawkach 35e33eb)

Wynik **29/30**. Średnio **12,2** wywołania MCP na zadanie, przy 14 w run1 i 13,5 w run2. Ostrzeżeń 0.

| Pomiar | Wynik | Wywołań MCP (średnio) |
|---|---|---|
| run1 | 27/30 | 14 |
| run2 | 30/30 | 13,5 |
| run3 | 29/30 | 12,2 |

### Co dały poprawki 35e33eb

- **`get_recipe` z opisem** otwiera teraz pasujący przepis od razu, zamiast pokazywać kandydatów (`detail-tabs`,
  `loading-error-empty`).
- **Nowe przepisy** agenci znaleźli od razu: `loading-error-empty`, `swipe-to-delete-list`, `pos-checkout`. Liczba
  wywołań:
  - pin-verify i onboarding-carousel: 6;
  - tabs-detail: 7;
  - kanban-board: 8;
  - tasks-swipe-list: 9;
  - pos-keypad: 10;
  - empty-error-states: 12.
- **Linie importu typów i lista nazw klas w `tokens`:** o eksport typów pytały już tylko pojedyncze notatki.
- **nuxt-i18n-locale:** ograniczenie (brak przełączania języka M3UI w czasie działania w Nuxcie) agent znalazł szybko i
  jednoznacznie. Zadanie nadal da się wykonać tylko częściowo: przełączają się teksty podawane w propsach, a
  `MPagination` zostaje w języku z budowania. To granica biblioteki, nie MCP.

### Porażka

- **map-stores:** `vue-tsc` L68 zgłasza „TS2551: Property 'value' does not exist on type 'Store[]'” przy
  `v-for="store in stores"` wewnątrz `MMap` / `MMapMarker`, gdzie `stores` to zwykła stała tablica.
  - Ta sama pętla w `MList` przechodzi.
  - Z `stores` jako `ref<Store[]>` błąd znika; zmiana nazw zmiennych nic nie daje.
  - `check_template` tego nie wykrył.

  **Przyczyna (zbadana po pomiarze):** błąd `vue-tsc` 3.3.14, czyli heurystyki „dotValue” w `@vue/language-core`. Zwykła
  stała z adnotacją typu (`const stores: Store[] = […]`) dostaje w szablonie fałszywe `.value`, gdy w tym samym szablonie
  jest `{{ stores.length }}` i atrybut z adresem `https://…` na komponencie.
  - Odtwarza się bez M3UI, np. na `MCard` z takim atrybutem.
  - Znika bez któregokolwiek z tych dwóch elementów albo z `ref`.

  Kod agenta, biblioteka i MCP są poprawne. Funkcjonalnie wynik to 30/30.

### Braki z notatek run3

1. **Typy niewyeksportowane:**
   - `TableColumn` i `DataTableColumn`; `get_api` nie zna `DataTableColumn`;
   - `MChip` `tone` nie ma listy wartości.
2. **Toast:**
   - nie wiadomo, czy host `useToast`/`useM3Toast` montuje się sam (Vue i Nuxt);
   - sekcja `api` w `get_api useToast` pokazuje tylko sygnaturę, a `ToastOptions` jest dopiero w tabeli zwrotów.
3. **Niespójności kart i przepisów:**
   - `mobile-scan-screen`: martwe odwołanie do `camera-scan` i sprzeczność „czytnik nie w M3UI”; `MQRScanner` nie ma
     API latarki;
   - `MNotificationCenter`: `createdAt` kontra `time`, a tekst „oznacz wszystkie jako przeczytane” jest tylko w locale;
   - `MPagination` odsyła do przykładów „powyżej/poniżej”, których brak przy wybranych sekcjach;
   - `MCalendarHeatmap`: uwaga o hydracji dopiero na stronie 2;
   - `MPinInput`: `"\0"` dla pominiętych pól i brak `focus()` opisane tylko w przepisie.
4. **Przepisy do uzupełnienia:**
   - `loading-error-empty`: brak przykładu z `useFetch` w Nuxcie;
   - `settings-page`: nie używa `MListGroup`, a przełącznik na końcu wiersza nie ma nazwy dostępnej;
   - brak przykładu kolorów marki poza Nuxtem;
   - `MColorPicker` nie ma wartości startowej przy pustym kolorze bazowym.
5. **Brakujące przepisy:**
   - siatka produktów;
   - logowanie z pokazywaniem hasła;
   - rezerwacja z polem otwierającym wybór daty;
   - edycja profilu;
   - wyszukiwarka z synchronizacją URL;
   - faktura z dynamicznymi wierszami;
   - mapa z listą sklepów (w tym otwieranie dymka znacznika z listy, produkcyjny styl mapy, `setMapWorker`).
6. **Nuxt:** reguły walidacji (`required`, `email`) nie są auto-importowane; karta funkcji powinna o tym mówić.
7. **Braki w bibliotece:**
   - `MTextField` bez licznika i `maxlength`;
   - `MAvatar` bez propsa obrazu;
   - `MFileUpload` po cichu odrzuca pliki;
   - `MReceipt` bez propsa ani slotu locale;
   - `MMap` nie ma animowanego przejścia przy zmianie `center`.
8. **Tokeny:** odpowiedzi na intencje „kolor linku w tekście” i „wyróżnienie ceny” są słabe.
9. **Drobne:**
   - linia „Next:” przy stronicowaniu powtarza opis zamiast id przepisu;
   - karta `useLocale` nie ma przykładu dla czystego Vue;
   - `MHotkeys` nie pokazuje składni kombinacji z kilkoma modyfikatorami (`mod+shift+l`).

### Odstępstwa agentów od zasad

- `nuxt-signup-validation` dodał linię importu wbrew treści zadania (funkcje walidacji nie są w Nuxcie
  auto-importowane, więc było to uzasadnione).
- Agent `invoice-form-dynamic` powtarzał część wywołań.
- Żaden agent nie czytał plików repozytorium.

### Poprawki po run3

- **Indeks:** prop typu `string` porównywany w źródle ze stałą listą (`NAMED_TONES.includes(props.tone)`) pokazuje teraz
  nazwane wartości. Dotyczy `MChip.tone` i `MButton.color`, a reguła zadziała też w następnych wersjach biblioteki.
- **Composables:**
  - sygnatura ma sekcję „Types” z kształtami typów biblioteki i liniami importu (`useToast` → `ToastOptions`, `Toast`,
    `ToastAction`, `ToastPosition`);
  - funkcje bez auto-importu mówią w nagłówku „Nuxt too: not auto-imported” (reguły walidacji).
- **`tokens`:** „link w tekście” prowadzi do `primary`, a „cena” do `title-large`.
- **`get_recipe`:** przepis otwarty z opisu ma w linii „Next:” swoje id.
- **Karty:**
  - `useToast`: host montuje się sam, w Vue i w Nuxcie;
  - `MNotificationCenter`: `time` zamiast `createdAt` i klucze `notif*`;
  - `MPagination`: odsyłacze po nazwie przykładu;
  - `MCalendarHeatmap`: hydracja w pitfallach;
  - `MPinInput`: brak `focus()` i obejście;
  - `MHotkeys`: składnia i Shift z cyframi;
  - `MMap`: `flyTo` przez `map`;
  - `MMapMarker`: `togglePopup()`;
  - `useLocale`: nagłówek przykładu dla czystego Vue.
- **Przepisy:**
  - `mobile-scan-screen` używa `MQRScanner` (koniec sprzeczności „czytnik nie w M3UI”, brak latarki opisany);
  - `loading-error-empty` ma wariant Nuxt z `useFetch`;
  - `settings-page` wymienia `MListGroup`;
  - `theme-palette-contrast` ma kolor firmy w czystym Vue i wartość startową `MColorPicker`.
- **Nowe przepisy (kolejny commit):** `product-grid`, `login-password-toggle`, `booking-date-time`, `profile-edit`,
  `search-url-sync`, `invoice-line-items`, `store-locator-map`. Każdy otwiera się z opisu zadania z pomiaru.
- **Nadal otwarte:** braki samej biblioteki: licznik `MTextField`, obraz `MAvatar`, komunikat
  odrzuconych plików `MFileUpload`, locale `MReceipt`.

## Czwarty pomiar (run4, wersja 0.2.0)

Wynik **29/30**, funkcjonalnie 30/30. Średnio **10,8** wywołania MCP na zadanie (324 na 30 zadań), w run3 było 12,2.
Ostrzeżeń 0.

| Pomiar | Wynik | Wywołań MCP (średnio) |
|---|---|---|
| run1 | 27/30 | 14 |
| run2 | 30/30 | 13,5 |
| run3 | 29/30 | 12,2 |
| run4 | 29/30 | 10,8 |

### Co dały nowe przepisy

Agenci otwierali je od razu, z pierwszego wyszukiwania. Liczba wywołań przy zadaniach z nowymi przepisami:

| Zadanie | Przepis | run3 | run4 |
|---|---|---|---|
| login-form | `login-password-toggle` | 16 | 6 |
| map-stores | `store-locator-map` | 13 | 6 |
| date-booking | `booking-date-time` | 14 | 7 |
| invoice-form-dynamic | `invoice-line-items` | 16 | 10 |
| profile-edit | `profile-edit` | 19 | 13 |
| product-card-grid | `product-grid` | 11 | 10 |
| nuxt-search-page | `search-url-sync` | 16 | 16 |

Razem 105 wywołań w run3 i 68 w run4. Przy `nuxt-search-page` zadanie wymaga podpowiedzi (`MAutocomplete`), a przepis
pokazuje `MSearchField`, więc agent dobierał resztę z kart.

### Porażka

- **map-stores:** ten sam błąd `vue-tsc` 3.3.14 co w run3. Agent użył zwykłej stałej `const stores: Store[]`, choć
  przepis trzyma listę w `ref`. W pliku są też `{{ stores.length }}` i `map-style="https://…"`. Przepis mówi teraz w
  pułapkach, dlaczego lista ma być w `ref`.

### Braki z notatek run4

1. **Sprzeczność o `DataTableColumn`:** przepis `data-table` mówi, że typu nie ma w `api.json`, a `get_api MDataTable`
   pokazuje go jako eksportowany (orders-table, nuxt-users-admin).
2. **Przepis `profile-edit`:** `MImageCropper` w oknie bez klasy wysokości, a karta komponentu ostrzega, że bez niej
   obszar ma wysokość 0. Poprawione: `class="h-80"` i pułapka w przepisie.
3. **Brak wariantów przepisów:**
   - `data-table` tylko w Nuxcie, bez wersji z sortowaniem i stronicowaniem po stronie klienta;
   - `multi-step-wizard` tylko w Nuxcie (checkout-stepper);
   - brak przepisu z dzwonkiem, plakietką i `MNotificationCenter` w `MMenu`;
   - brak wyszukiwarki z `MAutocomplete` i wolnym tekstem;
   - brak listy z `useFetch` i stronicowaniem po stronie serwera (nuxt-blog-list).
4. **Wyszukiwanie:** „list with loading skeleton empty state pagination” nie zwraca `MPagination`.
5. **`get_api` z sekcjami:** sekcja `returns` jest tylko dla composables, a lista dozwolonych sekcji pojawia się
   dopiero w błędzie; nie ma sekcji „imports”.
6. **Braki w bibliotece (bez zmian):**
   - `MDataTable` dokleja „s” do liczników;
   - `MQRScanner` bez latarki;
   - `MTextField` bez licznika;
   - `MAvatar` bez obrazu;
   - `MFileUpload` po cichu odrzuca pliki;
   - `MRelativeTime` bez krótkiej formy;
   - `MDatePicker` nie wyłącza pojedynczych dni;
   - brak przełączania języka w czasie działania w Nuxcie;
   - brak wskaźnika stron do `MCarousel`;
   - brak koloru „warning”.

### Odstępstwa agentów od zasad

Brak. Żaden agent nie czytał plików repozytorium. Pierwsza partia została przerwana limitem użycia i wznowiona; nie
zmieniło to liczby wywołań MCP.
